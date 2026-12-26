const FILES = import.meta.glob<string>('../../../assets/scenes/ori/*.webp', { eager: true, query: '?url', import: 'default' });
/** 森の素材。scripts/bake/ori-wood.js が育てたもの（赤と緑 = 面の向き、青 = 陰り） */
export const KINDS = ['trunk', 'bole', 'limb', 'arch', 'bank', 'log', 'willow', 'fern', 'grass', 'bough', 'crown', 'stones', 'vine', 'gate'] as const;
export type Kind = typeof KINDS[number];
/** 縦に長い素材。横に倒して持っておき、描くときに起こす */
export const TALL: ReadonlySet<Kind> = new Set<Kind>(['trunk', 'bole', 'willow', 'vine']);

/** 絵を 1 枚、本体の止まらない所で開く */
export const open = async (url: string) => createImageBitmap(await (await fetch(url)).blob());

/** うさぎが立てる素材 */
export const FLOORS = ['limb', 'log', 'bank'] as const;
const GRID = 256;
/** 素材の上の縁：左から右へ GRID 個、下の端を 0、上の端を 1 とした高さ。細い枝は飛ばして、いちばん太い所の縁を取る */
function ridge(image: ImageBitmap) {
  const desk = document.createElement('canvas'), pen = desk.getContext('2d', { willReadFrequently: true })!; [desk.width, desk.height] = [GRID, GRID / 2]; pen.drawImage(image, 0, 0, GRID, GRID / 2);
  const seen = pen.getImageData(0, 0, GRID, GRID / 2).data, tops = new Float32Array(GRID), H = GRID / 2;
  for (let x = 0; x < GRID; x++) { let [best, top, from] = [0, H, -1]; for (let y = 0; y <= H; y++) { const on = y < H && seen[(y * GRID + x) * 4 + 3] > 130; if (on && from < 0) from = y; if (!on && from >= 0) { if (y - from > best) { best = y - from; top = from; } from = -1; } } tops[x] = 1 - top / H; }
  // 横に突き出た小枝の付け根は、地面に数えない（細い出っぱりを、いちど削ってから戻す）
  const pick = (from: Float32Array, best: (...all: number[]) => number) => from.map((_, x) => best(...Array.from({ length: 21 }, (_, k) => from[Math.max(0, Math.min(GRID - 1, x + k - 10))]))); tops.set(pick(pick(tops, Math.min), Math.max));
  return tops.map((_, x) => { let [sum, many] = [0, 0]; for (let k = -4; k <= 4; k++) { const v = tops[x + k]; if (v > 0.02) { sum += v; many++; } } return many ? sum / many : 0; });
}

/** 素材をぜんぶ、1 組の重ねた絵にして渡す。小さく描くほど、ぼけた段が使われる（手前と奥のぼけにも使う） */
export async function sheets(gl: WebGL2RenderingContext, small: boolean, gone: () => boolean) {
  const [w, h] = small ? [768, 384] : [1536, 768], texture = gl.createTexture(), at = gl.TEXTURE_2D_ARRAY;
  gl.bindTexture(at, texture); gl.texStorage3D(at, small ? 10 : 11, gl.RGBA8, w, h, KINDS.length);
  for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(at, name, value);
  const desk = document.createElement('canvas'), pen = desk.getContext('2d')!, tops = new Map<Kind, Float32Array>(); [desk.width, desk.height] = [w, h];
  await Promise.all(KINDS.map(async (kind, layer) => {
    const image = await open(FILES[`../../../assets/scenes/ori/${kind}.webp`]); if (gone()) return; if ((FLOORS as readonly Kind[]).includes(kind)) tops.set(kind, ridge(image));
    pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, w, h);
    if (TALL.has(kind)) { pen.setTransform(0, 1, -1, 0, w, 0); pen.drawImage(image, 0, 0, h, w); } else pen.drawImage(image, 0, 0, w, h);
    gl.bindTexture(at, texture); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texSubImage3D(at, 0, 0, 0, layer, w, h, 1, gl.RGBA, gl.UNSIGNED_BYTE, desk); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  }));
  if (!gone()) { gl.bindTexture(at, texture); gl.generateMipmap(at); }
  return { texture, wide: w, tops };
}
