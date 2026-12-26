import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

import { Client } from '../../mcp-server/node_modules/@modelcontextprotocol/sdk/dist/esm/client/index.js';
import { StdioClientTransport } from '../../mcp-server/node_modules/@modelcontextprotocol/sdk/dist/esm/client/stdio.js';
import { StreamableHTTPClientTransport } from '../../mcp-server/node_modules/@modelcontextprotocol/sdk/dist/esm/client/streamableHttp.js';

import {
  mergeClaudeMcpJson,
  mergeCodexToml,
  mergeOpenCodeJson,
  removeCodexToml
} from '../../mcp-server/src/integrations/config-generators.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WORKSPACE_ROOT = path.resolve(__dirname, '../..');
const BIN_PATH = path.resolve(WORKSPACE_ROOT, 'mcp-server/src/bin.js');

const TMP_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'sf-mcp-test-'));
const DATA_DIR = path.join(TMP_ROOT, 'data');
const STATE_DIR = path.join(TMP_ROOT, 'state');

function parseToolJson(res) {
  assert.ok(res && Array.isArray(res.content) && res.content[0]?.text, 'Expected text content in tool result');
  return JSON.parse(res.content[0].text);
}

async function startTempHttpDaemon(port = 0) {
  const proc = spawn(process.execPath, [BIN_PATH, '--http', '--port', String(port)], {
    env: {
      ...process.env,
      SLIDEBETA_MCP_DATA_DIR: DATA_DIR,
      SLIDEBETA_MCP_STATE_DIR: STATE_DIR
    },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  const info = await new Promise((resolve, reject) => {
    let stderr = '';
    const tm = setTimeout(() => reject(new Error('HTTP daemon start timeout: ' + stderr)), 12000);
    proc.stderr.on('data', (d) => {
      stderr += d.toString();
      const m = /http:\/\/127\.0\.0\.1:(\d+)\/mcp/.exec(stderr);
      if (m) {
        clearTimeout(tm);
        resolve({ port: parseInt(m[1], 10), url: m[0] });
      }
    });
    proc.on('exit', (code) => {
      clearTimeout(tm);
      reject(new Error(`Daemon exited early (${code}): ${stderr}`));
    });
  });

  return { proc, ...info };
}

test('1. Config generators & non-destructive safe merges for Claude Code, Codex, and OpenCode', () => {
  const prevClaude = JSON.stringify({ mcpServers: { existing_tool: { command: 'echo', args: ['hi'] } }, other: true });
  const mergedClaude = JSON.parse(mergeClaudeMcpJson(prevClaude, 'stdio'));
  assert.equal(mergedClaude.other, true);
  assert.equal(mergedClaude.mcpServers.existing_tool.command, 'echo');
  assert.equal(mergedClaude.mcpServers['presentation-app'].command, process.execPath);
  assert.ok(mergedClaude.mcpServers['presentation-app'].args.includes('--stdio'));

  const prevToml = 'model = "gpt-5-codex"\n\n[mcp_servers.other_srv]\ncommand = "npx"\n\n[mcp_servers.presentation_app]\ncommand = "old"\n';
  const mergedToml = mergeCodexToml(prevToml, 'http', { port: 4399 });
  assert.ok(mergedToml.includes('model = "gpt-5-codex"'));
  assert.ok(mergedToml.includes('[mcp_servers.other_srv]'));
  assert.ok(!mergedToml.includes('command = "old"'));
  assert.ok(mergedToml.includes('url = "http://127.0.0.1:4399/mcp"'));
  const removedToml = removeCodexToml(mergedToml);
  assert.ok(!removedToml.includes('[mcp_servers.presentation_app]'));
  assert.ok(removedToml.includes('[mcp_servers.other_srv]'));

  const prevOc = JSON.stringify({ theme: 'dark', mcp: { legacy: { type: 'local', command: ['foo'], enabled: true } } });
  const mergedOc = JSON.parse(mergeOpenCodeJson(prevOc, 'stdio'));
  assert.equal(mergedOc.theme, 'dark');
  assert.ok(mergedOc.mcp.legacy);
  assert.equal(mergedOc.mcp['presentation-app'].type, 'local');
  assert.equal(mergedOc.mcp['presentation-app'].enabled, true);
});

test('2. STDIO Transport: Claude Code 15-slide Quantum Computing Workflow + Resources + Prompts + All Tool Discovery', async () => {
  const client = new Client({ name: 'claude-code-integration-test', version: '2.1.235' }, { capabilities: {} });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [BIN_PATH, '--stdio', '--client', 'claude-code'],
    env: {
      ...process.env,
      SLIDEBETA_MCP_DATA_DIR: DATA_DIR,
      SLIDEBETA_MCP_STATE_DIR: STATE_DIR
    }
  });

  await client.connect(transport);

  // Discover all 101 tools, resources, and 9 prompts
  const toolsList = await client.listTools();
  assert.equal(toolsList.tools.length, 101, `Expected 101 tools, got ${toolsList.tools.length}`);
  const resList = await client.listResources();
  assert.ok(resList.resources.length >= 9);
  const tmplList = await client.listResourceTemplates();
  assert.ok(tmplList.resourceTemplates.some((t) => t.uriTemplate.includes('{slide_id}')));
  const promptList = await client.listPrompts();
  assert.equal(promptList.prompts.length, 9);

  // Prompt retrieval check
  const pRes = await client.getPrompt({ name: 'create_academic_presentation', arguments: { topic: 'Quantum Computing', slideCount: '15' } });
  assert.ok(pRes.messages[0].content.text.includes('Quantum Computing'));

  // Workflow: Create 15-slide quantum deck
  const created = parseToolJson(await client.callTool({
    name: 'create_presentation',
    arguments: { name: 'Quantum Computing Brief', theme: 'midnight', operationId: 'cc_init_1' }
  }));
  assert.equal(created.theme, 'midnight');
  assert.equal(created.slideCount, 1);

  for (let i = 2; i <= 15; i++) {
    await client.callTool({
      name: 'create_slide',
      arguments: {
        title: `Quantum Module ${i}`,
        body: `Point A for slide ${i}\nPoint B for slide ${i}`,
        notes: `Presenter talking points for slide ${i}`,
        operationId: `cc_sl_${i}`
      }
    });
  }
  // Verify idempotency retry prevents creating a 16th duplicate slide
  const dupRetry = parseToolJson(await client.callTool({
    name: 'create_slide',
    arguments: { title: 'Quantum Module 15', operationId: 'cc_sl_15' }
  }));
  assert.equal(dupRetry.idempotentReplay, true);

  const info = parseToolJson(await client.callTool({ name: 'get_presentation_info', arguments: {} }));
  assert.equal(info.slideCount, 15);

  // Add aligned diagram shapes + chart + notes + save + export PPTX & PDF
  const sh1 = parseToolJson(await client.callTool({
    name: 'add_shape',
    arguments: { slideRef: 2, shapeType: 'rect', x: 80, y: 150, w: 180, h: 90, fill: '#3b82f6', text: 'Qubit' }
  }));
  const sh2 = parseToolJson(await client.callTool({
    name: 'add_shape',
    arguments: { slideRef: 2, shapeType: 'ellipse', x: 340, y: 190, w: 180, h: 90, fill: '#10b981', text: 'Gate' }
  }));
  await client.callTool({
    name: 'align_objects',
    arguments: { slideRef: 2, objectIds: [sh1.objectId, sh2.objectId], alignment: 'top' }
  });

  const ch = parseToolJson(await client.callTool({
    name: 'create_chart',
    arguments: {
      slideRef: 3,
      chartType: 'bar',
      title: 'Qubit Coherence vs Year',
      labels: ['2022', '2023', '2024', '2025'],
      values: [120, 280, 610, 1150],
      trendline: 'linear',
      yLog: true,
      numberFormat: 'sci'
    }
  }));
  assert.equal(ch.chartType, 'bar');

  // Verify real resource read returns updated 15 slides + outline + notes
  const curRes = await client.readResource({ uri: 'presentation://current/outline' });
  const outlineJson = JSON.parse(curRes.contents[0].text);
  assert.equal(outlineJson.slides.length, 15);

  const pptxRes = parseToolJson(await client.callTool({ name: 'export_to_pptx', arguments: { includeBase64: true } }));
  assert.ok(pptxRes.bytes > 2000 && Buffer.from(pptxRes.dataBase64, 'base64').subarray(0, 2).toString() === 'PK');

  const pdfRes = parseToolJson(await client.callTool({ name: 'export_to_pdf', arguments: { includeBase64: true } }));
  assert.ok(Buffer.from(pdfRes.dataBase64, 'base64').subarray(0, 5).toString() === '%PDF-');

  const saveRes = parseToolJson(await client.callTool({ name: 'save_presentation', arguments: {} }));
  assert.equal(saveRes.saved, true);

  await client.close();
});

