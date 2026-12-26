/** 群れと砂ぼこりが、画面をふさぐまで（ミリ秒） */
export const SHUT_MS = 640;
/** 砂ぼこりが晴れるまで */
const CLEAR_MS = 700;
/** 正面から駆けてくる獣の絵（場面のほうが、模型から起こして渡す。届くまでは、砂ぼこりだけになる） */
export const herdArt: HTMLCanvasElement[] = [];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, dice = (n: number, salt: number) => { const v = Math.sin(n * 127.1 + salt * 311.7) * 43758.5453; return v - Math.floor(v); }, ramp = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
let cover: HTMLCanvasElement | null = null, frame = 0, shut = false, born = 0, opens = 0, back = false, puffs: HTMLCanvasElement[] = [];
/** 砂のかたまり。淡い丸を重ねて、もくもくした 1 つにする（明るい上側と、影になる下側） */
function puff(seed: number) {
  const one = document.createElement('canvas'), pen = (one.width = one.height = 320, one.getContext('2d', { willReadFrequently: true })!);
  for (let i = 0; i < 46; i++) { const a = dice(i, seed) * 6.283, far = Math.sqrt(dice(i, seed + 1)) * 92, r = 34 + dice(i, seed + 2) * 40, x = 160 + Math.cos(a) * far, y = 160 + Math.sin(a) * far * 0.86, up = (160 - y) / 92, tone = pen.createRadialGradient(x, y, 0, x, y, r), [h, s, l] = [33 + 4 * dice(i, seed + 3), 46, 52 + up * 13 + 6 * dice(i, seed + 4)]; tone.addColorStop(0, `hsl(${h} ${s}% ${l}% / 0.34)`); tone.addColorStop(0.6, `hsl(${h} ${s}% ${l}% / 0.16)`); tone.addColorStop(1, `hsl(${h} ${s}% ${l}% / 0)`); pen.fillStyle = tone; pen.fillRect(0, 0, 320, 320); }
  return one;
}
/** 群れの 1 頭ずつ：横の位置・はじめの遠さ・裏返すか。真ん中の 2 頭が、最後に画面を毛で埋める */
const RUN = Array.from({ length: 13 }, (_, i) => ({ lane: [-0.62, 0.74, -0.08, 0.40, -0.95, 0.16, 1.05, -0.40, 0.62, -0.72, 0.30, -0.20, 0.86][i], from: 2.1 + i * 0.36, flip: i % 3 === 1 }));
function paint() {
  frame = requestAnimationFrame(paint); if (!cover) return; const pen = cover.getContext('2d')!, now = performance.now(), t = (now - born) / SHUT_MS, out = opens ? (now - opens) / CLEAR_MS : 0; if (out >= 1) return drop();
  const [w, h] = [cover.width, cover.height], big = Math.max(w, h), runs = herdArt.length > 0 && !back; pen.globalAlpha = 1; pen.clearRect(0, 0, w, h);
  const full = ramp(runs ? 0.78 : 0.50, 0.98, t) * (1 - ramp(0, 0.36, out)); if (full > 0) { const ground = pen.createLinearGradient(0, 0, 0, h); ground.addColorStop(0, '#d9b27a'); ground.addColorStop(0.55, '#c2915a'); ground.addColorStop(1, '#8d6038'); pen.globalAlpha = full; pen.fillStyle = ground; pen.fillRect(0, 0, w, h); }
  // 砂は、地面から先に立ちのぼり、上へ行くほど遅れて閉じる（群れが見える間を残す）
  const dust = (from: number, to: number, wait: number) => { for (let i = from; i < to; i++) { const up = (i * 5 % 7) / 7 + dice(i, 7) * 0.12, late = runs ? wait + 0.48 * up : dice(i, 3) * 0.42, k = ramp(late, late + (runs ? 0.38 : 0.55), t), way = back ? -1 : 1, x = ((i % 8 + 0.5 + (dice(i, 5) - 0.5) * 0.9) / 8 + (1 - k) * 0.12 * way) * w, y = h * (1.12 - (0.18 + 1.0 * up) * k), size = big * (0.18 + 0.34 * k + 0.05 * Math.max(0, t - 1) + 0.24 * out) * (0.8 + 0.5 * dice(i, 9)), [dx, dy] = [(x - w / 2) * out * 0.9, (y - h * 0.62) * out * 0.75 - out * h * 0.10]; pen.globalAlpha = Math.min(1, k * 1.3) * (1 - ramp(0.10 + 0.35 * dice(i, 11), 0.62 + 0.38 * dice(i, 11), out)); if (pen.globalAlpha > 0.004) pen.drawImage(puffs[i % puffs.length], x + dx - size / 2, y + dy - size / 2, size, size); } };
  dust(0, 22, 0.02);
  // 地平の砂の中から、だんだん大きくなって、こちらの脇を駆けぬける
  if (runs && t < 1.25) for (let i = RUN.length - 1; i >= 0; i--) { const { lane, from, flip } = RUN[i], z = from - t * 3.3; if (z < 0.36 || z > 5.2) continue; const size = h * 1.0 / z, x = w * (0.5 + lane * 0.62 / z), y = h * (0.45 + 0.50 / z) - Math.abs(Math.sin(now * 0.017 + i * 1.7)) * 0.07 * size; pen.globalAlpha = ramp(0, 0.10, t) * ramp(5.2, 3.6, z) * ramp(0.36, 0.44, z); const art = herdArt[Math.floor(now / 90 + i) % 2]; pen.save(); pen.translate(x, y); if (flip) pen.scale(-1, 1); pen.drawImage(art, -size * 0.55, -size, size * 1.1, size); pen.restore(); }
  dust(22, 46, 0.36);
}
function drop() { cancelAnimationFrame(frame); cover?.remove(); cover = null; shut = false; opens = 0; }
/** ページの切り替え：長毛の群れが、こちらへ駆けてきて、砂ぼこりが画面をおおう。晴れると、もう次のページにいる。戻るときは、砂だけが、逆へ吹く */
export const stampede = {
  falling: () => shut,
  shut(home: boolean) {
    drop(); if (calm) return; if (!puffs.length) puffs = [1, 2, 3, 4].map(puff);
    shut = true; back = home; born = performance.now(); cover = document.createElement('canvas'); cover.className = 'mw-cover'; cover.setAttribute('aria-hidden', 'true'); const scale = Math.min(1, 1500 / innerWidth); cover.width = Math.round(innerWidth * scale); cover.height = Math.round(innerHeight * scale); document.body.append(cover); paint();
  },
  open() { shut = false; if (cover) opens = performance.now(); },
  drop,
};
