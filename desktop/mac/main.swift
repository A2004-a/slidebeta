import AppKit
import UniformTypeIdentifiers
import WebKit

/// Serves the bundled editor from slidebeta://app/ (a real, stable origin, so autosave storage works as on a site)
/// and hands over files the user opened under one-time addresses.
final class AppFiles: NSObject, WKURLSchemeHandler {
    static let types = ["html": "text/html; charset=utf-8", "js": "text/javascript; charset=utf-8", "css": "text/css; charset=utf-8", "svg": "image/svg+xml", "png": "image/png", "json": "application/json"]
    let root: URL
    var opened: [String: URL] = [:]
    init(root: URL) { self.root = root.standardizedFileURL }
    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url else { return }
        var file: URL?
        if url.path.hasPrefix("/__open/") { file = opened.removeValue(forKey: url.lastPathComponent) }
        else {
            let f = root.appendingPathComponent(url.path == "/" || url.path.isEmpty ? "index.html" : url.path).standardizedFileURL
            if f.path.hasPrefix(root.path + "/") { file = f }
        }
        guard let f = file, let data = try? Data(contentsOf: f, options: .mappedIfSafe) else {
            task.didReceive(HTTPURLResponse(url: url, statusCode: 404, httpVersion: "HTTP/1.1", headerFields: nil)!)
            task.didFinish()
            return
        }
        task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: ["Content-Type": AppFiles.types[f.pathExtension.lowercased()] ?? "application/octet-stream", "Content-Length": String(data.count)])!)
        task.didReceive(data)
        task.didFinish()
    }
    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}

/// The small server that Claude Code, Codex, OpenCode and other agents connect to. It ships inside the app, runs on Node.js,
/// listens on this Mac only, and is started when the user turns agents on.
final class AgentServer {
    private var child: Process?
    private let script = Bundle.main.resourceURL!.appendingPathComponent("web/mcp-server/src/bin.js")
    private let state: URL = {
        if let p = ProcessInfo.processInfo.environment["SLIDEBETA_MCP_STATE_DIR"], p.hasPrefix("/") { return URL(fileURLWithPath: p) }
        return FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent("Library/Application Support/SlideBeta/agents/.state")
    }()

    /// The port of a server that is running now, whether this app or an agent started it.
    private func port(of pid: Int32? = nil) -> Int? {
        guard let d = try? Data(contentsOf: state.appendingPathComponent("daemon.json")), let o = try? JSONSerialization.jsonObject(with: d) as? [String: Any],
              let port = o["port"] as? Int, let p = o["pid"] as? Int, pid == nil || Int(pid!) == p, kill(pid_t(p), 0) == 0 else { return nil }
        return port
    }
    /// True when an agent asked for the window in the last 30 seconds.
    func invited(keep: Bool) -> Bool {
        let f = state.appendingPathComponent("open-request")
        guard let t = (try? FileManager.default.attributesOfItem(atPath: f.path))?[.modificationDate] as? Date else { return false }
        if !keep { try? FileManager.default.removeItem(at: f) }
        return -t.timeIntervalSinceNow < 30
    }
    func find(start: Bool, _ done: @escaping ([String: Any]) -> Void) {
        let ask = invited(keep: false)
        let end = { (o: [String: Any]) in DispatchQueue.main.async { done(o.merging(["invited": ask]) { a, _ in a }) } }
        if let p = port() { end(["port": p]); return }
        guard start || ask else { end([:]); return }
        let here = Bundle.main.bundlePath
        guard !here.hasPrefix("/Volumes/"), !here.contains("/AppTranslocation/") else { end(["error": "Drag SlideBeta into your Applications folder and open it from there. Agents need the app to stay in one place."]); return }
        DispatchQueue.global(qos: .userInitiated).async {
            guard let node = AgentServer.node() else { end(["error": "Agents need Node.js 20 or newer, which was not found on this Mac. Install it from nodejs.org, then try again."]); return }
            for port in ["4318", "0"] {
                let p = Process(); p.executableURL = node; p.arguments = [self.script.path, "--http", "--port", port]
                p.standardInput = FileHandle.nullDevice; p.standardOutput = FileHandle.nullDevice; p.standardError = FileHandle.nullDevice
                guard (try? p.run()) != nil else { continue }
                DispatchQueue.main.sync { self.child = p }
                for _ in 0..<80 { if let n = self.port(of: p.processIdentifier) { end(["port": n]); return }; if !p.isRunning { break }; usleep(100_000) }
                if p.isRunning { p.terminate() }
            }
            end(["error": "SlideBeta could not start its local server."])
        }
    }
    func stop() { if let c = child, c.isRunning { c.terminate() }; child = nil }