test('3. Streamable HTTP Gateway + Security (Auth, Origin, RBAC, Destructive Policy, Codex & OpenCode Concurrent Workflows)', async () => {
  const daemon = await startTempHttpDaemon(0);
  const statusUrl = `http://127.0.0.1:${daemon.port}/api/mcp/status`;

  try {
    // 3a. Origin rejection (DNS rebinding guard)
    const evilOriginRes = await fetch(daemon.url, {
      method: 'POST',
      headers: { Origin: 'https://evil-attacker.example', 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize' })
    });
    assert.equal(evilOriginRes.status, 403);

    // 3b. Missing Bearer token -> 401
    const unauthRes = await fetch(daemon.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize' })
    });
    assert.equal(unauthRes.status, 401);

    // Mint scoped tokens via Gateway Control API (Codex full edit + ReadOnly test token)
    const tokFull = await (await fetch(`http://127.0.0.1:${daemon.port}/api/mcp/tokens`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label: 'Codex Session', client: 'codex' })
    })).json();
    const tokReadOnly = await (await fetch(`http://127.0.0.1:${daemon.port}/api/mcp/tokens`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label: 'Read Only Probe', client: 'custom', scopes: ['READ'] })
    })).json();

    // 3c. Codex HTTP Client Workflow (Inspect + Format Text + Move Object + Table + Save)
    const codexClient = new Client({ name: 'openai-codex-cli', version: '0.147.0' }, { capabilities: {} });
    const codexTx = new StreamableHTTPClientTransport(new URL(daemon.url), {
      requestInit: { headers: { Authorization: `Bearer ${tokFull.token}` } }
    });
    await codexClient.connect(codexTx);

    // Verify READ-only token is blocked from mutating tools simultaneously
    const roClient = new Client({ name: 'opencode-ro-probe', version: '1.18.19' }, { capabilities: {} });
    const roTx = new StreamableHTTPClientTransport(new URL(daemon.url), {
      requestInit: { headers: { Authorization: `Bearer ${tokReadOnly.token}` } }
    });
    await roClient.connect(roTx);
    const forbiddenCall = await roClient.callTool({ name: 'create_slide', arguments: { title: 'Blocked' } });
    assert.equal(forbiddenCall.isError, true);
    assert.ok(forbiddenCall.content[0].text.includes('FORBIDDEN_SCOPE'));

    // Concurrent OpenCode Authenticated Client (Chart Dataset Workflow)
    const tokOpenCode = await (await fetch(`http://127.0.0.1:${daemon.port}/api/mcp/tokens`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label: 'OpenCode CLI', client: 'opencode' })
    })).json();
    const ocClient = new Client({ name: 'opencode-ai', version: '1.18.19' }, { capabilities: {} });
    const ocTx = new StreamableHTTPClientTransport(new URL(daemon.url), {
      requestInit: { headers: { Authorization: `Bearer ${tokOpenCode.token}` } }
    });
    await ocClient.connect(ocTx);

    // Codex inspects presentation
    const insp = parseToolJson(await codexClient.callTool({ name: 'inspect_presentation', arguments: {} }));
    assert.equal(insp.slideCount, 15);

    // OpenCode creates & updates chart + adds table concurrently with Codex editing slide 1
    const [chartCreated, textAdded] = await Promise.all([
      ocClient.callTool({
        name: 'create_chart',
        arguments: { slideRef: 4, chartType: 'scatter', title: 'Experimental Yield', labels: ['10', '20', '30'], values: [42, 68, 91] }
      }),
      codexClient.callTool({
        name: 'add_text_box',
        arguments: { slideRef: 1, text: 'Codex Executive Callout', fontFamily: 'Georgia', bold: true }
      })
    ]);
    const chObj = parseToolJson(chartCreated);
    const txtObj = parseToolJson(textAdded);
    assert.ok(chObj.objectId && txtObj.objectId);

    // OpenCode updates chart dataset & verifies get_chart_data
    await ocClient.callTool({
      name: 'update_chart_data',
      arguments: { slideRef: 4, objectId: chObj.objectId, labels: ['10', '20', '30', '40'], values: [42, 68, 91, 99] }
    });
    const gotChart = parseToolJson(await ocClient.callTool({ name: 'get_chart_data', arguments: { slideRef: 4, objectId: chObj.objectId } }));
    assert.equal(gotChart.values.length, 4);

    // 3d. Destructive policy enforcement (confirm_param)
    const delBlocked = await codexClient.callTool({ name: 'delete_object', arguments: { slideRef: 1, objectId: txtObj.objectId } });
    assert.equal(delBlocked.isError, true);
    assert.ok(delBlocked.content[0].text.includes('CONFIRMATION_REQUIRED'));
    const delOk = await codexClient.callTool({ name: 'delete_object', arguments: { slideRef: 1, objectId: txtObj.objectId, confirm: true } });
    assert.notEqual(delOk.isError, true);

    // 3e. Security guards: Path traversal & invalid resource URI blocked
    const travRes = await codexClient.callTool({ name: 'open_presentation', arguments: { deckId: '../../secret' } });
    assert.equal(travRes.isError, true);
    await assert.rejects(() => codexClient.readResource({ uri: 'file:///C:/Windows/System32/drivers/etc/hosts' }));

    // Check live Gateway /api/mcp/status telemetry reports Codex + OpenCode active sessions
    const liveStat = await (await fetch(statusUrl)).json();
    assert.equal(liveStat.integrations.codex.status, 'Connected');
    assert.equal(liveStat.integrations.opencode.status, 'Connected');
    assert.ok(liveStat.sessions.length >= 2);

    // Revoke token test
    await fetch(`http://127.0.0.1:${daemon.port}/api/mcp/tokens/${tokReadOnly.metadata.id}`, { method: 'DELETE' });
    const revCheck = await fetch(daemon.url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokReadOnly.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'initialize' })
    });
    assert.equal(revCheck.status, 401);

    // Test real server-side Integration Test Runner (/api/mcp/test) across all profiles
    for (const agent of ['claude-code', 'codex', 'opencode', 'custom']) {
      const tRes = await (await fetch(`http://127.0.0.1:${daemon.port}/api/mcp/test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agent, transport: 'http' })
      })).json();
      assert.equal(tRes.ok, true, `${agent} HTTP test failed`);
      assert.equal(tRes.toolsCount, 101);
    }

    await roClient.close();
    await ocClient.close();
    await codexClient.close();
  } finally {
    daemon.proc.kill('SIGTERM');
    await new Promise((r) => setTimeout(r, 300));
  }
});

test('4. Comprehensive Modules (Tables, Images, Objects/Lock, Themes, Animations/Transitions, SVG Export, All Resources/Prompts)', async () => {
  const client = new Client({ name: 'claude-code-full-suite', version: '5.0.0' }, { capabilities: {} });
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [BIN_PATH, '--stdio', '--client', 'claude-code'],
    env: { ...process.env, SLIDEBETA_MCP_DATA_DIR: DATA_DIR, SLIDEBETA_MCP_STATE_DIR: STATE_DIR }
  });
  await client.connect(transport);

  await client.callTool({ name: 'create_presentation', arguments: { name: 'Suite Verification Deck', theme: 'ocean' } });
  const sl = parseToolJson(await client.callTool({ name: 'create_slide', arguments: { title: 'Module Lab', layout: 'title_content', notes: 'Speaker check note' } }));

  // Tables
  const tbl = parseToolJson(await client.callTool({ name: 'create_table', arguments: { slideRef: sl.index, rows: [['KPI', 'Val'], ['A', '10']] } }));
  await client.callTool({ name: 'add_table_row', arguments: { slideRef: sl.index, objectId: tbl.objectId, values: ['B', '20'] } });
  await client.callTool({ name: 'add_table_column', arguments: { slideRef: sl.index, objectId: tbl.objectId, header: 'Delta', values: ['+1', '+2'] } });
  await client.callTool({ name: 'update_cell', arguments: { slideRef: sl.index, objectId: tbl.objectId, rowIndex: 1, colIndex: 2, value: '+9%' } });
  await client.callTool({ name: 'format_table', arguments: { slideRef: sl.index, objectId: tbl.objectId, tableStyle: 'dk' } });
  const slState1 = parseToolJson(await client.callTool({ name: 'get_slide', arguments: { slideRef: sl.index } }));
  const tblObj = slState1.objects.find((o) => o.id === tbl.objectId);
  assert.equal(tblObj.rows.length, 3);
  assert.equal(tblObj.rows[1][2], '+9%');

  // Images + unsafe image URL guard
  const png1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  const badImg = await client.callTool({ name: 'insert_image', arguments: { slideRef: sl.index, src: 'javascript:alert(1)' } });
  assert.equal(badImg.isError, true);
  const img = parseToolJson(await client.callTool({ name: 'insert_image', arguments: { slideRef: sl.index, src: png1, alt: 'Plot' } }));
  await client.callTool({ name: 'crop_image', arguments: { slideRef: sl.index, objectId: img.objectId, top: 5, bottom: 5 } });
  await client.callTool({ name: 'resize_image', arguments: { slideRef: sl.index, objectId: img.objectId, w: 300, h: 200 } });
  const meta = parseToolJson(await client.callTool({ name: 'get_image_metadata', arguments: { slideRef: sl.index, objectId: img.objectId } }));
  assert.equal(meta.bounds.w, 300);

  // Text formatting + Hyperlink + Objects Rotate / Lock / Group / Ungroup
  const tb = parseToolJson(await client.callTool({ name: 'add_text_box', arguments: { slideRef: sl.index, text: 'Click docs' } }));
  await client.callTool({ name: 'format_text', arguments: { slideRef: sl.index, objectId: tb.objectId, bold: true, fontFamily: 'Georgia', fontSize: 22, color: '#38bdf8' } });
  await client.callTool({ name: 'add_hyperlink', arguments: { slideRef: sl.index, objectId: tb.objectId, url: 'https://example.org', label: 'Ref Link' } });
  await client.callTool({ name: 'rotate_object', arguments: { slideRef: sl.index, objectId: tb.objectId, degrees: 15 } });
  await client.callTool({ name: 'lock_object', arguments: { slideRef: sl.index, objectId: tb.objectId } });
  const lockedMove = await client.callTool({ name: 'move_object', arguments: { slideRef: sl.index, objectId: tb.objectId, x: 120, y: 120 } });
  assert.equal(lockedMove.isError, true);
  await client.callTool({ name: 'unlock_object', arguments: { slideRef: sl.index, objectId: tb.objectId } });
  const unlockedMove = await client.callTool({ name: 'move_object', arguments: { slideRef: sl.index, objectId: tb.objectId, x: 120, y: 120 } });
  assert.notEqual(unlockedMove.isError, true);

  // Themes + Colors + Fonts + Layouts + Sections
  await client.callTool({ name: 'create_theme', arguments: { id: 'quantum_v5', name: 'Quantum V5', bg: '#090d16', fg: '#f8fafc', ac: '#38bdf8', ac2: '#c084fc' } });
  await client.callTool({ name: 'apply_theme', arguments: { themeId: 'quantum_v5' } });
  await client.callTool({ name: 'set_theme_colors', arguments: { ac: '#10b981' } });
  await client.callTool({ name: 'set_theme_fonts', arguments: { headingFont: 'Palatino Linotype', bodyFont: 'Verdana' } });
  await client.callTool({ name: 'add_slide_section', arguments: { title: 'Part I: Methods', startSlideIndex: sl.index } });

  // Animations + Transitions + Preview + Sequence
  await client.callTool({ name: 'add_animation', arguments: { slideRef: sl.index, objectId: tb.objectId, effect: 'fl', trigger: 'after', duration: 0.8 } });
  await client.callTool({ name: 'update_animation', arguments: { slideRef: sl.index, objectId: tb.objectId, repeat: '2' } });
  await client.callTool({ name: 'add_transition', arguments: { slideRef: sl.index, transition: 'tpush', duration: 0.7 } });
  const seq = parseToolJson(await client.callTool({ name: 'preview_animation', arguments: { slideRef: sl.index } }));
  assert.equal(seq.steps.length, 1);
  assert.equal(seq.steps[0].effect, 'fl');

  // Export SVG image + export status + Validate
  const svgExp = parseToolJson(await client.callTool({ name: 'export_slide_to_image', arguments: { slideRef: sl.index, includeBase64: true } }));
  assert.ok(svgExp.svg.includes('<svg') && svgExp.svg.includes('960'));
  const expSt = parseToolJson(await client.callTool({ name: 'get_export_status', arguments: {} }));
  assert.equal(expSt.status, 'completed');
  const val = parseToolJson(await client.callTool({ name: 'validate_presentation', arguments: {} }));
  assert.equal(val.valid, true);

  // All 10 Resource URIs + All 9 Prompts
  const uris = [
    'presentation://current',
    'presentation://current/metadata',
    'presentation://current/slides',
    `presentation://current/slides/${sl.slideId}`,
    'presentation://current/outline',
    'presentation://current/theme',
    'presentation://current/objects',
    'presentation://current/notes',
    'presentation://current/health',
    'presentation://current/history'
  ];
  for (const uri of uris) {
    const r = await client.readResource({ uri });
    assert.ok(r.contents[0].text.length > 10, `Empty resource: ${uri}`);
  }
  const prompts = await client.listPrompts();
  for (const p of prompts.prompts) {
    const args = {};
    for (const a of (p.arguments || [])) {
      if (a.required) args[a.name] = a.name === 'slideRef' ? '0' : 'Sample Input';
    }
    const g = await client.getPrompt({ name: p.name, arguments: args });
    assert.ok(g.messages.length >= 1, `Empty prompt: ${p.name}`);
  }

  await client.callTool({ name: 'save_presentation', arguments: {} });
  await client.close();
});

