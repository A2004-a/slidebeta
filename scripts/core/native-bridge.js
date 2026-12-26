/* SlideBeta for Mac: connects the page to the native window. In an ordinary browser this file does nothing. */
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
