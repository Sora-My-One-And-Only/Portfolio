import { WebGLRenderer } from 'three';
import type { HifiWord } from '../../../content/world-words/hifi';
import { beatAt, inTime } from '../../hifi/beat';
import { slam } from '../../hifi/cover';
import { type Egg, HOLDS, onTouch, say, WIDE } from '../../hifi/link';
import { apart, RISE, SLASH_MS, torn } from '../../hifi/slash';
import type { Staged } from '../../scene/runner';
import { journey, rest } from '../journey';
import { clamp } from '../maths';
import { plays, type Turn } from '../plays';
import { prepared } from '../send';
import { clear, count, LAST, leaves, meet, settle, shape, type Leaf } from './cells';
import { coverRooms } from './cover-room';
import type { Ground } from './ground';
import { kit } from './kit';
import type { Pt } from './page';
import { pageRooms } from './page-rooms';
import { showRooms } from './show-rooms';

/** 章が縦に流れる版面での、画布の高さ（窓の高さとの割合）。world-hifi.css と、必ずそろえる */
const ROOM = 1.42;
/** コーヒー機が、差し出すたびに替える、ひとこと */
const CUPS: HifiWord[] = ['coffee1', 'coffee2', 'coffee3'];
/** 彩蛋ごとの、長さ・ひとこと・動きを減らす設定のときに見せる形・ある章 */
const PLAYS: Record<Egg, Turn<HifiWord>> = {
  player: { long: 9.3, lines: [['player', 0.8, 3.4]], still: [2.6, 4.2], chapter: 0 }, coffee: { long: 3.6, lines: [['coffee1', 0.3, 3.1]], still: [1.2, 3.2], chapter: 1 }, sweep: { long: 5.0, lines: [['sweep', 1.6, 4.2]], still: [2.0, 3.0], chapter: 2 },
  deck: { long: 5.0, lines: [['deck', 1.0, 3.8]], still: [0.9, 3.0], chapter: 3 }, badge: { long: 5.6, lines: [['badge', 2.9, 5.3]], still: [2.0, 3.4], chapter: 4 }, wave: { long: 4.6, lines: [['wave', 0.5, 3.2]], still: [1.0, 2.8], chapter: 5 },
};
/** 専用ページのうしろの紙 */
const DESK: Ground = { a: '#fffdf4', b: '#ffd029', from: [0.45, 0.9], to: [1.12, -0.25] };
/** 帯が窓をふさぎきるまでは、前のページの絵のまま待つ */
function patient(still: () => number | null) { let last = still(); return () => { if (!slam.falling()) last = still(); return last; }; }
const box = (x: number, y: number, w: number, h: number): Pt[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

/** Hi-Fi RUSH の世界：立体を、墨の線と網点で描いた漫画。1 章が 1 ページで、格子の中の場面も、ページのめくれ方も、同じ 1 つの拍に乗る */
export const HIFI_COMIC: Staged = {
  run: (canvas, still, ...others) => journey([canvas, patient(still), ...others], { pixels: [2_700_000, 1_300_000], chase: Infinity }, async ({ calm, small, gone }) => {
    const renderer = new WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' }); renderer.debug.checkShaderErrors = import.meta.env.DEV; renderer.autoClear = false;
    const wide = matchMedia(WIDE), root = canvas.closest<HTMLElement>('.world')!, list = { ...PLAYS, coffee: { ...PLAYS.coffee } }; let cup = -1;
    const pour = onTouch((egg, event) => { if (egg === 'coffee' && event === 'press' && acts.at('coffee') < 0) { cup = (cup + 1) % CUPS.length; list.coffee.lines = [[CUPS[cup], 0.3, 3.1]]; } }), acts = plays(list, onTouch, say, calm), k = kit(renderer, calm, small, acts), { pg } = k; await rest();
    const cover = await coverRooms(k); await rest(); const inner = pageRooms(k); await rest(); const show = await showRooms(k), paint = { ...cover.paint, ...inner.paint, ...show.paint }; await rest();
    let [W, H, scale, on, top, desk, begun, mark] = [4, 4, 1, -1, -1, '', 0, null as Element | null], pages: Leaf[] = [], cut: ReturnType<typeof torn> | null = null, [was, rush, aligned] = [0, 0, 0];
    /** その場で入れ替える版面か。そうでなければ、章は縦に流れ、画布もページと一緒に流れる */
    const pinned = () => HOLDS && !calm && wide.matches, flow = (yes: boolean) => { if (canvas.hasAttribute('data-flow') !== yes) { canvas.toggleAttribute('data-flow', yes); canvas.style.transform = ''; top = -1; } };
    /** 章 1 つの、着いている格子を、順に描く */
    function draw(leaf: Leaf, near?: [number, number]) {
      for (const cell of leaf.cells) { const got = shape(cell, k.now.clock, scale, leaf.up, pg.unit, calm); if (!got || (near && (got.f.y > near[1] || got.f.y + got.f.h < near[0]))) continue; paint[cell.name]?.(got.p, got.f, leaf); }
      if (leaf.places.has('road')) inner.sweep(leaf);
    }
    const lay = (i: number, yes: boolean) => pages.forEach((leaf, j) => { const want = i < 0 ? yes : j === i; if (leaf.el.hasAttribute('data-on') !== want) leaf.el.toggleAttribute('data-on', want); });
    /** 見えない押す所を、場面の中の物に合わせる。base は、画布の上の端の、置き場所の中での高さ（px） */
    function pin(base: number, chapter: (egg: Egg) => boolean) {
      for (const el of root.querySelectorAll<HTMLElement>('[data-spot]')) { const egg = el.dataset.spot as Egg, one = chapter(egg) ? k.spots.get(egg) : undefined, r = one ? Math.max(24, one.r / scale) : 0, on_ = !!one && one.y > 30 * scale && one.y < H * scale && one.x > -r && one.x < W * scale + r; if (el.hasAttribute('data-away') === on_) el.toggleAttribute('data-away', !on_); if (one && on_) { el.style.transform = `translate(${(one.x / scale - r).toFixed(1)}px, ${(one.y / scale - r + base).toFixed(1)}px)`; el.style.width = el.style.height = `${(r * 2).toFixed(0)}px`; } }
    }
    const mouth = (up: number) => (egg: Egg) => { const one = k.mouths.get(egg) ?? { x: 0, y: 0 }; return { x: one.x / scale, y: one.y / scale + up }; };
    /** 組み立てだけを裏で済ませ、そのあと小さく 1 度ずつ描いて、形を送っておく */
    const fake = { getBoundingClientRect: () => ({ left: 0, top: 0, width: 96, height: 60 }), hasAttribute: () => false } as unknown as HTMLElement, dummy: Leaf = { el: document.createElement('div'), stage: fake, cells: [], pops: [], places: new Map(['hero', 'mob', 'singer', 'stage', 'stalls', 'road'].map(name => [name, fake])), scale: 1, up: 0 }, tiny = { x: 0, y: 0, w: 96, h: 60, hit: 0 };
    const once = (name: string) => { pg.begin(DESK, 0); if (name === 'sweep') inner.sweep(dummy); else paint[name](box(0, 0, 96, 60), tiny, dummy); pg.end(); }, names = [...Object.keys(paint), 'sweep'];
    pg.size(96, 60, 1); Object.assign(k.now, { beat: 0.1, time: 0.1, clock: 1 }); if (!gone()) await prepared(renderer, () => names.forEach(once)); for (const name of names) { if (gone()) break; once(name); await rest(); } if (!gone()) { pg.begin(DESK, 0); pg.keep(); pg.half(box(0, 0, 96, 60), [0, 0], 0); pg.end(); } flow(!pinned());

    return {
      // 重い端末では画素が減っていくが、墨の線がぎざぎざの塊に見え始める手前で止める
      sized(w, h, got) { const by = Math.max(got, 0.7 * Math.min(1.6, devicePixelRatio || 1, Math.sqrt((small ? 1_300_000 : 2_700_000) / (w * h)))); [W, H, scale] = [w, h, by]; pg.size(Math.round(w * by), Math.round(h * by), Math.max(10, Math.min(w, innerHeight * 1.72) / 100) * by); desk = ''; cut?.drop(); cut = null; },
      draw({ p, dt, time, main }) {
        const clock = performance.now(), size = `${W}x${H}`; Object.assign(k.now, { beat: beatAt(clock), time, dt, clock });
        if (!main) { flow(false); if (desk !== size) { desk = size; pg.begin(DESK, 0); pg.end(); } acts.tick(dt, -9, false, () => ({ x: 0, y: 0 })); on = -1; mark = null; cut?.drop(); cut = null; pin(0, () => false); return; }
        desk = ''; const end = document.getElementById('ending'); if (end !== mark) { if (!end) return; mark = end; pages = leaves(root); on = -1; } const held = pinned(); flow(!held); if (canvas.clientHeight !== H) return; /* 画布の大きさが替わったら、次のコマで、測り直してから描く */
        if (clock - aligned > 700) { aligned = clock; inTime(); } for (const leaf of pages) leaf.scale = scale;
        if (held) {
          const goal = clamp(Math.round(p), 0, LAST), speed = Math.abs(p - was) / Math.max(0.004, dt); was = p; for (const leaf of pages) leaf.up = 0;
          // はじめは、格子が順に打ちこまれる。ほかのページから戻ったときと、入口から来たときは、はじめから並んでいる
          if (on < 0) { on = goal; const calmly = slam.coming() || !!document.querySelector('.world-passage'); pages.forEach(clear); count(pages[on], clock, calmly ? undefined : 220); lay(on, true); aligned = 0; }
          pg.begin(null, k.now.beat);
          // 章が替わる：いまの 1 枚を取っておき、斜めに斬って、上下へ飛ばす。一気に遠くへ流れている間は、落ち着くまで待つ
          if (!cut && goal !== on && Math.abs(p - on) > 0.52) { rush = speed > 2.6 ? rush + dt : 9; if (rush > 0.45) { draw(pages[on]); pg.end(); pg.keep(); cut = torn(root, pages[on].el); begun = clock; clear(pages[on]); on = goal; count(pages[on], clock, 250); lay(on, true); acts.tick(dt, -9, true, () => ({ x: 0, y: 0 })); rush = 0; aligned = clock - 500; pg.begin(null, k.now.beat); } } else if (!cut) rush = 0;
          k.spots.clear(); draw(pages[on]); settle(pages[on], clock); pg.free();
          if (cut) { const t = clock - begun, [w, h] = [pg.wide, pg.high], { x, y, turn } = apart(t), [low, high] = [h / 2 + h * RISE / 2, h / 2 - h * RISE / 2]; if (t >= SLASH_MS) { cut.drop(); cut = null; } else { cut.move(t); pg.half([[0, 0], [w, 0], [w, high], [0, low]], [-x * w, -y * h], -turn); pg.half([[0, low], [w, high], [w, h], [0, h]], [x * w, y * h], turn); } }
          pg.end(); acts.tick(dt, on, true, mouth(0)); pin(0, egg => list[egg].chapter === on && !cut);
        } else {
          cut?.drop(); cut = null; const base = root.getBoundingClientRect().top, y = -base, V = innerHeight, most = Math.max(0, root.offsetHeight - H); if (on !== -2) { on = -2; const calmly = slam.coming() || !!document.querySelector('.world-passage'); if (!calmly) pages.forEach(clear); else pages.forEach(leaf => count(leaf, clock)); lay(-1, true); aligned = 0; }
          // 窓が、描いてある範囲の端に近づいたら、進む先を広めに取って、画布を置き直す
          if (top < 0 || y < top + (top > 0 ? 0.05 * V : -1) || y + V > top + H - (top < most ? 0.05 * V : -1)) { const down = top < 0 || y + V > top + H - 0.05 * V; top = Math.round(clamp(y - (down ? 0.07 : ROOM - 1.07) * V, 0, most)); canvas.style.transform = `translate3d(0, ${top}px, 0)`; }
          const up = base + top, near: [number, number] = [(y - top - V * 0.12) * scale, (y - top + V * 1.12) * scale]; pg.begin(null, k.now.beat); k.spots.clear(); for (const leaf of pages) { const edge = leaf.el.getBoundingClientRect(); if (edge.bottom < -V * 0.2 || edge.top > V * 1.2) continue; leaf.up = up; meet(leaf, clock, V, calm); draw(leaf, near); settle(leaf, clock); } pg.free(); pg.end();
          const middle = pages.reduce((best, leaf, i) => { const r = leaf.el.getBoundingClientRect(); return r.top <= V * 0.5 && r.bottom > V * 0.5 ? i : best; }, 0); acts.tick(dt, middle, true, mouth(up)); pin(top, () => true);
        }
      },
      drop() { pour(); acts.stop(); cut?.drop(); cover.drop(); inner.drop(); show.drop(); k.drop(); renderer.dispose(); renderer.forceContextLoss(); },
    };
  }),
};
