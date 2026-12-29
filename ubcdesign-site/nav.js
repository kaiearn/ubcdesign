// DESUS site nav.
// Desktop: "ruler index" — the page links take the place of the ruler's column numbers 01–05, so the nav is part of
// the construction drawing. It reads each page's own ruler (the SVG text "01"–"05" at y=64) and sits exactly on it.
// Phone: the page label in the header ("[contact]") is the menu button; it drops a tracing-paper sheet with the index.
(function () {
  const PAGES = [['about', '/about/'], ['student work', '/work/'], ['resources', '/resources/'], ['events', '/events/'], ['contact', '/contact/']];
  const seg = location.pathname.split('/').filter(Boolean)[0] || '';
  const CUR = ({ about: 0, work: 1, resources: 2, events: 3, contact: 4 })[seg] ?? -1;
  const pad = i => String(i + 1).padStart(2, '0');

  const css = document.createElement('style');
  css.textContent = `
  .rnav{position:absolute;left:0;top:0;width:100%;height:calc(120px*var(--s,1));z-index:40;opacity:0;view-transition-name:desus-nav;pointer-events:none}
  .rnav.in{opacity:1}
  .rnav .lk{position:absolute;inset:0;view-transition-name:desus-nav-links}
  .rnav.home .lk{display:none}
  .rnav span.cn.lo{display:none}
  .rnav.home span.cn.lo{display:block}
  /* arriving from the home page (or a first visit): the index writes itself onto the ruler */
  .rnav.enter .lk a{animation:rnav-a .7s cubic-bezier(.2,.7,.2,1) both;animation-delay:calc(.18s + var(--k)*.07s)}
  .rnav.enter .lk i.seg.on{animation:rnav-seg .8s cubic-bezier(.65,0,.25,1) both;animation-delay:.55s}
  @keyframes rnav-a{from{opacity:0;transform:translateY(calc(7px*var(--s,1)));filter:blur(3px)}to{opacity:1;transform:none;filter:none}}
  @keyframes rnav-seg{from{transform:scaleX(0)}to{transform:scaleX(1)}}
  ::view-transition-old(desus-nav-links):only-child{animation:rnav-out .4s cubic-bezier(.4,0,.2,1) both}
  ::view-transition-new(desus-nav-links):only-child{animation:none}
  ::view-transition-old(desus-nav-links){animation:none;opacity:0}
  ::view-transition-new(desus-nav-links){animation:none}
  ::view-transition-group(desus-nav-links){animation:none}
  @media (prefers-reduced-motion:reduce){.rnav.enter .lk a,.rnav.enter .lk i.seg.on{animation:none}}
  .rnav.first{transition:opacity .8s ease}
  .rnav i.seg.on{view-transition-name:desus-nav-cur}
  ::view-transition-group(desus-nav){animation-duration:.7s;animation-timing-function:cubic-bezier(.65,0,.25,1)}
  ::view-transition-old(desus-nav){animation:none;opacity:0}
  ::view-transition-new(desus-nav){animation:none;opacity:1}
  ::view-transition-group(desus-nav-cur){animation-duration:.7s;animation-timing-function:cubic-bezier(.65,0,.25,1)}
  ::view-transition-old(desus-nav-cur),::view-transition-new(desus-nav-cur){animation:none;height:100%}
  ::view-transition-old(desus-nav-cur){opacity:0}
  ::view-transition-old(desus-nav-cur):only-child{opacity:1;animation:rnav-out .45s cubic-bezier(.4,0,.2,1) both}
  ::view-transition-new(desus-nav-cur):only-child{animation:none}
  @keyframes rnav-out{to{opacity:0}}
  @keyframes rnav-in{from{opacity:0;transform:scaleX(.2);transform-origin:left center}}
  /* browsers without native page transitions: fade the page but keep the nav and logo in place */
  html.vt-fallback body{animation:none!important}
  html.vt-fallback body > :not(.rnav):not(#logo):not(script):not(style){animation:vt-in .6s cubic-bezier(.33,0,.2,1) both}
  html.vt-leaving body{opacity:1!important}
  html.vt-leaving body > :not(.rnav):not(#logo):not(script):not(style){opacity:0;transition:opacity .3s cubic-bezier(.4,0,.2,1)}
  .rnav a{position:absolute;display:flex;align-items:baseline;gap:calc(8px*var(--s,1));padding:calc(4px*var(--s,1)) 0;color:#0b1c20;text-decoration:none;pointer-events:auto;
    font:calc(11px*var(--s,1))/1 "IBM Plex Mono",ui-monospace,monospace;letter-spacing:.04em;white-space:nowrap;-webkit-tap-highlight-color:transparent}
  .rnav a span{position:static!important;display:inline!important;inset:auto!important;transform:none!important;margin:0!important;padding:0!important;width:auto!important;height:auto!important;background:none!important;line-height:1!important;vertical-align:baseline!important;font-family:"IBM Plex Mono",ui-monospace,monospace!important;letter-spacing:.04em!important;text-transform:none!important}
  .rnav a .n{font-size:calc(9px*var(--s,1));opacity:.45;transition:opacity .3s}
  .rnav a .t{opacity:.62;transition:opacity .3s}
  .rnav a:hover .t,.rnav a:focus-visible .t,.rnav a.on .t{opacity:1}
  .rnav a:hover .n,.rnav a.on .n{opacity:.9}
  .rnav a.on .t{font-weight:500}
  .rnav a:focus-visible{outline:none}
  .rnav i{position:absolute;display:block;background:#0b1c20;pointer-events:none}
  .rnav i.seg{height:calc(2px*var(--s,1));transform:scaleX(0);transform-origin:left center;transition:transform .35s cubic-bezier(.2,.7,.2,1)}
  .rnav i.seg.on,.rnav i.seg.hov{transform:scaleX(1)}
  .rnav i.seg.hov:not(.on){opacity:.55}
  .rnav i.rule{background:#0b1c20;opacity:.35;transform-origin:left center}
  .rnav.first i.rule{animation:rnav-draw 1.2s cubic-bezier(.65,0,.25,1) both}
  .rnav i.sq{background:#0b1c20;opacity:.6}
  .rnav span.cn{position:absolute;font:calc(9px*var(--s,1))/1 "Helvetica Neue",Helvetica,Inter,Arial,sans-serif;color:#0b1c20;opacity:.3;white-space:nowrap;pointer-events:none}
  @keyframes rnav-draw{from{transform:scaleX(0)}to{transform:scaleX(1)}}
  .rnav i.seg b{position:absolute;left:calc(-3px*var(--s,1));top:calc(-2.5px*var(--s,1));width:calc(7px*var(--s,1));height:calc(7px*var(--s,1));background:#0b1c20}
  .mnav-btn{pointer-events:auto!important;cursor:pointer;opacity:.9!important;-webkit-tap-highlight-color:transparent;z-index:50}
  .mnav-dim{position:fixed;left:0;right:0;bottom:-100px;top:calc(env(safe-area-inset-top,0px) + 76px);z-index:900;background:rgba(238,243,242,.35);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);opacity:0;pointer-events:none;transition:opacity .35s ease}
  .mnav-sheet{position:fixed;left:24px;right:24px;top:calc(env(safe-area-inset-top,0px) + 82px);z-index:901;padding:18px 20px 10px;box-sizing:border-box;
    background:rgba(247,253,251,.74);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);border:1px solid rgba(255,255,255,.9);
    clip-path:polygon(0 0,calc(100% - 18px) 0,100% 18px,100% 100%,0 100%);box-shadow:0 18px 40px rgba(11,28,32,.08);
    opacity:0;transform:translateY(-10px);pointer-events:none;transition:opacity .35s ease,transform .45s cubic-bezier(.2,.7,.2,1)}
  .mnav-open .mnav-dim{opacity:1;pointer-events:auto}
  .mnav-open .mnav-sheet{opacity:1;transform:none;pointer-events:auto}
  .mnav-sheet .hd{font:9px/1 "IBM Plex Mono",monospace;opacity:.45;margin:0 0 8px}
  .mnav-sheet a{display:flex;align-items:center;gap:16px;padding:14px 0 15px;border-bottom:1px solid rgba(11,28,32,.12);color:#0b1c20;text-decoration:none;
    opacity:0;transform:translateY(6px);transition:opacity .35s ease,transform .45s cubic-bezier(.2,.7,.2,1);-webkit-tap-highlight-color:transparent}
  .mnav-open .mnav-sheet a{opacity:1;transform:none}
  .mnav-sheet a .n{font:10px/1 "IBM Plex Mono",monospace;opacity:.45;width:28px}
  .mnav-sheet a .t{font:300 26px/1 "Helvetica Neue",Helvetica,Inter,Arial,sans-serif;opacity:.78;white-space:nowrap}
  .mnav-sheet a .r{margin-left:auto;font:14px/1 Inter,sans-serif;opacity:.5}
  .mnav-sheet a.on .n{opacity:.9}.mnav-sheet a.on .t{opacity:1}
  .mnav-sheet a.on .r{flex:1;margin-left:4px;height:1px;background:#0b1c20;opacity:1;position:relative;font-size:0}
  .mnav-sheet a.on .r::after{content:"";position:absolute;right:-2px;top:-2px;width:5px;height:5px;background:#0b1c20}
  .mnav-sheet a:active .t{opacity:1}
  `;
  document.head.appendChild(css);

  const phone = () => innerWidth <= 760 || document.documentElement.classList.contains('mob');

  // ---------------- desktop: ruler index ----------------
  const nav = document.createElement('nav');
  nav.className = 'rnav' + (CUR < 0 ? ' home' : ''); nav.setAttribute('aria-label', 'Site');
  const lk = document.createElement('div'); lk.className = 'lk'; nav.appendChild(lk);
  let prev = null; try { prev = sessionStorage.getItem('desus-prev'); sessionStorage.setItem('desus-prev', CUR < 0 ? 'home' : seg); } catch (e) {}
  if (CUR >= 0 && (prev === null || prev === 'home')) nav.classList.add('enter');
  const links = PAGES.map(([t, href], i) => {
    const a = document.createElement('a'); a.href = href; if (i === CUR) { a.className = 'on'; a.setAttribute('aria-current', 'page'); }
    a.innerHTML = `<span class="n">${pad(i)}</span><span class="t">${t}</span>`; a.style.setProperty('--k', i); lk.appendChild(a); return a;
  });
  const segs = PAGES.map((_, i) => { const s = document.createElement('i'); s.className = 'seg' + (i === CUR ? ' on' : ''); lk.appendChild(s); return s; });
  if (CUR >= 0) segs[CUR].appendChild(document.createElement('b'));
  const rule = document.createElement('i'); rule.className = 'rule'; nav.prepend(rule);
  const sq = document.createElement('i'); sq.className = 'sq'; nav.prepend(sq);
  const cnums = [...Array(12)].map((_, k) => { const e = document.createElement('span'); e.className = 'cn' + (k < 5 ? ' lo' : ''); e.textContent = String(k + 1).padStart(2, '0'); nav.appendChild(e); return e; });
  links.forEach((a, i) => { a.addEventListener('mouseenter', () => segs[i].classList.add('hov')); a.addEventListener('mouseleave', () => segs[i].classList.remove('hov')); a.addEventListener('focus', () => segs[i].classList.add('hov')); a.addEventListener('blur', () => segs[i].classList.remove('hov')); });

  const rulerNums = () => {
    const found = {};
    for (const t of document.querySelectorAll('svg text')) {
      const v = (t.textContent || '').trim();
      if (/^0[1-6]$/.test(v) && String(t.getAttribute('y')) === '64' && !found[v]) found[v] = t;
    }
    return ['01', '02', '03', '04', '05', '06'].map(k => found[k]);
  };
  // the shared ruler replaces each page's own copy, so the bar never redraws or moves between pages
  function hidePageRuler(a, b, q, s) {
    const top = a.y - scrollY, x0 = a.x - scrollX, w = b.x - a.x;
    for (const e of document.querySelectorAll('body line, body rect, body path, body div, body i, body span')) {
      if (e.closest('.rnav')) continue;
      const r = e.getBoundingClientRect();
      if (r.height <= Math.max(3, 2 * s) && r.width > w * .9 && Math.abs(r.top - top) < 2 && Math.abs(r.left - x0) < 3) { e.style.visibility = 'hidden'; hidDone = true; }
      else if (r.width > 4 * s && r.width < 14 * s && Math.abs(r.width - r.height) < 1.5 && Math.abs(r.left - (q.x - scrollX)) < 3 && Math.abs(r.top - (q.y - scrollY)) < 3) e.style.visibility = 'hidden';
    }
    for (const t of document.querySelectorAll('svg text')) if (String(t.getAttribute('y')) === '64' && /^(0[1-9]|1[0-2])$/.test((t.textContent || '').trim())) t.style.opacity = '0';
  }
  // every page draws its own ruler; make them identical so nothing shifts between pages
  function unifyRuler(ts, svg, L, C) {
    for (const t of document.querySelectorAll('svg text')) {
      if (String(t.getAttribute('y')) !== '64' || !/^(0[1-9]|1[0-2])$/.test((t.textContent || '').trim())) continue;
      t.setAttribute('font-family', 'Helvetica Neue,Helvetica,Inter,Arial,sans-serif'); t.setAttribute('font-size', '9');
      t.setAttribute('fill', '#0b1c20'); t.setAttribute('fill-opacity', '.3'); t.style.fontFamily = 'Helvetica Neue,Helvetica,Inter,Arial,sans-serif'; t.style.letterSpacing = '0';
    }
    const m = svg.getScreenCTM(); if (!m) return;
    const colX = [...Array(13)].map((_, i) => { const p = svg.createSVGPoint(); p.x = L + i * C; p.y = 46; return p.matrixTransform(m).x; });
    for (const e of document.querySelectorAll('svg line, svg rect')) {
      const b = e.getBoundingClientRect(); if (b.height < 300 || b.width > 1.6) continue;
      if (!colX.some(x => Math.abs(b.left - x) < 1.2)) continue;
      if (e.tagName === 'rect') { e.setAttribute('fill', '#0b1c20'); e.setAttribute('fill-opacity', '.045'); }
      else { e.setAttribute('stroke', '#0b1c20'); e.setAttribute('stroke-opacity', '.045'); }
    }
  }
  const toPage = (svg, x, y) => { const m = svg.getScreenCTM(); if (!m) return null; const p = svg.createSVGPoint(); p.x = x; p.y = y; const q = p.matrixTransform(m); return { x: q.x + scrollX, y: q.y + scrollY }; };

  function layout() {
    if (phone()) { nav.style.display = 'none'; return; }
    const ts = rulerNums();
    if (!ts[0] || !ts[4]) return;
    nav.style.display = '';
    const svg = ts[0].ownerSVGElement;
    const xs = ts.map(t => t ? +t.getAttribute('x') : NaN);
    const C = (xs[1] - xs[0]) || 152;
    const a0 = toPage(svg, xs[0], 64), a1 = toPage(svg, xs[0] + C, 64);
    if (!a0 || !a1) return;
    const s = (a1.x - a0.x) / C;
    const sig = [innerWidth, innerHeight, a0.x.toFixed(1), a0.y.toFixed(1), s.toFixed(4), document.querySelectorAll('svg').length].join();
    if (sig === lastSig && hidDone) return;                    // nothing moved: don't rescan the page (keeps the transition smooth)
    lastSig = sig;
    nav.style.setProperty('--s', s.toFixed(4));
    unifyRuler(ts, svg, xs[0] - 6, C);
    { const L = xs[0] - 6, a = toPage(svg, L, 46), b = toPage(svg, L + 12 * C, 46), q = toPage(svg, L - 4, 42);
      rule.style.cssText = `left:${a.x}px;top:${a.y}px;width:${b.x - a.x}px;height:${Math.max(1, s)}px`;
      sq.style.cssText = `left:${q.x}px;top:${q.y}px;width:${9 * s}px;height:${9 * s}px`;
      for (let k = 0; k < 12; k++) { const p = toPage(svg, L + k * C + 6, 64); cnums[k].style.left = p.x + 'px'; cnums[k].style.top = (p.y - 7.5 * s) + 'px'; }
      hidePageRuler(a, b, q, s); }
    for (let i = 0; i < 5; i++) {
      const t = ts[i]; t.style.opacity = '0';
      const colX = xs[0] + i * C - 6;
      const base = toPage(svg, colX + 6, 64), line = toPage(svg, colX, 46);
      const a = links[i]; a.style.left = base.x + 'px'; a.style.top = (base.y - 13 * s) + 'px';
      const g = segs[i]; g.style.left = line.x + 'px'; g.style.top = (line.y - 0.5 * s) + 'px'; g.style.width = (C * s) + 'px';
    }
    try { sessionStorage.setItem(KEY(), JSON.stringify({ s, l: links.map(a => [a.style.left, a.style.top]), g: segs.map(g => [g.style.left, g.style.top, g.style.width]), r: rule.style.cssText, q: sq.style.cssText, n: cnums.map(e => [e.style.left, e.style.top]) })); } catch (e) {}
    reveal();
  }
  let lastSig = '', hidDone = false;
  const KEY = () => `desus-nav2:${seg}:${innerWidth}x${innerHeight}`;
  let shown = false;
  function reveal() {
    if (shown) return; shown = true;
    let seen = false; try { seen = sessionStorage.getItem('desus-nav-seen') === '1'; sessionStorage.setItem('desus-nav-seen', '1'); } catch (e) {}
    if (seen) nav.classList.add('in');                       // every page after the first: already there, no fade
    else { nav.classList.add('first'); requestAnimationFrame(() => setTimeout(() => nav.classList.add('in'), 250)); }
  }
  // place the nav straight away, before the page has drawn its ruler: from this page's last position if known,
  // otherwise from the design grid (columns of 152 starting at 48 on a 1920-wide page, ruler at y 46)
  function preplace() {
    if (phone()) { nav.style.display = 'none'; return; }
    let c = null; try { c = JSON.parse(sessionStorage.getItem(KEY()) || 'null'); } catch (e) {}
    if (c) { nav.style.setProperty('--s', c.s); if (c.r) { rule.style.cssText = c.r; sq.style.cssText = c.q; c.n.forEach(([x, y], k) => { cnums[k].style.left = x; cnums[k].style.top = y; }); } c.l.forEach(([x, y], i) => { links[i].style.left = x; links[i].style.top = y; }); c.g.forEach(([x, y, w], i) => { segs[i].style.left = x; segs[i].style.top = y; segs[i].style.width = w; }); }
    else { const s = innerWidth / 1920; nav.style.setProperty('--s', s.toFixed(4));
      rule.style.cssText = `left:${48*s}px;top:${46*s}px;width:${1824*s}px;height:${Math.max(1,s)}px`; sq.style.cssText = `left:${44*s}px;top:${42*s}px;width:${9*s}px;height:${9*s}px`; cnums.forEach((e, k) => { e.style.left = (48 + k*152 + 6) * s + 'px'; e.style.top = (64 - 7.5) * s + 'px'; });
      for (let i = 0; i < 5; i++) { const cx = 48 + i * 152; links[i].style.left = (cx + 6) * s + 'px'; links[i].style.top = (64 - 13) * s + 'px'; segs[i].style.left = cx * s + 'px'; segs[i].style.top = (46 - 0.5) * s + 'px'; segs[i].style.width = 152 * s + 'px'; } }
    reveal();
  }

  // ---------------- phone: label menu ----------------
  let menuReady = false;
  function phoneMenu() {
    if (menuReady || !phone()) return;
    const label = document.querySelector('#m .m-label') || document.getElementById('mlabel');
    if (!label) return;
    menuReady = true;
    const base = label.textContent.trim();
    label.classList.add('mnav-btn'); label.removeAttribute('aria-hidden');
    label.setAttribute('role', 'button'); label.setAttribute('tabindex', '0'); label.setAttribute('aria-expanded', 'false');
    label.textContent = base + '  ▾';
    const dim = document.createElement('div'); dim.className = 'mnav-dim m-keep';
    const sheet = document.createElement('nav'); sheet.className = 'mnav-sheet m-keep'; sheet.setAttribute('aria-label', 'Site');
    sheet.innerHTML = `<p class="hd">&gt; index</p>` + PAGES.map(([t, href], i) =>
      `<a href="${href}"${i === CUR ? ' class="on" aria-current="page"' : ''} style="transition-delay:${0.06 * i + 0.05}s"><span class="n">[${pad(i)}]</span><span class="t">${t}</span><span class="r">→</span></a>`).join('');
    document.body.append(dim, sheet);
    const root = document.documentElement;
    const set = open => { root.classList.toggle('mnav-open', open); label.textContent = open ? '[menu]  ×' : base + '  ▾'; label.setAttribute('aria-expanded', String(open)); };
    const toggle = e => { e.preventDefault(); e.stopPropagation(); set(!root.classList.contains('mnav-open')); };
    label.addEventListener('click', toggle);
    label.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') toggle(e); });
    dim.addEventListener('click', () => set(false));
    sheet.addEventListener('click', e => { const a = e.target.closest('a'); if (a && a.classList.contains('on')) { e.preventDefault(); set(false); } });
    addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
    addEventListener('pageshow', () => set(false));
  }

  function init() {
    document.body.appendChild(nav);
    preplace(); layout(); phoneMenu();
    [120, 400, 900, 1800, 3000].forEach(t => setTimeout(() => { layout(); phoneMenu(); }, t));
    addEventListener('resize', () => { layout(); phoneMenu(); });
    addEventListener('load', layout);
    if (document.fonts) document.fonts.ready.then(layout);
  }
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);   // run now: the nav must exist in the page's first frame so the transition can carry it across
})();
