/* SlideBeta V3 Document Engine Upgrade: Schema Versioning V3, Migrations, Relationship Graph & Centralized Asset Manager */
(function () {
  'use strict';
  if (window.sfDocV3 && window.sfAssets) return;

  const SCHEMA_VERSION = 3;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return c === '&' ? '&amp;' : c === '<' ? '&lt;' : c === '>' ? '&gt;' : c === '"' ? '&quot;' : '&#39;';
    });
  }

  function hashStr(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return 'a_' + h.toString(16).padStart(8, '0') + '_' + s.length.toString(36);
  }

  function safeMediaUrl(raw, kind) {
    const t = String(raw == null ? '' : raw).trim();
    const compact = t.replace(/[\s\u0000-\u001f]+/g, '');
    if (!compact) return '';
    if (/^https?:\/\//i.test(compact)) return t;
    if (/^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/i.test(compact)) return compact;
    if (/^data:image\/svg\+xml/i.test(compact) && !/<script|on\w+\s*=|javascript:/i.test(t)) return t;
    if ((kind === 'audio' || kind === 'any') && /^data:audio\/(mp3|mpeg|wav|ogg|webm|mp4|aac|x-wav);base64,[A-Za-z0-9+/=]+$/i.test(compact)) return compact;
    if ((kind === 'video' || kind === 'any') && /^data:video\/(mp4|webm|ogg);base64,[A-Za-z0-9+/=]+$/i.test(compact)) return compact;
    return '';
  }

  function estBytes(src) {
    if (!src) return 0;
    const idx = src.indexOf('base64,');
    if (idx !== -1) return Math.floor(((src.length - idx - 7) * 3) / 4);
    return src.length;
  }

  function parseMime(src, kind) {
    const m = /^data:([^;,]+)/i.exec(src || '');
    if (m) return m[1].toLowerCase();
    if (/^blob:/i.test(src)) return 'blob/' + kind;
    const extM = /\.([a-z0-9]{2,5})(?:[?#]|$)/i.exec(src || '');
    return extM ? (kind + '/' + extM[1].toLowerCase()) : (kind + '/unknown');
  }

  function scanAssets(targetDeck, indexOnly) {
    const d = targetDeck || window.deck;
    const byFp = new Map();
    let totalOccurrences = 0;
    let totalBytes = 0;

    function record(kind, rawSrc, slideIdx, contextTag) {
      const src = String(rawSrc || '').trim();
      totalOccurrences++;
      const fp = hashStr(kind + '|' + src);
      const compact = src.replace(/[\s\u0000-\u001f]+/g, '');
      let storage = 'external';
      let broken = false;
      let brokenReason = '';
      if (!compact) {
        storage = 'broken';
        broken = true;
        brokenReason = 'Empty media source URL';
      } else if (/^blob:/i.test(compact)) {
        storage = 'broken';
        broken = true;
        brokenReason = 'Ephemeral blob: URL breaks after reload';
      } else if (/^(javascript|vbscript|data:text\/html|file:)/i.test(compact)) {
        storage = 'broken';
        broken = true;
        brokenReason = 'Unsafe or unportable protocol (' + compact.split(':')[0] + ':)';
      } else if (/^data:/i.test(compact)) {
        storage = 'embedded';
        if (!safeMediaUrl(src, kind)) {
          broken = true;
          brokenReason = 'Invalid or disallowed data URI format';
        }
      } else if (!/^https?:\/\//i.test(compact)) {
        storage = 'external';
      }

      const bytes = estBytes(src);
      let rec = byFp.get(fp);
      if (!rec) {
        rec = {
          id: fp,
          fingerprint: fp,
          kind: kind,
          storage: storage,
          mime: parseMime(src, kind),
          bytes: bytes,
          broken: broken,
          brokenReason: brokenReason,
          slides: [],
          occurrences: 0,
          context: contextTag,
          previewUrl: storage === 'embedded' ? (indexOnly ? '' : src) : src.slice(0, 512),
          src: indexOnly ? undefined : src
        };
        if (storage === 'embedded') totalBytes += bytes;
        byFp.set(fp, rec);
      }
      rec.occurrences++;
      if (slideIdx >= 0 && rec.slides.indexOf(slideIdx) < 0) rec.slides.push(slideIdx);
    }

    if (d && d.logo && d.logo.src) {
      record('image', d.logo.src, -1, 'Master Logo');
    }

    const slides = (d && Array.isArray(d.slides)) ? d.slides : [];
    const mediaRe = /<(img|video|audio|source)\b[^>]*?\b(?:src|poster)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
    const bgUrlRe = /background(?:-image)?\s*:[^;"]*?url\(\s*['"]?([^'")]+)['"]?\s*\)/gi;

    for (let i = 0; i < slides.length; i++) {
      const h = (slides[i] && typeof slides[i].h === 'string') ? slides[i].h : '';
      if (!h) continue;
      if (h.indexOf('<img') !== -1 || h.indexOf('<video') !== -1 || h.indexOf('<audio') !== -1 || h.indexOf('<source') !== -1) {
        // Parse carefully using DOM template so poster + src + nested sources match accurately
        const tpl = document.createElement('template');
        tpl.innerHTML = h;
        const els = tpl.content.querySelectorAll('img,video,audio');
        for (let k = 0; k < els.length; k++) {
          const el = els[k];
          const tag = el.tagName.toLowerCase();
          if (tag === 'img') {
            record('image', el.getAttribute('src') || '', i, el.getAttribute('alt') || 'Image');
          } else {
            let s = el.getAttribute('src') || '';
            if (!s) {
              const srcChild = el.querySelector('source');
              if (srcChild) s = srcChild.getAttribute('src') || '';
            }
            record(tag, s, i, tag.toUpperCase());
            const poster = el.getAttribute('poster');
            if (poster) record('image', poster, i, 'Video Poster');
          }
        }
        mediaRe.lastIndex = 0;
      }
      if (h.indexOf('url(') !== -1) {
        bgUrlRe.lastIndex = 0;
        let m;
        while ((m = bgUrlRe.exec(h)) !== null) {
          record('image', m[1], i, 'CSS Background');
        }
      }
    }

    const items = Array.from(byFp.values());
    const duplicates = items.filter(function (x) { return x.occurrences > 1; });
    const broken = items.filter(function (x) { return x.broken; });
    const external = items.filter(function (x) { return !x.broken && x.storage === 'external'; });
    const large = items.filter(function (x) { return x.storage === 'embedded' && x.bytes > 800 * 1024; });

    return {
      totalUnique: items.length,
      totalOccurrences: totalOccurrences,
      totalBytes: totalBytes,
      items: items,
      duplicates: duplicates,
      broken: broken,
      external: external,
      large: large
    };
  }

  function buildManifest(scanRes) {
    return (scanRes.items || []).map(function (it) {
      return {
        id: it.id,
        kind: it.kind,
        storage: it.storage,
        mime: it.mime,
        bytes: it.bytes,
        slides: it.slides.slice(),
        occurrences: it.occurrences,
        broken: !!it.broken,
        url: it.storage === 'external' ? (it.previewUrl || '') : undefined
      };
    });
  }

  function buildRelationships(d) {
    const slides = (d && Array.isArray(d.slides)) ? d.slides : [];
    const rels = { slides: [] };
    const linkRe = /href\s*=\s*"#slide-(\d+)"|data-slide-jump="(\d+)"/gi;
    for (let i = 0; i < slides.length; i++) {
      const s = slides[i];
      const h = (s && s.h) || '';
      const targets = [];
      if (h.indexOf('slide') !== -1) {
        linkRe.lastIndex = 0;
        let m;
        while ((m = linkRe.exec(h)) !== null) {
          const targetIdx = parseInt(m[1] || m[2], 10);
          if (!isNaN(targetIdx) && targets.indexOf(targetIdx) < 0) targets.push(targetIdx);
        }
      }
      rels.slides.push({
        index: i,
        id: s.id,
        layoutId: s.layoutId || 'default',
        masterId: s.masterId || 'main',
        linksToSlides: targets
      });
    }
    return rels;
  }

  function migrateDeck(d, opts) {
    if (!d || typeof d !== 'object') return d;
    const prevVer = +d.schemaVersion || 1;
    if (!Array.isArray(d.slides) || !d.slides.length) {
      d.slides = [{ h: '<div class="s"></div>' }];
    }
    for (let i = 0; i < d.slides.length; i++) {
      const s = d.slides[i];
      if (!s || typeof s !== 'object') {
        d.slides[i] = { id: 'sl_' + (i + 1), h: '<div class="s"></div>' };
        continue;
      }
      if (!s.id || typeof s.id !== 'string') {
        s.id = 'sl_' + (i + 1) + '_' + hashStr(String(i) + '|' + String(s.h || '').slice(0, 64)).slice(2, 8);
      }
      if (typeof s.h !== 'string') s.h = '<div class="s"></div>';
    }
    if (!d.meta || typeof d.meta !== 'object') d.meta = {};
    if (!d.meta.createdAt) d.meta.createdAt = d.ts || Date.now();
    d.meta.updatedAt = Date.now();
    d.meta.generator = 'SlideBeta v0.1.0';
    if (prevVer < SCHEMA_VERSION) d.meta.migratedFrom = prevVer;
    if (typeof d.meta.author !== 'string') d.meta.author = '';
    if (typeof d.meta.description !== 'string') d.meta.description = '';

    // Bridge sections
    if (!Array.isArray(d.sections) && Array.isArray(d.sec)) d.sections = d.sec;
    if (Array.isArray(d.sections) && !Array.isArray(d.sec)) d.sec = d.sections;
    if (!Array.isArray(d.masters)) d.masters = (d.master && typeof d.master === 'object') ? [d.master] : [];
    if (!Array.isArray(d.layouts)) d.layouts = [];

    d.schemaVersion = SCHEMA_VERSION;

    if (!opts || !opts.skipScan) {
      const scanRes = scanAssets(d, true);
      d.assets = buildManifest(scanRes);
      d.relationships = buildRelationships(d);
    }
    return d;
  }

  function serializeDeck(d) {
    const src = d || window.deck;
    migrateDeck(src, { skipScan: false });
    /* everything on the deck is kept, so a setting added later is never lost on save; names starting with _ are temporary */
    const rest = {};
    Object.keys(src).forEach(function (k) { if (k[0] !== '_' && typeof src[k] !== 'function') rest[k] = src[k]; });
    return Object.assign(rest, {
      schemaVersion: SCHEMA_VERSION,
      app: 'slidebeta',
      meta: src.meta,
      name: src.name,
      theme: src.theme,
      tr: src.tr || '',
      num: !!src.num,
      foot: src.foot || '',
      logo: src.logo || null,
      brand: src.brand || null,
      master: src.master || null,
      masters: src.masters || [],
      layouts: src.layouts || [],
      sec: src.sec || src.sections || null,
      sections: src.sections || src.sec || null,
      customShows: src.customShows || null,
      auto: src.auto || 0,
      useT: !!src.useT,
      target: src.target || 0,
      loop: !!src.loop,
      cfg: src.cfg || null,
      assets: src.assets || [],
      relationships: src.relationships || null,
      slides: src.slides
    });
  }

  function auditAssets(d) {
    const scanRes = scanAssets(d || window.deck, false);
    const warnings = [];
    scanRes.broken.forEach(function (it) {
      warnings.push({
        severity: 'error',
        code: 'BROKEN_ASSET',
        message: 'Broken ' + it.kind + ' (' + it.brokenReason + ') on slide(s): ' + it.slides.map(function (i) { return 'S' + (i + 1); }).join(', ')
      });
    });
    scanRes.external.forEach(function (it) {
      warnings.push({
        severity: 'warning',
        code: 'EXTERNAL_LINKED_ASSET',
        message: 'External ' + it.kind + ' link may fail offline: ' + (it.previewUrl || '').slice(0, 80)
      });
    });
    scanRes.large.forEach(function (it) {
      warnings.push({
        severity: 'warning',
        code: 'LARGE_ASSET',
        message: 'Large embedded ' + it.kind + ' (' + Math.round(it.bytes / 1024) + ' KB) on slide(s): ' + it.slides.map(function (i) { return 'S' + (i + 1); }).join(', ')
      });
    });
    return {
      ok: scanRes.broken.length === 0,
      warnings: warnings,
      report: scanRes
    };
  }

  function replaceAsset(oldFingerprintOrSrc, newSrc, newAlt) {
    const d = window.deck;
    if (!d || !Array.isArray(d.slides)) return { updatedSlides: 0, updatedElements: 0 };
    const validated = safeMediaUrl(newSrc, 'any');
    if (!validated) throw new Error('Invalid or unsafe media URL.');

    const scanRes = scanAssets(d, false);
    const matchItem = scanRes.items.find(function (it) {
      return it.fingerprint === oldFingerprintOrSrc || it.src === oldFingerprintOrSrc;
    });
    const oldSrc = matchItem ? matchItem.src : oldFingerprintOrSrc;
    let updatedSlides = 0;
    let updatedElements = 0;

    function runReplace() {
      if (d.logo && d.logo.src === oldSrc && validated.indexOf('data:image/') === 0) {
        d.logo.src = validated;
        updatedElements++;
      }
      for (let i = 0; i < d.slides.length; i++) {
        const s = d.slides[i];
        if (!s || typeof s.h !== 'string') continue;
        const tpl = document.createElement('template');
        tpl.innerHTML = s.h;
        let touched = false;
        tpl.content.querySelectorAll('img,video,audio,source').forEach(function (el) {
          if ((el.getAttribute('src') || '').trim() === oldSrc) {
            el.setAttribute('src', validated);
            if (el.tagName === 'IMG' && typeof newAlt === 'string' && newAlt) el.setAttribute('alt', newAlt);
            updatedElements++;
            touched = true;
          }
          if ((el.getAttribute('poster') || '').trim() === oldSrc) {
            el.setAttribute('poster', validated);
            updatedElements++;
            touched = true;
          }
        });
        tpl.content.querySelectorAll('[style*="url("]').forEach(function (el) {
          const bg = el.style.backgroundImage || el.style.background || '';
          if (bg.indexOf(oldSrc) !== -1) {
            if (el.style.backgroundImage) el.style.backgroundImage = bg.split(oldSrc).join(validated);
            else el.style.background = bg.split(oldSrc).join(validated);
            updatedElements++;
            touched = true;
          }
        });
        if (touched) {
          s.h = tpl.innerHTML;
          updatedSlides++;
        }
      }
      migrateDeck(d, { skipScan: false });
      if (typeof window.render === 'function') window.render();
    }

    if (window.sfCmd && typeof window.sfCmd.group === 'function') {
      window.sfCmd.group('Replace asset across deck', runReplace);
    } else {
      runReplace();
    }
    return { updatedSlides: updatedSlides, updatedElements: updatedElements };
  }

  function compressImageDataUrl(src, callback) {
    const im = new Image();
    im.onload = function () {
      const maxDim = 1280;
      const k = Math.min(1, maxDim / Math.max(im.width || 1, im.height || 1));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.width * k));
      c.height = Math.max(1, Math.round(im.height * k));
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(im, 0, 0, c.width, c.height);
      callback(null, c.toDataURL('image/jpeg', 0.78));
    };
    im.onerror = function () { callback(new Error('Could not decode image for compression')); };
    im.src = src;
  }

  function openDialog() {
    let dlg = document.getElementById('sf_assets_dlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'sf_assets_dlg';
      dlg.style.cssText = 'max-width:780px;width:92vw;border-radius:14px;border:1px solid #334155;background:#0f172a;color:#f1f5f9;padding:18px;box-shadow:0 24px 60px rgba(0,0,0,.55);font:13px/1.45 system-ui,sans-serif';
      document.body.appendChild(dlg);
    }
    function drawBody() {
      const audit = auditAssets(window.deck);
      const rep = audit.report;
      const kb = (rep.totalBytes / 1024).toFixed(1);
      const warnHtml = audit.warnings.length
        ? '<div style="background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.4);border-radius:8px;padding:8px 10px;margin:8px 0">' +
          audit.warnings.map(function (w) {
            return '<div style="color:' + (w.severity === 'error' ? '#fca5a5' : '#fde68a') + ';font-size:12px">• ' + esc(w.message) + '</div>';
          }).join('') + '</div>'
        : '<div style="background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.35);border-radius:8px;padding:7px 10px;margin:8px 0;color:inherit;font-size:12px">All deck assets validated with no broken links.</div>';

      const rows = rep.items.map(function (it, idx) {
        const thumb = it.kind === 'image' && !it.broken && it.src
          ? '<img src="' + esc(it.src) + '" alt="" style="width:44px;height:32px;object-fit:cover;border-radius:4px;background:var(--ui)">'
          : '<span style="display:inline-flex;width:44px;height:32px;align-items:center;justify-content:center;background:var(--ui);border-radius:4px;font-size:11px">' + esc(it.kind.toUpperCase()) + '</span>';
        const slideTxt = it.slides.map(function (s) { return 'S' + (s + 1); }).join(', ') || 'Master';
        const badgeCol = it.broken ? '#ef4444' : (it.storage === 'external' ? '#f59e0b' : '#10b981');
        return '<tr data-fp="' + esc(it.fingerprint) + '" style="border-bottom:1px solid var(--ul)">' +
          '<td style="padding:7px">' + thumb + '</td>' +
          '<td style="padding:7px"><b>' + esc(it.context || it.kind) + '</b><div style="font-size:11px;opacity:.75">' + esc(it.mime) + ' · ' + (it.bytes > 1024 ? Math.round(it.bytes / 1024) + ' KB' : it.bytes + ' B') + '</div></td>' +
          '<td style="padding:7px"><span style="padding:2px 6px;border-radius:99px;font-size:11px;background:' + badgeCol + '22;color:' + badgeCol + '">' + esc(it.broken ? 'broken' : it.storage) + '</span></td>' +
          '<td style="padding:7px;font-size:12px">' + esc(slideTxt) + ' (' + it.occurrences + 'x)</td>' +
          '<td style="padding:7px;white-space:nowrap;display:flex;gap:5px;flex-wrap:wrap">' +
            (it.slides.length ? '<button type="button" class="btn sf-as-jump" data-idx="' + it.slides[0] + '">Go S' + (it.slides[0] + 1) + '</button>' : '') +
            '<button type="button" class="btn sf-as-rep" data-ridx="' + idx + '">Replace…</button>' +
            (it.kind === 'image' && it.storage === 'embedded' && it.bytes > 120 * 1024 ? '<button type="button" class="btn sf-as-cmp" data-ridx="' + idx + '">Compress</button>' : '') +
          '</td></tr>';
      }).join('') || '<tr><td colspan="5" style="padding:16px;text-align:center;opacity:.7">No images, audio, or video assets in this presentation yet.</td></tr>';

      dlg.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">' +
          '<div><h3 style="margin:0;font-size:16px">Centralized Asset Manager (Schema v' + SCHEMA_VERSION + ')</h3>' +
          '<div style="font-size:12px;opacity:.75">Unique: <b>' + rep.totalUnique + '</b> · References: <b>' + rep.totalOccurrences + '</b> · Embedded footprint: <b>' + kb + ' KB</b> · Broken: <b>' + rep.broken.length + '</b></div></div>' +
          '<button type="button" class="btn" id="sf_as_close">Close</button>' +
        '</div>' +
        warnHtml +
        '<div style="max-height:52vh;overflow:auto;border:1px solid var(--ul);border-radius:8px;margin-top:8px">' +
          '<table style="width:100%;border-collapse:collapse">' +
            '<thead><tr style="background:var(--ui);text-align:left;font-size:11px;text-transform:uppercase">' +
              '<th style="padding:7px">Preview</th><th style="padding:7px">Asset</th><th style="padding:7px">Status</th><th style="padding:7px">Slides</th><th style="padding:7px">Actions</th>' +
            '</tr></thead><tbody>' + rows + '</tbody>' +
          '</table>' +
        '</div>' +
        '<input type="file" id="sf_as_file" accept="image/*,audio/*,video/*" hidden>';

      dlg.querySelector('#sf_as_close').onclick = function () { dlg.close(); };
      dlg.querySelectorAll('.sf-as-jump').forEach(function (b) {
        b.onclick = function () {
          const i = parseInt(b.getAttribute('data-idx'), 10);
          if (!isNaN(i) && typeof window.go === 'function') window.go(i);
          dlg.close();
        };
      });
      const fileInp = dlg.querySelector('#sf_as_file');
      let pendingItem = null;
      fileInp.onchange = function () {
        const f = fileInp.files[0];
        fileInp.value = '';
        if (!f || !pendingItem) return;
        const r = new FileReader();
        r.onload = function () {
          try {
            replaceAsset(pendingItem.fingerprint, r.result, f.name.replace(/\.[^.]+$/, ''));
            drawBody();
          } catch (err) {
            alert(err.message);
          }
        };
        r.readAsDataURL(f);
      };
      dlg.querySelectorAll('.sf-as-rep').forEach(function (b) {
        b.onclick = async function () {
          pendingItem = rep.items[parseInt(b.getAttribute('data-ridx'), 10)];
          if (!pendingItem) return;
          const url = (await sfPrompt('Paste a replacement https:// URL (or leave blank to pick a local file):', ''));
          if (url === null) return;
          if (url.trim()) {
            try {
              replaceAsset(pendingItem.fingerprint, url.trim());
              drawBody();
            } catch (err) {
              alert(err.message);
            }
          } else {
            fileInp.click();
          }
        };
      });
      dlg.querySelectorAll('.sf-as-cmp').forEach(function (b) {
        b.onclick = function () {
          const item = rep.items[parseInt(b.getAttribute('data-ridx'), 10)];
          if (!item || !item.src) return;
          compressImageDataUrl(item.src, function (err, compressed) {
            if (err) { alert(err.message); return; }
            if (compressed.length < item.src.length) {
              replaceAsset(item.fingerprint, compressed);
              drawBody();
            } else {
              alert('Image is already compact.');
            }
          });
        };
      });
    }
    drawBody();
    if (typeof dlg.showModal === 'function' && !dlg.open) dlg.showModal();
    else dlg.setAttribute('open', '');
  }

  // Migrate initial loaded deck synchronously
  if (window.deck) migrateDeck(window.deck, { skipScan: false });

  // Wrap render() so project imports (#pf) & deck updates stay on Schema V3
  const origRender = window.render;
  if (typeof origRender === 'function' && !origRender.__sfDocV3) {
    window.render = function () {
      if (window.deck) migrateDeck(window.deck, { skipScan: true });
      return origRender.apply(this, arguments);
    };
    window.render.__sfDocV3 = 1;
  }

  function wireUI() {
    const svBtn = document.getElementById('sv');
    if (svBtn && !svBtn.__sfDocV3) {
      svBtn.onclick = function () {
        if (window.sfCmd) window.sfCmd.setDirty(false);
        const payload = serializeDeck(window.deck);
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify(payload)], { type: 'application/json' }));
        a.download = ((window.deck && window.deck.name ? window.deck.name : '').replace(/[^\w\- ]+/g, '').trim() || 'presentation') + '.slidebeta.json';
        a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      };
      svBtn.__sfDocV3 = 1;
    }

    const tools = document.getElementById('tools');
    if (tools && !document.getElementById('sfv_assets_btn')) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn';
      b.id = 'sfv_assets_btn';
      b.textContent = 'Assets';
      b.title = 'Centralized Asset Manager: inspect, validate, compress & replace media';
      b.onclick = openDialog;
      tools.appendChild(b);
    }

    try {
      const rb = window.sfRibbon;
      if (rb && rb.tabs) {
        if (rb.tabs.Insert) {
          const ig = rb.tabs.Insert.find(function (g) { return /image|media/i.test(g[0]); }) || rb.tabs.Insert[0];
          if (ig && ig[1].indexOf('#sfv_assets_btn') < 0) ig[1].push('#sfv_assets_btn');
        }
        if (rb.tabs.Review) {
          const dg = rb.tabs.Review.find(function (g) { return /deck/i.test(g[0]); }) || rb.tabs.Review[0];
          if (dg && dg[1].indexOf('#sfv_assets_btn') < 0) dg[1].push('#sfv_assets_btn');
        }
        if (typeof rb.render === 'function') rb.render();
      }
    } catch (_) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wireUI);
  } else {
    setTimeout(wireUI, 0);
  }

  window.sfDocV3 = {
    SCHEMA_VERSION: SCHEMA_VERSION,
    migrate: migrateDeck,
    serialize: serializeDeck,
    buildRelationships: buildRelationships
  };
  window.sfAssets = {
    scan: scanAssets,
    auditAssets: auditAssets,
    replaceAsset: replaceAsset,
    safeMediaUrl: safeMediaUrl,
    openDialog: openDialog
  };
})();
