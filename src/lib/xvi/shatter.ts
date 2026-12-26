import { clamp, dice } from '../stage/maths';

/** 専用ページへ移るときの絵：押した所から、暗い結晶の面が 1 つずつ育って画面を覆い、継ぎ目に火が走って、砕けて散る */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** 覆いきるまで。この時刻に、下のページを入れ替える */
export const SHUT_MS = 620;
const [SPREAD, GROW, FLASH, FLY, MANY] = [330, 270, 110, 460, 62];
type Spot = [number, number];
/** 面 1 枚：形・真ん中・押した所からの遠さ・縁の面ごとの明るさ・散るときの向きと回り方 */
interface Shard { spots: Spot[]; x: number; y: number; far: number; tones: string[]; table: string; go: Spot; spin: number }

let shards: Shard[] = [], sheet: HTMLCanvasElement | null = null, frame = 0, start = 0, leave = 0, wide = 0, high = 0, pressed: { at: Spot; when: number } | null = null;
const tone = (k: number) => `rgb(${[10, 20, 35].map((low, i) => Math.round(low + ([62, 104, 146][i] - low) * k)).join(' ')})`;
const soft = (t: number) => 1 - (1 - t) ** 3;

function split(spots: Spot[], nx: number, ny: number, d: number) {
  const [front, back]: Spot[][] = [[], []];
  spots.forEach((p, i) => {
    const q = spots[(i + 1) % spots.length], u = p[0] * nx + p[1] * ny - d, v = q[0] * nx + q[1] * ny - d; (u >= 0 ? front : back).push(p);
    if (u >= 0 !== v >= 0) { const t = u / (u - v), mid: Spot = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; front.push(mid); back.push(mid); }
  });
  return [front, back].filter(one => one.length > 2);
}
const middle = (spots: Spot[]): Spot => [spots.reduce((sum, p) => sum + p[0], 0) / spots.length, spots.reduce((sum, p) => sum + p[1], 0) / spots.length];
const area = (spots: Spot[]) => Math.abs(spots.reduce((sum, p, i) => { const q = spots[(i + 1) % spots.length]; return sum + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;

/** 画面を、結晶が割れるときの 3 つの向きで、次々に 2 つへ分ける。押した所に近いほど、細かい */
function build([ox, oy]: Spot) {
  const unit = Math.min(wide, high), long = Math.hypot(Math.max(ox, wide - ox), Math.max(oy, high - oy)), size = (one: Spot[]) => { const [x, y] = middle(one); return area(one) / (0.22 + Math.hypot(x - ox, y - oy) / unit); };
  let all: Spot[][] = [[[0, 0], [wide, 0], [wide, high], [0, high]]];
  for (let n = 0; n < MANY; n++) {
    const pick = all.reduce((best, one, i) => (size(one) > size(all[best]) ? i : best), 0), one = all[pick];
    const lines = [0.22, 1.27, 2.32].map((turn, i) => { const a = turn + (dice(n, i, 1) - 0.5) * 0.42, nx = Math.cos(a), ny = Math.sin(a), at = one.map(([x, y]) => x * nx + y * ny), low = Math.min(...at), far = Math.max(...at) - low; return { nx, ny, far: far * (0.85 + 0.3 * dice(n, i, 2)), d: low + far * (0.36 + 0.28 * dice(n, i, 3)) }; });
    const { nx, ny, d } = lines.reduce((a, b) => (b.far > a.far ? b : a)); all.splice(pick, 1, ...split(one, nx, ny, d));
  }
  shards = all.map((spots, i): Shard => {
    const [x, y] = middle(spots), away = Math.hypot(x - ox, y - oy) || 1, face = 0.10 + 0.32 * dice(i, 4) ** 2;
    const tones = spots.map((p, k) => { const q = spots[(k + 1) % spots.length], mx = (p[0] + q[0]) / 2 - x, my = (p[1] + q[1]) / 2 - y, l = Math.hypot(mx, my) || 1; return tone(clamp(face + 0.34 * ((-mx * 0.5 - my * 0.85) / l))); });
    return { spots: spots.map(p => [p[0] - x, p[1] - y]), x, y, far: away / long, tones, table: tone(face), go: [(x - ox) / away, (y - oy) / away], spin: (dice(i, 5) - 0.5) * 1.5 };
  });
}
const path = (pen: CanvasRenderingContext2D, spots: Spot[], k = 1) => { pen.beginPath(); spots.forEach(([x, y], i) => (i ? pen.lineTo(x * k, y * k) : pen.moveTo(x * k, y * k))); pen.closePath(); };

function draw(now: number) {
  if (!sheet) return;
  const pen = sheet.getContext('2d')!, k = sheet.width / wide, t = now - start, out = leave ? now - leave : -1; let left = 0;
  pen.setTransform(k, 0, 0, k, 0, 0); pen.clearRect(0, 0, wide, high); pen.lineJoin = 'round';
  for (const one of shards) {
    const born = t - one.far * SPREAD, grown = soft(clamp(born / GROW)), go = out < 0 ? 0 : clamp((out - FLASH - one.far * SPREAD) / FLY); if (!grown) { left++; continue; } if (go >= 1) continue; left++;
    const fly = go * go, size = grown * (1 - 0.45 * fly); pen.save(); pen.globalAlpha = 1 - go ** 3; pen.translate(one.x + one.go[0] * fly * wide * 0.16, one.y + (one.go[1] * 0.16 + 0.20) * fly * high); pen.rotate(one.spin * (fly + 0.25 * (1 - grown))); pen.scale(size, size);
    one.spots.forEach((p, i) => { const q = one.spots[(i + 1) % one.spots.length]; pen.fillStyle = pen.strokeStyle = one.tones[i]; pen.lineWidth = 1.4; pen.beginPath(); pen.moveTo(...p); pen.lineTo(...q); pen.lineTo(q[0] * 0.6, q[1] * 0.6); pen.lineTo(p[0] * 0.6, p[1] * 0.6); pen.closePath(); pen.fill(); pen.stroke(); });
    path(pen, one.spots, 0.6); pen.fillStyle = one.table; pen.fill();
    // 継ぎ目の火：育ちきった瞬間に走って、少し冷め、砕ける前にもう一度強くなる
    const heat = Math.max(0.24 * clamp((born - GROW * 0.6) / 120), Math.exp(-(((born - GROW) / 150) ** 2)), out < 0 ? 0 : clamp(out / FLASH) * (1 - go));
    if (heat > 0.01) { path(pen, one.spots); pen.globalCompositeOperation = 'lighter'; for (const [width, alpha] of [[11, 0.16], [4.5, 0.30], [1.5, 0.95]]) { pen.lineWidth = width; pen.strokeStyle = `rgb(255 ${width < 2 ? 176 : 112} ${width < 2 ? 104 : 34} / ${heat * alpha})`; pen.stroke(); } }
    pen.restore();
  }
  if (leave && !left) shatter.drop(); else frame = requestAnimationFrame(draw);
}

export const shatter = {
  /** 押した所を覚えておく。キーで開いたときは、選んでいるボタンの真ん中から育てる */
  ready() { const keep = (event: PointerEvent) => { pressed = { at: [event.clientX, event.clientY], when: performance.now() }; }; addEventListener('pointerdown', keep, { capture: true, passive: true }); return () => removeEventListener('pointerdown', keep, { capture: true }); },
  shut() {
    if (calm) return;
    [wide, high] = [innerWidth, innerHeight]; const k = Math.min(1.5, devicePixelRatio || 1), now = performance.now(), chosen = document.activeElement?.getBoundingClientRect();
    build(pressed && now - pressed.when < 1500 ? pressed.at : chosen && chosen.width && chosen.width < wide * 0.9 && chosen.top < high && chosen.bottom > 0 ? [chosen.left + chosen.width / 2, chosen.top + chosen.height / 2] : [wide / 2, high / 2]);
    if (!sheet) { sheet = document.createElement('canvas'); sheet.className = 'xv-shatter'; sheet.setAttribute('aria-hidden', 'true'); }
    sheet.width = Math.round(wide * k); sheet.height = Math.round(high * k); document.body.append(sheet); start = now; leave = 0; cancelAnimationFrame(frame); frame = requestAnimationFrame(draw);
  },
  open() { if (sheet) leave = performance.now(); },
  drop() { cancelAnimationFrame(frame); sheet?.remove(); sheet = null; },
};
