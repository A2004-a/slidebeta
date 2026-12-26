#!/usr/bin/env node
import crypto, { randomUUID } from 'node:crypto';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { isInitializeRequest } from '@modelcontextprotocol/sdk/types.js';

import { SecurityGateway, PERMISSIONS } from './gateway/security.js';
import { TransactionCoordinator } from './gateway/idempotency.js';
import { PresentationService } from './services/presentation-service.js';
import { createSlideBetaMcpInstance } from './server/create-server.js';
import { EditorLink, RemoteLink } from './live/editor-link.js';
import { openInBrowser } from './mcp/live-tools.js';
import { STATIC_RESOURCES } from './mcp/resources-registry.js';
import {
  buildAllIntegrationConfigs,
  configTarget,
  safeWriteMergedConfigFile
} from './integrations/config-generators.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MCP_ROOT = path.resolve(__dirname, '..');
const WORKSPACE_ROOT = path.resolve(MCP_ROOT, '..');
/* SlideBeta for Mac ships this server inside the app, which is read-only, so its files live in Application Support. */
const APP_BUNDLE = (/^(.*?\.app)\/Contents\//.exec(MCP_ROOT) || [])[1] || '';
/* The Windows and Linux app runs this server on its own Electron. */
const DESKTOP_APP = !!process.versions.electron;
const APP_DATA = process.platform === 'darwin' ? path.join(os.homedir(), 'Library', 'Application Support') : process.platform === 'win32' ? process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming') : process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config');
const HOME_DIR = APP_BUNDLE || DESKTOP_APP ? path.join(APP_DATA, 'SlideBeta', 'agents') : MCP_ROOT;
const DATA_DIR = path.resolve(HOME_DIR, process.env.SLIDEBETA_MCP_DATA_DIR || 'data');
const STATE_DIR = path.resolve(HOME_DIR, process.env.SLIDEBETA_MCP_STATE_DIR || '.state');
const DAEMON_INFO_PATH = path.join(STATE_DIR, 'daemon.json');

function parseArgs(argv) {
  const opts = {
    mode: 'stdio',
    port: Number(process.env.SLIDEBETA_MCP_PORT || 4318),
    client: process.env.SLIDEBETA_MCP_CLIENT || 'custom',
    noAuth: process.env.SLIDEBETA_MCP_NO_AUTH === '1',
    toolset: process.env.SLIDEBETA_MCP_TOOLS === 'core' ? 'core' : 'all',
    app: true
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--http') opts.mode = 'http';
    else if (a === '--stdio') opts.mode = 'stdio';
    else if (a === '--port' && argv[i + 1]) { const n = parseInt(argv[++i], 10); opts.port = Number.isInteger(n) ? n : 4318; }
    else if (a === '--client' && argv[i + 1]) { opts.client = String(argv[++i]); }
    else if (a === '--tools' && argv[i + 1]) { opts.toolset = argv[++i] === 'core' ? 'core' : 'all'; }
    else if (a === '--no-app') { opts.app = false; }
    else if (a === '--no-auth') { opts.noAuth = true; }
    else if (a === '--help' || a === '-h') { opts.help = true; }
  }
  return opts;
}

function readJsonBody(req, maxBytes) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > maxBytes) {
        req.destroy();
        reject(Object.assign(new Error('Request payload exceeds maximum limit'), { statusCode: 413 }));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!chunks.length) { resolve(undefined); return; }
      const txt = Buffer.concat(chunks).toString('utf8');
      try {
        resolve(JSON.parse(txt));
      } catch {
        reject(Object.assign(new Error('Malformed JSON request body'), { statusCode: 400 }));
      }
    });
    req.on('error', reject);
  });
}

/* Re-reads the deck when another agent's process has saved it since this one last did. */
function createActiveSyncWatcher(service) {
  return function syncExternalBeforeRead() {
    try {
      const time = fs.statSync(service.activeFile).mtimeMs;
      if (time === service.diskTime) return;
      const parsed = JSON.parse(fs.readFileSync(service.activeFile, 'utf8'));
      service.diskTime = time;
      service.recordUndoSnapshot('changed by another agent');
      service.deck = service.normalizeDeck(parsed);
      service.settled = JSON.stringify(service.deck);
      service.revision++;
    } catch {
      // keep the copy in memory if the file is missing or half-written
    }
  };
}

