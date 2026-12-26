import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_BIN_PATH = path.resolve(__dirname, '..', 'bin.js');

export function resolveEnvironmentPaths(opts = {}) {
  const execPath = opts.nodePath || process.execPath;
  const binPath = opts.binPath || DEFAULT_BIN_PATH;
  const httpUrl = opts.httpUrl || `http://127.0.0.1:${opts.port || 4318}/mcp`;
  return { execPath, binPath, httpUrl, homeDir: os.homedir() };
}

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
        args: [binPath, '--stdio', '--client', 'claude-code']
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
      addStdio: `claude mcp add -s project ${serverName} -- ${quoteArg(execPath)} ${quoteArg(binPath)} --stdio --client claude-code`,
      addHttp: `claude mcp add -s project --transport http ${serverName} ${httpUrl} --header "Authorization: Bearer %SLIDEBETA_MCP_TOKEN%"`,
      list: 'claude mcp list',
      get: `claude mcp get ${serverName}`,
      remove: `claude mcp remove -s project ${serverName}`
    }
  };
}

export function mergeClaudeMcpJson(existingRaw, transport = 'stdio', opts = {}) {
  const existing = existingRaw && existingRaw.trim() ? JSON.parse(existingRaw) : {};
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
    `args = ["${tomlEscape(binPath)}", "--stdio", "--client", "codex"]\n`;

  const httpToml =
    `[mcp_servers.${sectionName}]\n` +
    `url = "${tomlEscape(httpUrl)}"\n` +
    `bearer_token_env_var = "SLIDEBETA_MCP_TOKEN"\n`;

  return {
    agent: 'codex',
    displayName: 'OpenAI Codex',
    configPath: path.join(os.homedir(), '.codex', 'config.toml'),
    stdioToml,
    httpToml,
    cliCommands: {
      addStdio: `codex mcp add ${sectionName} -- ${quoteArg(execPath)} ${quoteArg(binPath)} --stdio --client codex`,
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
        command: [execPath, binPath, '--stdio', '--client', 'opencode'],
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
  const existing = existingRaw && existingRaw.trim() ? JSON.parse(existingRaw) : {};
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
        stdio: { command: env.execPath, args: [env.binPath, '--stdio', '--client', 'custom'] },
        http: { url: env.httpUrl, headers: { Authorization: 'Bearer <YOUR_TOKEN>' } }
      }
    }
  };
}

export function safeWriteMergedConfigFile(targetPath, contentStr) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const tmp = `${targetPath}.tmp`;
  fs.writeFileSync(tmp, contentStr, 'utf8');
  fs.renameSync(tmp, targetPath);
  return { written: true, path: targetPath, bytes: Buffer.byteLength(contentStr) };
}
