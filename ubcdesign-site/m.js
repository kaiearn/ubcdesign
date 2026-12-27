// DESUS phone layout (≤760px), shared by every page. Each page calls
//   M.mount({label:'[about]', build: main => { … }})
// and builds its phone screen into `main` from its own data. Desktop markup is left untouched.
window.M = (() => {
  const MQ = matchMedia('(max-width:760px)'), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let root, main, opts, built = false, io, gridSvg, fx, fxc, parts = [], cols = [];

  const panel = (inner, {cls = '', ticks = false, cut = 16, tag = 'div', attrs = '', style = ''} = {}) =>
    `<${tag} class="m-panel m-r ${cls}" style="--cut:${cut}px;${tag === 'span' ? 'display:block;' : ''}${style}" ${attrs}>${ticks ? '<span class="m-tk"></span>' : ''}${inner}</${tag}>`;
  const sec = (label, inner, id = '') => `<div class="m-sec m-r" ${id ? `id="${id}"` : ''}><p class="m-l">${esc(label)}</p><div class="m-rule"></div>${inner}</div>`;

  function frame(){
    root = document.createElement('div'); root.id = 'm';
    const logo = document.querySelector('#logo svg, #mlogo svg');
    root.innerHTML = `<div class="m-bg" aria-hidden="true"><div class="m-bgs"><i class="m-orb o1"></i><i class="m-orb o2"></i><i class="m-orb o3"></i><i class="m-orb cross"></i></div></div>
      <svg class="m-grid" aria-hidden="true"></svg><canvas class="m-fx" aria-hidden="true"></canvas>
      <header class="m-head">${opts.label ? `<span class="m-label">${esc(opts.label)}</span>` : ''}<a class="m-logo" href="${opts.home || '../'}" aria-label="DESUS home"></a></header>
      <main class="m-main"></main>
      <footer class="m-foot"><span>©design undergraduate society 2027<span class="kcredit" style="margin-left:20px;opacity:.8">· design by kai earn</span></span><span>ver 2027.1</span></footer>`;
    if (logo) { const c = logo.cloneNode(true); c.removeAttribute('width'); c.removeAttribute('height'); c.removeAttribute('style'); root.querySelector('.m-logo').appendChild(c); }
    document.body.appendChild(root);
    main = root.querySelector('.m-main'); gridSvg = root.querySelector('.m-grid'); fx = root.querySelector('.m-fx'); fxc = fx.getContext('2d');
  }

  // construction grid over the whole page: 4 columns + a horizontal every 340px with crosshair ticks
  function drawGrid(){
    const W = innerWidth, H = root.scrollHeight, s = W/390; cols = [24,110,195,281,366].map(x => x*s);
    let h = ''; cols.forEach((x,i) => h += `<path pathLength="1" d="M${x} 20V${H-20}" stroke-opacity=".07" style="animation-delay:${i*.08}s"/>`);
    for (let y = 140, k = 0; y < H - 60; y += 340, k++) { h += `<path pathLength="1" d="M${24*s} ${y}H${366*s}" stroke-opacity=".07" style="animation-delay:${.3+k*.06}s"/>`;
      cols.forEach(x => h += `<path pathLength="1" d="M${x-3.5} ${y}H${x+3.5}" stroke-opacity=".3" style="animation-delay:${.5+k*.06}s"/>`); }
    gridSvg.setAttribute('height', H); gridSvg.setAttribute('viewBox', `0 0 ${W} ${H}`); gridSvg.innerHTML = h;
  }
  // particles: faint streaks travelling along the grid lines (behind the tracing paper)
  function sizeFx(){ const d = Math.min(devicePixelRatio || 1, 2); fx.width = innerWidth*d; fx.height = innerHeight*d; fxc.setTransform(d,0,0,d,0,0); }
  const spawn = () => { const v = Math.random() < .7;
    return v ? {v, x: cols[Math.floor(Math.random()*cols.length)] || 24, y: Math.random()*innerHeight, sp: (Math.random() < .5 ? -1 : 1)*(30 + Math.random()*50), len: 40 + Math.random()*50, life: 0, max: 3 + Math.random()*3}
             : {v, row: Math.floor(Math.random()*((root.scrollHeight-200)/340)), x: Math.random()*innerWidth, sp: (Math.random() < .5 ? -1 : 1)*(30 + Math.random()*40), len: 40 + Math.random()*40, life: 0, max: 3 + Math.random()*3}; };
  let last = 0;
  function tick(now){
    requestAnimationFrame(tick);
    if (!built || !MQ.matches || reduce) return;
    const dt = Math.min(.05, (now - last)/1000 || 0); last = now;
    fxc.clearRect(0, 0, innerWidth, innerHeight);
    while (parts.length < 6) parts.push(spawn());
    for (const p of parts) {
      p.life += dt; const a = Math.min(1, p.life/.6, (p.max - p.life)/.6) * .55;
      if (p.v) { p.y += p.sp*dt; const g = fxc.createLinearGradient(p.x, p.y - Math.sign(p.sp)*p.len, p.x, p.y); g.addColorStop(0, 'rgba(16,55,64,0)'); g.addColorStop(1, `rgba(16,55,64,${a})`);
        fxc.strokeStyle = g; fxc.lineWidth = 1; fxc.beginPath(); fxc.moveTo(p.x + .5, p.y - Math.sign(p.sp)*p.len); fxc.lineTo(p.x + .5, p.y); fxc.stroke(); }
      else { p.x += p.sp*dt; const y = 140 + p.row*340 - scrollY + .5; if (y < -10 || y > innerHeight + 10) { p.life = p.max; continue; }
        const g = fxc.createLinearGradient(p.x - Math.sign(p.sp)*p.len, y, p.x, y); g.addColorStop(0, 'rgba(16,55,64,0)'); g.addColorStop(1, `rgba(16,55,64,${a})`);
        fxc.strokeStyle = g; fxc.lineWidth = 1; fxc.beginPath(); fxc.moveTo(p.x - Math.sign(p.sp)*p.len, y); fxc.lineTo(p.x, y); fxc.stroke(); }
    }
    parts = parts.filter(p => p.life < p.max);
  }

  function observe(scope){
    // reveal at 12% visible — or, for anything taller than the screen, once it fills a quarter of the screen
    if (!io) io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && (e.intersectionRatio >= .12 || e.intersectionRect.height >= innerHeight * .25)) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:[0,.05,.12,.25,.5], rootMargin:'0px 0px -6% 0px'});
    (scope || root).querySelectorAll('.m-r:not(.in), .m-sec:not(.in)').forEach(n => reduce ? n.classList.add('in') : io.observe(n));
  }

  function apply(){
    const on = MQ.matches;
    document.documentElement.classList.toggle('mob', on);
    if (on && !built) {
      built = true; frame(); opts.build(main, {esc, panel, sec, observe});
      sizeFx(); requestAnimationFrame(() => { drawGrid(); observe(); });
      addEventListener('resize', () => { if (MQ.matches) { sizeFx(); drawGrid(); } });
      document.addEventListener('pointerdown', e => { if (!MQ.matches || reduce || e.pointerType === 'mouse') return;
        const b = document.createElement('span'); b.className = 'm-bloom'; b.style.left = e.clientX + 'px'; b.style.top = e.clientY + 'px';
        root.appendChild(b); setTimeout(() => b.remove(), 950); }, {passive:true});
      requestAnimationFrame(tick);
    }
    if (on && built) { requestAnimationFrame(drawGrid); if (opts.shown) opts.shown(); }
  }

  return {
    esc, panel, sec, observe, on: () => MQ.matches,
    mount(o){ opts = o; apply(); MQ.addEventListener('change', apply); },
    refresh(){ if (built) { requestAnimationFrame(() => { drawGrid(); observe(); }); } },
    get main(){ return main; }
  };
})();