    /// Apps opened from the Dock do not get the Terminal's PATH, so look where Node.js is usually installed.
    private static func node() -> URL? {
        let fm = FileManager.default, home = fm.homeDirectoryForCurrentUser.path
        var L = ["/opt/homebrew/bin", "/usr/local/bin", home + "/.local/bin", home + "/.local/share/node/bin", home + "/.volta/bin", home + "/.asdf/shims", home + "/.local/share/mise/shims", "/opt/local/bin"]
        let nvm = home + "/.nvm/versions/node"
        L += ((try? fm.contentsOfDirectory(atPath: nvm)) ?? []).sorted { $0.compare($1, options: .numeric) == .orderedDescending }.map { nvm + "/" + $0 + "/bin" }
        for f in L.map({ $0 + "/node" }) where fm.isExecutableFile(atPath: f) {
            let p = Process(), out = Pipe(); p.executableURL = URL(fileURLWithPath: f); p.arguments = ["--version"]; p.standardOutput = out; p.standardError = FileHandle.nullDevice
            guard (try? p.run()) != nil else { continue }
            let v = String(decoding: out.fileHandleForReading.readDataToEndOfFile(), as: UTF8.self); p.waitUntilExit()
            if let n = Int(v.dropFirst().prefix { $0.isNumber }), n >= 20 { return URL(fileURLWithPath: f) }
        }
        return nil
    }
}

final class AppDelegate: NSObject, NSApplicationDelegate, NSWindowDelegate, NSMenuItemValidation, WKScriptMessageHandlerWithReply, WKUIDelegate, WKNavigationDelegate, WKDownloadDelegate {
    private var window: NSWindow!
    private(set) var webView: WKWebView!
    private var files: AppFiles!
    private var ready = false
    private var pending: [URL] = []
    private var document: URL?
    private var popups: [NSWindow] = []
    private let agents = AgentServer()
    /// Text sources that send no CORS headers; the page may ask for these and nothing else.
    private let textHosts: Set<String> = ["export.arxiv.org", "api.datamuse.com", "api.mymemory.translated.net"]
    private let session: URLSession = { let c = URLSessionConfiguration.ephemeral; c.httpShouldSetCookies = false; c.timeoutIntervalForRequest = 15; return URLSession(configuration: c) }()
    private let testing = ProcessInfo.processInfo.environment["SB_TEST_OUT"]

    func applicationDidFinishLaunching(_ note: Notification) {
        buildMenus()
        files = AppFiles(root: Bundle.main.resourceURL!.appendingPathComponent("web"))
        let c = WKWebViewConfiguration()
        c.setURLSchemeHandler(files, forURLScheme: "slidebeta")
        #if SELFTEST
        c.websiteDataStore = .nonPersistent()
        #endif
        c.preferences.javaScriptCanOpenWindowsAutomatically = true
        if #available(macOS 12.3, *) { c.preferences.isElementFullscreenEnabled = true }
        c.mediaTypesRequiringUserActionForPlayback = []
        c.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "sbCall")

