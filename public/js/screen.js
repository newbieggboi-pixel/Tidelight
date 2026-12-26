// จอแนวนอน: เต็มจอ ล็อกทิศ และหลบแป้นพิมพ์มือถือ
const D = document, E = D.documentElement, req = E.requestFullscreen || E.webkitRequestFullscreen, el = () => D.fullscreenElement || D.webkitFullscreenElement, touch = matchMedia('(pointer: coarse)').matches;
export const can = !!req && (D.fullscreenEnabled ?? D.webkitFullscreenEnabled ?? false), app = !el() && (matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true), on = () => !!el();
let want = false, lost = false, blurT = -1e9, relayout = () => {}, H0 = 0;
export async function enter() { if (!can) return false; try { await req.call(E, { navigationUI: 'hide' }); want = true; } catch (e) { return false; } try { await screen.orientation.lock('landscape'); } catch (e) {} return true; }
export async function toggle() { lost = false; if (!on()) return enter(); want = false; try { await (D.exitFullscreen || D.webkitExitFullscreen).call(D); } catch (e) {} return false; }
const label = () => { D.getElementById('app').classList.toggle('nofs', can && touch && !on() && !app); D.querySelectorAll('[data-fs]').forEach(e => { e.textContent = on() ? 'ออกจากเต็มจอ' : 'เต็มจอ'; }); };
addEventListener('blur', () => { blurT = performance.now(); });
// สลับแอปหรือเปิดหน้าต่าง Google แล้วเต็มจอหลุด: แตะครั้งถัดไปกลับเข้าเต็มจอให้ แต่ถ้าผู้เล่นออกเองจะไม่ฝืน
for (const n of ['fullscreenchange', 'webkitfullscreenchange']) D.addEventListener(n, () => { if (!on() && want) { if (D.hidden || performance.now() - blurT < 1500) lost = true; else want = false; } label(); setTimeout(relayout, 60); });
addEventListener('pointerup', e => { if (lost && !on() && !e.target.closest?.('.fs')) { lost = false; enter(); } }, true);
// ---------- แป้นพิมพ์: ย่อหน้าต่างให้อยู่ในส่วนที่ยังมองเห็น ไม่ย่อทั้งเกม
export const typing = () => touch && ['INPUT', 'TEXTAREA'].includes(D.activeElement?.tagName);
export function kb() { const v = window.visualViewport, a = D.getElementById('app'), hide = typing() && v ? Math.max(0, H0 - Math.min(v.height + v.offsetTop, innerHeight)) : 0, up = hide > 80; a.classList.toggle('kb', up); a.style.setProperty('--kb', (up ? hide : 0) + 'px'); if (up) D.activeElement.scrollIntoView({ block: 'center' }); }
export function init(f) { relayout = f; window.visualViewport?.addEventListener('resize', kb); D.addEventListener('focusin', () => { setTimeout(kb, 80); setTimeout(kb, 400); }); D.addEventListener('focusout', () => setTimeout(() => { if (!typing()) { kb(); scrollTo(0, 0); relayout(); } }, 140)); label(); }
export const base = h => { H0 = h; };
