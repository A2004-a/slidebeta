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
