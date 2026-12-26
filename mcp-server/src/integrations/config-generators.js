import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { deckJson } from '../live/json.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_BIN_PATH = path.resolve(__dirname, '..', 'bin.js');

export function resolveEnvironmentPaths(opts = {}) {
  const execPath = opts.nodePath || process.execPath;
  const binPath = opts.binPath || DEFAULT_BIN_PATH;
  const httpUrl = opts.httpUrl || `http://127.0.0.1:${opts.port || 4318}/mcp`;
  return { execPath, binPath, httpUrl, homeDir: os.homedir() };
}

/* The Windows and Linux app brings its own Node.js: the same program, told by this setting to act as Node. */
const NODE_ENV = process.versions.electron ? { ELECTRON_RUN_AS_NODE: '1' } : null;
const envFlag = (flag) => (NODE_ENV ? ` ${flag} ELECTRON_RUN_AS_NODE=1` : '');

function quoteArg(v) {
  return /\s/.test(v) ? `"${v}"` : v;
}

/* =========================================================================
 * 1. CLAUDE CODE PROFILE (.mcp.json & `claude mcp add` CLI)
 * ========================================================================= */
export function buildClaudeCodeConfig(opts = {}) {
  const { execPath, binPath, httpUrl } = resolveEnvironmentPaths(opts);
  const serverName = opts.serverName || 'presentation-app';

  const stdioConfig = {
    mcpServers: {
      [serverName]: {
        command: execPath,
        args: [binPath, '--stdio', '--client', 'claude-code'],
        ...(NODE_ENV ? { env: NODE_ENV } : {})
      }
    }
  };

  const httpConfig = {
    mcpServers: {
      [serverName]: {
        type: 'http',
        url: httpUrl,
        headers: {
          Authorization: 'Bearer ${SLIDEBETA_MCP_TOKEN}'
        }
      }
    }
  };

  return {
    agent: 'claude-code',
    displayName: 'Claude Code',
    projectConfigPath: '.mcp.json',
    stdioConfig,
    httpConfig,
    cliCommands: {
      addStdio: `claude mcp add -s user ${serverName}${envFlag('-e')} -- ${quoteArg(execPath)} ${quoteArg(binPath)} --stdio --client claude-code`,
      addHttp: `claude mcp add -s user --transport http ${serverName} ${httpUrl} --header 'Authorization: Bearer \${SLIDEBETA_MCP_TOKEN}'`,
      list: 'claude mcp list',
      get: `claude mcp get ${serverName}`,
      remove: `claude mcp remove -s user ${serverName}`
    }
  };
}

export function mergeClaudeMcpJson(existingRaw, transport = 'stdio', opts = {}) {
  const existing = readSettings(existingRaw);
  const next = { ...existing, mcpServers: { ...(existing.mcpServers || {}) } };
  const built = buildClaudeCodeConfig(opts);
  const key = opts.serverName || 'presentation-app';
  next.mcpServers[key] = transport === 'http' ? built.httpConfig.mcpServers[key] : built.stdioConfig.mcpServers[key];
  return JSON.stringify(next, null, 2) + '\n';
}

/* =========================================================================
 * 2. OPENAI CODEX PROFILE (~/.codex/config.toml SAFE MERGE & `codex mcp`)
 * ========================================================================= */
