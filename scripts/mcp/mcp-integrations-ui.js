/* SlideBeta v0.0.1 MCP Connection Manager & Live Bridge UI ("AI AGENT INTEGRATIONS") */
(function () {
  'use strict';
  if (window.sfMcpBridge) return;

  const q = (s, r) => (r || document).querySelector(s);
  const qa = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const BASE_URL_KEY = 'sf-mcp-gateway-url';
  const defaultBaseUrl = () => {
    try {
      const saved = localStorage.getItem(BASE_URL_KEY);
      if (saved) return saved.replace(/\/+$/, '');
    } catch (_) {}
    if (location.protocol === 'http:' && (location.hostname === '127.0.0.1' || location.hostname === 'localhost') && location.port) {
      return location.origin;
    }
    return 'http://127.0.0.1:4318';
  };

  let gatewayUrl = defaultBaseUrl();
  let lastStatus = null;
  let lastError = null;
  let connState = 'Disconnected'; // 'Connecting' | 'Connected' | 'Disconnected' | 'Error'
  let sse = null;
  let liveSyncEnabled = false;
  let lastSyncRev = 0;
  let activeConfigTab = 'claude-code';
  let activeTransportTab = 'stdio';
  let lastCreatedTokenPlain = null;
  let lastBanner = null; // { kind: 'ok'|'err'|'info', text: string }

  function setGatewayUrl(url) {
    const clean = String(url || '').trim().replace(/\/+$/, '');
    if (!/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(clean)) {
      throw new Error('MCP Gateway URL must be http://127.0.0.1:<port> or http://localhost:<port>');
    }
    gatewayUrl = clean;
    try { localStorage.setItem(BASE_URL_KEY, clean); } catch (_) {}
    return gatewayUrl;
  }

  async function apiJson(pathStr, opts = {}) {
    const res = await fetch(gatewayUrl + pathStr, {
      method: opts.method || 'GET',
      headers: Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {}),
      body: opts.body != null ? JSON.stringify(opts.body) : undefined
    });
    const text = await res.text();
    let data = {};
    try { data = JSON.parse(text); } catch (_) { data = { raw: text }; }
    if (!res.ok) throw new Error(data.message || data.error || ('HTTP ' + res.status));
    return data;
  }

  async function refreshStatus() {
    connState = 'Connecting';
    updateButtonBadge();
    try {
      const data = await apiJson('/api/mcp/status');
      lastStatus = data;
      lastError = null;
      connState = 'Connected';
      lastSyncRev = data.activeDeck?.revision || lastSyncRev;
      updateButtonBadge();
      return data;
    } catch (err) {
      connState = 'Disconnected';
      lastError = err.message;
      updateButtonBadge();
      return null;
    }
  }

  function startEventStream() {
    if (sse) { try { sse.close(); } catch (_) {} sse = null; }
    if (typeof EventSource !== 'function') return false;
    sse = new EventSource(gatewayUrl + '/api/mcp/bridge/events');
    sse.addEventListener('deck_updated', (ev) => {
      try {
        const msg = JSON.parse(ev.data || '{}');
        if (msg.revision && msg.revision !== lastSyncRev && msg.deck && window.sfAppServices) {
          lastSyncRev = msg.revision;
          liveSyncEnabled = true;
          window.sfAppServices.applyDeckState(msg.deck, true);
          repaintOpenModal();
        }
      } catch (_) {}
    });
    sse.addEventListener('status', () => { refreshStatus().then(repaintOpenModal); });
    sse.onerror = () => {
      if (connState === 'Connected') {
        connState = 'Disconnected';
        updateButtonBadge();
      }
    };
    liveSyncEnabled = true;
    return true;
  }

  function stopEventStream() {
    if (sse) { try { sse.close(); } catch (_) {} sse = null; }
    liveSyncEnabled = false;
  }

  async function pushDeckToGateway() {
    if (connState !== 'Connected' || !window.sfAppServices) return null;
    const snap = window.sfAppServices.getDeckSnapshot();
    const res = await apiJson('/api/mcp/bridge/deck', { method: 'POST', body: { deck: snap } });
    if (res.revision) lastSyncRev = res.revision;
    return res;
  }

  async function pullDeckFromGateway() {
    if (!window.sfAppServices) return null;
    const res = await apiJson('/api/mcp/bridge/deck');
    if (res.deck) {
      lastSyncRev = res.revision || lastSyncRev;
      window.sfAppServices.applyDeckState(res.deck, true);
    }
    return res;
  }

  async function runConnectionTest(agentId, transportKind) {
    const res = await apiJson('/api/mcp/test', {
      method: 'POST',
      body: { agent: agentId, transport: transportKind || 'http' }
    });
    await refreshStatus();
    return res;
  }

  // Hook commit() safely to push live edits when Gateway Live Bridge is enabled
  const origCommit = window.commit;
  if (typeof origCommit === 'function' && !origCommit.__sfMcpBridge) {
    let pushTimer = 0;
    window.commit = function () {
      const r = origCommit.apply(this, arguments);
      if (liveSyncEnabled && connState === 'Connected') {
        clearTimeout(pushTimer);
        pushTimer = setTimeout(() => { pushDeckToGateway().catch(() => {}); }, 250);
      }
      return r;
    };
    window.commit.__sfMcpBridge = 1;
  }

  function statusColor(st) {
    if (st === 'Connected') return '#10b981';
    if (st === 'Connecting') return '#38bdf8';
    if (st === 'Authentication Required') return '#f59e0b';
    if (st === 'Error') return '#ef4444';
    return '#94a3b8';
  }

  function updateButtonBadge() {
    const btn = q('#sfv_mcp_btn');
    if (!btn) return;
    btn.textContent = connState === 'Connected' ? '🔌 MCP Live' : '🔌 MCP Agents';
    btn.style.borderColor = connState === 'Connected' ? '#10b981' : '';
  }

  function configPreviewFor(statusObj, agentId, transportKind) {
    const cfgs = statusObj && statusObj.configs && statusObj.configs.profiles;
    if (!cfgs) return { code: 'Start local MCP HTTP server:\n  node mcp-server/src/bin.js --http', cli: '' };
    const p = cfgs[agentId];
    if (!p) return { code: '', cli: '' };
    if (agentId === 'claude-code') {
      return {
        code: JSON.stringify(transportKind === 'http' ? p.httpConfig : p.stdioConfig, null, 2),
        cli: (transportKind === 'http' ? p.cliCommands.addHttp : p.cliCommands.addStdio) + '\n' + p.cliCommands.list
      };
    }
    if (agentId === 'codex') {
      return {
        code: transportKind === 'http' ? p.httpToml : p.stdioToml,
        cli: (transportKind === 'http' ? p.cliCommands.addHttp : p.cliCommands.addStdio) + '\n' + p.cliCommands.list
      };
    }
    if (agentId === 'opencode') {
      return {
        code: JSON.stringify(transportKind === 'http' ? p.remoteConfig : p.localConfig, null, 2),
        cli: p.cliCommands.add + '\n' + p.cliCommands.list
      };
    }
    return {
      code: JSON.stringify(transportKind === 'http' ? p.http : p.stdio, null, 2),
      cli: ''
    };
  }

  function repaintOpenModal() {
    const dlg = q('#sf_mcp_dlg');
    if (dlg && dlg.open) renderDialogContent(dlg);
  }

  function renderDialogContent(dlg) {
    const st = lastStatus;
    const isUp = connState === 'Connected' && !!st;
    const ints = (st && st.integrations) || {
      'claude-code': { id: 'claude-code', name: 'Claude Code', enabled: true, status: 'Disconnected', transport: 'STDIO / Streamable HTTP', lastConnectedAt: null, lastError: lastError || null, toolsCount: 0 },
      codex: { id: 'codex', name: 'OpenAI Codex', enabled: true, status: 'Disconnected', transport: 'STDIO / Streamable HTTP', lastConnectedAt: null, lastError: lastError || null, toolsCount: 0 },
      opencode: { id: 'opencode', name: 'OpenCode', enabled: true, status: 'Disconnected', transport: 'STDIO / Streamable HTTP', lastConnectedAt: null, lastError: lastError || null, toolsCount: 0 },
      custom: { id: 'custom', name: 'Custom MCP Client', enabled: true, status: 'Disconnected', transport: 'Streamable HTTP', lastConnectedAt: null, lastError: lastError || null, toolsCount: 0 }
    };

    const cardsHtml = ['claude-code', 'codex', 'opencode', 'custom'].map((id) => {
      const card = ints[id] || { id, name: id, status: 'Not Configured' };
      const effectiveStatus = !card.enabled ? 'Disconnected' : (!isUp && card.status === 'Connected' ? 'Disconnected' : (card.status || 'Not Configured'));
      const col = statusColor(effectiveStatus);
      const addr = id === 'custom' ? (st?.httpUrl || gatewayUrl + '/mcp') : `${st?.httpUrl || gatewayUrl + '/mcp'} · STDIO`;
      return `
        <div style="border:1px solid #1e293b;border-radius:10px;padding:10px;background:#0b1220;display:flex;flex-direction:column;gap:6px">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
            <b style="font-size:13px">${esc(card.name)}</b>
            <span style="padding:2px 8px;border-radius:99px;font-size:11px;font-weight:600;background:${col}22;color:${col}">${esc(effectiveStatus)}</span>
          </div>
          <div style="font-size:11px;opacity:.78">
            <div>Transport: <code>${esc(card.transport || 'STDIO / HTTP')}</code></div>
            <div>Endpoint: <code>${esc(addr)}</code></div>
            <div>Auth: <b>${isUp ? (st.requireHttpAuth ? 'Bearer Token Required' : 'Local No-Auth') : 'Local Daemon Offline'}</b> · Tools: <b>${isUp ? (card.toolsCount || st.toolsCount) : 0}</b></div>
            <div>Last Connected: ${card.lastConnectedAt ? esc(new Date(card.lastConnectedAt).toLocaleTimeString()) : 'Never'}</div>
            ${card.lastError ? `<div style="color:#fca5a5">Error: ${esc(card.lastError)}</div>` : ''}
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:2px">
            <button type="button" class="btn sf-mcp-cfg" data-id="${esc(id)}" style="font-size:11px;padding:3px 7px">Configure</button>
            <button type="button" class="btn p sf-mcp-test" data-id="${esc(id)}" ${isUp && card.enabled ? '' : 'disabled'} style="font-size:11px;padding:3px 7px">Test Connection</button>
            <button type="button" class="btn sf-mcp-tog" data-id="${esc(id)}" data-en="${card.enabled ? '1' : '0'}" ${isUp ? '' : 'disabled'} style="font-size:11px;padding:3px 7px">${card.enabled ? 'Disable' : 'Enable'}</button>
            <button type="button" class="btn sf-mcp-disc" data-id="${esc(id)}" ${isUp ? '' : 'disabled'} style="font-size:11px;padding:3px 7px">Disconnect</button>
          </div>
        </div>`;
    }).join('');

    const prev = configPreviewFor(st, activeConfigTab, activeTransportTab);
    const tokensHtml = (st && st.tokens ? st.tokens : []).slice(-4).map((t) =>
      `<div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;padding:4px 0;border-bottom:1px solid #1e293b">
        <span><b>${esc(t.label)}</b> <code>${esc(t.preview)}</code> (${esc(t.client)}) · ${t.active ? '<span style="color:#10b981">Active</span>' : '<span style="color:#ef4444">Revoked</span>'}</span>
        ${t.active ? `<button type="button" class="btn sf-mcp-rev" data-tid="${esc(t.id)}" style="font-size:10px;padding:2px 6px">Revoke</button>` : ''}
      </div>`
    ).join('') || '<div style="font-size:11px;opacity:.7">Connect to the MCP Gateway to manage Bearer tokens.</div>';

    dlg.innerHTML =
      `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <div>
          <h3 style="margin:0;font-size:16px">AI AGENT INTEGRATIONS — SlideBeta MCP v0.0.1</h3>
          <div style="font-size:12px;opacity:.8">Gateway: <code>${esc(gatewayUrl)}</code> · Status: <b style="color:${statusColor(connState)}">${esc(connState)}</b>${isUp ? ` · <b>${st.toolsCount}</b> Tools · <b>${st.resourcesCount}</b> Resources · <b>${st.promptsCount}</b> Prompts` : ''}${isUp && st.health ? ` · Health: <b style="color:${st.health.score >= 80 ? '#10b981' : (st.health.score >= 60 ? '#f59e0b' : '#ef4444')}">${st.health.score}/100 (${esc(st.health.grade)})</b>` : ''}</div>
        </div>
        <button type="button" class="btn" id="sf_mcp_close">Close</button>
      </div>` +
      `<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:8px;border-radius:8px;background:#1e293b55;margin-bottom:10px">
        <input type="text" id="sf_mcp_url" value="${esc(gatewayUrl)}" aria-label="MCP Gateway URL" style="width:210px;padding:4px 8px;border-radius:6px;border:1px solid #334155;background:#0f172a;color:#f8fafc;font-size:12px">
        <button type="button" class="btn p" id="sf_mcp_conn">${isUp ? '↻ Refresh' : '⚡ Connect Gateway'}</button>
        <button type="button" class="btn" id="sf_mcp_push" ${isUp ? '' : 'disabled'}>↑ Sync Deck → MCP</button>
        <button type="button" class="btn" id="sf_mcp_pull" ${isUp ? '' : 'disabled'}>↓ Pull MCP → Editor</button>
        <button type="button" class="btn" id="sf_mcp_undo" ${isUp && st?.history?.canUndo ? '' : 'disabled'} title="Undo last MCP agent change">↶ Undo (${st?.history?.undoCount || 0})</button>
        <button type="button" class="btn" id="sf_mcp_redo" ${isUp && st?.history?.canRedo ? '' : 'disabled'} title="Redo last undone MCP change">↷ Redo</button>
        <label style="font-size:11px;display:inline-flex;align-items:center;gap:4px"><input type="checkbox" id="sf_mcp_live" ${liveSyncEnabled ? 'checked' : ''} ${isUp ? '' : 'disabled'}> Auto-sync SSE</label>
      </div>` +
      (!isUp ? `<div style="padding:8px 10px;border-radius:8px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.35);font-size:12px;margin-bottom:10px">Local MCP Gateway is currently disconnected. Start it from the workspace directory:<br><code>node mcp-server/src/bin.js --http</code> (HTTP + Streamable MCP) or register <code>--stdio</code> in Claude Code / Codex / OpenCode.</div>` : '') +
      `<div id="sf_mcp_test_out" style="display:${lastBanner ? 'block' : 'none'};background:${lastBanner ? (lastBanner.kind === 'err' ? 'rgba(239,68,68,0.14)' : (lastBanner.kind === 'info' ? 'rgba(56,189,248,0.14)' : 'rgba(16,185,129,0.14)')) : 'transparent'};color:${lastBanner ? (lastBanner.kind === 'err' ? '#fca5a5' : (lastBanner.kind === 'info' ? '#bae6fd' : '#6ee7b7')) : 'inherit'};padding:7px 10px;border-radius:8px;font-size:12px;margin-bottom:10px">${lastBanner ? esc(lastBanner.text) : ''}</div>` +
      `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">${cardsHtml}</div>` +
      `<div style="margin-top:12px;border:1px solid #1e293b;border-radius:10px;padding:10px;background:#0b1220">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:6px">
          <b>Configuration & CLI Setup — ${esc(activeConfigTab)}</b>
          <div style="display:flex;gap:5px">
            <select id="sf_mcp_tr_sel" class="btn" style="font-size:11px;padding:2px 6px"><option value="stdio"${activeTransportTab === 'stdio' ? ' selected' : ''}>STDIO (Local Process)</option><option value="http"${activeTransportTab === 'http' ? ' selected' : ''}>Streamable HTTP</option></select>
            <button type="button" class="btn" id="sf_mcp_copy_cfg" style="font-size:11px;padding:2px 8px">Copy Config</button>
            <button type="button" class="btn p" id="sf_mcp_write_cfg" ${isUp && activeConfigTab !== 'custom' ? '' : 'disabled'} style="font-size:11px;padding:2px 8px">Safe Merge Config File</button>
          </div>
        </div>
        <pre id="sf_mcp_cfg_code" style="margin:0;padding:8px;border-radius:6px;background:#020617;color:#e2e8f0;font:11px/1.4 monospace;max-height:140px;overflow:auto">${esc(prev.code)}</pre>
        ${prev.cli ? `<div style="margin-top:6px;font-size:11px;opacity:.85">CLI setup: <code>${esc(prev.cli.split('\n')[0])}</code></div>` : ''}
      </div>` +
      `<div style="margin-top:10px;display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <div style="border:1px solid #1e293b;border-radius:10px;padding:10px;background:#0b1220">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
            <b style="font-size:12px">Security Policy & Tokens</b>
            <button type="button" class="btn" id="sf_mcp_mint" ${isUp ? '' : 'disabled'} style="font-size:11px;padding:2px 7px">+ Mint Token</button>
          </div>
          <label style="font-size:11px;display:flex;align-items:center;gap:6px;margin-bottom:6px">Destructive Policy:
            <select id="sf_mcp_dpol" class="btn" ${isUp ? '' : 'disabled'} style="font-size:11px;padding:2px 6px">
              <option value="confirm_param"${st?.destructivePolicy === 'confirm_param' ? ' selected' : ''}>Require confirm: true</option>
              <option value="allow"${st?.destructivePolicy === 'allow' ? ' selected' : ''}>Allow Authorized</option>
              <option value="deny"${st?.destructivePolicy === 'deny' ? ' selected' : ''}>Deny All Deletes</option>
            </select>
          </label>
          <div style="display:flex;gap:6px;flex-wrap:wrap;font-size:10.5px;margin-bottom:6px;opacity:.9" id="sf_mcp_scopes">
            <label><input type="checkbox" value="READ" checked> READ</label>
            <label><input type="checkbox" value="EDIT" checked> EDIT</label>
            <label><input type="checkbox" value="CREATE" checked> CREATE</label>
            <label><input type="checkbox" value="EXPORT" checked> EXPORT</label>
            <label><input type="checkbox" value="DELETE"> DELETE</label>
          </div>
          ${lastCreatedTokenPlain ? `<div style="padding:5px;border-radius:6px;background:#064e3b;color:#a7f3d0;font-size:11px;margin-bottom:6px;word-break:break-all">New Token (copy now): <code>${esc(lastCreatedTokenPlain)}</code></div>` : ''}
          ${tokensHtml}
        </div>
        <div style="border:1px solid #1e293b;border-radius:10px;padding:10px;background:#0b1220">
          <b style="font-size:12px">Recent Gateway Audit Log</b>
          <div style="max-height:110px;overflow:auto;margin-top:6px;font:11px/1.35 monospace;opacity:.85">
            ${(st && st.auditRecent ? st.auditRecent.slice(0, 12) : []).map((a) => `<div>${esc((a.ts || '').slice(11, 19))} ${esc(a.event || '')} ${esc(a.tool || a.clientProfile || a.client || '')}</div>`).join('') || 'No audit events yet.'}
          </div>
        </div>
      </div>`;

    q('#sf_mcp_close', dlg).onclick = () => dlg.close();
    q('#sf_mcp_conn', dlg).onclick = async () => {
      try {
        setGatewayUrl(q('#sf_mcp_url', dlg).value);
        await refreshStatus();
        renderDialogContent(dlg);
      } catch (err) {
        alert(err.message);
      }
    };
    q('#sf_mcp_push', dlg).onclick = async () => {
      try {
        const res = await pushDeckToGateway();
        lastBanner = { kind: 'ok', text: 'Synced active editor deck to MCP Gateway (revision ' + res.revision + ').' };
        renderDialogContent(dlg);
      } catch (e) { lastBanner = { kind: 'err', text: e.message }; renderDialogContent(dlg); }
    };
    q('#sf_mcp_pull', dlg).onclick = async () => {
      try {
        const res = await pullDeckFromGateway();
        lastBanner = { kind: 'info', text: 'Pulled deck from MCP Gateway (revision ' + res.revision + ').' };
        renderDialogContent(dlg);
      } catch (e) { lastBanner = { kind: 'err', text: e.message }; renderDialogContent(dlg); }
    };
    const liveChk = q('#sf_mcp_live', dlg);
    if (liveChk) {
      liveChk.onchange = () => {
        if (liveChk.checked) startEventStream();
        else stopEventStream();
      };
    }
    q('#sf_mcp_tr_sel', dlg).onchange = (e) => { activeTransportTab = e.target.value; renderDialogContent(dlg); };
    q('#sf_mcp_copy_cfg', dlg).onclick = () => {
      const txt = q('#sf_mcp_cfg_code', dlg).textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(() => {});
    };
    q('#sf_mcp_write_cfg', dlg).onclick = async () => {
      try {
        const res = await apiJson(`/api/mcp/integrations/${activeConfigTab}/write-config`, {
          method: 'POST',
          body: { transport: activeTransportTab }
        });
        lastBanner = { kind: 'ok', text: `Safely merged configuration into ${res.path}` };
        renderDialogContent(dlg);
      } catch (e) { lastBanner = { kind: 'err', text: e.message }; renderDialogContent(dlg); }
    };

    qa('.sf-mcp-cfg', dlg).forEach((b) => {
      b.onclick = () => { activeConfigTab = b.getAttribute('data-id'); renderDialogContent(dlg); };
    });
    qa('.sf-mcp-test', dlg).forEach((b) => {
      b.onclick = async () => {
        const id = b.getAttribute('data-id');
        b.disabled = true;
        b.textContent = 'Testing…';
        try {
          const r = await runConnectionTest(id, activeTransportTab);
          lastBanner = { kind: 'ok', text: `${id} (${r.transport.toUpperCase()}): Handshake OK in ${r.latencyMs}ms · ${r.toolsCount} tools · ${r.resourcesCount} resources · ${r.promptsCount} prompts` };
        } catch (err) {
          lastBanner = { kind: 'err', text: `${id} test failed: ${err.message}` };
        }
        renderDialogContent(dlg);
      };
    });
    qa('.sf-mcp-tog', dlg).forEach((b) => {
      b.onclick = async () => {
        const id = b.getAttribute('data-id');
        const act = b.getAttribute('data-en') === '1' ? 'disable' : 'enable';
        await apiJson(`/api/mcp/integrations/${id}/${act}`, { method: 'POST' });
        await refreshStatus();
        renderDialogContent(dlg);
      };
    });
    qa('.sf-mcp-disc', dlg).forEach((b) => {
      b.onclick = async () => {
        const id = b.getAttribute('data-id');
        await apiJson(`/api/mcp/integrations/${id}/disconnect`, { method: 'POST' });
        await refreshStatus();
        renderDialogContent(dlg);
      };
    });
    const mintBtn = q('#sf_mcp_mint', dlg);
    if (mintBtn) {
      mintBtn.onclick = async () => {
        const scopes = qa('#sf_mcp_scopes input:checked', dlg).map((c) => c.value);
        const res = await apiJson('/api/mcp/tokens', { method: 'POST', body: { label: `UI Token (${activeConfigTab})`, client: activeConfigTab, scopes: scopes.length ? scopes : ['READ'] } });
        lastCreatedTokenPlain = res.token;
        await refreshStatus();
        renderDialogContent(dlg);
      };
    }
    const undoBtn = q('#sf_mcp_undo', dlg);
    if (undoBtn) {
      undoBtn.onclick = async () => {
        const res = await apiJson('/api/mcp/undo', { method: 'POST' });
        lastBanner = { kind: 'info', text: res.undone ? `Undid MCP change (restored rev ${res.restoredRevision}).` : 'Nothing to undo.' };
        if (res.undone && liveSyncEnabled) await pullDeckFromGateway().catch(() => {});
        await refreshStatus();
        renderDialogContent(dlg);
      };
    }
    const redoBtn = q('#sf_mcp_redo', dlg);
    if (redoBtn) {
      redoBtn.onclick = async () => {
        const res = await apiJson('/api/mcp/redo', { method: 'POST' });
        lastBanner = { kind: 'info', text: res.redone ? `Redid MCP change (restored rev ${res.restoredRevision}).` : 'Nothing to redo.' };
        if (res.redone && liveSyncEnabled) await pullDeckFromGateway().catch(() => {});
        await refreshStatus();
        renderDialogContent(dlg);
      };
    }
    const dpolSel = q('#sf_mcp_dpol', dlg);
    if (dpolSel) {
      dpolSel.onchange = async () => {
        await apiJson('/api/mcp/policy', { method: 'POST', body: { destructivePolicy: dpolSel.value } });
        await refreshStatus();
        renderDialogContent(dlg);
      };
    }
    qa('.sf-mcp-rev', dlg).forEach((b) => {
      b.onclick = async () => {
        await apiJson(`/api/mcp/tokens/${b.getAttribute('data-tid')}`, { method: 'DELETE' });
        await refreshStatus();
        renderDialogContent(dlg);
      };
    });
  }

  function openDialog() {
    let dlg = q('#sf_mcp_dlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'sf_mcp_dlg';
      dlg.style.cssText = 'max-width:860px;width:94vw;border-radius:14px;border:1px solid #334155;background:#0f172a;color:#f1f5f9;padding:18px;box-shadow:0 24px 64px rgba(0,0,0,.6);font:13px/1.45 system-ui,sans-serif';
      document.body.appendChild(dlg);
    }
    renderDialogContent(dlg);
    if (typeof dlg.showModal === 'function' && !dlg.open) dlg.showModal();
    else dlg.setAttribute('open', '');
    refreshStatus().then(() => repaintOpenModal());
  }

  function wireUI() {
    const tools = q('#tools');
    if (tools && !q('#sfv_mcp_btn')) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn';
      b.id = 'sfv_mcp_btn';
      b.textContent = '🔌 MCP Agents';
      b.title = 'AI Agent Integrations: Claude Code, OpenAI Codex, OpenCode & Streamable HTTP MCP Gateway';
      b.onclick = openDialog;
      tools.appendChild(b);
    }
    try {
      const rb = window.sfRibbon;
      if (rb && rb.tabs) {
        ['Review', 'File'].forEach((tName) => {
          const grp = rb.tabs[tName] && rb.tabs[tName][0];
          if (grp && grp[1].indexOf('#sfv_mcp_btn') < 0) grp[1].push('#sfv_mcp_btn');
        });
        if (typeof rb.render === 'function') rb.render();
      }
    } catch (_) {}
    updateButtonBadge();

    // Only auto-connect without error spam if explicitly served from MCP HTTP daemon port or opt-in
    if (location.protocol === 'http:' && location.port === '4318') {
      refreshStatus().then((st) => { if (st) startEventStream(); });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireUI);
  else setTimeout(wireUI, 0);

  window.sfMcpBridge = {
    open: openDialog,
    getGatewayUrl: () => gatewayUrl,
    setGatewayUrl,
    getStatus: () => ({ state: connState, lastStatus, lastError, liveSyncEnabled }),
    connect: async (url) => {
      if (url) setGatewayUrl(url);
      const st = await refreshStatus();
      if (st) startEventStream();
      return st;
    },
    disconnect: () => {
      stopEventStream();
      connState = 'Disconnected';
      updateButtonBadge();
    },
    refreshStatus,
    pushDeck: pushDeckToGateway,
    pullDeck: pullDeckFromGateway,
    testIntegration: runConnectionTest
  };
})();