const daemonAlive = (info) => new Promise((resolve) => {
  if (!info || !info.port) { resolve(false); return; }
  const req = http.get({ host: '127.0.0.1', port: info.port, path: '/api/mcp/ping', timeout: 800 }, (res) => {
    let t = '';
    res.on('data', (c) => { t += c; });
    res.on('end', () => { try { resolve(JSON.parse(t).pid === info.pid); } catch { resolve(false); } });
  });
  req.on('timeout', () => req.destroy());
  req.on('error', () => resolve(false));
});

/* Opens SlideBeta on screen: the app when this server ships inside it, otherwise the browser. */
function editorOpener(getPort) {
  return async () => {
    if (APP_BUNDLE && process.platform === 'darwin') {
      /* the app sees this note, connects, and shows the deck */
      await fs.promises.mkdir(STATE_DIR, { recursive: true });
      await fs.promises.writeFile(path.join(STATE_DIR, 'open-request'), '');
      openInBrowser(APP_BUNDLE);
      return 'SlideBeta for Mac';
    }
    if (DESKTOP_APP) {
      await fs.promises.mkdir(STATE_DIR, { recursive: true });
      await fs.promises.writeFile(path.join(STATE_DIR, 'open-request'), '');
      const env = { ...process.env };
      delete env.ELECTRON_RUN_AS_NODE;
      spawn(process.execPath, [], { env, detached: true, stdio: 'ignore' }).on('error', () => {}).unref();
      return 'the SlideBeta app';
    }
    const port = getPort();
    if (!port) throw new Error('No local port was free for the SlideBeta window');
    const url = `http://127.0.0.1:${port}/?agent=1`;
    openInBrowser(url);
    return url;
  };
}

/* An agent starts this process. The first one also hosts the connection to the SlideBeta window; later ones borrow it,
   and any of them takes over when the host goes away. */
async function startStdioMode(opts) {
  const gateway = new SecurityGateway(STATE_DIR);
  const tx = new TransactionCoordinator();
  const service = new PresentationService(DATA_DIR);
  const syncExternalBeforeRead = createActiveSyncWatcher(service);
  const remote = new RemoteLink(DAEMON_INFO_PATH);
  let host = null, joining = null;

  const join = () => {
    if (host || !opts.app) return Promise.resolve();
    if (!joining) {
      joining = (async () => {
        if (await daemonAlive(remote.info())) return;
        for (let port = opts.port, tries = 0; tries < 5; tries++, port = opts.port ? port + 1 : 0) {
          try { host = await startHttpMode({ ...opts, port, quiet: true }, { gateway, tx, service, syncExternalBeforeRead }); return; } catch (err) { if (err.code !== 'EADDRINUSE') throw err; }
        }
      })().catch((err) => gateway.audit({ event: 'editor_link_failed', message: err.message })).finally(() => { joining = null; });
    }
    return joining;
  };
  const link = {
    call: async (...a) => { await join(); return (host ? host.link : remote).call(...a); },
    status: async () => { await join(); return (host ? host.link : remote).status(); },
    sync: async () => { await join(); return (host ? host.link : remote).sync(); },
    publish: async (info) => { await join(); return host ? host.publish(info) : remote.publish(info); }
  };

  const instance = createSlideBetaMcpInstance({
    service,
    gateway,
    tx,
    link,
    toolset: opts.toolset,
    openEditor: editorOpener(() => (host ? host.port : remote.info()?.port)),
    transportName: 'stdio',
    getAuthContext: () => ({
      tokenId: 'stdio-local',
      client: opts.client || 'stdio',
      scopes: new Set([PERMISSIONS.READ, PERMISSIONS.EDIT, PERMISSIONS.CREATE, PERMISSIONS.EXPORT, PERMISSIONS.DELETE])
    }),
    syncExternalBeforeRead,
    notifyMutation: (info) => link.publish({ ...info, sourceClient: opts.client || 'stdio' })
  });

  const transport = new StdioServerTransport();
  gateway.audit({ event: 'server_start', transport: 'stdio', client: opts.client, tools: instance.toolNames.length });
  await instance.server.connect(transport);
  await join();
  if (host) host.noteClient(opts.client, instance.toolNames.length);
  setInterval(join, 4000).unref();

  let closing = false;
  const shutdown = async () => {
    if (closing) return;
    closing = true;
    if (host) host.close();
    try { await instance.server.close(); } catch {}
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
  /* the agent has gone: without this the listening port would keep the process alive for ever */
  process.stdin.on('end', shutdown);
  process.stdin.on('close', shutdown);
}

const MIME_MAP = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon'
};

