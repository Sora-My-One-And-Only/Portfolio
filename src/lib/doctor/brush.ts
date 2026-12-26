import { dice, tone, type Mat } from '../stage/doctor/plate';
import { grainNow, watchGrain } from './link';

/** 1 文字を、何倍の大きさで書いてから、ドットに落とすか */
const FINE = 6;
const pen = () => document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
/** 太い筆で書きなぐった 1 文字。字を傾けて、筆のかすれを、線の向きに沿って抜き、まわりを墨で縁取る */
function letter(char: string, font: string, size: number, seed: number, mat: Mat, bold = 0) {
  const pad = Math.ceil(size * 0.24) + 2, big = pen(); big.font = `${font.replace('SIZE', `${size * FINE}px`)}`; const wide = big.measureText(char).width / FINE, [w, h] = [Math.ceil(wide) + pad * 2, Math.ceil(size * 1.24) + pad * 2]; big.canvas.width = w * FINE; big.canvas.height = h * FINE; big.font = font.replace('SIZE', `${size * FINE}px`); big.textBaseline = 'middle'; big.textAlign = 'center';
  const lean = (dice(seed, 3) - 0.5) * 0.10; big.setTransform(1, -0.055, -0.10, 1.02, w * FINE / 2, h * FINE / 2); big.rotate(lean); const drop = (dice(seed, 5) - 0.5) * size * FINE * 0.07; big.fillText(char, 0, drop); if (bold) { big.lineWidth = size * FINE * bold; big.lineJoin = 'round'; big.strokeText(char, 0, drop); } const from = big.getImageData(0, 0, w * FINE, h * FINE).data, on = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let sum = 0; for (let j = 0; j < FINE; j++) for (let i = 0; i < FINE; i++) sum += from[((y * FINE + j) * w * FINE + x * FINE + i) * 4 + 3]; if (sum / 255 / FINE / FINE > 0.45) on[y * w + x] = 1; }
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : on[y * w + x]), out = pen(); out.canvas.width = w; out.canvas.height = h; const put = (x: number, y: number, c: string) => { out.fillStyle = c; out.fillRect(x, y, 1, 1); };
  // かすれ：右の端に近いほど、細い筋が抜ける
  const dry = new Uint8Array(w * h); for (let y = 0; y < h; y++) { const row = Math.floor(y + dice(y, seed) * 0.4), k = dice(row, seed + 11); if (k > (size > 23 ? 0.24 : 0.09)) continue; const start = Math.floor(w * (0.46 + dice(row, seed + 17) * 0.4)), long = 2 + Math.floor(dice(row, seed + 23) * size * 0.26); for (let x = start; x < start + long; x++) if (at(x, y) && at(x, y - 1) && at(x, y + 1)) dry[y * w + x] = 1; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!at(x, y)) { let near = 0; for (let j = -1; j <= 2; j++) for (let i = -1; i <= 1; i++) if (at(x + i, y - j + (j === 2 ? 0 : 0))) near = 1; if (near) put(x, y, '#14051c'); }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (at(x, y)) { const thick = at(x, y - 1) + at(x, y + 1) + at(x, y - 2) + at(x, y + 2) > 1 && at(x - 1, y) + at(x + 1, y) + at(x - 2, y) + at(x + 2, y) > 1, up = (!at(x, y - 1) && at(x, y + 2)) || (!at(x - 1, y) && at(x + 2, y)), low = (!at(x, y + 1) && at(x, y - 2)) || (!at(x + 1, y) && at(x - 2, y)), v = dry[y * w + x] && thick ? 1.6 : up ? 6.2 : low ? 3.4 : 4.8 - (size > 20 && dice(Math.floor(y - x * 0.12), seed + 31) > 0.76 ? 0.8 : 0); put(x, y, tone(mat, v)); }
  // 飛び散ったしずく
  for (let i = 0; i < 2; i++) { const a = dice(i, seed + 41) * Math.PI * 2, r = size * (0.48 + dice(i, seed + 43) * 0.14), [x, y] = [Math.round(w / 2 + Math.cos(a) * r), Math.round(h / 2 + Math.sin(a) * r)]; if (at(x, y) || at(x + 1, y)) continue; put(x, y, tone(mat, 4.6)); if (i % 2) put(x + 1, y, tone(mat, 3.6)); }
  return { canvas: out.canvas, wide, pad };
}
/** 題名の 1 語ごとに、筆の字を重ねる。もとの文字は、透かして残す（読み上げと、折り返しのため） */
export function brush(box: HTMLElement, mat: Mat = 'red') {
  let [gone, drawn] = [false, '']; const words = () => [...box.querySelectorAll<HTMLElement>('[data-word], [data-ink]')];
  async function draw() {
    const style = getComputedStyle(box), font = `${style.fontWeight} SIZE ${style.fontFamily}`, unit = grainNow(), size = Math.round(parseFloat(style.fontSize) / unit), bold = parseFloat(style.getPropertyValue('--bold')) || 0, list = words(), text = list.map(one => one.dataset.word ?? one.dataset.ink ?? '').join('|'), key = `${text}/${font}/${size}/${unit}`; if (key === drawn || !size) return; drawn = key;
    try { await document.fonts.load(font.replace('SIZE', '40px'), text); } catch { /* 書体が届かなくても、代わりの書体で書く */ } if (gone || key !== drawn) return; let n = 0;
    for (const one of list) {
      one.querySelector('.hb-ink')?.remove(); const ink = document.createElement('i'); ink.className = 'hb-ink'; ink.setAttribute('aria-hidden', 'true'); const word = one.dataset.word ?? one.dataset.ink ?? '', ruler = pen(); ruler.font = font.replace('SIZE', `${size}px`);
      [...word].forEach((char, i) => { if (!char.trim()) return; const made = letter(char, font, size, n * 7 + char.charCodeAt(0) % 91, mat, bold), x = Math.round(ruler.measureText([...word].slice(0, i).join('')).width) - made.pad, { canvas } = made; canvas.style.cssText = `left:${x * unit}px;top:calc(50% - ${canvas.height * unit / 2}px);width:${canvas.width * unit}px;height:${canvas.height * unit}px;--i:${n++}`; ink.append(canvas); }); one.append(ink);
    }
    box.dataset.inked = '';
  }
  const watch = new ResizeObserver(() => void draw()); watch.observe(box); const stop = watchGrain(() => void draw()); void draw();
  return () => { gone = true; watch.disconnect(); stop(); words().forEach(one => one.querySelector('.hb-ink')?.remove()); delete box.dataset.inked; };
}