test('5. Reliability: Server Restart Persistence, Reconnect & Invalid Arguments Handling', async () => {
  const daemon1 = await startTempHttpDaemon(0);
  let persistedSlideCount = 0;
  try {
    const tok1 = await (await fetch(`http://127.0.0.1:${daemon1.port}/api/mcp/tokens`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label: 'Persistence Probe', client: 'claude-code' })
    })).json();

    const c1 = new Client({ name: 'claude-code-r1', version: '5.0.0' }, { capabilities: {} });
    await c1.connect(new StreamableHTTPClientTransport(new URL(daemon1.url), {
      requestInit: { headers: { Authorization: `Bearer ${tok1.token}` } }
    }));

    // Invalid argument rejection without server crash (SDK returns structured isError tool validation failure)
    const badChart = await c1.callTool({ name: 'create_chart', arguments: { slideRef: 0, labels: [], values: [] } });
    assert.equal(badChart.isError, true);

    await c1.callTool({ name: 'create_slide', arguments: { title: 'Survived Restart', body: 'Durable disk state' } });
    const info1 = parseToolJson(await c1.callTool({ name: 'get_presentation_info', arguments: {} }));
    persistedSlideCount = info1.slideCount;
    await c1.callTool({ name: 'save_presentation', arguments: {} });
    await c1.close();
  } finally {
    daemon1.proc.kill('SIGTERM');
    await new Promise((r) => setTimeout(r, 350));
  }

  // Restart server against same DATA_DIR/STATE_DIR and reconnect
  const daemon2 = await startTempHttpDaemon(0);
  try {
    const tok2 = await (await fetch(`http://127.0.0.1:${daemon2.port}/api/mcp/tokens`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label: 'Restart Reconnect Probe', client: 'claude-code' })
    })).json();

    const c2 = new Client({ name: 'claude-code-r2', version: '5.0.0' }, { capabilities: {} });
    await c2.connect(new StreamableHTTPClientTransport(new URL(daemon2.url), {
      requestInit: { headers: { Authorization: `Bearer ${tok2.token}` } }
    }));
    const info2 = parseToolJson(await c2.callTool({ name: 'get_presentation_info', arguments: {} }));
    assert.equal(info2.slideCount, persistedSlideCount);
    const out2 = JSON.parse((await c2.readResource({ uri: 'presentation://current/outline' })).contents[0].text);
    assert.ok(out2.slides.some((s) => s.lines.includes('Survived Restart')));
    await c2.close();
  } finally {
    daemon2.proc.kill('SIGTERM');
    await new Promise((r) => setTimeout(r, 300));
  }
});

