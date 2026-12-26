/** 専用ページへ移るときの絵：釜をかき混ぜるように、筆の跡が、外から渦を巻いて画面をふさぎ、真ん中からほどけていく */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** ふさぎきるまで。この時刻に、下のページを入れ替える */
export const SHUT_MS = 520;
const OPEN_MS = 640, ARMS = 9, TURNS = 1.35, HAIRS = 17, INK = ['#1b2a78', '#2f6fd0', '#fff6de', '#8ec5ee', '#24399a', '#fff6de', '#e2ab4a', '#5aa2e6', '#fdeec9'];
let [sheet, raf, since, way, opened]: [HTMLCanvasElement | null, number, number, 1 | -1, number] = [null, 0, -1e9, 1, 0];
const dice = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }, ease = (t: number) => t * t * (3 - 2 * t);

function draw(now: number) {
  if (!sheet) return;
  raf = requestAnimationFrame(draw);
  const k = Math.min(1, (now - since) / SHUT_MS), out = opened ? Math.min(1, (now - opened) / OPEN_MS) : 0, pen = sheet.getContext('2d')!, [w, h] = [sheet.width, sheet.height], far = Math.hypot(w, h) / 2 * 1.08; if (out === 1) return whirl.drop();
  pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, w, h); pen.translate(w / 2, h / 2); pen.scale(way, 1); pen.rotate(ease(k) * 1.1 + ease(out) * 1.5); pen.lineCap = 'round'; const base = Math.PI * 2 / ARMS;
  // r は、外の端が 1、真ん中が 0。ふさぐときは、外から真ん中へ伸び、ほどけるときは、真ん中から先に消える
  const [tip, hole] = [1 - ease(k) * 1.02, ease(out) * 1.12];
  if (k === 1 && !out) { pen.fillStyle = INK[0]; pen.fillRect(-far, -far, far * 2, far * 2); }
  for (let pass = 0; pass < 2; pass++) for (let arm = 0; arm < ARMS; arm++) for (let hair = 0; hair < (pass ? HAIRS : 1); hair++) {
    const id = arm * 31 + hair * 7 + pass, off = pass ? (hair / (HAIRS - 1) - 0.5) * 1.22 : 0, late = pass ? (dice(id) - 0.5) * 0.24 : 0, a = Math.max(0, tip + late * (1 - tip)), b = Math.max(a, hole + (pass ? (dice(id + 3) - 0.5) * 0.26 : 0) * Math.min(1, hole * 3)); if (b >= 1) continue;
    const c = pass && dice(id + 9) > 0.68 ? INK[(arm + 1 + Math.floor(dice(id + 5) * 3)) % INK.length] : INK[arm]; pen.strokeStyle = c; pen.beginPath(); const steps = 26;
    let [px, py, any] = [0, 0, false];
    for (let i = 0; i <= steps; i++) { const r = 1 - i / steps * (1 - b), turn = Math.log(r * 7 + 0.35) * TURNS, ang = arm * base + off * base + turn, x = Math.cos(ang) * r * far, y = Math.sin(ang) * r * far, wide = r * far * base * (pass ? 1.34 / HAIRS * (0.7 + dice(id + 2)) : 1.08) + 1.5; if (any) { pen.lineWidth = wide; pen.beginPath(); pen.moveTo(px, py); pen.lineTo(x, y); pen.stroke(); } [px, py, any] = [x, y, true]; }
  }
}
export const whirl = {
  /** まだふさいでいる途中か。うしろの場面は、ふさぎきるまで、前のままにする */
  falling: () => performance.now() - since < SHUT_MS,
  /** back：トップページへ戻るときは、反対まわりにほどく */
  shut(back: boolean) {
    if (calm) return;
    whirl.drop(); since = performance.now(); opened = 0; way = back ? -1 : 1; const scale = Math.min(1, 1100 / innerWidth); sheet = Object.assign(document.createElement('canvas'), { className: 'rz-whirl', width: Math.round(innerWidth * scale), height: Math.round(innerHeight * scale) }); sheet.setAttribute('aria-hidden', 'true'); document.body.append(sheet); raf = requestAnimationFrame(draw);
  },
  open() { if (sheet) opened = performance.now(); },
  drop() { cancelAnimationFrame(raf); sheet?.remove(); sheet = null; },
};
