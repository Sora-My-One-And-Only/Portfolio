import { DataTexture, DataUtils, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, RedFormat } from 'three';
import type { Rect } from './tiles';

/** 壁ぜんたいの広さ（m）と、出っぱりの地図の細かさ */
export const AREA: Rect = { x0: -14, y0: -9.5, x1: 14, y1: 9.5 };
const STEP = 0.125, [WIDE, HIGH] = [Math.round((AREA.x1 - AREA.x0) / STEP), Math.round((AREA.y1 - AREA.y0) / STEP)], FLOOR = -26;

/**
 * 壁の出っぱりの地図：石の頭が、どこでどれだけ前へ出ているか。
 * 継ぎ目や穴の奥の暗がりと、赤い光が届く所を、これを見て決める（石が動くたびに、描き直す）
 */
export function field() {
  const deep = new Float32Array(WIDE * HIGH), half = new Uint16Array(WIDE * HIGH), map = new DataTexture(half, WIDE, HIGH, RedFormat, HalfFloatType); map.minFilter = LinearMipmapLinearFilter; map.magFilter = LinearFilter; map.generateMipmaps = true;
  return {
    map,
    clear() { deep.fill(FLOOR); half.fill(DataUtils.toHalfFloat(FLOOR)); },
    /** 石の頭を 1 つ、置く */
    put({ x0, y0, x1, y1 }: Rect, z: number, dx = 0, dy = 0) {
      const [a, b, c, d] = [Math.max(0, Math.round((x0 + dx - AREA.x0) / STEP)), Math.min(WIDE, Math.round((x1 + dx - AREA.x0) / STEP)), Math.max(0, Math.round((y0 + dy - AREA.y0) / STEP)), Math.min(HIGH, Math.round((y1 + dy - AREA.y0) / STEP))], h = DataUtils.toHalfFloat(z);
      for (let j = c; j < d; j++) for (let i = a, k = j * WIDE + a; i < b; i++, k++) if (z > deep[k]) { deep[k] = z; half[k] = h; }
    },
    done() { map.needsUpdate = true; },
    drop() { map.dispose(); },
  };
}
export type Field = ReturnType<typeof field>;
