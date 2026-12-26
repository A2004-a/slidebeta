import json
import os
import re
import shutil
import subprocess
import tempfile
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent.parent
BIN_JS = ROOT / "mcp-server" / "src" / "bin.js"


def start_gateway_daemon(tmp_dir):
    env = os.environ.copy()
    env["SLIDEBETA_MCP_DATA_DIR"] = str(Path(tmp_dir) / "data")
    env["SLIDEBETA_MCP_STATE_DIR"] = str(Path(tmp_dir) / "state")
    proc = subprocess.Popen(
        ["node", str(BIN_JS), "--http", "--port", "0"],
        cwd=str(ROOT),
        env=env,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        encoding="utf-8",
        errors="replace",
    )
    deadline = time.time() + 12
    port = None
    stderr_acc = ""
    while time.time() < deadline:
        line = proc.stderr.readline()
        if line:
            stderr_acc += line
            m = re.search(r"http://127\.0\.0\.1:(\d+)/mcp", line)
            if m:
                port = int(m.group(1))
                break
        elif proc.poll() is not None:
            raise RuntimeError(f"Gateway exited prematurely: {stderr_acc}")
    if not port:
        proc.terminate()
        raise RuntimeError(f"Timed out waiting for gateway port: {stderr_acc}")
    return proc, port


def run_cli_verification(port, tmp_dir):
    cli_report = {}

    # 1. Claude Code CLI real project config (.mcp.json) check inside isolated temp workspace
    cc_dir = Path(tmp_dir) / "cli_claude"
    cc_dir.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ["claude", "mcp", "add", "-s", "project", "presentation-app", "--", "node", str(BIN_JS), "--stdio", "--client", "claude-code"],
        cwd=str(cc_dir),
        capture_output=True,
        text=True,
        timeout=20,
        check=True,
    )
    mcp_json_path = cc_dir / ".mcp.json"
    mcp_json = json.loads(mcp_json_path.read_text(encoding="utf-8"))
    cc_get = subprocess.run(["claude", "mcp", "get", "presentation-app"], cwd=str(cc_dir), capture_output=True, text=True, timeout=20)
    cc_rm = subprocess.run(["claude", "mcp", "remove", "-s", "project", "presentation-app"], cwd=str(cc_dir), capture_output=True, text=True, timeout=20)
    cli_report["claude_cli_add_get_remove"] = (
        "presentation-app" in mcp_json.get("mcpServers", {})
        and cc_get.returncode == 0
        and "presentation-app" in cc_get.stdout
        and cc_rm.returncode == 0
    )

    # 2. OpenAI Codex CLI real config check using isolated CODEX_HOME
    cx_home = Path(tmp_dir) / "cli_codex_home"
    cx_home.mkdir(parents=True, exist_ok=True)
    cx_env = os.environ.copy()
    cx_env["CODEX_HOME"] = str(cx_home)
    cx_add = subprocess.run(
        ["codex.cmd" if os.name == "nt" and shutil.which("codex.cmd") else "codex", "mcp", "add", "presentation_app", "--url", f"http://127.0.0.1:{port}/mcp", "--bearer-token-env-var", "SLIDEBETA_MCP_TOKEN"],
        env=cx_env,
        capture_output=True,
        text=True,
        timeout=20,
        shell=(os.name == "nt"),
    )
    cx_list = subprocess.run(
        ["codex", "mcp", "list"],
        env=cx_env,
        capture_output=True,
        text=True,
        timeout=20,
        shell=(os.name == "nt"),
    )
    cx_toml = (cx_home / "config.toml").read_text(encoding="utf-8") if (cx_home / "config.toml").exists() else ""
    cx_rm = subprocess.run(
        ["codex", "mcp", "remove", "presentation_app"],
        env=cx_env,
        capture_output=True,
        text=True,
        timeout=20,
        shell=(os.name == "nt"),
    )
    cli_report["codex_cli_add_list_remove"] = (
        cx_add.returncode == 0
        and "[mcp_servers.presentation_app]" in cx_toml
        and cx_list.returncode == 0
        and "presentation_app" in cx_list.stdout
        and cx_rm.returncode == 0
    )

    # 3. OpenCode CLI real opencode.json check using isolated HOME/XDG_CONFIG_HOME
    oc_dir = Path(tmp_dir) / "cli_opencode"
    oc_home = Path(tmp_dir) / "cli_opencode_cfg"
    oc_dir.mkdir(parents=True, exist_ok=True)
    oc_home.mkdir(parents=True, exist_ok=True)
    (oc_dir / "opencode.json").write_text(
        json.dumps(
            {
                "$schema": "https://opencode.ai/config.json",
                "mcp": {
                    "presentation-app": {
                        "type": "local",
                        "command": ["node", str(BIN_JS), "--stdio", "--client", "opencode"],
                        "enabled": True,
                    }
                },
            },
            indent=2,
        ),
        encoding="utf-8",
    )
    oc_env = os.environ.copy()
    oc_env["HOME"] = str(oc_home)
    oc_env["USERPROFILE"] = str(oc_home)
    oc_env["XDG_CONFIG_HOME"] = str(oc_home)
    oc_list = subprocess.run(
        ["opencode", "mcp", "list"],
        cwd=str(oc_dir),
        env=oc_env,
        capture_output=True,
        text=True,
        timeout=25,
        shell=(os.name == "nt"),
    )
    cli_report["opencode_cli_list"] = oc_list.returncode == 0 and "presentation-app" in (oc_list.stdout + oc_list.stderr)
    return cli_report


