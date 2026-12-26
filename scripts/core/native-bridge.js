/* Connects the page to the app it runs in: Windows and Linux, Android, then Mac. In an ordinary browser this file does nothing. */
(function () {
  'use strict';
  var pc = window.sbHost, phone = window.sbAndroid;
  if (!(pc && location.protocol === 'slidebeta:') && !(phone && phone.postMessage)) return;
  var n = 0, waiting = {}, call = pc ? pc.call : function (op, data) {
    return new Promise(function (ok, no) { var id = ++n; waiting[id] = [ok, no]; phone.postMessage(JSON.stringify(Object.assign({}, data, { op: op, id: id }))); });
  };
  window.sfNative = {
    app: pc ? pc.app : 'android',
    save: function (o) { return call('save', o); },
    open: function () { return call('open'); },
    edited: function (v) { return call('edited', { value: !!v }); },
    newFile: function () { return call('newFile'); },
    fetchText: function (url) { return call('fetch', { url: url }); },
    fetchImage: function (url) { return call('image', { url: url }); },
    agent: function (start) { return pc ? call('agent', { start: !!start }) : Promise.resolve({ error: 'Agents run on a computer. Use SlideBeta for Mac, Windows or Linux with them.' }); },
    agentStop: function () { return pc ? call('agentStop') : Promise.resolve(true); }
  };
  document.documentElement.classList.add('sf-' + sfNative.app);
  if (pc) return;
  phone.onmessage = function (e) { var r = JSON.parse(e.data), w = waiting[r.id]; delete waiting[r.id]; if (w) r.error ? w[1](new Error(r.error)) : w[0](r.value); };
  /* Android views cannot save a download that lives in the page, so its bytes are handed over in pieces */
  var give = async function (href, name) {
    try {
      var b = await (await fetch(href)).blob(), size = 1 << 20;
      await call('fileStart');
      for (var at = 0; at < b.size; at += size) {
        var part = await new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1] || ''); }; r.onerror = no; r.readAsDataURL(b.slice(at, at + size)); });
        await call('filePart', { data: part });
      }
      await call('fileEnd', { name: name || 'export', type: b.type.split(';')[0] });
    } catch (e) { alert('Could not save the file: ' + (e && e.message || e)); }
  }, queue = Promise.resolve(), local = function (a) { return a && a.hasAttribute('download') && /^(blob|data):/.test(a.href); };
  var send = function (a) { var h = a.href, n = a.download, got = fetch(h).then(function (r) { return r.blob(); }).then(URL.createObjectURL); queue = queue.then(function () { return got; }).then(function (u) { return give(u, n).then(function () { URL.revokeObjectURL(u); }); }).catch(function () {}); };
  var click = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () { if (local(this)) send(this); else click.call(this); };
  document.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[download]'); if (local(a)) { e.preventDefault(); send(a); } }, true);
  window.print = function () { dispatchEvent(new Event('beforeprint')); call('print', { name: window.deck && deck.name || 'SlideBeta' }).finally(function () { dispatchEvent(new Event('afterprint')); }); };
  /* the Back button closes what is on top; the app leaves only when nothing is */
  window.sfBack = function () {
    var d = [].filter.call(document.querySelectorAll('dialog[open]'), function (x) { return x.getClientRects().length; }).pop();
    if (d) { if (d.requestClose) d.requestClose(); else d.close(); return true; }
    var hub = document.getElementById('sfhub'); if (hub && !hub.hidden) { hub.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); return true; }
    var p = document.getElementById('pres'); if (p && p.classList.contains('on')) { stop(); return true; }
    return false;
  };
})();
/* ---------- Mac ---------- */
(function () {
  'use strict';
  var mh = window.webkit && window.webkit.messageHandlers;
  if (!mh || !mh.sbCall || location.protocol !== 'slidebeta:') return;
  var call = function (op, data) { return mh.sbCall.postMessage(Object.assign({ op: op }, data || {})); };
  document.documentElement.classList.add('sf-mac');
  window.sfNative = {
    save: function (o) { return call('save', o); },
    open: function () { return call('open'); },
    edited: function (v) { return call('edited', { value: !!v }); },
    newFile: function () { return call('newFile'); },
    fetchText: function (url) { return call('fetch', { url: url }); },
    fetchImage: function (url) { return call('image', { url: url }); },
    screenshot: function () { return call('screenshot'); },
    agent: function (start) { return call('agent', { start: !!start }); },
    agentStop: function () { return call('agentStop'); }
  };
  /* the editor's own header doubles as the window's title bar */
  document.addEventListener('mousedown', function (e) {
    if (e.button || !e.target.closest || !e.target.closest('header, #sfhub .hh') || e.target.closest('button,input,select,a,textarea,label,form,[role=menu],dialog')) return;
    call(e.detail === 2 ? 'zoom' : 'drag');
  });
  /* WebKit views have no working print() and no clipboard permission prompt, so both go through AppKit. */
  window.print = function () { dispatchEvent(new Event('beforeprint')); var c = document.querySelectorAll('#pr>*'), only = c.length && [].every.call(c, function (e) { return e.classList.contains('slide'); });
    call('print', only ? { w: window.SFW || 960, h: window.SFH || 540 } : {}).finally(function () { dispatchEvent(new Event('afterprint')); }); };
  /* notes, handouts and the shortcut sheet print from a hidden frame or a pop-up, which WebKit views ignore */
  var printer = function (w) {
    try { if (w && w.document) w.print = function () { call('print', { html: '<!DOCTYPE html>' + w.document.documentElement.outerHTML }); }; } catch (_) {}
    return w;
  }, open0 = window.open;
  window.open = function () { return printer(open0.apply(window, arguments)); };
  var cw = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, 'contentWindow');
  Object.defineProperty(HTMLIFrameElement.prototype, 'contentWindow', { configurable: true, enumerable: true, get: function () {
    return printer(cw.get.call(this));
  } });
  var b64 = function (blob) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1] || ''); }; r.onerror = no; r.readAsDataURL(blob); }); };
  var Item = function (d) { this.types = Object.keys(d); this.getType = async function (t) { var v = await d[t]; return typeof v === 'string' ? new Blob([v], { type: t }) : v; }; };
  window.ClipboardItem = Item;
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
    writeText: function (t) { return call('copy', { text: String(t) }); },
    write: async function (items) {
      var o = {};
      for (var it of items) for (var t of it.types) {
        var v = await it.getType(t);
        if (t === 'image/png') o.png = await b64(v); else if (t === 'text/html') o.html = await v.text(); else if (t === 'text/plain') o.text = await v.text();
      }
      return call('copy', o);
    },
    readText: async function () { return (await call('paste')).text || ''; },
    read: async function () {
      var r = await call('paste'), d = {};
      if (r.html) d['text/html'] = r.html;
      if (r.text) d['text/plain'] = r.text;
      if (r.png) d['image/png'] = new Blob([Uint8Array.from(atob(r.png), function (c) { return c.charCodeAt(0); })], { type: 'image/png' });
      return [new Item(d)];
    }
  } });
})();
