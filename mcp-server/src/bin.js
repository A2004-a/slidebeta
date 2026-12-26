#!/usr/bin/env node
import crypto, { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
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
import {
  buildAllIntegrationConfigs,
  mergeClaudeMcpJson,
  mergeCodexToml,
  mergeOpenCodeJson,
  safeWriteMergedConfigFile
} from './integrations/config-generators.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MCP_ROOT = path.resolve(__dirname, '..');
const WORKSPACE_ROOT = path.resolve(MCP_ROOT, '..');
const DATA_DIR = path.resolve(MCP_ROOT, process.env.SLIDEBETA_MCP_DATA_DIR || 'data');
const STATE_DIR = path.resolve(MCP_ROOT, process.env.SLIDEBETA_MCP_STATE_DIR || '.state');
const DAEMON_INFO_PATH = path.join(STATE_DIR, 'daemon.json');

function parseArgs(argv) {
  const opts = {
    mode: 'stdio',
    port: Number(process.env.SLIDEBETA_MCP_PORT || 4318),
    client: process.env.SLIDEBETA_MCP_CLIENT || 'custom',
    noAuth: process.env.SLIDEBETA_MCP_NO_AUTH === '1'
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--http') opts.mode = 'http';
    else if (a === '--stdio') opts.mode = 'stdio';
    else if (a === '--port' && argv[i + 1]) { opts.port = parseInt(argv[++i], 10) || 4318; }
    else if (a === '--client' && argv[i + 1]) { opts.client = String(argv[++i]); }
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

function createActiveSyncWatcher(service) {
  let lastMtimeMs = 0;
  try {
    if (fs.existsSync(service.activeFile)) lastMtimeMs = fs.statSync(service.activeFile).mtimeMs;
  } catch {}
  return function syncExternalBeforeRead() {
    try {
      if (!fs.existsSync(service.activeFile)) return;
      const st = fs.statSync(service.activeFile);
      if (st.mtimeMs > lastMtimeMs + 1) {
        lastMtimeMs = st.mtimeMs;
        const parsed = JSON.parse(fs.readFileSync(service.activeFile, 'utf8'));
        service.deck = service.normalizeDeck(parsed);
        service.revision++;
      }
    } catch {
      // keep in-memory state cleanly on transient lock
    }
  };
}

function refreshSyncTimestamp(service, watcherFn) {
  // Handled on next read automatically via statSync comparison
  return watcherFn;
}

function notifyDaemonHttp(payload) {
  try {
    if (!fs.existsSync(DAEMON_INFO_PATH)) return;
    const d = JSON.parse(fs.readFileSync(DAEMON_INFO_PATH, 'utf8'));
    if (!d || !d.port || !d.internalSecret) return;
    const body = JSON.stringify(payload || {});
    const req = http.request({
      host: '127.0.0.1',
      port: d.port,
      path: '/api/mcp/internal/sync',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(body),
        'X-Internal-Secret': d.internalSecret
      }
    });
    req.on('error', () => {});
    req.setTimeout(800, () => req.destroy());
    req.end(body);
  } catch {
    // ignore when daemon is not running
  }
}

async function startStdioMode(opts) {
  const gateway = new SecurityGateway(STATE_DIR);
  const tx = new TransactionCoordinator();
  const service = new PresentationService(DATA_DIR);
  const syncExternalBeforeRead = createActiveSyncWatcher(service);

  const instance = createSlideBetaMcpInstance({
    service,
    gateway,
    tx,
    transportName: 'stdio',
    getAuthContext: () => ({
      tokenId: 'stdio-local',
      client: opts.client || 'stdio',
      scopes: new Set([PERMISSIONS.READ, PERMISSIONS.EDIT, PERMISSIONS.CREATE, PERMISSIONS.EXPORT, PERMISSIONS.DELETE])
    }),
    syncExternalBeforeRead,
    notifyMutation: (info) => {
      notifyDaemonHttp({ ...info, sourceClient: opts.client || 'stdio', changedUri: 'presentation://current' });
    }
  });

  const transport = new StdioServerTransport();
  gateway.audit({ event: 'server_start', transport: 'stdio', client: opts.client, tools: instance.toolNames.length });
  await instance.server.connect(transport);

  const shutdown = async () => {
    try { await instance.server.close(); } catch {}
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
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
  '.webp': 'image/webp'
};

async function startHttpMode(opts) {
  const gateway = new SecurityGateway(STATE_DIR);
  if (opts.noAuth) {
    gateway.policy.requireHttpAuth = false;
  }
  const bootstrapTokenObj = gateway.ensureBootstrapToken();
  const tx = new TransactionCoordinator();
  const service = new PresentationService(DATA_DIR);
  const syncExternalBeforeRead = createActiveSyncWatcher(service);

  // Store only current-session dev token in memory so `/api/mcp/test` can perform real authenticated handshakes without reading disk secrets
  let inMemoryTestToken = bootstrapTokenObj ? bootstrapTokenObj.token : null;
  if (!inMemoryTestToken) {
    const minted = gateway.createToken({
      label: 'Runtime Protocol Verification Token',
      client: 'gateway-selfcheck',
      scopes: [PERMISSIONS.READ, PERMISSIONS.EDIT, PERMISSIONS.CREATE, PERMISSIONS.EXPORT, PERMISSIONS.DELETE, PERMISSIONS.ADMIN],
      ttlHours: 24
    });
    inMemoryTestToken = minted.token;
  }
  const internalSecret = crypto.randomBytes(24).toString('hex');

  const sessions = new Map(); // sessionId -> { sessionId, transport, mcp, clientProfile, connectedAt, lastActivityAt, authContext }
  const sseSubscribers = new Set();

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
    const msg = `event: ${evtName}\ndata: ${JSON.stringify(payload)}\n\n`;
    for (const res of sseSubscribers) {
      try { res.write(msg); } catch { sseSubscribers.delete(res); }
    }
  }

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
              notifyMutation: async (info) => {
                broadcastBridgeEvent('deck_updated', { revision: service.revision, toolName: info.toolName, deck: service.deck });
                for (const s of sessions.values()) {
                  try { await s.mcp.emitResourcesChanged('presentation://current'); } catch {}
                }
              }
            });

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

      // ---- 2. INTERNAL STDIO -> HTTP DAEMON SYNC ----
      if (pathname === '/api/mcp/internal/sync' && req.method === 'POST') {
        if (req.headers['x-internal-secret'] !== internalSecret) {
          sendJson(res, 403, { error: 'FORBIDDEN' }, origin);
          return;
        }
        const info = await readJsonBody(req, 64 * 1024);
        syncExternalBeforeRead();
        if (info?.sourceClient && integrationsState[info.sourceClient]) {
          integrationsState[info.sourceClient].status = 'Connected';
          integrationsState[info.sourceClient].lastConnectedAt = new Date().toISOString();
          integrationsState[info.sourceClient].toolsCount = 93;
        }
        broadcastBridgeEvent('deck_updated', { revision: service.revision, source: info?.sourceClient || 'stdio', deck: service.deck });
        for (const s of sessions.values()) {
          try { await s.mcp.emitResourcesChanged('presentation://current'); } catch {}
        }
        sendJson(res, 200, { synced: true, revision: service.revision }, origin);
        return;
      }

      // ---- 3. GATEWAY CONTROL, CONFIGS & BROWSER LIVE BRIDGE API ----
      if (pathname === '/api/mcp/status' && req.method === 'GET') {
        syncExternalBeforeRead();
        const configs = buildAllIntegrationConfigs({ port: actualPort });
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
          version: '0.0.1',
          port: actualPort,
          httpUrl: `http://127.0.0.1:${actualPort}/mcp`,
          requireHttpAuth: gateway.policy.requireHttpAuth,
          destructivePolicy: gateway.policy.destructivePolicy,
          rateLimitPerMinute: gateway.policy.rateLimitPerMinute,
          toolsCount: 101,
          resourcesCount: 10,
          promptsCount: 9,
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
        sendJson(res, 200, resUndo, origin);
        return;
      }

      if (pathname === '/api/mcp/redo' && req.method === 'POST') {
        const resRedo = service.redoLastChange();
        gateway.audit({ event: 'ui_redo', redone: resRedo.redone, revision: resRedo.revision });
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
        if (!inMemoryTestToken) inMemoryTestToken = created.token;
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
        res.write(`event: connected\ndata: ${JSON.stringify({ revision: service.revision })}\n\n`);
        sseSubscribers.add(res);
        req.on('close', () => sseSubscribers.delete(res));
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
              args: [path.join(__dirname, 'bin.js'), '--stdio', '--client', agentId]
            });
          } else {
            clientTransport = new StreamableHTTPClientTransport(new URL(`http://127.0.0.1:${actualPort}/mcp`), {
              requestInit: {
                headers: {
                  Authorization: `Bearer ${inMemoryTestToken}`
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
          // Safe merge strictly within approved agent config locations / workspace
          let targetPath = '';
          let nextContent = '';
          if (agentId === 'claude-code') {
            targetPath = path.join(WORKSPACE_ROOT, '.mcp.json');
            const prev = fs.existsSync(targetPath) ? fs.readFileSync(targetPath, 'utf8') : '';
            nextContent = mergeClaudeMcpJson(prev, transportChoice, { port: actualPort });
          } else if (agentId === 'opencode') {
            targetPath = path.join(WORKSPACE_ROOT, 'opencode.json');
            const prev = fs.existsSync(targetPath) ? fs.readFileSync(targetPath, 'utf8') : '';
            nextContent = mergeOpenCodeJson(prev, transportChoice, { port: actualPort });
          } else if (agentId === 'codex') {
            // Write project-local codex preview unless explicitly targeting user ~/.codex/config.toml via body.globalCodex === true
            targetPath = body.globalCodex
              ? buildAllIntegrationConfigs({ port: actualPort }).profiles.codex.configPath
              : path.join(STATE_DIR, 'codex-config.preview.toml');
            const prev = fs.existsSync(targetPath) ? fs.readFileSync(targetPath, 'utf8') : '';
            nextContent = mergeCodexToml(prev, transportChoice, { port: actualPort });
          } else {
            sendJson(res, 400, { error: 'UNSUPPORTED_CONFIG_WRITE' }, origin);
            return;
          }
          const writeRes = safeWriteMergedConfigFile(targetPath, nextContent);
          gateway.audit({ event: 'config_exported', agentId, transport: transportChoice, file: path.basename(targetPath) });
          sendJson(res, 200, { ...writeRes, preview: nextContent }, origin);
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

  await new Promise((resolve) => httpServer.listen(opts.port, '127.0.0.1', resolve));
  actualPort = httpServer.address().port;

  fs.mkdirSync(STATE_DIR, { recursive: true });
  fs.writeFileSync(
    DAEMON_INFO_PATH,
    JSON.stringify({ pid: process.pid, port: actualPort, internalSecret, startedAt: new Date().toISOString() }, null, 2),
    { encoding: 'utf8', mode: 0o600 }
  );

  gateway.audit({ event: 'server_start', transport: 'http', port: actualPort, requireHttpAuth: gateway.policy.requireHttpAuth });
  console.error(`[SlideBeta MCP] Streamable HTTP Gateway listening on http://127.0.0.1:${actualPort}/mcp`);

  const shutdown = async () => {
    clearInterval(reaper);
    try { if (fs.existsSync(DAEMON_INFO_PATH)) fs.unlinkSync(DAEMON_INFO_PATH); } catch {}
    for (const s of sessions.values()) {
      try { await s.transport.close(); } catch {}
    }
    httpServer.close(() => process.exit(0));
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

const cliOpts = parseArgs(process.argv.slice(2));
if (cliOpts.help) {
  console.log(`SlideBeta Presentation MCP Server v0.0.1
Usage:
  node src/bin.js --stdio [--client claude-code|codex|opencode|custom]
  node src/bin.js --http [--port 4318] [--no-auth]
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