def run_browser_ui_and_sse_test(port):
    base_url = f"http://127.0.0.1:{port}"
    page_errors = []
    out = {}

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        ctx = browser.new_context(viewport={"width": 1440, "height": 900})
        ctx.add_init_script("try { localStorage.setItem('sf-tour-v1', 'done'); } catch(_) {}")
        page = ctx.new_page()
        page.on("pageerror", lambda err: page_errors.append(str(err)))

        page.goto(base_url + "/", wait_until="load")
        page.wait_for_timeout(450)

        # Open AI AGENT INTEGRATIONS dialog via UI API / button
        page.evaluate("() => sfMcpBridge.open()")
        page.wait_for_selector("#sf_mcp_dlg[open]", timeout=5000)

        # Connect explicitly to dynamic gateway port & turn on SSE
        page.fill("#sf_mcp_url", base_url)
        page.click("#sf_mcp_conn")
        page.wait_for_timeout(400)

        ui_state = page.evaluate("""() => {
          const txt = document.getElementById('sf_mcp_dlg').textContent || '';
          return {
            connected: txt.includes('Connected') && txt.includes('101 Tools') && txt.includes('10 Resources') && txt.includes('9 Prompts'),
            hasClaude: txt.includes('Claude Code'),
            hasCodex: txt.includes('OpenAI Codex'),
            hasOpenCode: txt.includes('OpenCode'),
            hasCustom: txt.includes('Custom MCP Client'),
            hasConfigPreview: !!document.getElementById('sf_mcp_cfg_code')?.textContent.includes('presentation-app')
          };
        }""")
        out["ui_dialog_connected_and_cards"] = all(ui_state.values())
        out["ui_state_detail"] = ui_state

        # Click real "Test Connection" button on Claude Code card inside the dialog
        page.locator('#sf_mcp_dlg .sf-mcp-test[data-id="claude-code"]').click()
        page.wait_for_function(
            "() => (document.getElementById('sf_mcp_test_out')?.textContent || '').trim().length > 0",
            timeout=8000,
        )
        test_msg = page.locator("#sf_mcp_test_out").text_content() or ""
        out["ui_test_msg"] = test_msg
        out["ui_live_test_connection"] = "Handshake OK" in test_msg and "101 tools" in test_msg

        # Enable Auto-sync SSE in UI
        page.check("#sf_mcp_live")
        page.click("#sf_mcp_close")
        page.wait_for_timeout(200)

        # Trigger a real external MCP HTTP mutation via subprocess & verify live SSE propagates into Browser DOM!
        helper_js = f"""
        import {{ Client }} from './mcp-server/node_modules/@modelcontextprotocol/sdk/dist/esm/client/index.js';
        import {{ StreamableHTTPClientTransport }} from './mcp-server/node_modules/@modelcontextprotocol/sdk/dist/esm/client/streamableHttp.js';
        const res = await fetch('{base_url}/api/mcp/tokens', {{
          method: 'POST', headers: {{ 'Content-Type': 'application/json' }}, body: JSON.stringify({{ label: 'pw-e2e', client: 'claude-code' }})
        }});
        const {{ token }} = await res.json();
        const client = new Client({{ name: 'claude-code', version: '2.1.235' }}, {{ capabilities: {{}} }});
        await client.connect(new StreamableHTTPClientTransport(new URL('{base_url}/mcp'), {{
          requestInit: {{ headers: {{ Authorization: 'Bearer ' + token }} }}
        }}));
        await client.callTool({{ name: 'create_slide', arguments: {{ title: 'Live SSE Slide From Claude', body: 'Real-time MCP sync check' }} }});
        await client.close();
        """
        sub = subprocess.run(["node", "--input-type=module", "-e", helper_js], cwd=str(ROOT), capture_output=True, text=True, timeout=25)
        assert sub.returncode == 0, f"Helper MCP HTTP mutation failed: {sub.stderr}"

        page.wait_for_timeout(700)
        browser_slides_text = page.evaluate("() => deck.slides.map(s => s.h).join(' ')")
        out["live_sse_browser_update"] = "Live SSE Slide From Claude" in browser_slides_text
        out["page_errors"] = page_errors
        browser.close()

    return out


def main():
    tmp_dir = tempfile.mkdtemp(prefix="sf-mcp-e2e-")
    proc, port = start_gateway_daemon(tmp_dir)
    try:
        cli_res = run_cli_verification(port, tmp_dir)
        ui_res = run_browser_ui_and_sse_test(port)
        report = {**cli_res, **ui_res}
        print(json.dumps(report, indent=2))
        assert report["claude_cli_add_get_remove"], "Claude CLI check failed"
        assert report["codex_cli_add_list_remove"], "Codex CLI check failed"
        assert report["opencode_cli_list"], "OpenCode CLI check failed"
        assert report["ui_dialog_connected_and_cards"], f"UI dialog failed: {report['ui_state_detail']}"
        assert report["ui_live_test_connection"], "UI Test Connection button failed"
        assert report["live_sse_browser_update"], "Live SSE update did not reach SlideBeta editor"
        assert not report["page_errors"], f"Page errors: {report['page_errors']}"
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=4)
        except Exception:
            proc.kill()
        shutil.rmtree(tmp_dir, ignore_errors=True)


if __name__ == "__main__":
    main()