        let screen = NSScreen.main?.visibleFrame ?? NSRect(x: 0, y: 0, width: 1440, height: 900)
        let frame = NSRect(x: 0, y: 0, width: min(1480, screen.width * 0.94), height: min(940, screen.height * 0.94))
        window = NSWindow(contentRect: frame, styleMask: [.titled, .closable, .miniaturizable, .resizable, .fullSizeContentView], backing: .buffered, defer: false)
        window.title = "SlideBeta"
        window.titlebarAppearsTransparent = true
        window.titleVisibility = .hidden
        window.toolbar = NSToolbar(identifier: "main")
        window.toolbarStyle = .unifiedCompact
        window.minSize = NSSize(width: 860, height: 560)
        window.isReleasedWhenClosed = false
        window.delegate = self
        window.center()
        window.setFrameAutosaveName("SlideBetaMain")
        webView = WKWebView(frame: frame, configuration: c)
        webView.autoresizingMask = [.width, .height]
        webView.uiDelegate = self
        webView.navigationDelegate = self
        webView.underPageBackgroundColor = .windowBackgroundColor
        window.contentView = webView
        webView.load(URLRequest(url: URL(string: "slidebeta://app/index.html")!))
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
    }
    /// An agent's open_editor brings the app forward; the page then connects to it.
    func applicationDidBecomeActive(_ n: Notification) { if ready, agents.invited(keep: true) { run("window.sfMcpBridge&&sfMcpBridge.invited()") } }
    func applicationWillTerminate(_ n: Notification) { agents.stop() }
    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }

    /// The deck is always autosaved; quitting waits for that so nothing typed in the last seconds is lost.
    func applicationShouldTerminate(_ sender: NSApplication) -> NSApplication.TerminateReply {
        guard ready else { return .terminateNow }
        var done = false
        let finish = { if !done { done = true; sender.reply(toApplicationShouldTerminate: true) } }
        webView.callAsyncJavaScript("flushSave(); await idbPut(JSON.stringify(deck)); return true", arguments: [:], in: nil, in: .page) { _ in finish() }
        DispatchQueue.main.asyncAfter(deadline: .now() + 10) { finish() }
        return .terminateLater
    }

    // MARK: - Files

    func application(_ app: NSApplication, open urls: [URL]) { pending += urls.filter { $0.isFileURL }; openPending() }
    private func openPending() {
        guard ready, let u = pending.first else { return }
        pending = []
        let id = UUID().uuidString
        files.opened[id] = u
        webView.callAsyncJavaScript("return await sfFiles.openNative(id, name)", arguments: ["id": id, "name": u.lastPathComponent], in: nil, in: .page) { r in
            switch r {
            case .success(let v):
                guard v as? Bool == true else { return }
                NSDocumentController.shared.noteNewRecentDocumentURL(u)
                self.setDocument(["slidebeta", "json"].contains(u.pathExtension.lowercased()) ? u : nil) // a PowerPoint original is never overwritten
            case .failure(let e): self.warn("Could not open \(u.lastPathComponent)", e.localizedDescription)
            }
        }
    }
    private func setDocument(_ u: URL?) { document = u; window.representedURL = u; window.title = u?.deletingPathExtension().lastPathComponent ?? "SlideBeta" }
    private func save(_ o: [String: Any], _ reply: @escaping (Any?, String?) -> Void) {
        guard let text = o["text"] as? String else { reply(nil, "nothing to save"); return }
        let write = { (u: URL) in
            do {
                try Data(text.utf8).write(to: u, options: .atomic)
                self.setDocument(u)
                NSDocumentController.shared.noteNewRecentDocumentURL(u)
                reply(["name": u.lastPathComponent], nil)
            } catch { reply(nil, error.localizedDescription) }
        }
        if o["as"] as? Bool != true, let u = document { write(u); return }
        savePanel(o["name"] as? String ?? "presentation.slidebeta", cancelled: { reply(NSNull(), nil) }, write)
    }
    private func savePanel(_ name: String, cancelled: @escaping () -> Void, _ done: @escaping (URL) -> Void) {
        #if SELFTEST
        if let t = testing { done(URL(fileURLWithPath: t).appendingPathComponent(name)); return }
        #endif
        let p = NSSavePanel()
        p.nameFieldStringValue = name
        p.canCreateDirectories = true
        p.isExtensionHidden = false
        p.beginSheetModal(for: window) { r in if r == .OK, let u = p.url { done(u) } else { cancelled() } }
    }
    @objc private func openFile() {
        let p = NSOpenPanel()
        p.allowedContentTypes = ["slidebeta", "json", "pptx", "potx", "ppsx", "odp"].compactMap { UTType(filenameExtension: $0) }
        p.beginSheetModal(for: window) { r in if r == .OK { self.pending = p.urls; self.openPending() } }
    }
    private func warn(_ title: String, _ text: String) {
        let a = NSAlert(); a.messageText = title; a.informativeText = text; a.alertStyle = .warning
        a.beginSheetModal(for: window, completionHandler: nil)
    }

    // MARK: - Page requests

    func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage, replyHandler reply: @escaping (Any?, String?) -> Void) {
        guard m.frameInfo.isMainFrame, m.frameInfo.securityOrigin.protocol == "slidebeta", let o = m.body as? [String: Any], let op = o["op"] as? String else { reply(nil, "not allowed"); return }
        switch op {
        case "save": save(o, reply)
        case "open": openFile(); reply(true, nil)
        case "newFile": setDocument(nil); reply(true, nil)
        case "edited": window.isDocumentEdited = o["value"] as? Bool ?? false; reply(true, nil)
        case "print": printDeck(o); reply(true, nil)
        case "agent": agents.find(start: o["start"] as? Bool ?? false) { reply($0, nil) }
        case "agentStop": agents.stop(); reply(true, nil)
        case "drag": if let e = NSApp.currentEvent, e.type == .leftMouseDown || e.type == .leftMouseDragged { window.performDrag(with: e) }; reply(true, nil)
        case "zoom": window.performZoom(nil); reply(true, nil)
        case "copy":
            let item = NSPasteboardItem()
            if let b = o["png"] as? String, let d = Data(base64Encoded: b) { item.setData(d, forType: .png) }
            if let h = o["html"] as? String { item.setString(h, forType: .html) }
            if let t = o["text"] as? String { item.setString(t, forType: .string) }
            guard !item.types.isEmpty else { reply(nil, "nothing to copy"); return }
            NSPasteboard.general.clearContents()
            NSPasteboard.general.writeObjects([item]) ? reply(true, nil) : reply(nil, "the clipboard is not available")
        case "paste":
            let pb = NSPasteboard.general
            reply(["text": pb.string(forType: .string) ?? "", "html": pb.string(forType: .html) ?? "", "png": pb.data(forType: .png)?.base64EncodedString() ?? ""], nil)
        case "screenshot":
            // The user drags out an area or presses Space for a window; Esc cancels. SlideBeta hides itself first.
            let f = FileManager.default.temporaryDirectory.appendingPathComponent("sb-shot-\(UUID().uuidString).png")
            NSApp.hide(nil)
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.4) {
                let t = Process(); t.executableURL = URL(fileURLWithPath: "/usr/sbin/screencapture"); t.arguments = ["-i", "-x", f.path]
                t.terminationHandler = { _ in DispatchQueue.main.async {
                    NSApp.unhide(nil); NSApp.activate(ignoringOtherApps: true)
                    let d = try? Data(contentsOf: f); try? FileManager.default.removeItem(at: f)
                    reply(d.map { "data:image/png;base64," + $0.base64EncodedString() } ?? "", nil)
                } }
                do { try t.run() } catch { NSApp.unhide(nil); reply(nil, error.localizedDescription) }
            }
        case "fetch", "image":
            guard let u = (o["url"] as? String).flatMap(URL.init(string:)), u.scheme == "https", u.port == nil, let h = u.host, op == "image" ? AppDelegate.isPublic(h) : textHosts.contains(h) else { reply(nil, "blocked address"); return }
            session.dataTask(with: u) { data, resp, err in
                let r = resp as? HTTPURLResponse
                DispatchQueue.main.async {
                    guard let d = data, r?.statusCode == 200 else { reply(nil, err?.localizedDescription ?? "HTTP \(r?.statusCode ?? 0)"); return }
                    if op == "fetch" { reply(String(decoding: d, as: UTF8.self), nil); return }
                    guard let t = r?.mimeType, t.hasPrefix("image/"), d.count < 30_000_000 else { reply(nil, "not an image"); return }
                    reply(["type": t, "data": d.base64EncodedString()], nil)
                }
            }.resume()
        default: reply(nil, "unknown request")
        }
    }
    /// Pictures may come from any public site, never from this Mac or the local network.
    static func isPublic(_ h: String) -> Bool { h.contains(".") && !h.contains(":") && !h.hasSuffix(".local") && !h.hasSuffix(".localhost") && !h.hasSuffix(".internal") && h.range(of: "^[0-9.]+$", options: .regularExpression) == nil }

    /// Slides print on a page of their own shape; notes and handouts (html) print on normal paper from a script-free view.
    private var printView: WKWebView?
    private func printDeck(_ o: [String: Any]) {
        if let html = o["html"] as? String {
            let c = WKWebViewConfiguration(); c.defaultWebpagePreferences.allowsContentJavaScript = false; c.websiteDataStore = .nonPersistent(); c.setURLSchemeHandler(files, forURLScheme: "slidebeta")
            let v = WKWebView(frame: NSRect(x: 0, y: 0, width: 760, height: 1000), configuration: c); v.navigationDelegate = self
            printView = v; v.loadHTMLString(html, baseURL: URL(string: "slidebeta://app/index.html")); return
        }
        /* WebKit prints a CSS pixel as 0.8 point */
        runPrint(webView, slide: (o["w"] as? Double).flatMap { w in (o["h"] as? Double).map { NSSize(width: w * 0.8, height: $0 * 0.8) } })
    }
    private func runPrint(_ v: WKWebView, slide: NSSize?) {
        let info = NSPrintInfo.shared.copy() as! NSPrintInfo
        let m: CGFloat = v === webView ? 0 : 40
        info.topMargin = m; info.bottomMargin = m; info.leftMargin = m; info.rightMargin = m
        info.horizontalPagination = .fit
        if let s = slide { info.paperSize = s; info.orientation = s.width >= s.height ? .landscape : .portrait } else { info.orientation = v === webView ? .landscape : .portrait }
        #if SELFTEST
        if let t = testing { info.jobDisposition = .save; info.dictionary()[NSPrintInfo.AttributeKey.jobSavingURL] = URL(fileURLWithPath: t).appendingPathComponent(v === webView ? "slides.pdf" : "notes.pdf") }
        #endif
        let op = v.printOperation(with: info)
        op.view?.frame = v.bounds
        op.showsPrintPanel = testing == nil
        op.showsProgressPanel = testing == nil
        op.runModal(for: window, delegate: nil, didRun: nil, contextInfo: nil)
    }

    // MARK: - Web view

    func webView(_ w: WKWebView, didFinish navigation: WKNavigation!) {
        if w === printView { runPrint(w, slide: nil); return }
        guard w === webView else { return }
        ready = true
        fullScreen()
        /* the page wires its file handling a moment after load */
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.3) { self.openPending() }
        #if SELFTEST
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.5) { self.selfTest() }
        #endif
    }
    /// If the web process ever dies, reloading brings the autosaved deck back instead of a blank window.
    func webViewWebContentProcessDidTerminate(_ w: WKWebView) { if w === webView { ready = false; w.reload() } }
    func windowDidEnterFullScreen(_ n: Notification) { fullScreen() }
    func windowDidExitFullScreen(_ n: Notification) { fullScreen() }
    private func fullScreen() { run("document.documentElement.classList.toggle('sf-full', \(window.styleMask.contains(.fullScreen)))") }
    private func run(_ js: String) { webView?.evaluateJavaScript(js, completionHandler: nil) }

    private func external(_ url: URL?) -> Bool {
        guard let u = url, let s = u.scheme?.lowercased(), ["http", "https", "mailto", "tel"].contains(s) else { return false }
        NSWorkspace.shared.open(u); return true
    }
    /// Presenter view and the teleprompter write into an empty pop-up; everything else opens in the user's browser.
    func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures f: WKWindowFeatures) -> WKWebView? {
        if external(a.request.url) { return nil }
        guard a.request.url == nil || a.request.url!.absoluteString.isEmpty || a.request.url!.absoluteString == "about:blank" else { return nil }
        let size = NSSize(width: f.width?.doubleValue ?? 1100, height: f.height?.doubleValue ?? 720)
        let n = NSWindow(contentRect: NSRect(origin: .zero, size: size), styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
        let v = WKWebView(frame: NSRect(origin: .zero, size: size), configuration: c)
        v.uiDelegate = self; v.navigationDelegate = self
        n.isReleasedWhenClosed = false; n.title = "SlideBeta Presenter"; n.contentView = v
        if let s = NSScreen.screens.first(where: { $0 != window.screen }) { n.setFrameOrigin(NSPoint(x: s.visibleFrame.midX - size.width / 2, y: s.visibleFrame.midY - size.height / 2)) } else { n.center() }
        popups.append(n)
        NotificationCenter.default.addObserver(forName: NSWindow.willCloseNotification, object: n, queue: .main) { [weak self] _ in v.evaluateJavaScript("window.close()", completionHandler: nil); self?.popups.removeAll { $0 === n } }
        n.makeKeyAndOrderFront(nil)
        return v
    }
    func webViewDidClose(_ w: WKWebView) { popups.first { $0.contentView === w }?.close() }
    func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler h: @escaping (WKNavigationActionPolicy) -> Void) {
        if a.shouldPerformDownload { h(.download); return }
        if a.targetFrame?.isMainFrame ?? false, external(a.request.url) { h(.cancel); return }
        h(.allow)
    }
    func webView(_ w: WKWebView, decidePolicyFor r: WKNavigationResponse, decisionHandler h: @escaping (WKNavigationResponsePolicy) -> Void) { h(r.canShowMIMEType ? .allow : .download) }
    func webView(_ w: WKWebView, navigationAction: WKNavigationAction, didBecome d: WKDownload) { d.delegate = self }
    func webView(_ w: WKWebView, navigationResponse: WKNavigationResponse, didBecome d: WKDownload) { d.delegate = self }
    func download(_ d: WKDownload, decideDestinationUsing r: URLResponse, suggestedFilename n: String, completionHandler h: @escaping (URL?) -> Void) {
        savePanel(n.isEmpty ? "export" : n, cancelled: { h(nil) }) { u in
            try? FileManager.default.removeItem(at: u) // the panel already asked about replacing; WebKit will not write over a file
            h(u)
        }
    }
    func download(_ d: WKDownload, didFailWithError e: Error, resumeData: Data?) { if (e as NSError).code != NSURLErrorCancelled { warn("Export failed", e.localizedDescription) } }

    private func ask(_ text: String, cancel: Bool, field: NSTextField? = nil, _ done: @escaping (Bool) -> Void) {
        #if SELFTEST
        if testing != nil { done(true); return }
        #endif
        let a = NSAlert(); a.messageText = "SlideBeta"; a.informativeText = text
        a.addButton(withTitle: "OK"); if cancel { a.addButton(withTitle: "Cancel") }
        if let f = field { a.accessoryView = f; a.window.initialFirstResponder = f }
        a.beginSheetModal(for: window) { done($0 == .alertFirstButtonReturn) }
    }
    func webView(_ w: WKWebView, runJavaScriptAlertPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo, completionHandler h: @escaping () -> Void) { ask(m, cancel: false) { _ in h() } }
    func webView(_ w: WKWebView, runJavaScriptConfirmPanelWithMessage m: String, initiatedByFrame f: WKFrameInfo, completionHandler h: @escaping (Bool) -> Void) { ask(m, cancel: true, h) }
    func webView(_ w: WKWebView, runJavaScriptTextInputPanelWithPrompt m: String, defaultText d: String?, initiatedByFrame f: WKFrameInfo, completionHandler h: @escaping (String?) -> Void) {
        let t = NSTextField(frame: NSRect(x: 0, y: 0, width: 320, height: 24)); t.stringValue = d ?? ""
        ask(m, cancel: true, field: t) { h($0 ? t.stringValue : nil) }
    }
    func webView(_ w: WKWebView, runOpenPanelWith p: WKOpenPanelParameters, initiatedByFrame f: WKFrameInfo, completionHandler h: @escaping ([URL]?) -> Void) {
        let o = NSOpenPanel(); o.allowsMultipleSelection = p.allowsMultipleSelection; o.canChooseDirectories = p.allowsDirectories
        o.beginSheetModal(for: window) { h($0 == .OK ? o.urls : nil) }
    }
    /// Narration, camera bubble and the coach: only the editor itself may ask, and macOS asks the user the first time.
    func webView(_ w: WKWebView, requestMediaCapturePermissionFor o: WKSecurityOrigin, initiatedByFrame f: WKFrameInfo, type: WKMediaCaptureType, decisionHandler h: @escaping (WKPermissionDecision) -> Void) { h(f.isMainFrame && o.protocol == "slidebeta" ? .grant : .deny) }

    // MARK: - Menus

    /// Most items press the matching button in the editor, so both always do the same thing.
    @objc private func press(_ i: NSMenuItem) { if let id = i.representedObject as? String { run("(function(b){b&&b.click()})(document.querySelector('\(id)'))") } }
    @objc private func script(_ i: NSMenuItem) { if let js = i.representedObject as? String { run(js) } }
    @objc private func zoomIn() { webView.pageZoom = min(2, webView.pageZoom + 0.1) }
    @objc private func zoomOut() { webView.pageZoom = max(0.6, webView.pageZoom - 0.1) }
    @objc private func actual() { webView.pageZoom = 1 }
    @objc private func site() { NSWorkspace.shared.open(URL(string: "https://github.com/A2004-a/slidebeta")!) }
    func validateMenuItem(_ i: NSMenuItem) -> Bool { i.action == #selector(press(_:)) || i.action == #selector(script(_:)) ? ready : true }

    private func buildMenus() {
        let bar = NSMenu(); NSApp.mainMenu = bar
        func menu(_ t: String) -> NSMenu { let i = NSMenuItem(), m = NSMenu(title: t); i.submenu = m; bar.addItem(i); return m }
        func add(_ m: NSMenu, _ t: String, _ s: Selector, _ k: String = "", _ mods: NSEvent.ModifierFlags = .command, _ o: String? = nil) { let i = m.addItem(withTitle: t, action: s, keyEquivalent: k); i.keyEquivalentModifierMask = mods; i.representedObject = o }
        func btn(_ m: NSMenu, _ t: String, _ id: String, _ k: String = "", _ mods: NSEvent.ModifierFlags = .command) { add(m, t, #selector(press(_:)), k, mods, id) }
        func js(_ m: NSMenu, _ t: String, _ code: String, _ k: String = "", _ mods: NSEvent.ModifierFlags = .command) { add(m, t, #selector(script(_:)), k, mods, code) }
        let a = menu("SlideBeta")
        add(a, "About SlideBeta", #selector(NSApplication.orderFrontStandardAboutPanel(_:))); a.addItem(.separator())
        add(a, "Hide SlideBeta", #selector(NSApplication.hide(_:)), "h"); add(a, "Hide Others", #selector(NSApplication.hideOtherApplications(_:)), "h", [.command, .option]); add(a, "Show All", #selector(NSApplication.unhideAllApplications(_:))); a.addItem(.separator())
        add(a, "Quit SlideBeta", #selector(NSApplication.terminate(_:)), "q")
        let f = menu("File")
        js(f, "New Presentation", "[].find.call(document.querySelectorAll('#tools button,#t2 button'),b=>b.textContent.trim()==='New deck').click()", "n")
        add(f, "Open…", #selector(openFile), "o"); f.addItem(.separator())
        js(f, "Save", "sfFiles.save(false)", "s"); js(f, "Save As…", "sfFiles.save(true)", "s", [.command, .shift]); f.addItem(.separator())
        btn(f, "Export PowerPoint…", "#pptx", "e", [.command, .option]); btn(f, "Export Video…", "#sf_exp_vid"); btn(f, "Export Images…", "#png"); btn(f, "Export Web Page…", "#web"); btn(f, "Edit as JSON…", "#sf_json_btn"); f.addItem(.separator())
        btn(f, "Export PDF…", "#sf_pdf_direct"); btn(f, "Print…", "#pdf", "p"); add(f, "Close Window", #selector(NSWindow.performClose(_:)), "w")
        let e = menu("Edit")
        btn(e, "Undo", "#un", "z"); btn(e, "Redo", "#re", "z", [.command, .shift]); e.addItem(.separator())
        add(e, "Cut", #selector(NSText.cut(_:)), "x"); add(e, "Copy", #selector(NSText.copy(_:)), "c"); add(e, "Paste", #selector(NSText.paste(_:)), "v"); add(e, "Select All", #selector(NSText.selectAll(_:)), "a"); e.addItem(.separator())
        btn(e, "Find and Replace…", "#farb", "f")
        let s = menu("Search")
        js(s, "Search Everything…", "sfSearch.open()", "e", [.command, .shift]); s.addItem(.separator())
        for (t, c) in [("Photos", "photos"), ("Icons", "icons"), ("Art", "art"), ("Nature and Science", "science"), ("Papers and Books", "papers"), ("Facts and Web", "facts")] { js(s, t + "…", "sfSearch.open('\(c)')") }
        s.addItem(.separator()); btn(s, "Find a Command…", "#cmb")
        let v = menu("View")
        btn(v, "Slide Sorter", "#srb"); btn(v, "Light or Dark", "#mode"); v.addItem(.separator())
        add(v, "Actual Size", #selector(actual), "0"); add(v, "Zoom In", #selector(zoomIn), "+"); add(v, "Zoom Out", #selector(zoomOut), "-"); v.addItem(.separator())
        add(v, "Enter Full Screen", #selector(NSWindow.toggleFullScreen(_:)), "f", [.command, .control])
        let p = menu("Slide Show")
        btn(p, "Present", "#play", "\r"); btn(p, "Presenter View", "#sfpv", "\r", [.command, .option])
        let w = menu("Window")
        add(w, "Minimize", #selector(NSWindow.performMiniaturize(_:)), "m"); add(w, "Zoom", #selector(NSWindow.performZoom(_:))); NSApp.windowsMenu = w
        let h = menu("Help"); btn(h, "Shortcuts and Help", "#hlb"); btn(h, "Connect an Agent…", "#sfm_agent"); add(h, "SlideBeta on GitHub", #selector(site)); NSApp.helpMenu = h
    }

    #if SELFTEST
    private func selfTest() {
        guard let out = testing, let code = try? String(contentsOfFile: out + "/test.js", encoding: .utf8) else { return }
        webView.callAsyncJavaScript(code, arguments: [:], in: nil, in: .page) { r in
            var t = "\(r)"
            if case .success(let v) = r { t = v as? String ?? "\(String(describing: v))" }
            t += "\nmenu targets missing: "
            let ids = NSApp.mainMenu!.items.flatMap { $0.submenu!.items }.filter { $0.action == #selector(self.press(_:)) }.compactMap { $0.representedObject as? String }
            self.webView.evaluateJavaScript("\(ids).filter(q=>!document.querySelector(q)).join()") { v, _ in
                t += "\(v ?? "?")\nwindow: \(self.window.title) popups: \(self.popups.count)"
                self.webView.takeSnapshot(with: nil) { i, _ in
                    if let d = i?.tiffRepresentation, let p = NSBitmapImageRep(data: d)?.representation(using: .png, properties: [:]) { try? p.write(to: URL(fileURLWithPath: out + "/shot.png")) }
                    DispatchQueue.main.asyncAfter(deadline: .now() + 2) { try? t.write(toFile: out + "/result.txt", atomically: true, encoding: .utf8); NSApp.terminate(nil) }
                }
            }
        }
    }
    #endif
}

let app = NSApplication.shared
app.setActivationPolicy(.regular)
let delegate = AppDelegate()
app.delegate = delegate
app.run()
