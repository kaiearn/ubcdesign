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
  .rnav{position:absolute;left:0;top:0;width:0;height:0;z-index:40;opacity:0;transition:opacity .8s ease;view-transition-name:desus-nav;pointer-events:none}
  .rnav.in{opacity:1}
  .rnav a{position:absolute;display:flex;align-items:baseline;gap:calc(8px*var(--s,1));padding:calc(4px*var(--s,1)) 0;color:#0b1c20;text-decoration:none;pointer-events:auto;
    font:calc(11px*var(--s,1))/1 "IBM Plex Mono",ui-monospace,monospace;letter-spacing:.04em;white-space:nowrap;-webkit-tap-highlight-color:transparent}
  .rnav a span{position:static!important;display:inline!important;inset:auto!important;transform:none!important;margin:0!important;padding:0!important;width:auto!important;height:auto!important;background:none!important}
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
  .rnav i.mk{width:calc(7px*var(--s,1));height:calc(7px*var(--s,1))}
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
  nav.className = 'rnav'; nav.setAttribute('aria-label', 'Site');
  const links = PAGES.map(([t, href], i) => {
    const a = document.createElement('a'); a.href = href; if (i === CUR) { a.className = 'on'; a.setAttribute('aria-current', 'page'); }
    a.innerHTML = `<span class="n">${pad(i)}</span><span class="t">${t}</span>`; nav.appendChild(a); return a;
  });
  const segs = PAGES.map((_, i) => { const s = document.createElement('i'); s.className = 'seg' + (i === CUR ? ' on' : ''); nav.appendChild(s); return s; });
  const mk = document.createElement('i'); mk.className = 'mk'; if (CUR >= 0) nav.appendChild(mk);
  links.forEach((a, i) => { a.addEventListener('mouseenter', () => segs[i].classList.add('hov')); a.addEventListener('mouseleave', () => segs[i].classList.remove('hov')); a.addEventListener('focus', () => segs[i].classList.add('hov')); a.addEventListener('blur', () => segs[i].classList.remove('hov')); });

  const rulerNums = () => {
    const found = {};
    for (const t of document.querySelectorAll('svg text')) {
      const v = (t.textContent || '').trim();
      if (/^0[1-6]$/.test(v) && String(t.getAttribute('y')) === '64' && !found[v]) found[v] = t;
    }
    return ['01', '02', '03', '04', '05', '06'].map(k => found[k]);
  };
  const toPage = (svg, x, y) => { const m = svg.getScreenCTM(); if (!m) return null; const p = svg.createSVGPoint(); p.x = x; p.y = y; const q = p.matrixTransform(m); return { x: q.x + scrollX, y: q.y + scrollY }; };

  let placed = false;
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
    const s = (a1.x - a0.x) / C; nav.style.setProperty('--s', s.toFixed(4));
    for (let i = 0; i < 5; i++) {
      const t = ts[i]; t.style.opacity = '0';
      const colX = xs[0] + i * C - 6;
      const base = toPage(svg, colX + 6, 64), line = toPage(svg, colX, 46);
      const a = links[i]; a.style.left = base.x + 'px'; a.style.top = (base.y - 13 * s) + 'px';
      const g = segs[i]; g.style.left = line.x + 'px'; g.style.top = (line.y - 0.5 * s) + 'px'; g.style.width = (C * s) + 'px';
      if (i === CUR) { mk.style.left = (line.x - 3 * s) + 'px'; mk.style.top = (line.y - 3.5 * s) + 'px'; }
    }
    if (!placed) { placed = true; requestAnimationFrame(() => setTimeout(() => nav.classList.add('in'), 250)); }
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
    layout(); phoneMenu();
    [120, 400, 900, 1800, 3000].forEach(t => setTimeout(() => { layout(); phoneMenu(); }, t));
    addEventListener('resize', () => { layout(); phoneMenu(); });
    addEventListener('load', layout);
    if (document.fonts) document.fonts.ready.then(layout);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
