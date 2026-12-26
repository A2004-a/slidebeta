"""The Agents window, and the real Claude Code, Codex and OpenCode programs reading the settings its "Add to…" buttons write.
Everything uses a temporary home folder; the user's own agent settings are never read or changed. A program that is not installed is reported as skipped."""
import glob, json, os, shutil, subprocess, tempfile, time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
BIN_JS = ROOT / "mcp-server" / "src" / "bin.js"
HOME = Path.home()


def program(name, *places):
    found = shutil.which(name)
    if found: return found
    for pat in places:
        for f in sorted(glob.glob(str(pat)), reverse=True):
            if os.path.isfile(f) and os.access(f, os.X_OK): return f
    return None


CLAUDE = program("claude", HOME / "Library/Application Support/Claude/claude-code*/*/claude.app/Contents/MacOS/claude", HOME / "Library/Application Support/Claude/claude-code/*/claude", HOME / "Library/Application Support/Claude/claude-code/*/*/claude", HOME / "Library/Application Support/Claude/claude-code/*/claude.app/Contents/MacOS/claude", HOME / "Library/Application Support/Claude/claude-code/*/*/claude.app/Contents/MacOS/claude")
CODEX = program("codex", "/Applications/ChatGPT.app/Contents/Resources/codex-cli", "/Applications/ChatGPT.app/Contents/Resources/codex-cli/codex", "/Applications/ChatGPT.app/Contents/Resources/codex-cli/*/codex", "/Applications/Codex.app/Contents/Resources/codex")
OPENCODE = program("opencode", "/Applications/OpenCode.app/Contents/Resources/opencode-cli", "/Applications/OpenCode.app/Contents/MacOS/opencode-cli")