async function startHttpMode(opts, shared) {
  const gateway = shared ? shared.gateway : new SecurityGateway(STATE_DIR);
  if (opts.noAuth) {
    gateway.policy.requireHttpAuth = false;
  }
  const bootstrapTokenObj = gateway.ensureBootstrapToken();
  const tx = shared ? shared.tx : new TransactionCoordinator();
  const service = shared ? shared.service : new PresentationService(DATA_DIR);
  const syncExternalBeforeRead = shared ? shared.syncExternalBeforeRead : createActiveSyncWatcher(service);
  const link = new EditorLink({ service });
  const openEditor = editorOpener(() => actualPort);
  const files = new Map(); // one-time file hand-offs to the editor: token -> path
  let toolCount = 0, promptCount = 0;

  /* made only when someone presses Test, so tokens do not pile up in the policy file */
  let inMemoryTestToken = bootstrapTokenObj ? bootstrapTokenObj.token : null;
  const testToken = () => {
    if (!inMemoryTestToken) inMemoryTestToken = gateway.createToken({ label: 'Connection test', client: 'gateway-selfcheck', scopes: [PERMISSIONS.READ], ttlHours: 1 }).token;
    return inMemoryTestToken;
  };
  const internalSecret = crypto.randomBytes(24).toString('hex');

  const sessions = new Map(); // sessionId -> { sessionId, transport, mcp, clientProfile, connectedAt, lastActivityAt, authContext }

  const integrationsState = {
    'claude-code': { id: 'claude-code', name: 'Claude Code', enabled: true, status: 'Disconnected', transport: 'STDIO / Streamable HTTP', lastConnectedAt: null, lastError: null, toolsCount: 0 },
    codex: { id: 'codex', name: 'OpenAI Codex', enabled: true, status: 'Disconnected', transport: 'STDIO / Streamable HTTP', lastConnectedAt: null, lastError: null, toolsCount: 0 },
    opencode: { id: 'opencode', name: 'OpenCode', enabled: true, status: 'Disconnected', transport: 'STDIO / Streamable HTTP', lastConnectedAt: null, lastError: null, toolsCount: 0 },
    custom: { id: 'custom', name: 'Custom MCP Client', enabled: true, status: 'Disconnected', transport: 'Streamable HTTP', lastConnectedAt: null, lastError: null, toolsCount: 0 }
  };

  function detectProfileFromClientInfo(clientInfo, authClient) {
    const raw = ((clientInfo && clientInfo.name) || authClient || '').toLowerCase();
    if (raw.includes('claude')) return 'claude-code';
    if (raw.includes('codex') || raw.includes('openai')) return 'codex';
    if (raw.includes('opencode')) return 'opencode';
    return 'custom';
  }

  function broadcastBridgeEvent(evtName, payload) {
    for (const ed of link.editors.values()) { try { link.send(ed, evtName, payload); } catch { link.drop(ed); } }
  }

  /* after any change: show it in the open window and tell connected HTTP agents */
  async function publish(info = {}) {
    syncExternalBeforeRead();
    if (info.sourceClient) noteClient(info.sourceClient, info.tools);
    link.publish(info);
    for (const s of sessions.values()) { try { await s.mcp.emitResourcesChanged('presentation://current'); } catch {} }
    return true;
  }

  function noteClient(client, tools) {
    const prof = integrationsState[client];
    if (!prof) return;
    prof.status = 'Connected';
    prof.lastConnectedAt = new Date().toISOString();
    if (tools) prof.toolsCount = tools;
  }

  /* an export or a file the editor asked for: files travel as plain bytes beside the event stream */
  async function editorCall(method, params, timeoutMs, client) {
    if (method !== 'open_file') return link.call(method, params, timeoutMs, client);
    const token = randomUUID();
    files.set(token, params.path);
    try { return await link.call(method, { name: params.name, file: token }, timeoutMs, client); } finally { files.delete(token); }
  }
  const hostLink = { call: editorCall, sync: () => link.sync(), status: async () => link.status(), publish };

  function sendJson(res, status, obj, originHdr) {
    if (originHdr) {
      res.setHeader('Access-Control-Allow-Origin', originHdr);
      res.setHeader('Vary', 'Origin');
    }
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(obj));
  }

  // Idle session expiration reaper (30 min idle)
  const reaper = setInterval(() => {
    const cutoff = Date.now() - 30 * 60 * 1000;
    for (const [sid, s] of sessions.entries()) {
      if (s.lastActivityAt < cutoff) {
        try { s.transport.close(); } catch {}
        sessions.delete(sid);
        const prof = integrationsState[s.clientProfile];
        if (prof) prof.status = 'Disconnected';
      }
    }
  }, 60_000);
  reaper.unref();

  let actualPort = opts.port;

  const httpServer = http.createServer(async (req, res) => {
    const origin = req.headers.origin;
    if (!gateway.validateHost(req.headers.host)) {
      sendJson(res, 403, { error: 'HOST_FORBIDDEN', message: 'Use http://127.0.0.1' });
      return;
    }
    if (origin && !gateway.validateHttpOrigin(origin)) {
      gateway.audit({ event: 'origin_blocked', origin, path: req.url });
      sendJson(res, 403, { error: 'ORIGIN_FORBIDDEN', message: `Origin "${origin}" rejected by MCP security policy` });
      return;
    }

    if (origin) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
    }
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Mcp-Session-Id, Last-Event-ID, X-MCP-Confirm-Destructive');
    res.setHeader('Access-Control-Expose-Headers', 'Mcp-Session-Id');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    if (req.headers['access-control-request-private-network']) res.setHeader('Access-Control-Allow-Private-Network', 'true');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    const reqUrl = new URL(req.url || '/', `http://127.0.0.1:${actualPort}`);
    const pathname = reqUrl.pathname;

    try {
      // ---- 1. OFFICIAL MCP STREAMABLE HTTP ENDPOINT (/mcp) ----
      if (pathname === '/mcp') {
        let authContext = {
          tokenId: 'no-auth-mode',
          client: 'custom',
          scopes: new Set([PERMISSIONS.READ, PERMISSIONS.EDIT, PERMISSIONS.CREATE, PERMISSIONS.EXPORT, PERMISSIONS.DELETE])
        };

        if (gateway.policy.requireHttpAuth) {
          const authCheck = gateway.verifyBearerHeader(req.headers.authorization);
          if (!authCheck.ok) {
            gateway.audit({ event: 'http_auth_failed', code: authCheck.code, path: pathname });
            res.setHeader('WWW-Authenticate', 'Bearer realm="SlideBeta-MCP"');
            sendJson(res, 401, { error: authCheck.code, message: authCheck.message }, origin);
            return;
          }
          authContext = authCheck;
          if (req.headers['x-mcp-confirm-destructive'] === 'true') {
            authContext.confirmDestructive = true;
          }
        }

        const sid = req.headers['mcp-session-id'];
        if (req.method === 'POST') {
          const body = await readJsonBody(req, gateway.maxRequestBytes);
          if (sid && sessions.has(sid)) {
            const sess = sessions.get(sid);
            sess.lastActivityAt = Date.now();
            sess.authContext = authContext;
            await sess.transport.handleRequest(req, res, body);
            return;
          }
          if (!sid && isInitializeRequest(body)) {
            const clientProfile = detectProfileFromClientInfo(body?.params?.clientInfo, authContext.client);
            let mcpBundle = null;
            const transport = new StreamableHTTPServerTransport({
              sessionIdGenerator: () => randomUUID(),
              onsessioninitialized: (newSid) => {
                const now = Date.now();
                sessions.set(newSid, {
                  sessionId: newSid,
                  transport,
                  mcp: mcpBundle,
                  clientProfile,
                  clientInfo: body?.params?.clientInfo || { name: clientProfile },
                  connectedAt: now,
                  lastActivityAt: now,
                  authContext
                });
                const prof = integrationsState[clientProfile];
                if (prof) {
                  prof.status = 'Connected';
                  prof.lastConnectedAt = new Date(now).toISOString();
                  prof.lastError = null;
                  prof.toolsCount = mcpBundle.toolNames.length;
                }
                gateway.audit({ event: 'http_session_init', sessionId: newSid, clientProfile });
                broadcastBridgeEvent('status', { type: 'session_init', sessionId: newSid, clientProfile });
              }
            });

            transport.onclose = () => {
              const sId = transport.sessionId;
              if (sId && sessions.has(sId)) {
                const closedSess = sessions.get(sId);
                sessions.delete(sId);
                const prof = integrationsState[closedSess.clientProfile];
                if (prof && !Array.from(sessions.values()).some((x) => x.clientProfile === closedSess.clientProfile)) {
                  prof.status = 'Disconnected';
                }
                broadcastBridgeEvent('status', { type: 'session_closed', sessionId: sId });
              }
            };

            mcpBundle = createSlideBetaMcpInstance({
              service,
              gateway,
              tx,
              transportName: 'http',
              getAuthContext: (extra) => {
                const sess = extra?.sessionId ? sessions.get(extra.sessionId) : null;
                return sess ? sess.authContext : authContext;
              },
              syncExternalBeforeRead,
              link: hostLink,
              openEditor,
              toolset: reqUrl.searchParams.get('tools') === 'core' ? 'core' : opts.toolset,
              notifyMutation: publish
            });

            toolCount = mcpBundle.toolNames.length; promptCount = mcpBundle.promptNames.length;
            await mcpBundle.server.connect(transport);
            await transport.handleRequest(req, res, body);
            return;
          }
          sendJson(res, sid ? 404 : 400, { error: sid ? 'SESSION_NOT_FOUND' : 'BAD_REQUEST', message: sid ? 'Invalid or expired Mcp-Session-Id' : 'Initialize request required before tool calls' }, origin);
          return;
        }

        if (req.method === 'GET' || req.method === 'DELETE') {
          if (!sid || !sessions.has(sid)) {
            sendJson(res, 404, { error: 'SESSION_NOT_FOUND', message: 'Active Mcp-Session-Id header required' }, origin);
            return;
          }
          const sess = sessions.get(sid);
          sess.lastActivityAt = Date.now();
          await sess.transport.handleRequest(req, res);
          return;
        }
        sendJson(res, 405, { error: 'METHOD_NOT_ALLOWED' }, origin);
        return;
      }

      // ---- 2. OTHER SLIDEBETA PROCESSES (agents started over stdio) ----
      if (pathname === '/api/mcp/ping') {
        sendJson(res, 200, { app: 'slidebeta', pid: process.pid }, origin);
        return;
      }

      if (pathname === '/api/mcp/internal/editor' && req.method === 'POST') {
        if (req.headers['x-internal-secret'] !== internalSecret) {
          sendJson(res, 403, { error: 'FORBIDDEN' }, origin);
          return;
        }
        const b = await readJsonBody(req, gateway.maxRequestBytes) || {};
        syncExternalBeforeRead();
        const result = b.op === 'call' ? await editorCall(b.method, b.params, b.timeoutMs, b.client)
          : b.op === 'sync' ? await link.sync()
            : b.op === 'publish' ? await publish(b.info)
              : link.status();
        sendJson(res, 200, { result }, origin);
        return;
      }

      // ---- 3. GATEWAY CONTROL, CONFIGS & BROWSER LIVE BRIDGE API ----
      if (pathname === '/api/mcp/status' && req.method === 'GET') {
        syncExternalBeforeRead();
        const configs = buildAllIntegrationConfigs({ port: actualPort });
        if (!toolCount) countTools();
        const sessionList = Array.from(sessions.values()).map((s) => ({
          sessionId: s.sessionId,
          clientProfile: s.clientProfile,
          clientName: s.clientInfo?.name || s.clientProfile,
          connectedAt: new Date(s.connectedAt).toISOString(),
          lastActivityAt: new Date(s.lastActivityAt).toISOString(),
          toolsCount: s.mcp.toolNames.length
        }));
        sendJson(res, 200, {
          running: true,
          app: 'slidebeta',
          version: '0.1.1',
          port: actualPort,
          editor: link.status(),
          httpUrl: `http://127.0.0.1:${actualPort}/mcp`,
          requireHttpAuth: gateway.policy.requireHttpAuth,
          destructivePolicy: gateway.policy.destructivePolicy,
          rateLimitPerMinute: gateway.policy.rateLimitPerMinute,
          toolsCount: toolCount,
          resourcesCount: STATIC_RESOURCES.length + 1,
          promptsCount: promptCount,
          health: service.getDeckHealth(),
          history: service.getChangeHistory(),
          activeDeck: service.getPresentationInfo(),
          integrations: integrationsState,
          sessions: sessionList,
          tokens: gateway.listTokens(),
          auditRecent: gateway.readAuditTail(25),
          configs
        }, origin);
        return;
      }

      if (pathname === '/api/mcp/health' && req.method === 'GET') {
        syncExternalBeforeRead();
        sendJson(res, 200, service.getDeckHealth(), origin);
        return;
      }

      if (pathname === '/api/mcp/history' && req.method === 'GET') {
        sendJson(res, 200, service.getChangeHistory(), origin);
        return;
      }

      if (pathname === '/api/mcp/undo' && req.method === 'POST') {
        const resUndo = service.undoLastChange();
        gateway.audit({ event: 'ui_undo', undone: resUndo.undone, revision: resUndo.revision });
        if (resUndo.undone) await publish({ toolName: 'undo' });
        sendJson(res, 200, resUndo, origin);
        return;
      }

      if (pathname === '/api/mcp/redo' && req.method === 'POST') {
        const resRedo = service.redoLastChange();
        gateway.audit({ event: 'ui_redo', redone: resRedo.redone, revision: resRedo.revision });
        if (resRedo.redone) await publish({ toolName: 'redo' });
        sendJson(res, 200, resRedo, origin);
        return;
      }

      if (pathname === '/api/mcp/configs' && req.method === 'GET') {
        sendJson(res, 200, buildAllIntegrationConfigs({ port: actualPort }), origin);
        return;
      }

      if (pathname === '/api/mcp/tokens' && req.method === 'POST') {
        const body = await readJsonBody(req, 64 * 1024) || {};
        const created = gateway.createToken({
          label: body.label || 'UI Generated Token',
          client: body.client || 'custom',
          scopes: body.scopes,
          ttlHours: body.ttlHours || 720
        });
        sendJson(res, 201, created, origin);
        return;
      }

      const revokeMatch = /^\/api\/mcp\/tokens\/([^/]+)$/.exec(pathname);
      if (revokeMatch && req.method === 'DELETE') {
        const ok = gateway.revokeToken(decodeURIComponent(revokeMatch[1]));
        sendJson(res, ok ? 200 : 404, { revoked: ok }, origin);
        return;
      }

      if (pathname === '/api/mcp/policy' && req.method === 'POST') {
        const body = await readJsonBody(req, 32 * 1024) || {};
        if (body.destructivePolicy) gateway.policy.destructivePolicy = body.destructivePolicy;
        if (body.rateLimitPerMinute) gateway.policy.rateLimitPerMinute = body.rateLimitPerMinute;
        if (typeof body.requireHttpAuth === 'boolean') gateway.policy.requireHttpAuth = body.requireHttpAuth;
        gateway.persistPolicy();
        gateway.audit({ event: 'policy_updated', destructivePolicy: gateway.policy.destructivePolicy, requireHttpAuth: gateway.policy.requireHttpAuth });
        sendJson(res, 200, {
          destructivePolicy: gateway.policy.destructivePolicy,
          rateLimitPerMinute: gateway.policy.rateLimitPerMinute,
          requireHttpAuth: gateway.policy.requireHttpAuth
        }, origin);
        return;
      }

      if (pathname === '/api/mcp/bridge/deck' && req.method === 'GET') {
        syncExternalBeforeRead();
        sendJson(res, 200, { revision: service.revision, deck: service.deck }, origin);
        return;
      }

      if (pathname === '/api/mcp/bridge/deck' && req.method === 'POST') {
        const body = await readJsonBody(req, gateway.maxRequestBytes) || {};
        if (!body.deck || !Array.isArray(body.deck.slides)) {
          sendJson(res, 400, { error: 'INVALID_DECK', message: 'Valid Schema V3 deck payload required' }, origin);
          return;
        }
        service.persistActive(body.deck, true, 'presentation://current');
        for (const s of sessions.values()) {
          try { await s.mcp.emitResourcesChanged('presentation://current'); } catch {}
        }
        sendJson(res, 200, { synced: true, revision: service.revision }, origin);
        return;
      }

      if (pathname === '/api/mcp/bridge/events' && req.method === 'GET') {
        res.writeHead(200, {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
          ...(origin ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {})
        });
        const ed = link.attach(res, { id: reqUrl.searchParams.get('editor') || randomUUID(), app: { mac: 'SlideBeta for Mac', windows: 'SlideBeta for Windows', linux: 'SlideBeta for Linux' }[reqUrl.searchParams.get('app')] || 'browser', title: reqUrl.searchParams.get('title') || '' });
        link.send(ed, 'connected', { revision: service.revision });
        return;
      }

      if (pathname === '/api/mcp/bridge/active' && req.method === 'POST') {
        const body = await readJsonBody(req, 8 * 1024) || {};
        sendJson(res, 200, { ok: link.touch(body.editor, body.title) }, origin);
        return;
      }

      if (pathname === '/api/mcp/bridge/result' && req.method === 'POST') {
        const body = await readJsonBody(req, gateway.maxRequestBytes) || {};
        sendJson(res, 200, { ok: link.settle(body) }, origin);
        return;
      }

      /* the editor sends an exported file, which is saved in the exports folder */
      if (pathname === '/api/mcp/bridge/file' && req.method === 'POST') {
        const ext = path.extname(reqUrl.searchParams.get('name') || '').toLowerCase();
        if (!/^\.(pptx|pdf|png|jpg|zip|html|svg|odp|json|slidebeta|md)$/.test(ext)) { sendJson(res, 400, { error: 'BAD_NAME', message: 'Unexpected file type' }, origin); return; }
        const file = path.join(service.exportsDir, service.safeSlug(path.basename(reqUrl.searchParams.get('name'), ext)) + ext);
        await pipeline(req, fs.createWriteStream(file));
        sendJson(res, 200, { path: file, bytes: fs.statSync(file).size }, origin);
        return;
      }

      const handOff = /^\/api\/mcp\/bridge\/file\/([\w-]+)$/.exec(pathname);
      if (handOff && req.method === 'GET') {
        const file = files.get(handOff[1]);
        files.delete(handOff[1]);
        if (!file) { sendJson(res, 404, { error: 'NOT_FOUND' }, origin); return; }
        res.writeHead(200, { 'Content-Type': 'application/octet-stream' });
        fs.createReadStream(file).pipe(res);
        return;
      }

      if (pathname === '/api/mcp/test' && req.method === 'POST') {
        const body = await readJsonBody(req, 32 * 1024) || {};
        const agentId = ['claude-code', 'codex', 'opencode', 'custom'].includes(body.agent) ? body.agent : 'custom';
        const transportKind = body.transport === 'stdio' ? 'stdio' : 'http';
        const prof = integrationsState[agentId];
        if (!prof.enabled) {
          sendJson(res, 400, { ok: false, error: 'INTEGRATION_DISABLED', message: `${prof.name} integration is disabled` }, origin);
          return;
        }
        prof.status = 'Connecting';
        const tStart = Date.now();
        const client = new Client({ name: `${agentId}-test-probe`, version: '5.0.0' }, { capabilities: {} });
        let clientTransport = null;
        try {
          if (transportKind === 'stdio') {
            clientTransport = new StdioClientTransport({
              command: process.execPath,
              args: [path.join(__dirname, 'bin.js'), '--stdio', '--no-app', '--client', agentId],
              ...(DESKTOP_APP ? { env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' } } : {})
            });
          } else {
            clientTransport = new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${actualPort}/mcp`), {
              requestInit: {
                headers: {
                  Authorization: `Bearer ${testToken()}`
                }
              }
            });
          }
          await client.connect(clientTransport);
          const [toolsRes, resRes, promptsRes] = await Promise.all([
            client.listTools(),
            client.listResources(),
            client.listPrompts()
          ]);
          prof.status = 'Connected';
          prof.lastConnectedAt = new Date().toISOString();
          prof.lastError = null;
          prof.toolsCount = toolsRes.tools.length;
          await client.close();
          sendJson(res, 200, {
            ok: true,
            agent: agentId,
            transport: transportKind,
            latencyMs: Date.now() - tStart,
            toolsCount: toolsRes.tools.length,
            resourcesCount: resRes.resources.length,
            promptsCount: promptsRes.prompts.length,
            serverVersion: client.getServerVersion()
          }, origin);
        } catch (err) {
          prof.status = /401|unauthorized|token/i.test(err.message) ? 'Authentication Required' : 'Error';
          prof.lastError = err.message;
          try { if (clientTransport) await clientTransport.close(); } catch {}
          sendJson(res, 500, { ok: false, agent: agentId, error: err.message, status: prof.status }, origin);
        }
        return;
      }

      const intActionM = /^\/api\/mcp\/integrations\/([^/]+)\/(enable|disable|disconnect|write-config)$/.exec(pathname);
      if (intActionM && req.method === 'POST') {
        const agentId = intActionM[1];
        const action = intActionM[2];
        const prof = integrationsState[agentId];
        if (!prof) { sendJson(res, 404, { error: 'UNKNOWN_AGENT' }, origin); return; }

        if (action === 'enable') {
          prof.enabled = true;
          if (prof.status === 'Disconnected') prof.lastError = null;
          sendJson(res, 200, prof, origin);
        } else if (action === 'disable') {
          prof.enabled = false;
          prof.status = 'Disconnected';
          for (const [sid, s] of sessions.entries()) {
            if (s.clientProfile === agentId) {
              try { await s.transport.close(); } catch {}
              sessions.delete(sid);
            }
          }
          sendJson(res, 200, prof, origin);
        } else if (action === 'disconnect') {
          let closed = 0;
          for (const [sid, s] of sessions.entries()) {
            if (s.clientProfile === agentId) {
              try { await s.transport.close(); } catch {}
              sessions.delete(sid);
              closed++;
            }
          }
          prof.status = 'Disconnected';
          sendJson(res, 200, { disconnected: closed, profile: prof }, origin);
        } else if (action === 'write-config') {
          const body = await readJsonBody(req, 32 * 1024) || {};
          const transportChoice = body.transport === 'http' ? 'http' : 'stdio';
          const target = configTarget(agentId, body.scope === 'user' ? 'user' : 'project', body.folder);
          if (!target) { sendJson(res, 400, { error: 'UNSUPPORTED_CONFIG_WRITE', message: 'Copy the settings for this client by hand' }, origin); return; }
          const targetPath = target.path;
          const prev = fs.existsSync(targetPath) ? fs.readFileSync(targetPath, 'utf8') : '';
          const nextContent = target.merge(prev, transportChoice, { port: actualPort });
          const writeRes = safeWriteMergedConfigFile(targetPath, nextContent);
          gateway.audit({ event: 'config_exported', agentId, transport: transportChoice, file: path.basename(targetPath) });
          sendJson(res, 200, writeRes, origin);
        }
        return;
      }

      // ---- 4. OPTIONAL SAFE STATIC SERVING OF WORKSPACE APP OVER HTTP ----
      if (req.method === 'GET' && !pathname.startsWith('/api/') && pathname !== '/mcp') {
        const cleanRel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
        const resolved = path.resolve(WORKSPACE_ROOT, cleanRel);
        const rel = path.relative(WORKSPACE_ROOT, resolved);
        const blocked = rel.startsWith('..') || path.isAbsolute(rel) || /(^|[\\/])(mcp-server|tests|\.[^\\/]+)/i.test(rel);
        if (!blocked && fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
          const ext = path.extname(resolved).toLowerCase();
          res.writeHead(200, { 'Content-Type': MIME_MAP[ext] || 'application/octet-stream' });
          fs.createReadStream(resolved).pipe(res);
          return;
        }
      }

      sendJson(res, 404, { error: 'NOT_FOUND', path: pathname }, origin);
    } catch (err) {
      sendJson(res, err?.statusCode || 500, { error: 'SERVER_ERROR', message: err?.message || String(err) }, origin);
    }
  });

  function countTools() {
    const probe = createSlideBetaMcpInstance({ service, gateway, tx, link: hostLink, openEditor, toolset: opts.toolset, transportName: 'count' });
    toolCount = probe.toolNames.length; promptCount = probe.promptNames.length;
  }

  await new Promise((resolve, reject) => {
    httpServer.once('error', reject);
    httpServer.listen(opts.port, '127.0.0.1', resolve);
  });
  actualPort = httpServer.address().port;

  fs.mkdirSync(STATE_DIR, { recursive: true });
  fs.writeFileSync(
    DAEMON_INFO_PATH,
    JSON.stringify({ pid: process.pid, port: actualPort, internalSecret, startedAt: new Date().toISOString() }, null, 2),
    { encoding: 'utf8', mode: 0o600 }
  );

  gateway.audit({ event: 'server_start', transport: 'http', port: actualPort, requireHttpAuth: gateway.policy.requireHttpAuth });
  if (!opts.quiet) console.error(`[SlideBeta MCP] Streamable HTTP Gateway listening on http://127.0.0.1:${actualPort}/mcp`);

  const close = () => {
    clearInterval(reaper);
    clearInterval(link.beat);
    try { if (JSON.parse(fs.readFileSync(DAEMON_INFO_PATH, 'utf8')).pid === process.pid) fs.unlinkSync(DAEMON_INFO_PATH); } catch {}
    httpServer.close();
    httpServer.closeAllConnections();
  };
  if (!shared) {
    const shutdown = async () => {
      for (const s of sessions.values()) { try { await s.transport.close(); } catch {} }
      close();
      process.exit(0);
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  }
  return { port: actualPort, link: hostLink, publish, noteClient, close };
}

const cliOpts = parseArgs(process.argv.slice(2));
if (cliOpts.help) {
  console.log(`SlideBeta Presentation MCP Server v0.1.1
Usage:
  node src/bin.js --stdio [--client claude-code|codex|opencode|custom] [--tools all|core] [--no-app]
  node src/bin.js --http [--port 4318] [--no-auth] [--tools all|core]

  --tools core  list about 45 everyday tools; the rest stay available through find_tools and batch_execute
  --no-app      do not connect to the SlideBeta window
`);
  process.exit(0);
}

if (cliOpts.mode === 'http') {
  startHttpMode(cliOpts).catch((err) => {
    console.error('[SlideBeta MCP Fatal HTTP]', err);
    process.exit(1);
  });
} else {
  startStdioMode(cliOpts).catch((err) => {
    console.error('[SlideBeta MCP Fatal STDIO]', err);
    process.exit(1);
  });
}
