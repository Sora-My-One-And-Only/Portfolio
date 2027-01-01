import { G, INK, Kit, MONO, clamp01, pal, type Scene } from './kit';
import { sanatorium } from './scene-sanatorium';
import { village } from './scene-village';
import { legacy } from './scene-legacy';
import { metroArea } from './scene-metro-area';
import { metroWorld } from './scene-metro-world';

export function blueprint(canvas: HTMLCanvasElement | OffscreenCanvas, start: number, reduceMotion: boolean) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Missing blueprint surface');
  const paper = typeof document === 'undefined' ? new OffscreenCanvas(1, 1) : document.createElement('canvas');
  let width = 0;
  let height = 0;
  let dpr = 1;
  const kit = new Kit(ctx);
  kit.reduceMotion = reduceMotion;
  /** いまの方眼紙を描いたときの、大きさと色 */
  let drawnFor = '';

  /* ---------- 方眼紙・定規 ---------- */
  const drawPaper = () => {
    // 画面いっぱいの紙を作り直すのは重いので、大きさか色が変わったときだけにする
    const wanted = [width, height, dpr, pal.bg, pal.ink, pal.alpha].join('|');
    if (wanted === drawnFor) return;
    drawnFor = wanted;
    paper.width = Math.round(width * dpr);
    paper.height = Math.round(height * dpr);
    const p = paper.getContext('2d');
    if (!p) return;
    p.setTransform(dpr, 0, 0, dpr, 0, 0);
    p.fillStyle = pal.bg;
    p.fillRect(0, 0, width, height);
    p.lineWidth = 1;
    for (let x = 0, i = 0; x <= width; x += G, i++) {
      p.beginPath();
      p.moveTo(x + 0.5, 0);
      p.lineTo(x + 0.5, height);
      p.strokeStyle = i % 5 === 0 ? INK(0.042) : INK(0.016);
      p.stroke();
    }
    for (let y = 0, i = 0; y <= height; y += G, i++) {
      p.beginPath();
      p.moveTo(0, y + 0.5);
      p.lineTo(width, y + 0.5);
      p.strokeStyle = i % 5 === 0 ? INK(0.042) : INK(0.016);
      p.stroke();
    }
    p.font = `8px ${MONO}`;
    p.fillStyle = INK(0.22);
    p.strokeStyle = INK(0.2);
    for (let x = 0, i = 0; x <= width; x += G, i++) {
      const major = i % 5 === 0;
      p.beginPath();
      p.moveTo(x + 0.5, 0);
      p.lineTo(x + 0.5, major ? 9 : 4);
      p.stroke();
      if (major && i > 0) p.fillText(String(i), x + 3, 16);
    }
    for (let y = 0, i = 0; y <= height; y += G, i++) {
      const major = i % 5 === 0;
      p.beginPath();
      p.moveTo(0, y + 0.5);
      p.lineTo(major ? 9 : 4, y + 0.5);
      p.stroke();
      if (major && i > 0) p.fillText(String(i), 12, y + 3);
    }
  };

  /* ---------- 場面 ---------- */
  const scenes: Scene[] = [sanatorium(kit), village(kit), legacy(kit), metroArea(kit), metroWorld(kit)];
  let sceneIdx = 0;
  let cycleStart = start;
  /** 開発中の確認用：#cover=1&freeze=3.7 でその時刻に止める */
  let frozenAt: number | null = null;

  const resize = (w: number, h: number, ratio: number) => {
    width = w;
    height = h;
    dpr = ratio;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    kit.width = width;
    kit.height = height;
    drawPaper();
  };

  /** 場面の番号（右上の小さな目次） */
  const drawIndex = () => {
    if (width < 640) return;
    const n = scenes.length;
    const x0 = width - 40 - n * 22;
    const y = 34;
    for (let i = 0; i < n; i++) {
      const active = i === sceneIdx;
      ctx.font = `${active ? 'bold ' : ''}9px ${MONO}`;
      ctx.fillStyle = INK(active ? 0.75 : 0.3);
      ctx.fillText(String(i + 1).padStart(2, '0'), x0 + i * 22, y);
      if (active) ctx.fillRect(x0 + i * 22, y + 4, 12, 1.5);
    }
  };

  const render = (now: number) => {
    let t = frozenAt ?? (now - cycleStart) / 1000;
    if (!reduceMotion && t > scenes[sceneIdx].end) {
      sceneIdx = (sceneIdx + 1) % scenes.length;
      cycleStart = now;
      t = 0;
    }
    const scene = reduceMotion ? scenes[0] : scenes[sceneIdx];
    const g = (now - start) / 1000;
    kit.taken = [];
    kit.tag = `${String((reduceMotion ? 0 : sceneIdx) + 1).padStart(2, '0')}/${String(scenes.length).padStart(2, '0')}`;
    ctx.globalAlpha = 1;
    ctx.drawImage(paper, 0, 0, width, height);
    const fade = reduceMotion ? 1 : Math.min(clamp01(t / 0.5), 1 - clamp01((t - (scene.end - 1.0)) / 1.0));
    ctx.globalAlpha = fade;
    scene.render(reduceMotion ? scene.still : t, g);
    ctx.globalAlpha = 1;
    if (!reduceMotion) drawIndex();
  };

  // 開発中の確認：URL に #cover=3 のように付けると、その場面から始める
  if (import.meta.env.DEV && typeof window !== 'undefined') {
    const m = location.hash.match(/cover=(\d)/);
    if (m) sceneIdx = Math.min(scenes.length - 1, Math.max(0, Number(m[1]) - 1));
    const at = location.hash.match(/at=([\d.]+)/);
    if (at) cycleStart = performance.now() - Number(at[1]) * 1000;
    const fz = location.hash.match(/freeze=([\d.]+)/);
    if (fz) frozenAt = Number(fz[1]);
    (window as unknown as { __coverEnds?: number[] }).__coverEnds = scenes.map((s) => s.end);
  }
  return { resize, render, drawPaper };
}
