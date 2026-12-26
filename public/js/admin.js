// หน้าสถิติของเจ้าของเกม: สิทธิ์ตรวจที่เซิร์ฟเวอร์ (tl_stats คืน null ถ้าไม่ใช่แอดมิน) หน้านี้แค่วาดตัวเลขที่ได้มา
import { CLOUD } from '../data/config.js';
const $ = i => document.getElementById(i), N = n => Math.round(n).toLocaleString('en-US'), sum = a => a.reduce((x, y) => x + y, 0);
let code = null, D = null, days = 30, uq = 'dau', seq = 0; try { code = JSON.parse(localStorage.getItem('tidelight.guest'))?.code || null; } catch (e) {}
async function ask(d) { const r = await fetch(CLOUD.url + '/rest/v1/rpc/tl_stats', { method: 'POST', signal: AbortSignal.timeout?.(20000), headers: { apikey: CLOUD.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_code: code, p_days: d }) }); if (!r.ok) throw new Error(r.status); return r.json(); }
const dt = (s, o = { day: 'numeric', month: 'short' }) => new Date(s + 'T00:00:00Z').toLocaleDateString('th-TH', { ...o, timeZone: 'UTC' });
const clock = t => new Date(t).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: 'Asia/Bangkok' });
const mins = s => s < 60 ? N(s) + ' วิ' : s < 5970 ? N(s / 60) + ' นาที' : (s / 3600).toFixed(1) + ' ชม.', pct = x => (x * 100).toFixed(x > 0 && x < .1 ? 1 : 0) + '%', split = a => `Guest ${N(a[0])} · ล็อกอิน ${N(a[1])}`;
const add = (s, n) => new Date(Date.parse(s) + n * 864e5).toISOString().slice(0, 10);

// ---------- ตัวเลขบนสุด
function live() {
  $('on').textContent = N(sum(D.online)); $('onS').textContent = split(D.online); $('at').textContent = 'อัปเดต ' + clock(D.now) + ' น.';
  const L = D.days, z = L.at(-1), ok = L.filter(r => r.dau), t = z.dau ? z : { ...z, dau: [0, 0], wau: [0, 0], mau: [0, 0], fish: [0, 0], boss: [0, 0], peak: [0, 0] }, pd = sum(ok.map(r => sum(r.dau))), sc = sum(ok.map(r => sum(r.secs)));
  const B = L.filter(r => r.back), bk = sum(B.map(r => r.back[0] + r.back[2])), bn = sum(B.map(r => r.back[1] + r.back[3])), nk = sum(B.map(r => r.nback[0])), nn = sum(B.map(r => r.nback[1]));
  const T = [['บัญชีทั้งหมด', N(sum(D.accounts)), split(D.accounts)], ['ผู้เล่นใหม่วันนี้', N(sum(z.new)), split(z.new)],
    ['ผู้เล่นวันนี้', N(sum(t.dau)), split(t.dau)], ['ผู้เล่นใน 7 วัน', N(sum(t.wau)), split(t.wau)], ['ผู้เล่นใน 30 วัน', N(sum(t.mau)), split(t.mau)],
    ['พร้อมกันสูงสุด', N(D.peak?.n || 0), (D.peak?.at ? dt(new Date(Date.parse(D.peak.at) + 7 * 36e5).toISOString().slice(0, 10)) + ' ' + clock(D.peak.at).slice(0, 5) + ' น.' : 'ยังไม่มี') + `<br>วันนี้ ${N(sum(t.peak))}`],
    ['เล่นเฉลี่ยต่อคนต่อวัน', pd ? mins(sc / pd) : 0, pd ? `ช่วง ${days} วันที่เลือก` : 'ยังไม่มีคนเล่นในช่วงนี้'],
    ['กลับมาวันถัดไป', bn ? pct(bk / bn) : 0, bn ? `${N(bk)} จาก ${N(bn)} คน<br>ผู้เล่นใหม่ ${nn ? pct(nk / nn) : '–'}` : (D.start && D.today < add(D.start, 2) ? 'ตัวเลขแรกมา ' + dt(add(D.start, 2)).replace(' ', '\u00a0') : 'ยังไม่มีคนเล่นในช่วงนี้')],
    ['ปลาที่ตกได้', N(D.total.fish), 'วันนี้ ' + N(sum(t.fish))], ['ล้มบอสสำเร็จ', N(D.total.bosses), 'วันนี้ ' + N(sum(t.boss))]];
  $('tiles').innerHTML = T.map(([a, b, c]) => `<div class="t"><p>${a}</p>${b === 0 ? '<b class="w">รอข้อมูล</b>' : `<b>${b}</b>`}<p>${c}</p></div>`).join('');
}
// ---------- กราฟ: แท่งซ้อนสำหรับจำนวน เส้นสำหรับค่าเฉลี่ย/เปอร์เซ็นต์ (ซ้อนกันไม่ได้)
const UQ = { dau: 'รายวัน', wau: '7 วัน', mau: '30 วัน' };
const CH = () => [
  { id: 'u', name: 'ผู้เล่นไม่ซ้ำ', get: r => r[uq], tabs: 1, unit: ' คน' }, { id: 'n', name: 'ผู้เล่นใหม่', get: r => r.new, unit: ' คน' }, { id: 'p', name: 'พร้อมกันสูงสุด', get: r => r.peak, unit: ' คน' },
  { id: 't', name: 'เวลาเล่นเฉลี่ยต่อคน', line: 1, get: r => r.dau && r.dau.map((n, i) => n ? r.secs[i] / n / 60 : null), all: r => sum(r.dau) ? sum(r.secs) / sum(r.dau) / 60 : null, fmt: v => mins(v * 60), ax: v => v + ' นาที' },
  { id: 'r', name: 'กลับมาวันถัดไป', line: 1, max: 1, get: r => r.back && [r.back[1] ? r.back[0] / r.back[1] : null, r.back[3] ? r.back[2] / r.back[3] : null], all: r => r.back[1] + r.back[3] ? (r.back[0] + r.back[2]) / (r.back[1] + r.back[3]) : null, fmt: pct, ax: pct },
  { id: 'f', name: 'ปลาที่ตกได้', get: r => r.fish, unit: ' ตัว' }, { id: 'b', name: 'ล้มบอสสำเร็จ', get: r => r.boss, unit: ' ครั้ง' }];