function tomlEscape(s) {
  return String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

export function buildCodexConfig(opts = {}) {
  const { execPath, binPath, httpUrl } = resolveEnvironmentPaths(opts);
  const sectionName = opts.sectionName || 'presentation_app';

  const stdioToml =
    `[mcp_servers.${sectionName}]\n` +
    `command = "${tomlEscape(execPath)}"\n` +
    `args = ["${tomlEscape(binPath)}", "--stdio", "--client", "codex", "--tools", "core"]\n` +
    (NODE_ENV ? 'env = { ELECTRON_RUN_AS_NODE = "1" }\n' : '');

  const httpToml =
    `[mcp_servers.${sectionName}]\n` +
    `url = "${tomlEscape(httpUrl)}"\n` +
    `bearer_token_env_var = "SLIDEBETA_MCP_TOKEN"\n`;

  return {
    agent: 'codex',
    displayName: 'OpenAI Codex',
    configPath: path.join(process.env.CODEX_HOME || path.join(os.homedir(), '.codex'), 'config.toml'),
    stdioToml,
    httpToml,
    cliCommands: {
      addStdio: `codex mcp add ${sectionName}${envFlag('--env')} -- ${quoteArg(execPath)} ${quoteArg(binPath)} --stdio --client codex --tools core`,
      addHttp: `codex mcp add ${sectionName} --url ${httpUrl} --bearer-token-env-var SLIDEBETA_MCP_TOKEN`,
      list: 'codex mcp list',
      get: `codex mcp get ${sectionName}`,
      remove: `codex mcp remove ${sectionName}`
    }
  };
}

/**
 * Safely merges [mcp_servers.<sectionName>] into existing TOML without clobbering
 * unrelated settings, comments, profiles, or other MCP servers.
 */
export function mergeCodexToml(existingToml, transport = 'stdio', opts = {}) {
  const sectionName = opts.sectionName || 'presentation_app';
  const built = buildCodexConfig({ ...opts, sectionName });
  const block = (transport === 'http' ? built.httpToml : built.stdioToml).trimEnd();
  const src = String(existingToml || '');
  const lines = src.length ? src.replace(/\r\n/g, '\n').split('\n') : [];
  const headerRe = new RegExp(`^\\[mcp_servers\\.${sectionName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\]\\s*(?:#.*)?$`);

  const out = [];
  let skipping = false;
  let replaced = false;
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    if (headerRe.test(ln.trim())) {
      if (!replaced) {
        out.push(block);
        replaced = true;
      }
      skipping = true;
      continue;
    }
    if (skipping && /^\[[^\]]+\]/.test(ln.trim())) {
      skipping = false;
    }
    if (!skipping) out.push(ln);
  }
  if (!replaced) {
    if (out.length && out[out.length - 1].trim() !== '') out.push('');
    out.push(block);
  }
  return out.join('\n').replace(/\n+$/, '\n');
}

export function removeCodexToml(existingToml, sectionName = 'presentation_app') {
  const lines = String(existingToml || '').replace(/\r\n/g, '\n').split('\n');
  const headerRe = new RegExp(`^\\[mcp_servers\\.${sectionName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\]\\s*(?:#.*)?$`);
  const out = [];
  let skipping = false;
  for (const ln of lines) {
    if (headerRe.test(ln.trim())) { skipping = true; continue; }
    if (skipping && /^\[[^\]]+\]/.test(ln.trim())) skipping = false;
    if (!skipping) out.push(ln);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}

/* =========================================================================
 * 3. OPENCODE PROFILE (opencode.json SAFE MERGE & REMOTE MCP)
 * ========================================================================= */
export function buildOpenCodeConfig(opts = {}) {
  const { execPath, binPath, httpUrl } = resolveEnvironmentPaths(opts);
  const key = opts.serverName || 'presentation-app';

  const localConfig = {
    $schema: 'https://opencode.ai/config.json',
    mcp: {
      [key]: {
        type: 'local',
        command: [execPath, binPath, '--stdio', '--client', 'opencode', '--tools', 'core'],
        ...(NODE_ENV ? { environment: NODE_ENV } : {}),
        enabled: true
      }
    }
  };

  const remoteConfig = {
    $schema: 'https://opencode.ai/config.json',
    mcp: {
      [key]: {
        type: 'remote',
        url: httpUrl,
        enabled: true,
        headers: {
          Authorization: 'Bearer {env:SLIDEBETA_MCP_TOKEN}'
        }
      }
    }
  };

  return {
    agent: 'opencode',
    displayName: 'OpenCode',
    projectConfigPath: 'opencode.json',
    localConfig,
    remoteConfig,
    cliCommands: {
      list: 'opencode mcp list',
      add: 'opencode mcp add presentation-app'
    }
  };
}

