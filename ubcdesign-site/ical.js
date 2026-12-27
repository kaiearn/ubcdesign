// Reads a public Google Calendar's .ics feed through the site's own /gcal/ proxy (see _redirects, Netlify only;
// elsewhere it falls back to the Google Calendar API),
// so it works on any address (netlify preview or ubcdesign.ca) without an API key.
// ICAL.events(calendarId, from, to) → [[title, start, end, location, description], …]
// start/end are 'YYYY-MM-DD' for all-day events, ISO strings otherwise. Repeating events are expanded.
window.ICAL = (() => {
  const TZ = 'America/Vancouver', DAY = 864e5, WD = {SU:0,MO:1,TU:2,WE:3,TH:4,FR:5,SA:6};
  const cache = new Map();
  const unesc = v => v.replace(/\\n/gi, ' ').replace(/\\([,;\\])/g, '$1').trim();
  const p2 = n => String(n).padStart(2, '0');
  const fmts = new Map();
  function offset(ms, tz){            // minutes the zone is ahead of UTC at that instant
    if (!fmts.has(tz)) fmts.set(tz, new Intl.DateTimeFormat('en-US', {timeZone:tz, hourCycle:'h23', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', second:'2-digit'}));
    const p = Object.fromEntries(fmts.get(tz).formatToParts(new Date(ms)).map(x => [x.type, x.value]));
    return (Date.UTC(+p.year, +p.month-1, +p.day, +p.hour % 24, +p.minute, +p.second) - ms) / 6e4;
  }
  // wall-clock time in a zone → instant
  function zoned(y, mo, d, h, mi, s, tz){ let t = Date.UTC(y, mo, d, h, mi, s); const o = offset(t, tz); let u = t - o*6e4; const o2 = offset(u, tz); if (o2 !== o) u = t - o2*6e4; return u; }
  // instant → wall-clock parts in a zone
  function wall(ms, tz){ const o = offset(ms, tz), d = new Date(ms + o*6e4); return [d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds()]; }
  function dt(prop, val){
    if (/VALUE=DATE(?!-)/.test(prop) || /^\d{8}$/.test(val)) return {allDay:true, w:[+val.slice(0,4), +val.slice(4,6)-1, +val.slice(6,8), 0, 0, 0]};
    const w = [+val.slice(0,4), +val.slice(4,6)-1, +val.slice(6,8), +val.slice(9,11), +val.slice(11,13), +val.slice(13,15)];
    const tz = (prop.match(/TZID=([^;:]+)/) || [])[1] || TZ;
    if (val.endsWith('Z')) { const ms = Date.UTC(...w); return {ms, w:wall(ms, TZ), tz:TZ}; }
    return {ms:zoned(...w, tz), w, tz};
  }
  function parse(text){
    const lines = text.replace(/\r?\n[ \t]/g, '').split(/\r?\n/), out = [];
    let ev = null;
    for (const line of lines) {
      if (line === 'BEGIN:VEVENT') { ev = {ex:[]}; continue; }
      if (line === 'END:VEVENT') { if (ev && ev.start) out.push(ev); ev = null; continue; }
      if (!ev) continue;
      const i = line.indexOf(':'); if (i < 0) continue;
      const prop = line.slice(0, i), val = line.slice(i+1), name = prop.split(';')[0];
      if (name === 'DTSTART') ev.start = dt(prop, val);
      else if (name === 'DTEND') ev.end = dt(prop, val);
      else if (name === 'SUMMARY') ev.title = unesc(val);
      else if (name === 'LOCATION') ev.where = unesc(val);
      else if (name === 'DESCRIPTION') ev.desc = unesc(val).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      else if (name === 'UID') ev.uid = val;
      else if (name === 'STATUS') ev.status = val;
      else if (name === 'RRULE') ev.rrule = Object.fromEntries(val.split(';').map(kv => kv.split('=')));
      else if (name === 'RECURRENCE-ID') ev.rid = dt(prop, val);
      else if (name === 'EXDATE') for (const v of val.split(',')) ev.ex.push(dt(prop, v));
    }
    return out;
  }
  const key = s => s.allDay ? s.w.slice(0,3).join('-') : String(s.ms);
  // every start (as wall-clock day numbers) of a repeating event, up to `to`
  function* starts(ev, toMs){
    const r = ev.rrule, [by, bm, bd] = ev.start.w, base = Date.UTC(by, bm, bd) / DAY;
    if (!r) { yield base; return; }
    const step = +(r.INTERVAL || 1), count = r.COUNT ? +r.COUNT : Infinity;
    const until = r.UNTIL ? dt('', r.UNTIL) : null, untilMs = until ? (until.allDay ? Date.UTC(...until.w.slice(0,3)) + DAY - 1 : until.ms) : Infinity;
    const at = day => ev.start.allDay ? day*DAY : zoned(...wallOf(day), ev.start.w[3], ev.start.w[4], ev.start.w[5], ev.start.tz);
    let n = 0, guard = 0;
    const ok = day => { const ms = at(day); if (ms > untilMs || n >= count) return null; return ms; };
    const f = r.FREQ;
    if (f === 'WEEKLY') {
      const dows = r.BYDAY ? r.BYDAY.split(',').map(c => WD[c.slice(-2)]).sort((a,b) => a-b) : [new Date(base*DAY).getUTCDay()];
      const week0 = base - new Date(base*DAY).getUTCDay();
      for (let w = 0; guard++ < 5000; w += step) {
        for (const dw of dows) { const day = week0 + w*7 + dw; if (day < base) continue; const ms = ok(day); if (ms === null || ms > toMs) return; n++; yield day; }
      }
    } else if (f === 'DAILY') {
      for (let day = base; guard++ < 5000; day += step) { const ms = ok(day); if (ms === null || ms > toMs) return; n++; yield day; }
    } else if (f === 'MONTHLY' || f === 'YEARLY') {
      for (let k = 0; guard++ < 1200; k += step) {
        const y = f === 'YEARLY' ? by + k : by + Math.floor((bm + k) / 12), m = f === 'YEARLY' ? bm : (bm + k) % 12;
        let days = [];
        if (r.BYDAY) for (const c of r.BYDAY.split(',')) {
          const ord = parseInt(c, 10), dw = WD[c.slice(-2)], first = Date.UTC(y, m, 1) / DAY, last = Date.UTC(y, m+1, 0) / DAY;
          const all = []; for (let d = first; d <= last; d++) if (new Date(d*DAY).getUTCDay() === dw) all.push(d);
          if (!ord) days.push(...all); else days.push(ord > 0 ? all[ord-1] : all[all.length + ord]);
        }
        else if (r.BYMONTHDAY) days = r.BYMONTHDAY.split(',').map(v => Date.UTC(y, m, +v) / DAY);
        else days = [Date.UTC(y, m, bd) / DAY];
        for (const day of days.filter(d => d !== undefined).sort((a,b) => a-b)) { if (day < base) continue; const ms = ok(day); if (ms === null || ms > toMs) return; n++; yield day; }
      }
    } else yield base;
  }
  const wallOf = day => { const d = new Date(day*DAY); return [d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()]; };
  const ymd = day => { const [y,m,d] = wallOf(day); return `${y}-${p2(m+1)}-${p2(d)}`; };
  function expand(list, fromMs, toMs){
    const overrides = new Map(), out = [];
    for (const e of list) if (e.rid) overrides.set(e.uid + '|' + key(e.rid), e);
    for (const e of list) {
      if (e.rid) continue;
      const ex = new Set(e.ex.map(key));
      const s = e.start, en = e.end || e.start;
      const dur = s.allDay ? Math.max(1, Math.round((Date.UTC(...en.w.slice(0,3)) - Date.UTC(...s.w.slice(0,3))) / DAY)) : Math.max(0, en.ms - s.ms);
      for (const day of starts(e, toMs)) {
        const st = s.allDay ? {allDay:true, w:[...wallOf(day), 0, 0, 0]} : {ms:zoned(...wallOf(day), s.w[3], s.w[4], s.w[5], s.tz)};
        if (ex.has(key(st))) continue;
        const o = overrides.get(e.uid + '|' + key(st)); const ev = o || e;
        if ((ev.status || '') === 'CANCELLED') continue;
        let a, b, aMs, bMs;
        if (o) { if (o.start.allDay) { const d0 = Date.UTC(...o.start.w.slice(0,3))/DAY, d1 = o.end ? Date.UTC(...o.end.w.slice(0,3))/DAY : d0+1; a = ymd(d0); b = ymd(d1); aMs = d0*DAY; bMs = d1*DAY; }
                 else { aMs = o.start.ms; bMs = o.end ? o.end.ms : aMs; a = new Date(aMs).toISOString(); b = new Date(bMs).toISOString(); } }
        else if (s.allDay) { a = ymd(day); b = ymd(day + dur); aMs = day*DAY; bMs = (day+dur)*DAY; }
        else { aMs = st.ms; bMs = st.ms + dur; a = new Date(aMs).toISOString(); b = new Date(bMs).toISOString(); }
        if (bMs > fromMs && aMs < toMs) out.push([ev.title || 'event', a, b, ev.where || '', ev.desc || '']);
      }
    }
    // one-off moved instances whose original start is outside the range of their series
    return out.sort((p, q) => (p[1] < q[1] ? -1 : 1));
  }
  // Google Calendar API, used when the /gcal/ route isn't there (any host other than Netlify).
  // The key only works on ubcdesign.ca (it's restricted to that domain in Google Cloud).
  const KEY = 'AIzaSyAMIfkiA4643Xx1mp8iV3-vNzTxpBKgt5g';
  async function viaApi(id, from, to){
    const q = new URLSearchParams({key: KEY, singleEvents: 'true', orderBy: 'startTime', maxResults: '2500',
      timeMin: new Date(+from).toISOString(), timeMax: new Date(+to).toISOString()});
    const r = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(id)}/events?${q}`);
    if (!r.ok) throw new Error('api ' + r.status);
    const j = await r.json();
    return (j.items || []).filter(e => e.status !== 'cancelled').map(e => [e.summary || 'event',
      e.start.date || new Date(e.start.dateTime).toISOString(), e.end ? (e.end.date || new Date(e.end.dateTime).toISOString()) : (e.start.date || new Date(e.start.dateTime).toISOString()),
      e.location || '', e.description || '']).sort((p, q) => (p[1] < q[1] ? -1 : 1));
  }
  let noProxy = false;
  async function events(id, from, to){
    if (!noProxy) {
      if (!cache.has(id)) cache.set(id, fetch(`/gcal/${encodeURIComponent(id)}/public/basic.ics`).then(r => {
        if (!r.ok) throw new Error('ics ' + r.status);
        return r.text();
      }).then(t => { if (!/BEGIN:VCALENDAR/.test(t)) throw new Error('not ics'); return parse(t); }).catch(e => { cache.delete(id); throw e; }));
      try { return expand(await cache.get(id), +from, +to); } catch (e) { noProxy = true; }
    }
    return viaApi(id, from, to);
  }
  return {events, parse, expand};
})();