const nice = m => { if (m <= 4) return 4; const p = 10 ** Math.floor(Math.log10(m)); for (const k of [1, 2, 4, 6, 8, 10]) if (m <= k * p) return k * p; }, K = v => v >= 1e6 ? v / 1e6 + 'M' : v >= 1e4 ? v / 1e3 + 'K' : N(v);
const W = 360, H = 170, X0 = 46, X1 = 354, Y0 = 12, Y1 = 142;
function draw(c) {
  const L = D.days, bw = (X1 - X0) / L.length, V = L.map(c.get), mx = c.max || nice(Math.max(0, ...V.filter(Boolean).map(v => c.line ? Math.max(...v.map(x => x || 0)) : sum(v)))), y = v => Y1 - (Y1 - Y0) * v / mx, cx = i => X0 + bw * (i + .5);
  let g = [0, .5, 1].map(k => `<line x1="${X0}" x2="${X1}" y1="${y(mx * k)}" y2="${y(mx * k)}" stroke="#2d7f86" stroke-width="1" opacity="${k ? .45 : 1}"/><text x="${X0 - 6}" y="${y(mx * k) + 4}" text-anchor="end">${c.ax ? c.ax(mx * k).replace(' นาที', c.max ? '' : k === 1 ? ' น.' : '') : K(mx * k)}</text>`).join('');
  const st = L.length < 2 ? 1 : Math.max(1, Math.ceil(L.length / 5)); L.forEach((r, i) => { if ((L.length - 1 - i) % st === 0) g += `<text x="${Math.min(X1 - 14, Math.max(X0 + 12, cx(i)))}" y="${Y1 + 18}" text-anchor="middle">${dt(r.d)}</text>`; });
  const nd = V.findIndex(Boolean), n0 = nd < 0 ? L.length : nd; if (n0 > 0) { g += `<rect x="${X0}" y="${Y0}" width="${bw * n0}" height="${Y1 - Y0}" fill="#0b2e38" opacity=".45"/>`; if (bw * n0 > 110) g += `<text x="${X0 + bw * n0 / 2}" y="${(Y0 + Y1) / 2 + 4}" text-anchor="middle">${c.id === 'r' && D.start ? 'ยังไม่มีข้อมูล' : 'ยังไม่ได้เริ่มเก็บ'}</text>`; }
  if (c.line) for (const k of [0, 1]) { let d = '', pen = 0; const col = k ? 'var(--l)' : 'var(--g)'; V.forEach((v, i) => { if (v && v[k] != null) { d += (pen ? 'L' : 'M') + cx(i).toFixed(1) + ' ' + y(v[k]).toFixed(1); pen = 1; } else pen = 0; }); g += `<path d="${d}" fill="none" stroke="${col}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`; if (L.length <= 30) V.forEach((v, i) => { if (v && v[k] != null) g += `<circle cx="${cx(i)}" cy="${y(v[k])}" r="4" fill="${col}" stroke="#114350" stroke-width="2"/>`; }); }
  else { const w = Math.min(24, bw - (bw > 6 ? 2 : .8)); V.forEach((v, i) => { if (!v || !sum(v)) return; let b = Y1; const top = v[1] ? 1 : 0; v.forEach((n, k) => { if (!n) return; const gap = k && v[0] ? 2 : 0, h = Math.max(1.5, (Y1 - Y0) * n / mx - gap), yy = b - gap - h, r = k === top ? Math.min(4, w / 2, h) : 0, x = cx(i) - w / 2; g += `<path d="M${x} ${yy + h}V${yy + r}q0 ${-r} ${r} ${-r}H${x + w - r}q${r} 0 ${r} ${r}V${yy + h}Z" fill="${k ? 'var(--l)' : 'var(--g)'}"/>`; b = yy; }); }); }
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="กราฟ${c.name} ${L.length} วันล่าสุด" data-c="${c.id}">${g}<line class="x" y1="${Y0}" y2="${Y1}" stroke="#e9fff4" stroke-width="1" visibility="hidden"/></svg>`;
}
function read(c, i) {
  const r = D.days[i], v = c.get(r), f = c.fmt || (x => N(x) + c.unit); if (!v) return `<b>${dt(r.d)}</b> ${r.d < D.start || !D.start ? 'ยังไม่ได้เริ่มเก็บข้อมูล' : 'วันถัดไปยังไม่จบ จึงยังคิดไม่ได้'}`;
  const all = c.line ? c.all(r) : sum(v), s = x => x == null ? 'ไม่มีคนเล่น' : f(x); return `<span><b>${dt(r.d)}${i === D.days.length - 1 ? ' (วันนี้ ยังไม่จบ)' : ''}</b></span><span>รวม <b>${s(all)}</b></span><br><span><i class="kg"></i>${s(v[0])}</span><span><i class="kl"></i>${s(v[1])}</span>`;
}
const last = c => { for (let i = D.days.length - 1; i >= 0; i--) if (c.get(D.days[i])) return i; return D.days.length - 1; };
function charts() {
  $('charts').innerHTML = CH().map(c => `<section class="c"><div class="h"><h2>${c.name}</h2>${c.tabs ? '<div>' + Object.entries(UQ).map(([k, n]) => `<button data-u="${k}" aria-pressed="${uq === k}">${n}</button>`).join(' ') + '</div>' : ''}</div><div class="rd">${read(c, last(c))}</div>${draw(c)}</section>`).join('');
  $('charts').querySelectorAll('svg').forEach(s => { const c = CH().find(q => q.id === s.dataset.c), rd = s.previousElementSibling, x = s.querySelector('.x'); const mv = e => { const b = s.getBoundingClientRect(), i = Math.floor(((e.clientX - b.left) / b.width * W - X0) / (X1 - X0) * D.days.length), k = Math.max(0, Math.min(D.days.length - 1, i)), p = X0 + (X1 - X0) * (k + .5) / D.days.length; x.setAttribute('x1', p); x.setAttribute('x2', p); x.setAttribute('visibility', 'visible'); rd.innerHTML = read(c, k); }; s.onpointermove = s.onpointerdown = mv; s.onpointerleave = e => { if (e.pointerType === 'mouse') { x.setAttribute('visibility', 'hidden'); rd.innerHTML = read(c, last(c)); } }; });
  const C = CH().flatMap(c => c.tabs ? Object.entries(UQ).map(([k, n]) => ({ name: 'ผู้เล่น ' + n, get: r => r[k] })) : [c]);
  $('tb').innerHTML = `<thead><tr><th rowspan="2">วันที่</th>${C.map(c => `<th colspan="2">${c.name}</th>`).join('')}</tr><tr>${C.map(() => '<th>Guest</th><th>ล็อกอิน</th>').join('')}</tr></thead><tbody>${D.days.slice().reverse().map(r => `<tr><td>${dt(r.d)}</td>${C.map(c => { const v = c.get(r) || [null, null]; return v.map(x => `<td>${x == null ? '–' : c.fmt ? c.fmt(x) : N(x)}</td>`).join(''); }).join('')}</tr>`).join('')}</tbody>`;
  document.querySelectorAll('[data-d]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.d === days));
  $('note').innerHTML = `<p>เริ่มเก็บสถิติวันที่ ${D.start ? dt(D.start, { day: 'numeric', month: 'long', year: 'numeric' }) : '–'} วันก่อนหน้านั้นรู้เฉพาะจำนวนบัญชีใหม่ วันตัดรอบเที่ยงคืนเวลาไทย</p><p>ผู้เล่นล็อกอิน คือบัญชีที่เคยเข้าด้วยรหัสกู้คืน (ปุ่ม “เล่นต่อจากเครื่องอื่น”) นอกนั้นนับเป็น Guest</p><p>ออนไลน์ คือบัญชีที่เปิดหน้าเกมอยู่ภายใน 90 วินาทีล่าสุด หนึ่งบัญชีนับเป็นหนึ่งคน ไม่ว่าจะเปิดกี่แท็บ</p>`;
}
// ---------- โหลด
const gate = (t, m, f = true) => { $('app').hidden = true; $('gate').hidden = false; $('gt').textContent = t; $('gm').textContent = m; $('gf').hidden = !f; };
async function load(full = true) {
  if (!code) return gate('เฉพาะเจ้าของเกม', 'เครื่องนี้ยังไม่ได้เข้าบัญชีเจ้าของเกม'); const my = ++seq;
  try { const r = await ask(full ? days : null); if (my !== seq) return; if (!r) { D = null; return gate('เฉพาะเจ้าของเกม', 'บัญชีนี้ไม่มีสิทธิ์ดูสถิติ'); } D = { ...D, ...r }; $('gate').hidden = true; $('app').hidden = false; live(); if (full) charts(); }
  catch (e) { if (my !== seq) return; if (D) $('at').textContent = 'เชื่อมต่อไม่ได้ ตัวเลขล่าสุดเมื่อ ' + clock(D.now) + ' น.'; else gate('เชื่อมต่อไม่ได้', 'ตรวจอินเทอร์เน็ตแล้วเปิดหน้านี้ใหม่', false); }
}
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.d) { days = +b.dataset.d; document.querySelectorAll('[data-d]').forEach(q => q.setAttribute('aria-pressed', q === b)); load(); } if (b.dataset.u) { uq = b.dataset.u; charts(); } if (b.id === 'rf') load(); });
$('gf').addEventListener('submit', e => { e.preventDefault(); const v = $('gc').value.toUpperCase().replace(/[^0-9A-Z]/g, ''); $('gc').value = ''; if (v.length < 24) { $('gm').textContent = 'รหัสยังไม่ครบ'; return; } code = v; gate('กำลังตรวจสิทธิ์', 'รอสักครู่', false); load(); });
let n = 0; setInterval(() => { if (!document.hidden && D) load(++n % 10 === 0); }, 30000); document.addEventListener('visibilitychange', () => { if (!document.hidden && D) load(); });
load();
