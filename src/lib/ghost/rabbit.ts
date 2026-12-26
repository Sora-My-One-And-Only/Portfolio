import { brush, type Dot, type Stroke } from './ink';

/** 笠をかぶって座っている、うしろ姿のうさぎ。300 四方の中に描く。bow は、おじぎの深さ（0〜1） */
export function rabbit(ctx: CanvasRenderingContext2D, bow = 0, paint?: { ink: string; gold: string }) {
  const down = bow * 46, put = (stroke: Stroke) => brush(ctx, { ...stroke, paint: paint && (stroke.dye ? paint.gold : paint.ink) });
  const y = (v: number) => v + down;
  const strokes: Stroke[] = [
    // 耳。笠の上へ抜けている
    { path: [[136, y(112), 0.7], [126, y(76), 1], [112 - bow * 22, y(22 + bow * 20), 0.55]], wide: 25, dry: 0.55, from: 0.5, seed: 2 },
    { path: [[168, y(112), 0.7], [182, y(72), 1], [206 + bow * 20, y(34 + bow * 18), 0.8], [222 + bow * 22, y(44 + bow * 22), 0.4]], wide: 25, dry: 0.6, from: 0.5, seed: 5 },
    // 笠の縁と、頂から縁へ走る藁
    { path: [[46, y(164), 0.4], [96, y(177), 1], [152, y(181), 1], [210, y(176), 1], [258, y(161), 0.4]], wide: 9, dry: 0.4, seed: 9 },
    ...[-0.98, -0.72, -0.46, -0.2, 0.06, 0.32, 0.58, 0.82, 1].map((f, i): Stroke => ({ path: [[152 + f * 9, y(103), 0.4], [152 + f * 54, y(134 + Math.abs(f) * 3), 0.9], [152 + f * 101, y(173 - f * f * 11), 1]] as Dot[], wide: 27, dry: 0.88, from: 0.1, seed: 11 + i })),
    // 着物。すそは、草の中でかすれる
    { path: [[128, y(182), 0.8], [104, y(214) - down * 0.4, 1], [82, 268, 0.9], [62, 292, 0.5]], wide: 66, dry: 0.9, from: 0.45, seed: 23 },
    { path: [[178, y(182), 0.8], [200, y(214) - down * 0.4, 1], [224, 268, 0.9], [246, 292, 0.5]], wide: 66, dry: 0.9, from: 0.45, seed: 29 },
    { path: [[153, y(180), 0.9], [154, y(224) - down * 0.5, 1], [152, 292, 0.9]], wide: 84, dry: 0.7, from: 0.6, seed: 31 },
  ];
  // 帯は、いちばん上に金で引く（先に書いた線が上に残るので、先に書く）
  const sash: Stroke = { path: [[104, y(218) - down * 0.45, 0.8], [152, y(226) - down * 0.45, 1], [204, y(216) - down * 0.45, 0.7]], wide: 12, dry: 0.55, from: 0.5, seed: 41, dye: 1, when: [0.86, 1] };
  if (!paint) put(sash);
  strokes.forEach((stroke, i) => put({ ...stroke, when: [i / strokes.length * 0.86, (i + 1) / strokes.length * 0.86] }));
  if (paint) put(sash);
  // 丸いしっぽは、墨を抜いた紙の白
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * 13; ctx.beginPath(); ctx.arc(153 + Math.cos(a) * r, 268 + Math.sin(a) * r * 0.92, 5.4 + (i % 3), 0, 7); ctx.fill(); }
  ctx.restore();
}