def main():
    tmp = Path(tempfile.mkdtemp(prefix="sf-mcp-e2e-")); home = tmp / "home"; home.mkdir()
    env = {**os.environ, "HOME": str(home), "USERPROFILE": str(home), "CODEX_HOME": str(home / ".codex"), "XDG_CONFIG_HOME": str(home / ".config"), "XDG_DATA_HOME": str(home / ".data"), "XDG_STATE_HOME": str(home / ".st"), "XDG_CACHE_HOME": str(home / ".cache"),
           "SLIDEBETA_MCP_DATA_DIR": str(tmp / "data"), "SLIDEBETA_MCP_STATE_DIR": str(tmp / "state"), "PATH": os.environ["PATH"] + ":" + str(HOME / ".local/bin")}
    for k in ("CLAUDE_CONFIG_DIR", "ANTHROPIC_API_KEY", "OPENCODE_CONFIG"): env.pop(k, None)
    # settings that are already there must survive
    (home / ".claude.json").write_text('{"theme":"dark","mcpServers":{"mine":{"command":"true"}}}'); (home / ".codex").mkdir(); (home / ".codex/config.toml").write_text('model = "x"\n# my note\n')
    proc = subprocess.Popen(["node", str(BIN_JS), "--http", "--port", "0"], cwd=ROOT, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    out, errors = {}, []
    try:
        end = time.time() + 12
        while not (tmp / "state/daemon.json").exists():
            assert time.time() < end, "the server did not start"; time.sleep(.05)
        base = f"http://127.0.0.1:{json.loads((tmp / 'state/daemon.json').read_text())['port']}"
        with sync_playwright() as p:
            b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1440, "height": 900}); pg.on("pageerror", lambda e: errors.append(str(e)))
            pg.goto(base + "/"); pg.wait_for_function("window.sfMcpBridge && document.getElementById('sfm_agent')")
            out["off_by_default"] = pg.evaluate("sfMcpBridge.getStatus().phase") == "off"
            pg.click("#sfm_agent"); pg.check("#sf_mcp_live"); pg.wait_for_selector("#sf_mcp_dlg [role=tab]")
            txt = pg.inner_text("#sf_mcp_dlg"); out["window"] = all(x in txt for x in ("Connected", "141 tools", "Claude Code", "Codex", "OpenCode"))
            for name in ("Claude Code", "Codex", "OpenCode"):
                pg.get_by_role("tab", name=name, exact=True).click(); k = name.lower().replace(" ", "_")
                pg.locator(".sf-mcp-test").click(); pg.wait_for_function("/tools answered|fail|error/i.test(document.getElementById('sf_mcp_test_out').textContent)", timeout=9000)
                out[f"test_button_{k}"] = "tools answered" in pg.inner_text("#sf_mcp_test_out")
                pg.get_by_role("button", name=f"Add to {name}").click(); pg.wait_for_function("/^(Added|SlideBeta is already)/.test(document.getElementById('sf_mcp_test_out').textContent)", timeout=5000)
            pg.click("#sf_mcp_close")
            tok = json.loads(pg.evaluate("async()=>(await fetch('/api/mcp/tokens',{method:'POST',headers:{'Content-Type':'application/json'},body:'{\"label\":\"t\",\"client\":\"claude-code\"}'})).text()"))["token"]
            js = f"""import {{Client}} from './mcp-server/node_modules/@modelcontextprotocol/sdk/dist/esm/client/index.js';import {{StreamableHTTPClientTransport as T}} from './mcp-server/node_modules/@modelcontextprotocol/sdk/dist/esm/client/streamableHttp.js';
const c=new Client({{name:'claude-code',version:'1'}},{{capabilities:{{}}}});await c.connect(new T(new URL('{base}/mcp'),{{requestInit:{{headers:{{Authorization:'Bearer {tok}'}}}}}}));const r=await c.callTool({{name:'create_slide',arguments:{{title:'Made over HTTP',body:'x'}}}});await c.close();if(r.isError)throw new Error(r.content[0].text)"""
            h = subprocess.Popen(["node", "--input-type=module", "-e", js], cwd=ROOT, stderr=subprocess.PIPE, text=True)
            while h.poll() is None: pg.wait_for_timeout(40)
            assert h.returncode == 0, h.stderr.read()
            pg.wait_for_timeout(300); out["http_edit_shows_live"] = pg.evaluate("deck.slides.some(s=>s.h.includes('Made over HTTP'))")
            pg.reload(); pg.wait_for_function("sfMcpBridge.getStatus().state==='Connected'", timeout=6000); out["reconnects_after_reload"] = True
            b.close()

        cj = json.loads((home / ".claude.json").read_text()); ct = (home / ".codex/config.toml").read_text()
        out["keeps_other_settings"] = cj["theme"] == "dark" and "mine" in cj["mcpServers"] and 'model = "x"' in ct and "# my note" in ct
        name = next(k for k in cj["mcpServers"] if k != "mine")
        work = tmp / "work"; work.mkdir()
        cj["projects"] = {str(x): {"hasTrustDialogAccepted": True} for x in {work, work.resolve()}}; (home / ".claude.json").write_text(json.dumps(cj))  # only in the temporary home
        run = lambda *a: subprocess.Popen(a, cwd=work, env=env, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        jobs = {}
        if OPENCODE:  # its background server gets a port of its own, so an OpenCode the user has open is left alone
            import socket
            with socket.socket() as q: q.bind(("127.0.0.1", 0)); free = q.getsockname()[1]
            run(OPENCODE, "service", "set", "port", str(free)).communicate(timeout=20)
        if CLAUDE: jobs["claude_code"] = run(CLAUDE, "mcp", "get", name)
        if CODEX: jobs["codex"] = run(CODEX, "mcp", "list")
        text = {}
        for k, j in jobs.items():
            try: text[k] = j.communicate(timeout=30)[0]
            except subprocess.TimeoutExpired: j.kill(); text[k] = "TIMEOUT " + (j.communicate()[0] or "")
        if OPENCODE:  # its background service needs a moment to start and connect
            end = time.time() + 25; text["opencode"] = ""
            try:
                while time.time() < end and "connected" not in text["opencode"].lower(): text["opencode"] = run(OPENCODE, "mcp", "list").communicate(timeout=20)[0]; time.sleep(.4)
            finally: run(OPENCODE, "service", "stop").communicate(timeout=10)
        if CLAUDE: out["claude_code_connects"] = "Connected" in text["claude_code"]
        if CODEX: out["codex_reads_settings"] = "presentation" in text["codex"] and "enabled" in text["codex"]
        if OPENCODE: out["opencode_connects"] = "presentation" in text["opencode"] and "connected" in text["opencode"].lower()
        for k, v in text.items():
            if not all(ok for n, ok in out.items() if n.startswith(k)): print(f"--- {k}:\n{v[-900:]}")
        print("skipped (not installed):", [n for n, x in (("Claude Code", CLAUDE), ("Codex", CODEX), ("OpenCode", OPENCODE)) if not x])
        out["no_page_errors"] = not errors
    finally:
        proc.terminate()
        try: proc.wait(timeout=4)
        except Exception: proc.kill()
        print(json.dumps(out, indent=1), errors); shutil.rmtree(tmp, ignore_errors=True)
    assert all(out.values()), [k for k, v in out.items() if not v]


if __name__ == "__main__":
    main()