export function mergeOpenCodeJson(existingRaw, transport = 'stdio', opts = {}) {
  const existing = readSettings(existingRaw);
  const built = buildOpenCodeConfig(opts);
  const key = opts.serverName || 'presentation-app';
  const entry = transport === 'http' ? built.remoteConfig.mcp[key] : built.localConfig.mcp[key];
  const next = {
    $schema: existing.$schema || 'https://opencode.ai/config.json',
    ...existing,
    mcp: {
      ...(existing.mcp || {}),
      [key]: entry
    }
  };
  return JSON.stringify(next, null, 2) + '\n';
}

/* =========================================================================
 * 4. UNIFIED INTEGRATIONS REGISTRY PAYLOAD
 * ========================================================================= */
export function buildAllIntegrationConfigs(opts = {}) {
  const env = resolveEnvironmentPaths(opts);
  const claude = buildClaudeCodeConfig(opts);
  const codex = buildCodexConfig(opts);
  const opencode = buildOpenCodeConfig(opts);

  return {
    environment: {
      nodeExecutable: env.execPath,
      mcpServerEntry: env.binPath,
      httpEndpoint: env.httpUrl
    },
    profiles: {
      'claude-code': claude,
      codex,
      opencode,
      custom: {
        agent: 'custom',
        displayName: 'Custom MCP Client',
        stdio: { command: env.execPath, args: [env.binPath, '--stdio', '--client', 'custom'], ...(NODE_ENV ? { env: NODE_ENV } : {}) },
        http: { url: env.httpUrl, headers: { Authorization: 'Bearer <YOUR_TOKEN>' } }
      }
    }
  };
}

/* Where each agent reads its settings: for every project ("user") or for one folder ("project"). */
export function configTarget(agentId, scope, folder) {
  const user = scope === 'user', dir = folder && path.isAbsolute(folder) ? folder : path.resolve(DEFAULT_BIN_PATH, '..', '..', '..');
  if (agentId === 'claude-code') return { path: user ? path.join(os.homedir(), '.claude.json') : path.join(dir, '.mcp.json'), merge: mergeClaudeMcpJson };
  if (agentId === 'codex') return { path: user ? buildCodexConfig().configPath : path.join(dir, '.codex', 'config.toml'), merge: mergeCodexToml };
  if (agentId === 'opencode') {
    const base = user ? path.join(process.env.XDG_CONFIG_HOME || path.join(os.homedir(), '.config'), 'opencode') : dir;
    const jsonc = path.join(base, 'opencode.jsonc');
    return { path: fs.existsSync(jsonc) ? jsonc : path.join(base, 'opencode.json'), merge: mergeOpenCodeJson };
  }
  return null;
}

/* Agent settings are the user's own file: a damaged or commented one is never rewritten. */
function readSettings(raw) {
  if (!raw || !raw.trim()) return {};
  const r = deckJson.parse(raw);
  if (!r.ok) throw new Error(`The settings file is not valid JSON (line ${r.error.line}: ${r.error.message}), so it was left alone`);
  if (r.relaxed) throw new Error('The settings file has comments that would be lost, so it was left alone. Copy the settings in by hand');
  return r.value;
}

/* Keeps a copy of the previous file beside it, and its permissions. */
export function safeWriteMergedConfigFile(targetPath, contentStr) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const real = fs.existsSync(targetPath) ? fs.realpathSync(targetPath) : targetPath;
  let mode = 0o600, backup = null;
  if (fs.existsSync(real)) {
    mode = fs.statSync(real).mode & 0o777;
    if (fs.readFileSync(real, 'utf8') === contentStr) return { written: false, unchanged: true, path: targetPath, bytes: Buffer.byteLength(contentStr) };
    backup = `${real}.before-slidebeta`;
    if (!fs.existsSync(backup)) fs.copyFileSync(real, backup);
  }
  const tmp = `${real}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, contentStr, { encoding: 'utf8', mode });
  fs.renameSync(tmp, real);
  return { written: true, path: targetPath, backup, bytes: Buffer.byteLength(contentStr) };
}
