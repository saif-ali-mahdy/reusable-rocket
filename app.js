/* Draws the page from content.js and flight-data.js. You should not need to edit this file to change text. */
{
const C = window.CONTENT, F = window.FLIGHT, S = F.series;
const EDIT = location.hash === '#edit';
if (EDIT) try { const d = JSON.parse(sessionStorage.getItem('draft')); if (d) Object.assign(C, d); } catch (e) {}
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const TeX = (s, display) => { try { return katex.renderToString(s, { displayMode: !!display, throwOnError: false }); } catch (e) { return esc(s); } };
const get = p => p.split('.').reduce((o, k) => o?.[k], C);
const set = (p, v) => { const k = p.split('.'), l = k.pop(); k.reduce((o, x) => o[x], C)[l] = v; };
/* text with $inline maths$ */
const rich = s => EDIT ? esc(s) : String(s).split('$').map((x, i) => i % 2 ? TeX(x) : esc(x)).join('');
const t = (tag, path, cls = '') => `<${tag}${cls ? ` class="${cls}"` : ''} data-k="${path}">${rich(get(path) ?? '')}</${tag}>`;
const eq = (path, cls = 'eq') => `<div class="${cls}" data-tex="${path}">${TeX(get(path), cls === 'eq')}</div>`;
const lerp = (a, b, f) => a + (b - a) * f;
const T0 = 20.8;                                   // simulator clock at liftoff
const clean = a => a.filter(p => p[0] != null && p[1] != null && isFinite(p[0]) && isFinite(p[1]));
const zip = (x, y, fx = v => v, fy = v => v) => clean(x.map((v, i) => [v == null ? null : fx(v), y[i] == null ? null : fy(y[i])]));

/* ---------- number formats ---------- */
const fmt = {
  agl: ['Altitude', v => Math.abs(v) >= 1e4 ? (v / 1e3).toFixed(1) + ' km' : Math.round(v).toLocaleString('en-US') + ' m'],
  surf: ['Speed', v => spd(v)], vert: ['Vertical speed', v => spd(v)], lat: ['Sideways speed', v => spd(v)],
  mach: ['Mach', v => v.toFixed(2)], thr: ['Thrust', v => (v / 1e6).toFixed(v >= 1e8 ? 0 : 1) + ' MN'],
  mass: ['Mass', v => Math.round(v).toLocaleString('en-US') + ' t'], temp: ['Nose shield', v => Math.round(v).toLocaleString('en-US') + ' °C'],
  acc: ['Acceleration', v => v.toFixed(1) + ' m/s²'], drag: ['Drag', v => v.toFixed(1) + ' m/s²'],
  rho: ['Air density', v => (v * 1000).toFixed(v < .01 ? 1 : 0) + ' g/m³'],
  apo: ['High point', v => (v / 1000).toFixed(v < 2e5 ? 1 : 0) + ' km'], per: ['Low point', v => (v / 1000).toFixed(1) + ' km'],
  clock: ['Simulator clock', v => [v / 3600, v / 60 % 60, v % 60].map(x => String(Math.floor(x)).padStart(2, '0')).join(':')]
};
function spd(v) { const a = Math.abs(v); return (a >= 1000 ? (v / 1000).toFixed(2) + ' km/s' : v.toFixed(a < 10 ? 1 : 0).replace(/^-0(\.0)?$/, '0') + ' m/s').replace('-', '−'); }
const at = (arr, x) => { if (!arr) return null; const i = Math.max(0, Math.min(arr.length - 1, x)), a = Math.floor(i), b = Math.min(arr.length - 1, a + 1); return arr[a] == null ? null : arr[b] == null ? arr[a] : lerp(arr[a], arr[b], i - a); };
F.clips.orbit.apo = Array.from({ length: 23 }, (_, i) => at(S.orbit.apo, (i + .5) * 2) * 1e3); F.clips.orbit.per = F.clips.orbit.apo.map(() => 85300);
{ const c = F.clips.shipburn, a = zip(S.ascent.t, S.ascent.apo); c.apo = c.clock.map(k => { const i = a.findIndex(p => p[0] >= k); return i < 0 ? null : a[i][1]; }); }
const reads = { liftoff: ['agl', 'vert', 'thr', 'mass'], ascent: ['agl', 'surf', 'mach', 'rho'], staging: ['agl', 'surf', 'thr', 'mass'], flip: ['agl', 'vert', 'lat', 'clock'], boostback: ['agl', 'lat', 'thr', 'mass'], entry: ['agl', 'surf', 'mach', 'rho'], burn: ['agl', 'vert', 'acc', 'mach'], boosterland: ['agl', 'vert', 'thr', 'mass'], shipburn: ['agl', 'surf', 'thr', 'apo'], payload: ['agl', 'surf', 'mass', 'clock'], orbit: ['apo', 'per', 'agl', 'clock'], deorbit: ['agl', 'surf', 'thr', 'mass'], reentry: ['agl', 'mach', 'temp', 'drag'], descent: ['agl', 'surf', 'vert', 'drag'], shipflip: ['agl', 'surf', 'thr', 'acc'], shipland: ['agl', 'vert', 'thr', 'mass'] };

/* ---------- graph ---------- */
const nice = (lo, hi, n) => { const r = (hi - lo) / n, p = 10 ** Math.floor(Math.log10(r)), s = [1, 2, 2.5, 5, 10].map(k => k * p).find(k => k >= r), o = []; for (let v = Math.ceil(lo / s - 1e-9) * s; v <= hi + s * 1e-6; v += s) o.push(+v.toFixed(8)); return o; };
const plots = [];
function plot(svg, o) {
  const draw = () => {
    const W = svg.clientWidth; if (!W) return;
    const H = o.h || (W < 480 ? 230 : 270), m = { l: o.ml || 50, r: o.mr || 16, t: 28, b: 38 }, [x0, x1] = o.x, [y0, y1] = o.y;
    const X = v => m.l + (v - x0) / (x1 - x0) * (W - m.l - m.r), Y = v => H - m.b - (v - y0) / (y1 - y0) * (H - m.t - m.b);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.height = H + 'px';
    const fx = o.fx || (v => v.toLocaleString('en-US')), fy = o.fy || fx;
    let h = '';
    for (const v of o.yt || nice(y0, y1, 4)) h += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" stroke-opacity="${v === 0 && y0 < 0 ? .5 : .14}"/><text x="${m.l - 8}" y="${Y(v) + 4}" text-anchor="end">${String(fy(v)).replace('-', '−')}</text>`;
    for (const v of o.xt || nice(Math.min(x0, x1), Math.max(x0, x1), W < 480 ? 4 : 7)) h += `<text x="${X(v)}" y="${H - m.b + 18}" text-anchor="middle">${String(fx(v)).replace('-', '−')}</text>`;
    h += `<text x="0" y="12">${o.yl}</text><text x="${W - m.r}" y="${H - 3}" text-anchor="end">${o.xl}</text>`;
    for (const s of o.s) {
      const d = s.d.filter(p => p[0] >= Math.min(x0, x1) - 1e-9 && p[0] <= Math.max(x0, x1) + 1e-9), c = s.c || 'var(--blue)';
      if (s.dots) h += d.map(p => `<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="${s.r || 3.2}" fill="${c}"/>`).join('');
      else h += `<path d="${d.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(Math.max(y0, Math.min(y1, p[1]))).toFixed(1)).join('')}" fill="none" stroke="${c}" stroke-width="${s.w || 2.5}" stroke-linejoin="round" ${s.dash ? 'stroke-dasharray="6 5"' : ''}/>`;
      if (s.label && !(s.wide && W < 480)) h += `<text class="lab" x="${X(s.at[0])}" y="${Y(s.at[1])}" text-anchor="${s.anchor || 'start'}" style="fill:${c}">${s.label}</text>`;
    }
    for (const k of o.marks || []) h += `<circle cx="${X(k[0])}" cy="${Y(k[1])}" r="5" fill="var(--hot)"/><text class="lab" x="${X(k[0]) + (k[3] || 0)}" y="${Y(k[1]) - 12}" text-anchor="${k[4] || 'middle'}" style="fill:var(--hot)">${k[2]}</text>`;
    h += `<g class="cur" visibility="hidden"><line y1="${m.t}" y2="${H - m.b}" stroke="currentColor" stroke-opacity=".55"/><circle r="6" fill="var(--hot)" stroke="var(--bg)" stroke-width="2"/></g>`;
    svg.innerHTML = h;
    svg._cur = (x, y) => { const g = $('.cur', svg); if (x == null || y == null || x < Math.min(x0, x1) || x > Math.max(x0, x1)) return g.setAttribute('visibility', 'hidden'); g.setAttribute('visibility', 'visible'); const l = $('line', g); l.setAttribute('x1', X(x)); l.setAttribute('x2', X(x)); const c = $('circle', g); c.setAttribute('cx', X(x)); c.setAttribute('cy', Y(Math.max(y0, Math.min(y1, y)))); };
    svg._last && svg._cur(...svg._last);
  };
  const ro = new ResizeObserver(draw); ro.observe(svg); draw(); plots.push(draw);
  return n => { Object.assign(o, n); draw(); };
}

/* ---------- orbit drawing, to scale ---------- */
const RP = 1274.5, MU = 1.58989e13, WP = 159 / 1274500;      // planet radius km, gravity parameter, turn rate
function orbitSVG(ap, pe, o = {}) {
  const a = RP + (ap + pe) / 2, e = (ap - pe) / 2 / a, b = a * Math.sqrt(1 - e * e), c = a * e, k = 150 / (RP + Math.max(ap, 340)), P = n => (n * k).toFixed(1);
  const pt = nu => { const r = a * (1 - e * e) / (1 + e * Math.cos(nu)); return [-r * Math.cos(nu) * k, r * Math.sin(nu) * k]; };   // high point on the right, motion anticlockwise
  const path = (n0, n1, st) => { let d = ''; for (let i = 0; i <= 90; i++) { const q = pt(lerp(n0, n1, i / 90)); d += (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); } return `<path d="${d}" fill="none" ${st}/>`; };
  const cosn = (a * (1 - e * e) / RP - 1) / e, hit = pe < 0 && Math.abs(cosn) < 1, nu = hit ? 2 * Math.PI - Math.acos(cosn) : null;
  const lx = c * k;
  let g = `<circle r="${P(RP)}" fill="${o.planet || 'var(--sky)'}"/><circle r="${P(RP + 30)}" fill="none" stroke="#8fc0ff" stroke-width="${P(60)}" stroke-opacity=".35"/>`;
  if (hit) { const q = pt(nu); g += path(Math.PI, nu, 'stroke="var(--oc)" stroke-width="2.6"') + path(nu, 3 * Math.PI, 'stroke="var(--oc)" stroke-width="1.3" stroke-dasharray="4 5" stroke-opacity=".6"') + `<circle cx="${q[0]}" cy="${q[1]}" r="5" fill="var(--hot2)"/><text x="${q[0]}" y="${q[1] - 14}" text-anchor="middle" class="lab" style="fill:var(--hot2)">Impact point</text>`; }
  else g += path(0, 2 * Math.PI, 'stroke="var(--oc)" stroke-width="2.6"');
  const A = pt(Math.PI), Q = pt(0);
  g += `<circle cx="${A[0]}" cy="${A[1]}" r="4.5" fill="var(--oc)"/><text x="${A[0] + 12}" y="${A[1] + 5}">High point ${Math.round(ap)} km</text>`;
  g += `<circle cx="${Q[0]}" cy="${Q[1]}" r="4.5" fill="${pe < 0 ? '#fff' : 'var(--oc)'}"/><text x="${pe < 0 ? Q[0] + 12 : Q[0] - 12}" y="${Q[1] + 5}" text-anchor="${pe < 0 ? 'start' : 'end'}" ${pe < 0 ? 'style="fill:#fff"' : ''}>${pe < 0 ? `Low point ${Math.round(-pe)} km below ground` : `Low point ${Math.round(pe)} km`}</text>`;
  if (o.dot != null) g += `<circle cx="${pt(o.dot)[0]}" cy="${pt(o.dot)[1]}" r="6" fill="var(--hot2)"/><text class="lab" x="${pt(o.dot)[0] + 12}" y="${pt(o.dot)[1] - 8}" style="fill:var(--hot2)">${o.dotLabel}</text>`;
  const E = hit ? 2 * Math.atan2(Math.sqrt(1 - e) * Math.sin(nu / 2), Math.sqrt(1 + e) * Math.cos(nu / 2)) : 0, n = Math.sqrt(MU / (a * 1e3) ** 3), time = hit ? (E - e * Math.sin(E) - Math.PI) / n : null;
  return { svg: `<g font-family="var(--font)" transform="translate(${o.cx || 330} 168)">${g}</g>`, time, range: hit ? (nu - Math.PI) * RP : null, angle: hit ? (nu - Math.PI) * 180 / Math.PI : null, shift: hit ? WP * time * RP : null };
}
const orbitBox = (inner, label) => `<div class="scroll"><svg class="plot" viewBox="0 0 680 336" style="min-width:560px;--oc:var(--blue);--hot2:var(--hot)" role="img" aria-label="${label}">${inner}</svg></div>`;

/* ---------- chapter graphs: [setup, cursor from clip] ---------- */
const A = S.ascent, tt = v => v - T0, kmf = v => v / 1000;
const idealDv = zip(A.t, A.mass.map((m, i) => i <= 86 && m ? 306.5 * 9.80665 * Math.log(7830 / m) : null), tt);
const BB = S.boostback, signLat = BB.lat.map((v, i) => v == null ? null : BB.t[i] < 241.5 ? -v : v);
const cclk = (key, f = v => v, off = T0) => (c, s) => { const k = at(c.clock, s), y = at(c[key], s); return [k - off, y == null ? null : f(y)]; };
const L = S.landing, SL = S.shipland, R = S.reentry, D = S.descent;
const heat = R.rho.map((r, i) => r && R.surf[i] ? Math.sqrt(r) * R.surf[i] ** 3 : null), hm = Math.max(...heat.filter(Boolean));
const burnCurve = (() => { const o = []; for (let h = 0; h <= 22.6; h += .2) o.push([h, 1150 * Math.sqrt(Math.max(0, h * 1000 - 15) / 22606)]); return o; })();
const step = [[-20, -10], [-5, -10], [-5, -5], [-.1, -5], [-.1, 10], [.1, 10], [.1, 45], [3, 45], [3, 60], [5, 60], [5, 75], [10, 75], [10, 80], [15, 80], [15, 89], [20, 89]];
const charts = {
  twr: [{ x: [0, 90], y: [0, 4], xl: 'Seconds after liftoff', yl: 'Thrust ÷ weight', s: [{ d: zip(A.t, A.twr, tt).filter(p => p[0] > 3.5 && p[0] < 84), label: 'All 35 engines', at: [52, 3.0], anchor: 'end' }, { d: [[0, 1], [90, 1]], c: 'var(--soft)', w: 1.5, dash: 1, label: 'Below 1 it cannot lift off', at: [89, .72], anchor: 'end' }] }, (c, s) => { const k = at(c.clock, s) - T0; return [k, k < 0 ? null : at(c.thr, s) / (at(c.mass, s) * 9790)]; }],
  maxq: [{ x: [0, 100], y: [0, 55], xl: 'Seconds after liftoff', yl: 'Dynamic pressure, kPa', s: [{ d: zip(A.t, A.q, tt, v => v / 1e3) }], marks: [[49.2, 46.46, 'Max-Q, 46.5 kPa', 0]] }, (c, s) => [at(c.clock, s) - T0, .5 * at(c.rho, s) * at(c.surf, s) ** 2 / 1e3]],
  dv: [{ x: [0, 100], y: [0, 2.2], xl: 'Seconds after liftoff', yl: 'Speed, km/s', s: [{ d: idealDv.map(p => [p[0], p[1] / 1e3]), c: 'var(--hot)', dash: 1, label: 'Ideal, from mass burned', at: [63, 1.62], anchor: 'end' }, { d: zip(A.t, A.surf, tt, kmf), label: 'Measured', at: [72, .72], anchor: 'start' }] }, cclk('surf', kmf)],
  coast: [{ x: [140, 240], y: [-100, 700], xl: 'Seconds after liftoff', yl: 'Vertical speed, m/s', s: [{ d: zip(S.coast.t, S.coast.vert, tt) }], marks: [[212.6, 6, 'Return burn starts', -8, 'end']] }, cclk('vert')],
  boostback: [{ x: [202, 246], y: [-700, 900], xl: 'Seconds after liftoff', yl: 'Speed toward the pad, m/s', s: [{ d: zip(BB.t, BB.disp, tt), c: 'var(--hot)', w: 2, dash: 1, label: 'Target speed', at: [206, 690] }, { d: zip(BB.t, signLat, tt), label: '35 engines', at: [221.2, -90], anchor: 'start' }], marks: [[224.4, 337, '15', -14], [230.4, 575, '5', -10], [239.4, 706, 'Cutoff', 0]] }, (c, s) => { const k = at(c.clock, s), y = at(c.lat, s); return [k - T0, k < 241.5 ? -y : y]; }],
  entry: [{ x: [56, 22], y: [1.1, 1.5], xl: 'Altitude, km', yl: 'Speed, km/s', s: [{ d: zip(S.entry.agl, S.entry.surf, kmf, kmf) }], marks: [[30.2, 1.335, 'Centre engines at 10%', -10, 'end']] }, (c, s) => [at(c.agl, s) / 1e3, at(c.surf, s) / 1e3]],
  burn: [{ x: [23, 0], y: [0, 1300], xl: 'Altitude, km', yl: 'Falling speed, m/s', s: [{ d: burnCurve, c: 'var(--hot)', dash: 1, w: 2, label: 'Constant deceleration', at: [12.6, 1060] }, { d: zip(L.agl, L.vert, kmf, v => -v).filter((p, i) => i < 14), dots: 1, label: 'Measured', at: [9.6, 560], anchor: 'end' }] }, (c, s) => [at(c.agl, s) / 1e3, -at(c.vert, s)]],
  apo: [{ x: [92, 141], y: [0, 320], xl: 'Seconds after liftoff', yl: 'High point of the arc, km', s: [{ d: zip(A.t, A.apo, tt, kmf).filter(p => p[0] > 92) }, { d: [[92, 300], [141, 300]], c: 'var(--hot)', w: 1.5, dash: 1, label: 'First-burn target', at: [93, 262] }] }, cclk('apo', kmf)],
  trim: [{ x: [0, 24], y: [90, 128], xl: 'Seconds', yl: 'High point, km', s: [{ d: Array.from({ length: 97 }, (_, i) => [i / 4, 95 + 30 * Math.exp(-i / 4 / 3.9)]), c: 'var(--hot)', w: 2, label: '95 + 30 e^(−t / 3.9)', at: [5.2, 107] }, { d: S.orbit.t.map((v, i) => [v, S.orbit.apo[i]]).filter((p, i) => i % 2 == 0), dots: 1, label: 'Measured', at: [8.6, 100.6] }] }, (c, s) => [s + .5, at(S.orbit.apo, (s + .5) * 2)]],
  heat: [{ x: [0, 460], y: [0, 1500], xl: 'Seconds since entry', yl: 'Temperature, °C', s: [{ d: heat.map((h, i) => [R.t[i] == null ? null : R.t[i] - 2852, h == null ? null : h / hm * 1200]).filter(p => p[0] != null && p[1] != null), c: 'var(--soft)', w: 1.5, dash: 1, label: '√ρ v³, scaled', at: [96, 1235], anchor: 'end' }, { d: zip(R.t, R.temp, v => v - 2852), c: 'var(--hot)', label: '', at: [0, 0] }], marks: [[205, 1348, '1,348 °C', 0]] }, (c, s) => [at(c.clock, s) - 2852, at(c.temp, s)]],
  miss: [{ x: [0, 460], y: [-200, 50], xl: 'Seconds since entry', yl: 'Predicted miss, km', s: [{ d: zip(R.t, R.disp, v => v - 2852, kmf).filter((p, i, a) => Math.abs(p[1] - (a[i - 1]?.[1] ?? p[1])) < 40) }] }, null],
  schedule: [{ x: [-20, 20], y: [-20, 100], xl: 'Predicted miss, km', yl: 'Commanded pitch, degrees', xt: [-20, -10, 0, 10, 20], s: [{ d: step, c: 'var(--hot)' , label: 'Overshooting: pitch up, brake', at: [-1, 78], anchor: 'end' }, { d: [], c: 'var(--soft)', label: 'Falling short: pitch down, glide', at: [1.2, -12], }] }, null],
  miss2: [{ x: [18.2, 1.5], y: [-1.5, 1.5], xl: 'Altitude, km', yl: 'Predicted miss, km', s: [{ d: zip(D.agl, D.disp, kmf, kmf).filter(p => p[0] < 18.2 && Math.abs(p[1]) < 1.4) }] }, (c, s) => { const h = at(c.agl, s) / 1e3, a = zip(D.agl, D.disp, kmf, kmf), i = a.findIndex(p => p[0] <= h); return [h, i > 0 ? lerp(a[i][1], a[i - 1][1], (h - a[i][0]) / (a[i - 1][0] - a[i][0])) : null]; }],
  shipburn: [{ x: [23, 0], y: [0, 1200], xl: 'Altitude, km', yl: 'Speed, m/s', s: [{ d: zip(D.agl, D.surf, kmf) }], marks: [[1.14, 213, 'Engines light', -8, 'end']] }, (c, s) => [at(c.agl, s) / 1e3, at(c.surf, s)]],
  vship: [{ x: [0, 24], y: [-55, 5], xl: 'Seconds', yl: 'Vertical speed, m/s', s: [{ d: [[8.2, -8], [18, -8]], c: 'var(--hot)', w: 2, dash: 1, label: 'Commanded −8', at: [10, -14] }, { d: zip(SL.clock, SL.vert, v => v - 10197).filter(p => p[0] >= 0) }], marks: [[19.6, -.6, 'Touchdown', 0]] }, cclk('vert', v => v, 10197)]
};
/* booster touchdown graph: keep only the part shown in the clip */
charts.vboost = [{ x: [0, 34], y: [-52, 6], xl: 'Seconds', yl: 'Vertical speed, m/s', s: [{ d: [[0, -.5], [1, -.5]], c: 'var(--hot)', w: 2 }, { d: [[13, -5], [21.5, -5]], c: 'var(--hot)', w: 2, dash: 1, label: 'Commanded −5', at: [13.5, -11] }, { d: zip(L.clock, L.vert, v => v - 62388).filter(p => p[0] >= 0) }], marks: [[22.4, -.5, 'Touchdown', 0]] }, cclk('vert', v => v, 62388)];

/* ---------- figures ---------- */
const chart = (id, cap) => {
  const svg = id === 'orbit' ? orbitBox(orbitSVG(336, 113, { dot: 2.62, dotLabel: 'Release at 326 km' }).svg, 'Ship orbit to scale') : id === 'impact' ? orbitBox(orbitSVG(90.2, -131).svg, 'Descent orbit meeting the surface') : `<svg class="plot" data-chart="${id}" role="img" aria-label="Graph"></svg>`;
  return `<figure>${svg}${t('figcaption', cap)}</figure>`;
};
const ico = { play: '<svg viewBox="0 0 16 16"><path d="M3 1v14l11-7z"/></svg>', pause: '<svg viewBox="0 0 16 16"><path d="M3 1h4v14H3zM9 1h4v14H9z"/></svg>' };
const clip = (id, title) => { const c = F.clips[id]; return `<div class="clip" data-clip="${id}">
  <div class="frame" style="aspect-ratio:${c.ratio.join('/')}"><video muted playsinline loop preload="none" poster="media/${id}.jpg" data-src="media/${id}.mp4" aria-label="${esc(title)}"></video></div>
  <div class="bar"><button class="pp" aria-label="Play or pause">${ico.play}</button><input type="range" id="scrub-${id}" min="0" max="${c.dur}" step="0.05" value="0" aria-label="Position in clip"><button class="fullv">Full simulator view</button></div>
  <dl class="read">${reads[id].map(k => `<div><dt>${fmt[k][0]}</dt><dd class="num" data-r="${k}">–</dd></div>`).join('')}</dl></div>`; };

function vehicle() {
  /* 10 units = 1 m. Total 131 m. Stage split measured from the footage. */
  const b = 640, y = 130;
  const eng = (x, n, h) => Array.from({ length: n }, (_, i) => { const c = y - 50 + (i + .5) * 100 / n; return `<path d="M${x} ${c - h * .22}L${x - 22} ${c - h / 2}V${c + h / 2}L${x} ${c + h * .22}Z" fill="#2c343c" stroke="#7d8995" stroke-width=".8"/>`; }).join('');
  return `<svg viewBox="-60 0 1440 292" role="img" aria-label="Side view of the 131 metre stack, booster on the left and ship on the right" font-family="var(--font)" font-size="17" fill="currentColor">
  <defs><linearGradient id="gb" x2="0" y2="1"><stop offset="0" stop-color="#4b5661"/><stop offset=".25" stop-color="#262d34"/><stop offset="1" stop-color="#0b0e11"/></linearGradient><linearGradient id="gs" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfd6dd"/></linearGradient><linearGradient id="fl"><stop stop-color="#5fb2ff" stop-opacity="0"/><stop offset="1" stop-color="#5fb2ff"/></linearGradient></defs>
  ${eng(22, 7, 13)}
  <path d="M22 80H${b - 28}V180H22Z" fill="url(#gb)" stroke="#6d7985"/>
  <path d="M30 80L46 60H96L112 80ZM30 180L46 200H96L112 180Z" fill="#161b20" stroke="#6d7985"/>
  <path d="M34 80v100M52 80v100" stroke="#5a6671" stroke-width="2"/>
  <rect x="${b - 28}" y="80" width="18" height="100" fill="#e6eaee" stroke="#6d7985"/><path d="M${b - 10} 80h18v100h-18z" fill="#1b2026" stroke="#6d7985"/>
  ${[92, 110, 130, 150, 168].map(v => `<circle cx="${b - 19}" cy="${v}" r="3" fill="#3a444d"/>`).join('')}
  <path d="M${b + 8} 80H1170C1235 82 1292 104 1310 130C1292 156 1235 178 1170 180H${b + 8}Z" fill="url(#gs)" stroke="#8995a0"/>
  <path d="M${b + 8} 146H1120L1160 104C1200 96 1240 94 1262 98C1290 110 1304 121 1310 130C1292 156 1235 178 1170 180H${b + 8}Z" fill="#171c21"/>
  <path d="M${b + 14} 80V43.5H${b + 96}L${b + 160} 80ZM${b + 14} 180V216.5H${b + 96}L${b + 160} 180Z" fill="#14191e" stroke="#6d7985"/>
  <path d="M1118 82L1132 54H1168L1206 86ZM1118 178L1132 206H1168L1206 174Z" fill="#14191e" stroke="#6d7985"/>
  <path d="M${b + 230} 84h270v58h-270z" fill="none" stroke="#8995a0" stroke-dasharray="6 5"/><text x="${b + 365}" y="118" text-anchor="middle" fill="#3b4650" style="font-size:15px">Cargo bay</text>
  <g stroke="currentColor" fill="none"><path d="M0 238v20M1310 238v20M0 248H1310"/><path d="M1334 80h18M1334 180h18M1343 80V180"/></g>
  <g text-anchor="middle"><rect x="595" y="236" width="120" height="24" fill="var(--bg)"/><text x="655" y="254" font-weight="600">131 m</text><text x="1343" y="70" font-weight="600">10 m</text>
  <text x="330" y="38" font-weight="600">Booster: 35 engines</text><text x="960" y="38" font-weight="600">Ship: 6 engines, 4 flaps</text></g></svg>`;
}

function missionMap() {
  const cx = 620, cy = 1960, r = 1560, g = x => cy - Math.sqrt(r * r - (x - cx) ** 2), P = 640, ps = g(P), s2 = 585, p2 = g(s2);
  const lab = (x, y, s, id, anchor = 'start') => `<a href="#c-${id}"><text x="${x}" y="${y}" text-anchor="${anchor}">${esc(C.chapters.find(c => c.clip === id)?.title || s)}</text></a>`;
  const arc = (rr, w, o) => `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="none" stroke="#9cc8ff" stroke-width="${w}" stroke-opacity="${o}"/>`;
  return `<div class="scroll"><svg viewBox="0 0 1240 470" style="min-width:900px" role="img" aria-label="Mission path: launch, booster return, ship orbit, re-entry and landing" font-family="var(--font)" font-size="17" fill="#fff">
  <defs><clipPath id="mc"><rect width="1240" height="470"/></clipPath><linearGradient id="hotg" x1="0" x2="1"><stop stop-color="#fff"/><stop offset=".35" stop-color="#ff8a3d"/><stop offset=".8" stop-color="#ffb27a"/><stop offset="1" stop-color="#fff"/></linearGradient><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#fff"/></marker></defs>
  <g clip-path="url(#mc)">${arc(r + 14, 28, .28)}${arc(r + 40, 24, .16)}${arc(r + 62, 20, .08)}<circle cx="${cx}" cy="${cy}" r="${r}" fill="#0f3170"/></g>
  <g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round">
   <path d="M${P} ${ps}C${P + 4} 330 ${P + 40} 250 800 188"/>
   <path d="M800 188C900 146 1040 96 1236 72" marker-end="url(#ar)"/>
   <path d="M4 72C90 76 150 92 210 122" />
   <path d="M210 122C330 186 420 214 500 262C560 300 ${s2} 340 ${s2} ${p2}" stroke="url(#hotg)" stroke-width="5"/>
   <path d="M800 188C850 166 888 158 906 172C934 196 800 214 745 262C700 302 ${P + 34} 350 ${P + 30} ${g(P + 30)}" stroke-dasharray="9 8"/></g>
  <g fill="#fff"><circle cx="${P}" cy="${ps}" r="6"/><circle cx="800" cy="188" r="6"/><circle cx="${P + 30}" cy="${g(P + 30)}" r="6"/><circle cx="${s2}" cy="${p2}" r="6"/><circle cx="210" cy="122" r="6"/><circle cx="1010" cy="119" r="6"/></g>
  ${lab(P + 2, ps + 30, '', 'liftoff', 'middle')}${lab(690, 236, '', 'ascent', 'end').replace('x="690"', 'x="702"')}${lab(786, 172, '', 'staging', 'end')}
  ${lab(922, 176, '', 'flip')}${lab(876, 228, '', 'boostback')}${lab(752, 282, '', 'burn')}${lab(690, 372, '', 'boosterland')}
  ${lab(1000, 84, '', 'shipburn', 'end')}${lab(1026, 140, '', 'payload')}${lab(120, 58, '', 'deorbit')}${lab(226, 112, '', 'reentry')}${lab(470, 292, '', 'descent', 'end').replace('x="470"', 'x="452"')}${lab(566, 366, '', 'shipland', 'end')}
  </svg></div>`;
}

/* ---------- page ---------- */
const c = i => 'chapters.' + i;
const media = id => `media/${id}`;
$('#app').innerHTML = `
<header class="hero" id="top"><video muted playsinline loop autoplay preload="auto" poster="media/hero.jpg" src="media/hero.mp4" aria-label="Rocket lifting off through smoke"></video>
 <div class="copy"><div>${C.author.name || EDIT ? `<p class="by" style="margin-top:0">${t('span', 'author.name')}${C.author.role || EDIT ? ', ' + t('span', 'author.role') : ''}${C.author.links.map(l => `<a href="${esc(l.url)}">${esc(l.label)}</a>`).join('')}<a href="#contact">Contact me</a></p>` : ''}${t('h1', 'hero.title')}${t('p', 'hero.text')}
 <dl class="stats num">${C.hero.stats.map((s, i) => `<div>${t('dt', `hero.stats.${i}.label`)}${t('dd', `hero.stats.${i}.value`)}</div>`).join('')}</dl></div></div></header>
<section class="band" id="about"><div class="in">${t('h2', 'about.title')}${t('p', 'about.text', 'lead')}${t('p', 'about.more', 'lead')}
 <dl class="facts num">${C.about.facts.map((s, i) => `<div>${t('dt', `about.facts.${i}.label`)}${t('dd', `about.facts.${i}.value`)}</div>`).join('')}</dl>
 <div class="story"><div>${t('h3', 'about.problemsTitle')}${C.about.problems.map((q, i) => `<div class="prob">${t('h4', `about.problems.${i}.name`)}${t('p', `about.problems.${i}.text`)}</div>`).join('')}${t('p', 'about.problemsMore', 'more')}</div>
 <div>${t('h3', 'about.learnedTitle')}<ul>${C.about.learned.map((q, i) => `<li>${t('h4', `about.learned.${i}.name`)}${t('p', `about.learned.${i}.text`)}</li>`).join('')}</ul>${t('h3', 'about.nextTitle')}${t('p', 'about.next')}</div></div>${t('p', 'about.videos', 'rec')}</div></section>
<section class="band sky" id="map"><div class="in">${t('h2', 'map.title')}${t('p', 'map.text', 'lead')}<div id="mapfig">${missionMap()}</div></div></section>
<section class="band film" id="film"><div class="in">${t('h2', 'film.title')}${t('p', 'film.text', 'lead')}<video controls playsinline preload="none" poster="media/film.jpg" src="media/film.mp4"></video></div></section>
<section class="band" id="vehicle"><div class="in">${t('h2', 'vehicle.title')}${t('p', 'vehicle.text', 'lead')}<div class="stack scroll">${vehicle().replace('<svg ', '<svg style="min-width:780px" ')}</div>
 <dl class="facts num">${C.vehicle.facts.map((s, i) => `<div>${t('dt', `vehicle.facts.${i}.label`)}${t('dd', `vehicle.facts.${i}.value`)}</div>`).join('')}</dl></div></section>
<section class="band engines" id="engines"><div class="in">${t('h2', 'engines.title')}${t('p', 'engines.text', 'lead')}
 <div class="eng">${C.engines.list.map((e, i) => { const p = `engines.list.${i}.`; return `<div><img src="media/${e.img}.jpg" alt="${esc(e.name)} firing, showing its exhaust shape" loading="lazy">${t('h4', p + 'name')}${t('p', p + 'count', 'muted')}<div class="big num" data-k="${p}thrust">${esc(e.thrust)}</div>${t('p', p + 'text')}
 <dl class="num">${[['Specific impulse', 'isp'], ['Propellant flow', 'flow'], ['Exhaust speed', 've'], ['Nozzle area ratio', 'ratio'], ['Exit pressure', 'pe']].map(([l, k]) => `<dt>${l}</dt>${t('dd', p + k)}`).join('')}</dl></div>`; }).join('')}</div>${t('p', 'engines.note', 'fine')}</div></section>
<div id="flight">${C.groups.map((g, gi) => `<section><div class="band group" id="${g.id}"><div class="in">${t('h2', `groups.${gi}.title`)}${t('p', `groups.${gi}.text`)}</div></div><div class="band" style="padding-block:0"><div class="in">${C.chapters.map((x, i) => x.group !== g.id ? '' : `<article class="chap" id="c-${x.clip}">${clip(x.clip, x.title)}<div>${t('h3', c(i) + '.title')}${t('p', c(i) + '.text', 'body')}${eq(c(i) + '.tex')}${chart(x.chart, c(i) + '.caption')}${x.chart2 ? chart(x.chart2, c(i) + '.caption2') : ''}</div></article>`).join('')}</div></div></section>`).join('')}</div>
<section class="band soft" id="software"><div class="in">${t('h2', 'guidance.title')}${t('p', 'guidance.text', 'lead')}
 <div class="codes">${C.guidance.clips.map((k, i) => `<div><button class="frame" data-big="${media(k.clip)}-full.mp4" aria-label="Enlarge: ${esc(k.title)}"><video muted playsinline loop preload="none" poster="${media(k.clip)}.jpg" data-src="${media(k.clip)}.mp4"></video></button>${t('h4', `guidance.clips.${i}.title`)}${t('p', `guidance.clips.${i}.text`)}</div>`).join('')}</div>
 <div class="laws">${C.guidance.laws.map((k, i) => `<div>${t('h4', `guidance.laws.${i}.name`)}${eq(`guidance.laws.${i}.tex`, 'm')}${t('p', `guidance.laws.${i}.text`)}</div>`).join('')}</div>
 <div class="rates">${t('h3', 'guidance.ratesTitle')}${t('p', 'guidance.ratesText')}<div style="margin-top:20px">${C.guidance.rates.map((q, i) => `<div class="rate">${t('div', `guidance.rates.${i}.phase`)}<div class="bars num"><i><b style="width:${Math.abs(q.cmd) / 30 * 100}%"></b><span>asked ${String(q.cmd).replace('-', '−')} m/s</span></i><i class="got"><b style="width:${Math.abs(q.got) / 30 * 100}%"></b><span>flew ${q.got.toFixed(q.cmd % 1 ? 2 : 1).replace('-', '−')} m/s</span></i></div></div>`).join('')}</div></div></div></section>
<section class="band sky" id="lab"><div class="in">${t('h2', 'lab.title')}${t('p', 'lab.text', 'lead')}
 <div class="exp"><div>${t('h3', 'lab.burn.title')}${t('p', 'lab.burn.text')}<div class="ctl" id="bc"></div><div style="display:flex;gap:10px;margin-top:14px"><button class="btn" id="run">Fly it</button><button class="btn" id="rst">Real values</button></div></div><div><svg class="plot" id="lb" role="img" aria-label="Falling speed against altitude"></svg><dl class="res num" id="br"></dl></div></div>
 <div class="exp"><div>${t('h3', 'lab.nozzle.title')}${t('p', 'lab.nozzle.text')}<div class="ctl"><label for="alt">Altitude<output id="alto"></output><input type="range" id="alt" min="0" max="50" step="0.5" value="0"></label></div></div><div><div class="scroll"><svg id="nz" viewBox="0 0 760 300" style="min-width:600px;width:100%" role="img" aria-label="Three nozzles and their jets at the chosen altitude" font-family="var(--font)" font-size="15" fill="#fff"></svg></div><svg class="plot" id="nc" role="img" aria-label="Thrust as a share of vacuum thrust against altitude"></svg></div></div>
 <div class="exp"><div>${t('h3', 'lab.predictor.title')}${t('p', 'lab.predictor.text')}<div class="ctl"><label for="ap">High point<output id="apo"></output><input type="range" id="ap" min="90" max="600" step="1" value="90"></label><label for="pe">Low point<output id="peo"></output><input type="range" id="pe" min="-500" max="80" step="1" value="-131"></label></div></div><div><div class="scroll"><svg class="plot" id="or" viewBox="0 0 680 336" style="min-width:560px;--oc:#fff;--hot2:#ffb27a" role="img" aria-label="Orbit and impact point"></svg></div><dl class="res num" id="ores"></dl></div></div>
</div></section>
<section class="band" id="checks"><div class="in">${t('h2', 'checks.title')}${t('p', 'checks.text', 'lead')}<div class="chk head"><div></div><div>Predicted</div><div>Measured</div><div>Difference</div></div>${C.checks.rows.map((q, i) => { const p = `checks.rows.${i}.`; return `<div class="chk num"><div>${t('h4', p + 'what')}${t('p', p + 'how')}</div>${t('div', p + 'pred', 'v')}${t('div', p + 'meas', 'v')}${t('div', p + 'diff', 'd')}</div>`; }).join('')}</div></section>
<section class="band maths" id="maths"><div class="in">${t('h2', 'notesTitle')}${t('p', 'notesText', 'lead')}${C.notes.map((q, i) => `<div class="note">${t('h3', `notes.${i}.title`)}<div>${t('p', `notes.${i}.text`)}${eq(`notes.${i}.tex`)}${EDIT ? `<button class="btn" data-del="${i}">Remove this note</button>` : ''}</div></div>`).join('')}${EDIT ? '<button class="btn" id="addnote">Add a note</button>' : ''}</div></section>
<section class="band" id="method"><div class="in">${t('h2', 'method.title')}<div class="how">${C.method.items.map((q, i) => `<div>${t('h4', `method.items.${i}.name`)}${t('p', `method.items.${i}.text`)}</div>`).join('')}</div></div></section>
<section class="band sky" id="contact"><div class="in">${t('h2', 'contact.title')}${t('p', 'contact.text', 'lead')}
 <dl class="mail">${C.contact.emails.map((m, i) => `<div>${t('dt', `contact.emails.${i}.label`)}<dd>${EDIT ? t('span', `contact.emails.${i}.address`) : `<a href="mailto:${esc(m.address)}">${esc(m.address)}</a>`}</dd></div>`).join('')}${C.author.links.map(l => `<div><dt>${esc(l.label)}</dt><dd><a href="${esc(l.url)}">${esc(l.url.replace(/^https:\/\/(www\.)?/, ''))}</a></dd></div>`).join('')}</dl></div></section>
<footer><div class="in">${t('div', 'author.copyright')}<div>${C.author.links.map(l => `<a href="${esc(l.url)}">${esc(l.label)}</a>`).join('')}<a href="#top" style="margin:0">Back to top</a></div></div></footer>
<dialog id="dlg"><button>Close</button><video controls loop muted playsinline></video></dialog>`;

/* ---------- graphs and clips ---------- */
for (const s of $$('[data-chart]')) { const d = charts[s.dataset.chart]; plot(s, d[0]); s._map = d[1]; }
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const load = v => { if (!v.src && v.dataset.src) v.src = v.dataset.src; };
for (const el of $$('.clip')) {
  const id = el.dataset.clip, data = F.clips[id], v = $('video', el), pp = $('.pp', el), r = $('input', el), figs = $$('[data-chart]', el.parentElement).filter(s => s._map);
  const show = s => { for (const d of $$('[data-r]', el)) { const x = at(data[d.dataset.r], s); d.textContent = x == null ? '–' : fmt[d.dataset.r][1](x); } for (const f of figs) { f._last = f._map(data, s); f._cur?.(...f._last); } };
  show(0);
  const tick = () => { show(v.currentTime); r.value = v.currentTime; if (!v.paused) requestAnimationFrame(tick); };
  v.addEventListener('play', () => { pp.innerHTML = ico.pause; tick(); });
  v.addEventListener('pause', () => { pp.innerHTML = ico.play; }); v.addEventListener('seeked', () => v.paused && show(v.currentTime));
  pp.onclick = () => { load(v); el._user = v.paused ? 0 : 1; v.paused ? v.play().catch(() => {}) : v.pause(); };
  r.oninput = () => { load(v); el._user = 1; v.pause(); v.currentTime = +r.value; show(+r.value); };
  $('.fullv', el).onclick = () => big(`media/${id}-full.mp4`, v.currentTime);
}
const vis = new IntersectionObserver(es => es.forEach(e => { const v = e.target, k = v.closest('.clip'); if (e.isIntersecting) { load(v); if (!still && !k?._user) v.play().catch(() => {}); } else v.pause(); }), { threshold: .3 });
$$('video[data-src]').forEach(v => vis.observe(v));
if (still) $('.hero video').pause();
const dlg = $('#dlg'), dv = $('video', dlg);
function big(src, time = 0) { dv.src = src; dv.currentTime = time; dlg.showModal(); dv.play().catch(() => {}); }
$('button', dlg).onclick = () => dlg.close(); dlg.addEventListener('close', () => dv.pause()); dlg.onclick = e => e.target === dlg && dlg.close();
$$('[data-big]').forEach(b => b.onclick = () => big(b.dataset.big));

/* ---------- lab: landing burn, same law as the flight program ---------- */
const RV = { h: 22.6, v: 1150, m: 1015, n: 15 }, ctl = [['h', 'Start altitude', 5, 30, .1, ' km'], ['v', 'Falling speed', 200, 1500, 10, ' m/s'], ['m', 'Mass', 450, 2000, 5, ' t'], ['n', 'Engines firing', 5, 35, 5, '']];
$('#bc').innerHTML = ctl.map(([k, l, a, b, s, u]) => `<label for="b-${k}">${l}<output id="bo-${k}"></output><input type="range" id="b-${k}" min="${a}" max="${b}" step="${s}" value="${RV[k]}"></label>`).join('');
function fly({ h, v, m, n }) {
  const Tm = n * 2.86e6, g = 9.79, hc = 15, out = []; let y = h * 1e3, u = v, M = m * 1e3, tm = 0, pk = 0; const dt = .05;
  while (y > hc && tm < 400) { const need = (u * u / (2 * (y - hc)) + g) * M / Tm - .01, d = Math.max(0, Math.min(1, need)), a = d * Tm / M - g; if (out.length === 0 || tm - out.at(-1)[3] >= .25) out.push([y / 1e3, u, d, tm]); u -= a * dt; y -= u * dt; M -= d * Tm / (302 * 9.80665) * dt; tm += dt; pk = Math.max(pk, d * Tm / M); if (u <= .05) break; }
  out.push([Math.max(y, hc) / 1e3, Math.max(u, 0), 0, tm]); return { out, v: Math.max(0, u), y: y - hc, fuel: m - M / 1e3, tm, pk };
}
const real = zip(L.agl, L.vert, kmf, v => -v).slice(0, 12);
const vals = () => Object.fromEntries(ctl.map(([k]) => [k, +$('#b-' + k).value]));
let sim = fly(RV), raf;
const lbo = () => ({ x: [Math.max(23, vals().h * 1.02), 0], y: [0, Math.max(1300, vals().v * 1.08)], xl: 'Altitude, km', yl: 'Falling speed, m/s', s: [{ d: sim.out.map(p => [p[0], p[1]]), c: '#fff', label: 'Your landing', at: [vals().h * .52, vals().v * .86] }, { d: real, dots: 1, c: '#ffb27a', label: 'Real booster', at: [9.4, 520], anchor: 'end' }] });
const up = plot($('#lb'), lbo());
function burn() {
  const q = vals(); sim = fly(q); ctl.forEach(([k, , , , s, u]) => $('#bo-' + k).textContent = q[k].toLocaleString('en-US') + u); up(lbo());
  const ok = sim.v < 6; $('#br').innerHTML = [['Speed at the ground', sim.v.toFixed(sim.v < 10 ? 1 : 0) + ' m/s'], ['Result', ok ? 'Lands' : 'Too fast'], ['Peak load', (sim.pk / 9.81).toFixed(1) + ' g'], ['Propellant used', Math.round(sim.fuel) + ' t']].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
}
$('#bc').oninput = () => { cancelAnimationFrame(raf); burn(); };
$('#rst').onclick = () => { ctl.forEach(([k]) => $('#b-' + k).value = RV[k]); burn(); };
$('#run').onclick = () => { cancelAnimationFrame(raf); const st = performance.now(), go = n => { const s = (n - st) / 1000 * sim.tm / 6, i = sim.out.findIndex(p => p[3] >= s), p = i < 0 ? sim.out.at(-1) : sim.out[i]; $('#lb')._cur(p[0], p[1]); if (i >= 0) raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); };
burn();

/* ---------- lab: nozzles. Air pressure read from the flight, kPa ---------- */
const PA = [[0, 99.8], [2.67, 71.6], [4.46, 57.9], [6.74, 44.3], [9.73, 31.7], [13.1, 21.3], [17.07, 13.4], [21.71, 7.73], [27.12, 4.09], [33.39, 1.95], [40.44, .851], [47.3, .383], [54.5, .18]];
const pa = h => { let i = PA.findIndex(p => p[0] >= h); if (i <= 0) return PA[Math.max(0, i)][1]; const a = PA[i - 1], b = PA[i]; return Math.exp(lerp(Math.log(a[1]), Math.log(b[1]), (h - a[0]) / (b[0] - a[0]))); };
const NZ = [['Booster', 1344 * 2.8, 435, .715, 9.87, '#8fc6ff'], ['Ship centre', 2100 * 3.02, 303, 1.383, 12.96, '#d6e8ff'], ['Ship vacuum', 1608 * 3.15, 58.2, 4.09, 46.32, '#ffb27a']];
const TH = (z, p) => z[1] + (z[2] - p) * z[3];
const meas = [[0, 4003], [2.67, 4023], [4.46, 4032], [6.74, 4042], [9.73, 4050], [13.1, 4058], [17.07, 4063], [21.71, 4067], [27.12, 4070], [33.39, 4071]];
plot($('#nc'), { h: 230, x: [0, 50], y: [91, 101], xl: 'Altitude, km', yl: 'Thrust, % of vacuum value', s: [...NZ.map((z, i) => ({ d: Array.from({ length: 101 }, (_, k) => [k / 2, TH(z, pa(k / 2)) / TH(z, 0) * 100]), c: z[5], label: ['Booster and ship centre', '', 'Ship vacuum engine'][i], at: [[17, 98.3], [0, 0], [6, 93.6]][i] })), { d: meas.map(m => [m[0], m[1] / 4074 * 100]), dots: 1, c: '#fff' }] });
function nozzles() {
  const h = +$('#alt').value, p = pa(h); $('#alto').textContent = `${h} km, air ${p < 1 ? p.toFixed(2) : p.toFixed(1)} kPa`;
  $('#nz').innerHTML = `<defs><linearGradient id="jet" x2="0" y2="1"><stop stop-color="#bfe2ff"/><stop offset=".5" stop-color="#69b4ff" stop-opacity=".75"/><stop offset="1" stop-color="#69b4ff" stop-opacity="0"/></linearGradient><linearGradient id="bell"><stop stop-color="#0b0f14"/><stop offset=".35" stop-color="#4a5661"/><stop offset="1" stop-color="#0b0f14"/></linearGradient></defs>` + NZ.map((z, i) => {
    const cx = 127 + i * 253, w = Math.sqrt(z[3] / Math.PI) * 44, th = Math.sqrt(z[3] / z[4] / Math.PI) * 44, L = 34 + w * 1.05, y = 26, e = y + L, ratio = z[2] / p, f = Math.max(-.42, Math.min(1.5, .55 * Math.log10(ratio))), far = w * (1 + f * 1.25), J = 118;
    let jet = f >= 0 ? `M${cx - w} ${e}Q${cx - far} ${e + 34} ${cx - far * 1.08} ${e + J}H${cx + far * 1.08}Q${cx + far} ${e + 34} ${cx + w} ${e}Z` : `M${cx - w} ${e}Q${cx - far} ${e + 38} ${cx - w * .95} ${e + 84}Q${cx - far} ${e + 118} ${cx - w * .8} ${e + J}H${cx + w * .8}Q${cx + far} ${e + 118} ${cx + w * .95} ${e + 84}Q${cx + far} ${e + 38} ${cx + w} ${e}Z`;
    const dia = f < 0 ? `<path d="M${cx} ${e + 16}L${cx + w * .4} ${e + 42}L${cx} ${e + 68}L${cx - w * .4} ${e + 42}Z" fill="#fff" fill-opacity="${Math.min(.95, -f * 5)}"/>` : '';
    return `<path d="${jet}" fill="url(#jet)"/>${dia}<path d="M${cx - th} ${y}C${cx - th * 1.1} ${y + L * .35} ${cx - w} ${y + L * .5} ${cx - w} ${e}H${cx + w}C${cx + w} ${y + L * .5} ${cx + th * 1.1} ${y + L * .35} ${cx + th} ${y}Z" fill="url(#bell)" stroke="#9fb0c0"/><rect x="${cx - th - 5}" y="${y - 12}" width="${th * 2 + 10}" height="12" fill="#4a5661" stroke="#9fb0c0"/>
    <g text-anchor="middle"><text x="${cx}" y="272" font-weight="600">${z[0]}: ${(TH(z, p) / 1e3).toFixed(2)} MN</text><text x="${cx}" y="292" fill="#d7e4fa">${ratio >= 1.15 ? 'jet flares out' : ratio <= .87 ? 'air squeezes the jet' : 'matched to the air'}</text></g>`; }).join('');
}
$('#alt').oninput = nozzles; nozzles();

/* ---------- lab: impact predictor ---------- */
function predict() {
  const ap = +$('#ap').value, pe = Math.min(+$('#pe').value, ap - 5), r = orbitSVG(ap, pe, { planet: '#0f3170' }), k = v => Math.round(v).toLocaleString('en-US') + ' km';
  $('#apo').textContent = ap + ' km'; $('#peo').textContent = String(pe).replace('-', '−') + ' km'; $('#or').innerHTML = r.svg;
  const m = Math.floor((r.time || 0) / 60), s = String(Math.round((r.time || 0) % 60)).padStart(2, '0');
  $('#ores').innerHTML = (r.time ? [['Time from high point to impact', `${m} min ${s} s`], ['Distance over the ground', k(r.range)], ['Ground moves meanwhile', k(r.shift)], ['Angle travelled', Math.round(r.angle) + '°']] : [['Time to impact', 'Stays up'], ['Low point above ground', k(pe)]]).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
}
$('#ap').oninput = $('#pe').oninput = predict; predict();

/* ---------- edit mode: add #edit to the address ---------- */
if (EDIT) {
  document.body.classList.add('editing');
  $$('[data-k]').forEach(e => { e.contentEditable = 'plaintext-only'; if (e.contentEditable !== 'plaintext-only') e.contentEditable = 'true'; e.addEventListener('input', () => set(e.dataset.k, e.textContent)); });
  $$('[data-tex]').forEach(e => { const a = document.createElement('textarea'); a.className = 'texin'; a.value = get(e.dataset.tex); a.setAttribute('aria-label', 'LaTeX'); e.after(a); a.oninput = () => { set(e.dataset.tex, a.value); e.innerHTML = TeX(a.value, true); }; });
  const file = () => '/* Site text. Edit here, or open the page with #edit at the end of the address. */\nwindow.CONTENT = ' + JSON.stringify(C, null, 2) + ';\n';
  const keep = () => { try { sessionStorage.setItem('draft', JSON.stringify(C)); } catch (e) {} };
  const again = () => { keep(); location.reload(); };
  $('#addnote').onclick = () => { C.notes.push({ title: 'New note', text: 'Explain the idea here. Inline maths goes between $ signs, like $F=ma$.', tex: 'F = m\\,a' }); again(); };
  $$('[data-del]').forEach(b => b.onclick = () => { C.notes.splice(+b.dataset.del, 1); again(); });
  document.addEventListener('input', keep);
  const bar = document.createElement('div'); bar.id = 'editbar';
  bar.innerHTML = '<span>Edit mode. Click any outlined text and type.</span><button id="sv">Save content.js</button><button id="cp">Copy content.js</button><button id="ex">Leave edit mode</button><span id="msg"></span>';
  document.body.append(bar);
  $('#sv').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([file()], { type: 'text/javascript' })); a.download = 'content.js'; a.click(); $('#msg').textContent = 'Put the downloaded content.js in the site folder, replacing the old one.'; };
  $('#cp').onclick = () => navigator.clipboard.writeText(file()).then(() => $('#msg').textContent = 'Copied.', () => $('#msg').textContent = 'Copy was blocked here. Use Save instead.');
  $('#ex').onclick = () => { location.hash = ''; location.reload(); };
}
if (C.author.name) $('#brand').textContent = C.author.name;
addEventListener('hashchange', () => { if ((location.hash === '#edit') !== EDIT) location.reload(); });
if (location.hash.length > 1 && !EDIT) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