test('6. Upgraded MCP v0.0.1 Features: batch_execute (rollback), find_and_replace, health, undo/redo, clone & markdown export', async () => {
  const daemon = await startTempHttpDaemon(0);
  try {
    const tok = await (await fetch(`http://127.0.0.1:${daemon.port}/api/mcp/tokens`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label: 'V001 Upgrade Probe', client: 'claude-code' })
    })).json();
    assert.ok(tok.token.startsWith('sb_mcp_'), 'Expected sb_mcp_ token prefix');

    const c = new Client({ name: 'slidebeta-v001-test', version: '0.0.1' }, { capabilities: {} });
    await c.connect(new StreamableHTTPClientTransport(new URL(daemon.url), {
      requestInit: { headers: { Authorization: `Bearer ${tok.token}` } }
    }));

    // Atomic batch_execute succeeds
    const created = parseToolJson(await c.callTool({ name: 'create_presentation', arguments: { name: 'Batch Demo', theme: 'ocean' } }));
    assert.equal(created.slideCount, 1);
    const batchOk = parseToolJson(await c.callTool({
      name: 'batch_execute',
      arguments: {
        steps: [
          { tool: 'create_slide', args: { title: 'Alpha Metric', body: 'ReplaceMe KPI up 40%', notes: 'Discuss ReplaceMe momentum' } },
          { tool: 'create_slide', args: { title: 'Beta Metric', body: 'Retention up 22%', notes: 'Customer proof point' } }
        ]
      }
    }));
    assert.equal(batchOk.executed, 2);
    assert.equal(batchOk.slideCount, 3);

    // Atomic batch_execute rollback on failure leaves slideCount unchanged at 3
    const badBatch = await c.callTool({
      name: 'batch_execute',
      arguments: {
        steps: [
          { tool: 'create_slide', args: { title: 'Should Rollback' } },
          { tool: 'nonexistent_tool_xyz', args: {} }
        ]
      }
    });
    assert.equal(badBatch.isError, true);
    const afterRollback = parseToolJson(await c.callTool({ name: 'get_presentation_info', arguments: {} }));
    assert.equal(afterRollback.slideCount, 3);

    // find_and_replace dryRun + commit
    const dry = parseToolJson(await c.callTool({ name: 'find_and_replace', arguments: { find: 'ReplaceMe', replace: 'SlideBeta', dryRun: true } }));
    assert.equal(dry.totalMatches, 2);
    const live = parseToolJson(await c.callTool({ name: 'find_and_replace', arguments: { find: 'ReplaceMe', replace: 'SlideBeta' } }));
    assert.equal(live.totalMatches, 2);

    // Undo & Redo via MCP tools
    const undone = parseToolJson(await c.callTool({ name: 'undo_last_change', arguments: {} }));
    assert.equal(undone.undone, true);
    const redone = parseToolJson(await c.callTool({ name: 'redo_last_change', arguments: {} }));
    assert.equal(redone.redone, true);

    // Health score & resource check
    const health = parseToolJson(await c.callTool({ name: 'get_deck_health', arguments: {} }));
    assert.ok(health.score >= 0 && health.score <= 100 && ['A', 'B', 'C', 'D'].includes(health.grade));
    const healthRes = await c.readResource({ uri: 'presentation://current/health' });
    assert.equal(JSON.parse(healthRes.contents[0].text).score, health.score);

    // Clone object across slides
    const srcSlide = parseToolJson(await c.callTool({ name: 'get_slide', arguments: { slideRef: 0 } }));
    const srcObjId = srcSlide.objects[0].id;
    const cloned = parseToolJson(await c.callTool({ name: 'clone_object_to_slide', arguments: { sourceSlideRef: 0, objectId: srcObjId, targetSlideRef: 1, dx: 16, dy: 16 } }));
    assert.equal(cloned.cloned, true);

    // Markdown export
    const md = parseToolJson(await c.callTool({ name: 'export_deck_markdown', arguments: { includeNotes: true } }));
    assert.ok(md.markdown.includes('# Batch Demo') && md.markdown.includes('SlideBeta KPI up 40%'));

    // HTTP health & history endpoints
    const httpHealth = await (await fetch(`http://127.0.0.1:${daemon.port}/api/mcp/health`)).json();
    assert.equal(httpHealth.score, health.score);
    const httpUndo = await (await fetch(`http://127.0.0.1:${daemon.port}/api/mcp/undo`, { method: 'POST' })).json();
    assert.equal(httpUndo.undone, true);
    const httpRedo = await (await fetch(`http://127.0.0.1:${daemon.port}/api/mcp/redo`, { method: 'POST' })).json();
    assert.equal(httpRedo.redone, true);

    await c.close();
  } finally {
    daemon.proc.kill('SIGTERM');
    await new Promise((r) => setTimeout(r, 300));
    fs.rmSync(TMP_ROOT, { recursive: true, force: true });
  }
});
