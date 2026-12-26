/* SlideBeta CSS Export & Popup Helper (works on both file:// and http://) */
window.sfPopupHeadCss = function() {
  var baseHref = '';
  try {
    baseHref = '<base href="' + String(location.href).replace(/"/g, '&quot;') + '">';
  } catch (_) {}
  return baseHref + Array.prototype.map.call(
    document.querySelectorAll('link[rel="stylesheet"],style'),
    function(el) { return el.outerHTML; }
  ).join('');
};

window.sfGetAllCssTextAsync = async function() {
  var parts = [];
  var needBundle = false;
  for (var i = 0; i < document.styleSheets.length; i++) {
    var sheet = document.styleSheets[i];
    try {
      var rules = sheet.cssRules;
      var txt = [];
      for (var j = 0; j < rules.length; j++) txt.push(rules[j].cssText);
      parts.push(txt.join('\n'));
    } catch (e) {
      if (sheet.href) needBundle = true;
    }
  }
  if (needBundle) {
    if (!window.__SF_STATIC_CSS_BUNDLE) {
      await new Promise(function(resolve) {
        var s = document.createElement('script');
        s.src = 'styles/export-css-bundle.js';
        s.onload = resolve;
        s.onerror = resolve;
        document.head.appendChild(s);
      });
    }
    if (window.__SF_STATIC_CSS_BUNDLE) {
      parts.unshift(window.__SF_STATIC_CSS_BUNDLE);
    }
  }
  return parts.join('\n');
};
/* One place that wraps slide HTML in an SVG for rasterizing. WebKit (Safari and the Mac app) ignores viewBox scaling for
   positioned content inside foreignObject and drew every export at half size in a corner, so there the content itself is scaled. */
window.sfIsWebKit = /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg|Android/.test(navigator.userAgent);
window.sfSlideSvg = function (W, H, w, h, css, html) {
  const style = '<style xmlns="http://www.w3.org/1999/xhtml"><![CDATA[' + css + ']]></style>';
  const open = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '"';
  if (!window.sfIsWebKit) return open + ' viewBox="0 0 ' + w + ' ' + h + '"><foreignObject width="' + w + '" height="' + h + '">' + style + html + '</foreignObject></svg>';
  return open + '><foreignObject width="' + W + '" height="' + H + '">' + style +
    '<div xmlns="http://www.w3.org/1999/xhtml" style="position:absolute;left:0;top:0;width:' + w + 'px;height:' + h + 'px;transform-origin:0 0;transform:scale(' + W / w + ',' + H / h + ')">' + html + '</div></foreignObject></svg>';
};
