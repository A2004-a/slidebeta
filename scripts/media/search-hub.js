/* Search hub: one search box over many open sources. Results stream in per engine, repeats are cached, and everything
   can be placed on the slide with its credit. Nothing is sent anywhere until the user runs a search. */
(function () {
  'use strict';
  if (window.sfSearch || !window.sfWebImg) return;
  var E = encodeURIComponent, CACHE = new Map(), CMAX = 80, TMO = 9000, SEL = 'sfhub-off', HIST = 'sfhub-hist';
  var lj = function (k, d) { try { return JSON.parse(localStorage.getItem(k) || 'null') || d; } catch (e) { return d; } };
  var sj = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  var strip = function (s) { return new DOMParser().parseFromString(String(s == null ? '' : s), 'text/html').body.textContent.replace(/\s+/g, ' ').trim(); };
  var pic = function (u) { return /^data:image\/svg\+xml,/.test(u || '') ? u : web(u); };
  var web = function (u) { try { var x = new URL(u); return x.protocol === 'https:' || x.protocol === 'http:' ? x.href : ''; } catch (e) { return ''; } };
  async function J(u, sig) { var r = await fetch(u, { signal: sig, credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) throw new Error(r.status === 429 ? 'busy, try later' : 'HTTP ' + r.status); return r.json(); }
  var one = function (v) { return Array.isArray(v) ? v[0] : v; };
  var paper = function (o) { return Object.assign({ k: 'text' }, o, { meta: [o.by, o.year, o.venue].filter(Boolean).join(' · ') }); };

  var ENG = [
    /* pictures: the original engines keep their own code and keys */
    ...sfWebImg.engines.map(function (s) { return { id: s.id, n: s.n, c: 'photos', key: s.key, key2: s.key2, ok: function () { return sfWebImg.ready(s); }, run: function (q) { return s.run(q); } }; }),
    { id: 'europeana', n: 'Europeana', c: 'photos', run: async function (q, s) { var j = await J('https://api.europeana.eu/record/v2/search.json?wskey=api2demo&media=true&thumbnail=true&qf=TYPE:IMAGE&reusability=open&profile=rich&rows=24&query=' + E(q), s);
      return (j.items || []).map(function (x) { return { thumb: one(x.edmPreview), full: one(x.edmIsShownBy) || one(x.edmPreview), title: one(x.title), credit: (one(x.dataProvider) || 'Europeana') + ' · open license', page: x.guid }; }); } },
    { id: 'archive', n: 'Internet Archive', c: 'photos', run: async function (q, s) { var j = await J('https://archive.org/advancedsearch.php?q=' + E('(' + q + ') AND mediatype:image') + '&fl[]=identifier&fl[]=title&fl[]=creator&rows=20&output=json', s);
      return ((j.response || {}).docs || []).map(function (x) { return { thumb: 'https://archive.org/services/img/' + E(x.identifier), title: one(x.title), credit: (one(x.creator) || 'Internet Archive') + ' · check license', page: 'https://archive.org/details/' + E(x.identifier) }; }); } },
    { id: 'iconify', n: 'Iconify (200,000+ icons)', c: 'icons', run: async function (q, s, more) { var j = await J('https://api.iconify.design/search?limit=96&query=' + E(q), s), cs = j.collections || {}, by = {};
      (j.icons || []).forEach(function (id) { var p = id.split(':'); (by[p[0]] = by[p[0]] || []).push(p[1]); });
      /* one request per icon set, not one per icon: faster, and it stays under the service's rate limit */
      var sets = {}, sent = performance.now(); if (more) more([]);
      await Promise.all(Object.keys(by).slice(0, 24).map(async function (p) { try { sets[p] = await J('https://api.iconify.design/' + E(p) + '.json?icons=' + by[p].map(E).join(','), s); /* on a slow line, show what has come so far */ if (more) more(performance.now() - sent > 1200 ? rows() : []); } catch (e) {} }));
      if ((j.icons || []).length && !Object.keys(sets).length) throw new Error('busy, try again in a minute');
      return rows();
      function rows() { return (j.icons || []).map(function (id) { var p = id.split(':'), d = sets[p[0]], c = cs[p[0]] || {}, al = d && (d.aliases || {})[p[1]], x = d && (d.icons[p[1]] || (al && !al.rotate && !al.hFlip && !al.vFlip && d.icons[al.parent])); if (!x) return null;
        var svg = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="' + [x.left || 0, x.top || 0, x.width || d.width || 16, x.height || d.height || 16].map(Number).join(' ') + '">' + x.body + '</svg>';
        return { k: 'icon', id: id, svg: svg, thumb: 'data:image/svg+xml,' + E(svg), title: p[1].replace(/-/g, ' '), credit: (c.name || p[0]) + ' · ' + ((c.license || {}).title || 'open license'), page: 'https://icon-sets.iconify.design/' + E(p[0]) + '/' + E(p[1]) + '/' }; }).filter(Boolean); } } },
    { id: 'vam', n: 'V&A Museum', c: 'art', run: async function (q, s) { var j = await J('https://api.vam.ac.uk/v2/objects/search?images_exist=1&page_size=24&q=' + E(q), s);
      return (j.records || []).filter(function (x) { return x._primaryImageId; }).map(function (x) { var b = 'https://framemark.vam.ac.uk/collections/' + E(x._primaryImageId) + '/full/'; return { thumb: b + '!300,300/0/default.jpg', full: b + '!1200,1200/0/default.jpg', title: x._primaryTitle || x.objectType, credit: ((x._primaryMaker || {}).name || 'V&A') + ' · © V&A, non-commercial', page: 'https://collections.vam.ac.uk/item/' + E(x.systemNumber) }; }); } },
    { id: 'cleveland', n: 'Cleveland Museum of Art', c: 'art', run: async function (q, s) { var j = await J('https://openaccess-api.clevelandart.org/api/artworks/?has_image=1&cc0=1&limit=24&q=' + E(q), s);
      return (j.data || []).map(function (x) { var i = x.images || {}; return { thumb: (i.web || {}).url, full: (i.web || {}).url, title: x.title, credit: (((x.creators || [])[0] || {}).description || 'Cleveland Museum of Art') + ' · CC0', page: x.url }; }); } },
    { id: 'met', n: 'The Met', c: 'art', run: async function (q, s) { var b = 'https://collectionapi.metmuseum.org/public/collection/', j = await J(b + 'v1.1/search?hasImages=true&isPublicDomain=true&offset=0&limit=14&q=' + E(q), s);
      return Promise.all((j.objectIDs || []).slice(0, 14).map(async function (id) { try { var x = await J(b + 'v1/objects/' + E(id), s); return x.primaryImageSmall && x.isPublicDomain ? { thumb: x.primaryImageSmall, full: x.primaryImageSmall, title: x.title, credit: (x.artistDisplayName || 'The Met') + ' · CC0', page: x.objectURL } : null; } catch (e) { return null; } })); } },
    { id: 'smk', n: 'SMK Denmark', c: 'art', run: async function (q, s) { var j = await J('https://api.smk.dk/api/v1/art/search/?filters=' + E('[has_image:true],[public_domain:true]') + '&offset=0&rows=24&keys=' + E(q), s);
      return (j.items || []).filter(function (x) { return x.image_thumbnail; }).map(function (x) { return { thumb: x.image_thumbnail, title: (one(x.titles) || {}).title, credit: ((one(x.production) || {}).creator || 'SMK') + ' · public domain', page: x.frontend_url || 'https://open.smk.dk/' }; }); } },
    { id: 'wellcome', n: 'Wellcome Collection', c: 'science', run: async function (q, s) { var j = await J('https://api.wellcomecollection.org/catalogue/v2/images?pageSize=24&query=' + E(q), s);
      return (j.results || []).map(function (x) { var b = String((x.thumbnail || {}).url || '').replace(/\/info\.json$/, ''); return { thumb: b + '/full/!400,400/0/default.jpg', full: b + '/full/!1200,1200/0/default.jpg', title: (x.source || {}).title, credit: 'Wellcome Collection · ' + (((x.thumbnail || {}).license || {}).label || 'open license'), page: 'https://wellcomecollection.org/works/' + E((x.source || {}).id || '') }; }); } },
    { id: 'gbif', n: 'GBIF species', c: 'science', run: async function (q, s) { var j = await J('https://api.gbif.org/v1/occurrence/search?mediaType=StillImage&limit=24&q=' + E(q), s);
      return (j.results || []).map(function (x) { var m = (x.media || []).find(function (y) { return web(y.identifier); }); return m && { thumb: web(m.identifier), title: x.species || x.scientificName, credit: (m.rightsHolder || m.creator || 'GBIF') + ' · ' + (/zero/.test(m.license || x.license) ? 'CC0' : /by-nc/.test(m.license || x.license) ? 'CC BY-NC' : 'CC BY'), page: 'https://www.gbif.org/occurrence/' + E(x.key) }; }); } },
    { id: 'inat', n: 'iNaturalist', c: 'science', run: async function (q, s) { var j = await J('https://api.inaturalist.org/v1/observations?photos=true&photo_license=cc0,cc-by&quality_grade=research&per_page=20&q=' + E(q), s);
      return (j.results || []).map(function (x) { var p = (x.photos || [])[0]; return p && { thumb: p.url.replace('square', 'small'), full: p.url.replace('square', 'large'), title: (x.taxon || {}).preferred_common_name || (x.taxon || {}).name, credit: strip(p.attribution).slice(0, 80), page: x.uri }; }); } },
    { id: 'openalex', n: 'OpenAlex', c: 'papers', run: async function (q, s) { var j = await J('https://api.openalex.org/works?per-page=15&select=id,doi,title,publication_year,authorships,primary_location,cited_by_count,abstract_inverted_index&search=' + E(q), s);
      return (j.results || []).map(function (x) { var a = [], ix = x.abstract_inverted_index || {}; for (var w in ix) ix[w].forEach(function (i) { a[i] = w; }); return paper({ title: strip(x.title), by: names((x.authorships || []).map(function (y) { return (y.author || {}).display_name; })), year: x.publication_year, venue: (((x.primary_location || {}).source) || {}).display_name, text: strip(a.join(' ')).slice(0, 700), extra: x.cited_by_count ? 'cited ' + x.cited_by_count + '×' : '', page: x.doi || x.id }); }); } },
    { id: 'crossref', n: 'Crossref', c: 'papers', run: async function (q, s) { var j = await J('https://api.crossref.org/works?rows=15&select=DOI,title,author,issued,container-title,abstract,URL&query=' + E(q), s);
      return ((j.message || {}).items || []).map(function (x) { return paper({ title: strip(one(x.title)), by: names((x.author || []).map(function (y) { return [y.given, y.family].filter(Boolean).join(' ') || y.name; })), year: one(one((x.issued || {})['date-parts'])), venue: strip(one(x['container-title'])), text: strip(x.abstract).slice(0, 700), page: 'https://doi.org/' + x.DOI }); }); } },
    { id: 'epmc', n: 'Europe PMC (medicine)', c: 'papers', run: async function (q, s) { var j = await J('https://www.ebi.ac.uk/europepmc/webservices/rest/search?format=json&pageSize=15&resultType=core&query=' + E(q), s);
      return ((j.resultList || {}).result || []).map(function (x) { return paper({ title: strip(x.title), by: names(String(x.authorString || '').replace(/\.$/, '').split(', ')), year: x.pubYear, venue: (((x.journalInfo || {}).journal) || {}).title, text: strip(x.abstractText).slice(0, 700), page: x.doi ? 'https://doi.org/' + x.doi : 'https://europepmc.org/article/' + x.source + '/' + x.id }); }); } },
    { id: 'arxiv', n: 'arXiv', c: 'papers', mac: 1, run: async function (q) { var d = new DOMParser().parseFromString(await sfNative.fetchText('https://export.arxiv.org/api/query?max_results=15&search_query=all:' + E(q)), 'text/xml'), g = function (e, t) { var x = e.getElementsByTagName(t)[0]; return x ? x.textContent.trim() : ''; };
      return [].map.call(d.getElementsByTagName('entry'), function (e) { return paper({ title: strip(g(e, 'title')), by: names([].map.call(e.getElementsByTagName('name'), function (n) { return n.textContent; })), year: g(e, 'published').slice(0, 4), venue: 'arXiv', text: strip(g(e, 'summary')).slice(0, 700), page: g(e, 'id').replace(/^http:/, 'https:') }); }); } },
    { id: 'openlib', n: 'Open Library (books)', c: 'papers', run: async function (q, s) { var j = await J('https://openlibrary.org/search.json?limit=12&fields=key,title,author_name,first_publish_year,cover_i,publisher&q=' + E(q), s);
      return (j.docs || []).map(function (x) { return paper({ title: x.title, by: names(x.author_name || []), year: x.first_publish_year, venue: one(x.publisher), thumb: x.cover_i ? 'https://covers.openlibrary.org/b/id/' + x.cover_i + '-M.jpg' : '', page: 'https://openlibrary.org' + x.key }); }); } },
    { id: 'wiki', n: 'Wikipedia', c: 'facts', run: async function (q, s) { var j = await J('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=12&prop=extracts|pageimages&exintro=1&explaintext=1&exsentences=3&exlimit=12&piprop=thumbnail&pithumbsize=200&gsrsearch=' + E(q), s);
      return Object.values((j.query || {}).pages || {}).sort(function (a, b) { return a.index - b.index; }).map(function (x) { return { k: 'text', title: x.title, meta: 'Wikipedia · CC BY-SA', text: x.extract, thumb: (x.thumbnail || {}).source, page: 'https://en.wikipedia.org/wiki/' + E(x.title.replace(/ /g, '_')) }; }); } },
    { id: 'wikidata', n: 'Wikidata', c: 'facts', run: async function (q, s) { var j = await J('https://www.wikidata.org/w/api.php?action=wbsearchentities&language=en&format=json&origin=*&limit=10&search=' + E(q), s);
      return (j.search || []).filter(function (x) { return x.description; }).map(function (x) { return { k: 'text', title: x.label || x.id, meta: 'Wikidata · CC0', text: x.description, page: 'https://www.wikidata.org/wiki/' + E(x.id) }; }); } },
    { id: 'hn', n: 'Hacker News', c: 'facts', run: async function (q, s) { var j = await J('https://hn.algolia.com/api/v1/search?tags=story&hitsPerPage=12&query=' + E(q), s);
      return (j.hits || []).map(function (x) { return { k: 'text', title: x.title, meta: 'Hacker News · ' + String(x.created_at).slice(0, 10) + ' · ' + x.points + ' points', text: '', page: x.url || 'https://news.ycombinator.com/item?id=' + x.objectID }; }); } },
    { id: 'stack', n: 'Stack Overflow', c: 'facts', run: async function (q, s) { var j = await J('https://api.stackexchange.com/2.3/search/advanced?site=stackoverflow&sort=relevance&pagesize=12&q=' + E(q), s);
      return (j.items || []).map(function (x) { return { k: 'text', title: strip(x.title), meta: 'Stack Overflow · ' + x.answer_count + ' answers', text: 'Tags: ' + x.tags.join(', '), page: x.link }; }); } }
  ];
  function names(a) { a = a.filter(Boolean); return a.length > 3 ? a[0] + ' et al.' : a.join(', '); }
  var CATS = [['photos', 'Photos', 'image'], ['icons', 'Icons', 'shapes'], ['art', 'Art', 'landmark'], ['science', 'Nature & science', 'leaf'], ['papers', 'Papers & books', 'book-open'], ['facts', 'Facts & web', 'globe']];
  var OUT = [['Google', 'https://www.google.com/search?q='], ['Bing', 'https://www.bing.com/search?q='], ['DuckDuckGo', 'https://duckduckgo.com/?q='], ['Brave', 'https://search.brave.com/search?q='], ['Google Scholar', 'https://scholar.google.com/scholar?q='], ['YouTube', 'https://www.youtube.com/results?search_query='], ['Google Images', 'https://www.google.com/search?tbm=isch&q=']];
  var IDEAS = { photos: ['mountain sunrise', 'city skyline', 'team meeting'], icons: ['rocket', 'growth chart', 'shield'], art: ['landscape', 'portrait', 'flowers'], science: ['coral', 'butterfly', 'anatomy'], papers: ['solar energy storage', 'machine learning'], facts: ['photosynthesis', 'World Bank', 'electric car'] };

  var cat = 'photos', q0 = '', off = lj(SEL, []), res = [], pick = -1, ac = null, run = 0, ui = null, seen = null;
  var ic = function (n) { return window.sfIcon ? sfIcon(n) : ''; };
  var $ = function (s) { return ui.querySelector(s); };
  var usable = function (e) { return (!e.mac || window.sfNative) && (!e.ok || e.ok()); };
  var list = function () { return ENG.filter(function (e) { return e.c === cat; }); };

  function build() {
    ui = document.createElement('section');
    ui.id = 'sfhub'; ui.hidden = true; ui.setAttribute('role', 'dialog'); ui.setAttribute('aria-label', 'Search the web');
    ui.innerHTML = '<div class="hh"><form class="hq" role="search">' + ic('search') + '<input type="search" id="sfh_q" autocomplete="off" spellcheck="false" aria-label="Search" list="sfh_hist"><datalist id="sfh_hist"></datalist><button class="hb p" type="submit">Search</button></form><button class="hb ico" type="button" data-a="close" aria-label="Close search">' + ic('x') + '</button></div>' +
      '<div class="ht" role="tablist">' + CATS.map(function (c) { return '<button type="button" role="tab" data-c="' + c[0] + '">' + ic(c[2]) + '<span>' + c[1] + '</span></button>'; }).join('') + '</div>' +
      '<div class="he"></div><div class="hm"><div class="hg" tabindex="-1"></div><aside class="hd"></aside></div>' +
      '<div class="hf"><span class="hs" role="status" aria-live="polite"></span><span class="ho">Open in ' + OUT.map(function (o, i) { return '<button type="button" data-o="' + i + '">' + o[0] + '</button>'; }).join('') + '</span></div>';
    document.body.appendChild(ui);
    $('form').onsubmit = function (e) { e.preventDefault(); go$(); };
    ui.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Escape') close(); if (/^Arrow/.test(e.key) && e.target.closest('.hc')) { var n = e.target.closest('.hc')[/Right|Down/.test(e.key) ? 'nextElementSibling' : 'previousElementSibling']; if (n) { e.preventDefault(); n.focus(); } } });
    ui.addEventListener('click', function (e) {
      var b = e.target.closest('button'), c = e.target.closest('.hc');
      if (c) { choose(+c.dataset.i); return; }
      if (!b) return;
      if (b.dataset.c) { cat = b.dataset.c; draw(); if (q0 || $('#sfh_q').value.trim()) go$(); }
      else if (b.dataset.a === 'close') close();
      else if (b.dataset.o) { var q = $('#sfh_q').value.trim(); if (q) window.open(OUT[b.dataset.o][1] + E(q), '_blank', 'noopener,noreferrer'); }
      else if (b.dataset.e) { var id = b.dataset.e, en = ENG.find(function (x) { return x.id === id; }); if (!usable(en)) { askKey(en); return; } off = off.indexOf(id) < 0 ? off.concat(id) : off.filter(function (x) { return x !== id; }); sj(SEL, off); drawEng(); if (q0) go$(); }
      else if (b.dataset.idea) { $('#sfh_q').value = b.dataset.idea; go$(); }
      else if (b.dataset.p) place(b.dataset.p, b);
    });
    ui.addEventListener('dblclick', function (e) { if (e.target.closest('.hc')) place('add'); });
    ui.addEventListener('error', function (e) { var im = e.target; if (im.tagName === 'IMG' && !im.classList.contains('pv')) { var c = im.closest('.hc'), r = c && res[+c.dataset.i], b = r && r.k !== 'text' && [r.alt, r.full].find(function (u) { return web(u) && u !== im.src && !im.dataset.t; }); if (b) { im.dataset.t = 1; im.src = b; return; } if (c && !c.classList.contains('tx')) c.remove(); else e.target.remove(); } }, true);
  }
  function askKey(e) {
    if (e.mac) { status(e.n + ' works in the SlideBeta Mac app; browsers are not allowed to reach it.'); return; }
    $('.hd').innerHTML = '<h3>' + esc(e.n) + '</h3><p>This engine needs your own free key. It is stored only on this device.</p><input type="password" class="hk" autocomplete="off" aria-label="Key" placeholder="' + (e.key2 ? 'API key' : 'Access key') + '">' + (e.key2 ? '<input class="hk2" autocomplete="off" aria-label="Search engine ID" placeholder="Search engine ID">' : '') + '<button type="button" class="hb p">Save key</button>';
    $('.hd .hb').onclick = function () { sfWebImg.setKey(e.key, $('.hk').value); if (e.key2) sfWebImg.setKey(e.key2, $('.hk2').value); drawEng(); detail(); if (q0) go$(); };
    $('.hk').focus();
  }
  var status = function (t, bad) { var s = $('.hs'); s.textContent = t; s.classList.toggle('bad', !!bad); };
  function drawEng(st) {
    $('.he').innerHTML = list().map(function (e) { var u = usable(e), x = st && st[e.id]; return '<button type="button" data-e="' + e.id + '" aria-pressed="' + (u && off.indexOf(e.id) < 0) + '" class="' + (u ? '' : 'nk ') + (x && x.err ? 'er' : '') + '" title="' + esc(!u ? (e.mac ? 'Available in the Mac app' : 'Add your free key') : x && x.err ? e.n + ': ' + x.err : 'Turn this engine on or off') + '">' + esc(e.n) + (x ? '<i>' + (x.err ? '!' : x.n == null ? '…' : x.n) + '</i>' : u ? '' : '<i>' + (e.mac ? 'Mac' : 'key') + '</i>') + '</button>'; }).join('');
  }
  function draw() {
    ui.querySelectorAll('.ht button').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.c === cat); });
    $('#sfh_q').placeholder = 'Search ' + CATS.find(function (c) { return c[0] === cat; })[1].toLowerCase();
    drawEng(); res = []; pick = -1; detail();
    $('.hg').className = 'hg ' + cat;
    $('.hg').innerHTML = '<div class="hi"><b>' + esc(list().filter(usable).length + ' engines, one search') + '</b><span>Try</span>' + IDEAS[cat].map(function (t) { return '<button type="button" class="hb" data-idea="' + t + '">' + t + '</button>'; }).join('') + '</div>';
    status('');
  }
  /* better matches first: engines are only roughly equal, so weight them and prefer titles that contain the words searched for */
  var LATE = { europeana: 1, archive: 2, gbif: 1 };
  function rank(r) { var t = String(r.title).toLowerCase(), w = q0.toLowerCase().split(/\s+/).filter(function (x) { return x.length > 2; }), h = w.filter(function (x) { return t.indexOf(x.replace(/s$/, '')) >= 0; }).length; return (LATE[r.sid] || 0) + (h ? 0 : 3) + (w.length > 1 && h < w.length ? 1 : 0); }
  function card(r, i) {
    var o = ' style="order:' + (r.k === 'icon' ? 0 : rank(r)) + '"', img = r.thumb ? '<img loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="" src="' + esc(r.thumb) + '">' : '';
    if (r.k === 'text') return '<button type="button" class="hc tx" data-i="' + i + '"' + o + '>' + img + '<span><b>' + esc(r.title) + '</b><em>' + esc(r.meta || r.src) + (r.extra ? ' · ' + esc(r.extra) : '') + '</em><small>' + esc(String(r.text || '').slice(0, 190)) + '</small></span></button>';
    return '<button type="button" class="hc' + (r.k === 'icon' ? ' ic' : '') + '" data-i="' + i + '"' + o + ' title="' + esc((r.title || '') + ' — ' + r.credit) + '">' + img + '<em>' + esc(r.k === 'icon' ? r.title : r.src) + '</em></button>';
  }
  function add(rows, e) {
    var html = '';
    rows.forEach(function (r) {
      if (!r || !(r.title || r.thumb) || (r.k !== 'text' && !pic(r.thumb))) return;
      if (r.thumb && !pic(r.thumb)) r.thumb = '';
      var key = r.k === 'text' ? (r.page || r.title).toLowerCase() : (r.id || r.full || r.thumb);
      if (seen.has(key)) return;
      seen.add(key);
      r = Object.assign({}, r, { src: e.n, sid: e.id, page: web(r.page), title: r.title || '' });
      html += card(r, res.push(r) - 1);
    });
    if (html) $('.hg').insertAdjacentHTML('beforeend', html);
  }
  async function go$() {
    var q = $('#sfh_q').value.trim();
    if (q.length < 2) { status('Type at least two letters.', 1); return; }
    var use = list().filter(function (e) { return usable(e) && off.indexOf(e.id) < 0; });
    if (!use.length) { status('Turn on at least one engine.', 1); return; }
    if (ac) ac.abort();
    ac = new AbortController();
    var my = ++run, st = {}, left = use.length, t0 = performance.now(), sig = ac.signal;
    q0 = q; res = []; pick = -1; seen = new Set(); $('.hg').innerHTML = ''; $('.hg').scrollTop = 0; $('.hg').classList.add('wait'); detail();
    var h = [q].concat(lj(HIST, []).filter(function (x) { return x !== q; })).slice(0, 12); sj(HIST, h);
    $('#sfh_hist').innerHTML = h.map(function (x) { return '<option value="' + esc(x) + '">'; }).join('');
    use.forEach(function (e) { st[e.id] = {}; }); drawEng(st); status('Searching ' + use.length + ' engines…');
    await Promise.all(use.map(async function (e) {
      var k = e.id + '|' + q.toLowerCase(), rows, tm, c = new AbortController(), stop = function () { c.abort(); };
      sig.addEventListener('abort', stop);
      try {
        rows = CACHE.get(k);
        if (!rows) {
          var part = [], late, quit = new Promise(function (_, no) { late = function () { no(new Error('too slow')); c.abort(); }; }), cut = false;
          tm = setTimeout(late, TMO);
          /* the time limit counts from the last sign of progress; what had arrived by then is kept */
          var more = function (p) { if (my !== run || cut) return; clearTimeout(tm); tm = setTimeout(late, Math.max(0, Math.min(TMO, 30000 - (performance.now() - t0)))); if (p.length) { part = p; add(p, e); } };
          try { rows = await Promise.race([e.run(q, c.signal, more), quit]); } catch (x) { if (!part.length) throw x; rows = part; cut = true; }
          rows = (rows || []).filter(Boolean);
          if (rows.length && !cut) { CACHE.set(k, rows); if (CACHE.size > CMAX) CACHE.delete(CACHE.keys().next().value); }
        }
        if (my !== run) return;
        st[e.id].n = rows.length; add(rows, e);
      } catch (x) { if (my !== run) return; st[e.id].err = /Failed to fetch|Load failed/.test(x.message) ? 'not reachable' : String(x.message).slice(0, 40); }
      finally { clearTimeout(tm); sig.removeEventListener('abort', stop); }
      left--; drawEng(st);
      var bad = use.filter(function (y) { return st[y.id].err; });
      if (left) status(res.length + ' results, waiting for ' + left + ' more…');
      else { $('.hg').classList.remove('wait'); status(res.length ? res.length + ' results in ' + ((performance.now() - t0) / 1000).toFixed(1) + ' s' + (bad.length ? ' · no answer from ' + bad.map(function (y) { return y.n; }).join(', ') : '') : 'Nothing found. Try fewer or simpler words' + (bad.length ? ' (no answer from ' + bad.map(function (y) { return y.n; }).join(', ') + ')' : '') + '.', !res.length); }
    }));
  }
  function choose(i) { pick = i; ui.querySelectorAll('.hc').forEach(function (c) { c.classList.toggle('on', +c.dataset.i === i); }); detail(); }
  function detail() {
    var r = res[pick], d = $('.hd');
    if (!r) { d.innerHTML = '<p class="em">Select a result to preview it. Double-click adds it to the slide.</p>'; return; }
    var bt = r.k === 'text' ? [['fact', 'Add to slide', 'plus'], ['cite', 'Add to references', 'quote'], ['slide', 'New slide from this', 'file-plus'], ['copy', 'Copy citation', 'copy']] : r.k === 'icon' ? [['add', 'Add icon', 'plus'], ['copy', 'Copy credit', 'copy']] : [['add', 'Add to slide', 'plus'], ['bg', 'Use as background', 'image'], ['slot', 'Fill picture slot', 'frame'], ['copy', 'Copy credit', 'copy']];
    d.innerHTML = (r.k === 'text' ? '' : '<img class="pv ' + (r.k || '') + '" alt="" referrerpolicy="no-referrer" src="' + esc(r.k === 'icon' ? r.thumb : r.full || r.thumb) + '">') +
      '<h3>' + esc(r.title || 'Untitled') + '</h3><p class="cr">' + esc(r.k === 'text' ? (r.meta || r.src) : r.credit + ' · ' + r.src) + '</p>' + (r.text ? '<p>' + esc(r.text) + '</p>' : '') +
      '<div class="ha">' + bt.map(function (b, i) { return '<button type="button" class="hb' + (i ? '' : ' p') + '" data-p="' + b[0] + '">' + ic(b[2]) + b[1] + '</button>'; }).join('') + '</div>' + (r.page ? '<a href="' + esc(r.page) + '" target="_blank" rel="noopener noreferrer">' + ic('external-link') + 'Open source page</a>' : '');
    var pv = d.querySelector('.pv'); if (pv) pv.onerror = function () { pv.onerror = null; if (r.thumb) pv.src = r.thumb; };
  }
  var cite = function (r) { return r.k === 'text' ? [r.by, r.year ? '(' + r.year + ')' : '', r.title + '.', r.venue ? r.venue + '.' : r.src + '.', r.page].filter(Boolean).join(' ') : (r.title ? r.title + ' — ' : '') + r.credit + ' (' + r.src + ') ' + r.page; };
  var locked = function () { if (deck.slides[cur] && deck.slides[cur].lk) { status('This slide is locked.', 1); return true; } };
  async function place(how, b) {
    var r = res[pick];
    if (!r) return;
    if (how === 'copy') { try { await navigator.clipboard.writeText(cite(r)); status('Copied.'); } catch (e) { status(cite(r)); } return; }
    if (how !== 'slide' && how !== 'cite' && locked()) return;
    if (b) b.disabled = true;
    try {
      if (r.k === 'icon') {
        var svg = new DOMParser().parseFromString(sfClean(r.svg), 'text/html').querySelector('svg');
        if (!svg) throw new Error('the icon could not be read');
        svg.setAttribute('width', '100%'); svg.setAttribute('height', '100%'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', r.title); svg.style.cssText = 'display:block;pointer-events:none';
        addfx('<div class="fx" style="left:410px;top:200px;width:140px;height:140px;padding:0;color:var(--ac)">' + svg.outerHTML + '</div>');
        status('Icon added. Drag it into place; text colour changes its colour.');
      } else if (r.k !== 'text') {
        status('Fetching the picture…');
        await sfWebImg.put(how, r); if (sfWebImg.failed()) throw new Error(sfWebImg.lastStatus()); status(sfWebImg.lastStatus());
      } else if (how === 'cite') {
        var at = deck.slides.findIndex(function (s) { return /data-sfrefs/.test(s.h); }), li = '<li contenteditable="true">' + esc(cite(r)) + '</li>';
        if (at < 0) { deck.slides.push({ h: '<div class="s" data-sfrefs="1"><h2 contenteditable="true">References</h2><ol style="font-size:15px;line-height:1.45">' + li + '</ol></div>' }); at = deck.slides.length - 1; }
        else { var t = document.createElement('template'); t.innerHTML = deck.slides[at].h; var ol = t.content.querySelector('ol'); if (!ol) throw new Error('the References slide has no list'); if (ol.textContent.indexOf(r.title) >= 0) { status('Already in the references.'); return; } ol.insertAdjacentHTML('beforeend', li); deck.slides[at].h = t.innerHTML; }
        render(); status('Added to the References slide (slide ' + (at + 1) + ').');
      } else {
        var src = '<div class="fx" contenteditable="true" style="left:64px;top:496px;width:832px;font-size:11px;opacity:.75;padding:0">Source: ' + esc(cite(r).slice(0, 220)) + '</div>', pts = sentences(r.text || r.title);
        if (how === 'slide') { deck.slides.splice(cur + 1, 0, { h: '<div class="s"><h2 contenteditable="true">' + esc(r.title.slice(0, 90)) + '</h2><ul>' + pts.map(function (p) { return '<li contenteditable="true">' + esc(p) + '</li>'; }).join('') + '</ul></div>' + src }); go(cur + 1); save(); status('New slide added with its source.'); }
        else { addfx('<div class="fx" contenteditable="true" style="left:80px;top:200px;width:560px;font-size:20px;line-height:1.4;padding:10px">' + esc(pts[0]) + '<br><span style="font-size:12px;opacity:.75">' + esc(cite(r).slice(0, 200)) + '</span></div>'); status('Added to slide ' + (cur + 1) + ' with its source.'); }
      }
    } catch (e) { status('Could not add it: ' + (e && e.message || e), 1); }
    finally { if (b) b.disabled = false; }
  }
  function sentences(t) { var a = String(t).match(/[^.!?]+[.!?]+(?=\s|$)|[^.!?]+$/g) || [String(t)]; return a.map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 3).map(function (x) { return x.length > 190 ? x.slice(0, 187).replace(/\s\S*$/, '') + '…' : x; }); }
  var back = null;
  function open(c, q) {
    if (!ui) build();
    if (c && CATS.some(function (x) { return x[0] === c; })) cat = c;
    if (ui.hidden) back = document.activeElement;
    ui.hidden = false; draw();
    var i = $('#sfh_q'); if (q) i.value = q;
    i.focus(); i.select();
    if (q) go$();
  }
  function close() { if (!ui || ui.hidden) return; ui.hidden = true; if (ac) ac.abort(); run++; if (back && back.isConnected) try { back.focus(); } catch (e) {} }
  window.sfSearch = { open: open, close: close, engines: ENG, categories: CATS.map(function (c) { return c[0]; }), cache: CACHE, state: function () { return { cat: cat, count: res.length, results: res }; }, choose: choose, place: place,
    /* the same search and insert without showing the window; used by connected agents */
    said: function () { return ui ? $('.hs').textContent : ''; },
    find: async function (c, q) { if (!ui) build(); if (CATS.some(function (x) { return x[0] === c; })) cat = c; draw(); $('#sfh_q').value = q; await go$(); return res.map(function (r, i) { return { i: i, r: r, o: rank(r) }; }).sort(function (a, b) { return a.o - b.o || a.i - b.i; }); },
    put: async function (i, how) { if (!res[i]) throw new Error('That result is no longer available; search again'); pick = i; await place(how || 'add'); var s = $('.hs'); if (s.classList.contains('bad')) throw new Error(s.textContent); return s.textContent; } };
  addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.shiftKey && !e.altKey && e.key.toLowerCase() === 'e') { e.preventDefault(); open(); } });
  /* the old picture-only button now opens the hub; Wikipedia article tools stay where they were */
  var wb = document.getElementById('sfwebbtn'); if (wb) { wb.onclick = function () { open('photos'); }; wb.title = 'Search photos, icons, art, papers and facts (Ctrl/Cmd+Shift+E)'; }
})();
