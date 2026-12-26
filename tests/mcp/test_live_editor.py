"""An agent over stdio driving a real open SlideBeta window: every live tool, JSON tools, files, safety checks and hand-over between agents."""
import base64, json, os, shutil, subprocess, tempfile, threading, time, urllib.error, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
BIN = ROOT / "mcp-server" / "src" / "bin.js"


class Agent:
    def __init__(self, tmp, client="claude-code", *extra):
        env = {**os.environ, "SLIDEBETA_MCP_DATA_DIR": f"{tmp}/data", "SLIDEBETA_MCP_STATE_DIR": f"{tmp}/state"}
        self.p = subprocess.Popen(["node", str(BIN), "--stdio", "--client", client, "--port", "0", *extra], env=env, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
        self.n, self.got, self.cv = 0, {}, threading.Condition()
        threading.Thread(target=self._read, daemon=True).start()
        self.info = self.ask("initialize", {"protocolVersion": "2025-06-18", "capabilities": {}, "clientInfo": {"name": client, "version": "1"}})
        self._send({"jsonrpc": "2.0", "method": "notifications/initialized"})

    def _read(self):
        for line in self.p.stdout:
            m = json.loads(line)
            if "id" in m:
                with self.cv: self.got[m["id"]] = m; self.cv.notify_all()

    def _send(self, m): self.p.stdin.write(json.dumps(m) + "\n"); self.p.stdin.flush()

    def start(self, method, params=None):
        self.n += 1; self._send({"jsonrpc": "2.0", "id": self.n, "method": method, "params": params or {}}); return self.n

    def ask(self, method, params=None): return self.wait(self.start(method, params))

    def done(self, i): return i in self.got

    def wait(self, i, page=None, limit=60):
        end = time.time() + limit
        while i not in self.got:  # the page only runs while Playwright is pumping it
            if time.time() > end: raise TimeoutError(f"no answer to request {i}")
            page.wait_for_timeout(15) if page else time.sleep(.01)
        m = self.got.pop(i)
        if "error" in m: raise RuntimeError(m["error"]["message"])
        return m["result"]

    def tool(self, tool_, page=None, raw=False, fail=False, **a):
        name = tool_
        r = self.wait(self.start("tools/call", {"name": name, "arguments": a}), page)
        if fail: assert r.get("isError"), f"{name} should have been refused: {r}"; return r["content"][0]["text"]
        assert not r.get("isError"), f"{name}: {r['content'][0]['text']}"
        return r if raw else json.loads(r["content"][0]["text"])

    def close(self): self.p.stdin.close(); return self.p.wait(timeout=6)


def main():
    tmp = tempfile.mkdtemp(prefix="sb-live-"); ok = {}; errors = []
    a = Agent(tmp)
    try:
        tools = {t["name"]: t for t in a.ask("tools/list")["tools"]}
        ok["tools_listed_once"] = len(tools) >= 127
        assert not a.tool("get_editor_status")["connected"]
        ok["clear_error_without_window"] = "open_editor" in a.tool("capture_slides", fail=True)
        for _ in range(60):
            if Path(f"{tmp}/state/daemon.json").exists(): break
            time.sleep(.05)
        port = json.loads(Path(f"{tmp}/state/daemon.json").read_text())["port"]; url = f"http://127.0.0.1:{port}"
        with sync_playwright() as p:
            b = p.chromium.launch(); c = b.new_context(viewport={"width": 1440, "height": 900})
            c.add_init_script("delete window.showSaveFilePicker")
            pg = c.new_page(); pg.on("pageerror", lambda e: errors.append(str(e))); pg.goto(url); pg.wait_for_timeout(1500)
            pg.evaluate("()=>{deck.name='Mine';deck.slides=[{id:'u1',h:'<div class=\"s\"><h1 contenteditable=\"true\">My own slide</h1></div>'}];cur=0;render()}")
            T = lambda tool_, **k: a.tool(tool_, pg, **k)
            pg.click("#sfm_agent"); pg.locator("#sf_mcp_live").check(); pg.wait_for_function("sfMcpBridge.getStatus().state==='Connected'"); pg.wait_for_timeout(200)
            ok["window_shows_setup"] = "Add to Claude Code" in pg.inner_text("#sf_mcp_dlg"); pg.click("#sf_mcp_close")
            s = T("get_editor_status"); ok["sees_users_deck"] = s["connected"] and s["deck"] == "Mine" and s["currentSlide"]["title"] == "My own slide"
            ok["reads_users_deck"] = T("get_presentation_json")["outline"]["slides"][0]["title"] == "My own slide"

            r = T("create_slides_from_json", outline={"slides": [{"title": "Sales", "chart": {"type": "bar", "labels": ["A", "B"], "values": [3, 9]}, "bullets": ["Up"]}, {"title": "Plan", "steps": ["One", "Two"]}, {"title": "T", "table": [["a", "b"], [1, 2]], "notes": "say hi"}]})
            pg.wait_for_timeout(250)
            ok["slides_appear_live"] = pg.evaluate("deck.slides.length") == 4 and pg.evaluate("deck.slides[0].id") == "u1"
            ok["charts_use_full_engine"] = pg.evaluate("!/data-lite/.test(deck.slides[1].h) && /data-pi/.test(deck.slides[1].h)")
            # the user types; the agent's next edit elsewhere must not lose it
            pg.evaluate("()=>{go(0);const h=document.querySelector('#frame h1');h.textContent='Typed by user';commit()}")
            T("update_slide", slideRef=2, notes="agent note"); pg.wait_for_timeout(150)
            ok["both_edits_kept"] = pg.evaluate("/Typed by user/.test(deck.slides[0].h) && deck.slides[2].n==='agent note'")
            T("undo_in_editor"); ok["undo_covers_agent_edit"] = pg.evaluate("deck.slides[2].n!=='agent note' && /Typed by user/.test(deck.slides[0].h)")
            ok["agent_sees_undo"] = "agent note" not in json.dumps(T("get_presentation_json", slideRefs=[2]))

            img = T("capture_slides", raw=True, slideRefs=[1, 2], width=640)["content"]; png = base64.b64decode(img[1]["data"])
            ok["real_pictures"] = [x["type"] for x in img] == ["text", "image"] * 2 and png[:4] == b"\x89PNG" and int.from_bytes(png[16:20], "big") == 640 and len(png) > 5000
            obj = T("get_slide_objects", slideRef=1); oid = (obj.get("objects") or obj)[0]["id"]
            ok["show_and_select"] = T("show_slide", slideRef=1, objectIds=[oid])["selected"] == 1 and T("get_editor_status")["selected"][0]["objectId"] == oid

            cmds = T("list_editor_commands", limit=500); ok["command_count"] = cmds["total"] > 250
            ok["search_commands"] = any(x["id"] == "dup" for x in T("list_editor_commands", query="duplicate")["commands"])
            ok["run_command"] = T("run_editor_command", command="dup")["slideCount"] == 5
            ok["unknown_command_helps"] = "list_editor_commands" in T("run_editor_command", command="zzz", fail=True)
            d = T("run_editor_command", command="sf_json_btn"); fld = next(f for f in d["dialog"]["fields"] if f["name"] == "JSON")
            T("fill_editor_dialog", fields=[{"ref": fld["ref"], "value": '{"slides":[{"title":"From dialog"}]}'}])
            pg.wait_for_timeout(250); btn = next(x for x in T("read_editor_window")["buttons"] if x["label"].startswith("Add "))
            ok["dialog_filled_and_pressed"] = T("fill_editor_dialog", press=btn["ref"])["slideCount"] == 6
            q = T("run_editor_action", actions=[{"type": "set_label", "index": 1, "color": "green"}, {"type": "deck_stats"}])["results"]
            ok["run_actions"] = "labelled green" in q[0]["result"] and "slides" in q[1]["result"] and T("list_editor_actions")["total"] > 80

            ok["slideshow"] = T("control_slideshow", action="start", slideRef=0)["running"] and T("control_slideshow", action="next")["slide"] == 1 and not T("control_slideshow", action="stop")["running"]

            files = {}
            for f in ["pptx", "pdf", "png", "jpg", "html", "svg", "odp", "json", "markdown"]:
                files[f] = Path(T("export_from_editor", format=f)["path"]).read_bytes()
            ok["exports"] = all(len(v) > 100 for v in files.values()) and files["pptx"][:2] == b"PK" and files["pdf"][:5] == b"%PDF-" and files["odp"][:2] == b"PK" and files["png"][:2] == b"PK" and b"<image" not in files["svg"] and b"<text" in files["svg"]
            Path(os.environ.get("KEEP_PDF", f"{tmp}/out.pdf")).write_bytes(files["pdf"])
            out = f"{tmp}/deck.slidebeta"; T("save_presentation_file", path=out); ok["no_silent_overwrite"] = "already exists" in T("save_presentation_file", path=out, fail=True)
            Path(f"{tmp}/x.pptx").write_bytes(files["pptx"])
            ok["asks_before_replacing"] = "unsaved" in T("open_presentation_file", path=f"{tmp}/x.pptx", fail=True)
            ok["opens_pptx"] = T("open_presentation_file", path=f"{tmp}/x.pptx", confirm=True)["slideCount"] == 6
            ok["opens_project"] = T("open_presentation_file", path=out, confirm=True)["slideCount"] == 6; pg.wait_for_timeout(200)
            ok["same_after_reopen"] = pg.evaluate("deck.slides[0].h.includes('Typed by user')")

            rev = T("get_presentation_info")["revision"]
            T("patch_presentation_json", patch=[{"op": "replace", "path": "/name", "value": "Patched"}, {"op": "move", "from": "/slides/0", "path": "/slides/1"}]); pg.wait_for_timeout(150)
            ok["json_patch_live"] = pg.evaluate("deck.name==='Patched' && deck.slides[1].h.includes('Typed by user')")
            ok["json_patch_atomic"] = "Operation 2" in T("patch_presentation_json", patch=[{"op": "replace", "path": "/name", "value": "No"}, {"op": "remove", "path": "/slides/99"}], fail=True) and T("get_presentation_json", pointer="/name")["value"] == "Patched"
            ok["json_stale_refused"] = "revision" in T("patch_presentation_json", expectRevision=rev, patch=[{"op": "test", "path": "/name", "value": "Patched"}], fail=True)
            v = T("validate_presentation_json", json='{"slides":[\n{"title":1}]}'); ok["json_errors_have_paths"] = v["errors"][0]["path"] == "/slides/0/title"
            ok["json_errors_have_lines"] = "line 2" in T("validate_presentation_json", json='{"slides":[\n{"title" 1}]}')["errors"][0]["path"]
            ok["delete_needs_confirm"] = "CONFIRMATION_REQUIRED" in T("delete_slide", slideRef=0, fail=True)

            # a second agent borrows the same window, then takes it over when the first one leaves
            z = Agent(tmp, "codex", "--tools", "core"); core = z.ask("tools/list")["tools"]
            ok["short_tool_list"] = 40 <= len(core) <= 60
            ok["second_agent_same_window"] = z.tool("get_editor_status", pg)["deck"] == "Patched"
            z.tool("set_presentation_properties", pg, name="By Codex"); pg.wait_for_timeout(150)
            ok["agents_share_the_deck"] = pg.evaluate("deck.name") == "By Codex" and T("get_presentation_info")["name"] == "By Codex"
            hit = z.tool("find_tools", pg, query="rotate object")["tools"][0]; ok["find_tools"] = hit["name"] == "rotate_object" and "degrees" in hit["inputSchema"]["properties"]
            ok["exits_with_agent"] = a.close() == 0
            st = z.tool("get_editor_status", pg); ok["takes_over"] = "connected" in st
            z.close(); b.close()

        # web pages elsewhere cannot reach the server
        h = Agent(tmp); time.sleep(.6); port = json.loads(Path(f"{tmp}/state/daemon.json").read_text())["port"]
        def code(path, **hd):
            try: return urllib.request.urlopen(urllib.request.Request(f"http://127.0.0.1:{port}{path}", headers=hd)).status
            except urllib.error.HTTPError as e: return e.code
        ok["blocks_other_sites"] = [code("/api/mcp/bridge/deck", Origin="https://evil.example"), code("/api/mcp/bridge/deck", Origin="null"), code("/api/mcp/bridge/deck", Host="evil.example"), code("/api/mcp/bridge/deck")] == [403, 403, 403, 200]
        ok["exits_when_agent_quits"] = h.close() == 0
        ok["no_page_errors"] = not errors
    finally:
        if a.p.poll() is None: a.p.kill()
        print(json.dumps({**ok, **({"page_errors": errors} if errors else {})}, indent=1)); shutil.rmtree(tmp, ignore_errors=True)
    assert all(ok.values()), [k for k, v in ok.items() if not v]


if __name__ == "__main__":
    main()
