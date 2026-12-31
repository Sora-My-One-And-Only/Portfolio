import { Group, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Mesh, OrthographicCamera, PerspectiveCamera, PlaneGeometry, type Scene, type WebGLRenderer, WebGLRenderTarget } from 'three';
import { aim } from '../aim';
import type { glow } from '../glow';
import { bit } from '../parts';
import { print } from '../print';
import { discard } from './carts';
import type { Looks } from './looks';
import { MOODS } from './moods';
import { GRID } from './photos';
import { SNAPS } from './poses';
import type { Rooms } from './rooms';
import { PANE, ROD } from './tones';

const [WIDE, HIGH] = [348, 300];
interface Tools { renderer: WebGLRenderer; scene: Scene; set: Rooms; looks: Looks; finish: ReturnType<typeof glow> }

/** 色紙の前で撮った、彼女の写真 5 枚（4 枚は履歴の章に、1 枚は自撮りに使う）。1 枚の絵に並べて、1 度だけ描く */
export function snapshots({ renderer, scene, set, looks, finish }: Tools) {
  const [w, h] = [WIDE * GRID[0], HIGH * GRID[1]], raw = new WebGLRenderTarget(w, h, { samples: 4, type: HalfFloatType }), out = new WebGLRenderTarget(w, h, { generateMipmaps: true, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, depthBuffer: false }), booth = new Group(), eye = new PerspectiveCamera(), light = set.nothing(MOODS.booth); scene.add(booth); scene.environmentIntensity = light.env;
  SNAPS.forEach(({ ground, turn, pose, hold, zoom, y }, i) => {
    const paper = new Mesh(bit(new PlaneGeometry(4, 4), ground, { at: [0, 1, -0.62] }, 0.05), looks.paint); paper.receiveShadow = true; booth.add(paper); set.act({ at: [i === 4 ? 0.20 : 0, 0, 0], turn, pose, hold }, booth, 0.6, 1); set.arrow.position.set(-0.42, 1.02, -0.18); set.arrow.rotation.set(0, 0.22, 0.10); if (i === 4) booth.add(set.arrow); set.arrow.visible = i === 4;
    aim(eye, { mid: [0, y, 0], tall: 1.26 / zoom, wide: 0.6, far: 4.4, eye: 1.05 }, { x: 0, y: 0, w: WIDE, h: HIGH }, WIDE, HIGH); const [x, up] = [i % GRID[0] * WIDE, i < GRID[0] ? HIGH : 0]; raw.viewport.set(x, up, WIDE, HIGH); raw.scissor.set(x, up, WIDE, HIGH); raw.scissorTest = true; renderer.setRenderTarget(raw); renderer.render(scene, eye); paper.visible = false;
  });
  set.arrow.removeFromParent(); set.me.all.removeFromParent(); discard(booth); finish.size(w, h); finish.draw(renderer, raw.texture, out, { amount: 0.03 }); raw.dispose(); let urls: string[] | null = null;
  return {
    texture: out.texture,
    /** 画面の部品に貼るための、1 枚ずつの絵（縦に長い画面で使う。使うときに、はじめて取り出す） */
    urls() { if (urls) return urls; const data = new Uint8Array(w * h * 4), board = Object.assign(document.createElement('canvas'), { width: WIDE, height: HIGH }), pen = board.getContext('2d')!, paper = new ImageData(WIDE, HIGH); renderer.readRenderTargetPixels(out, 0, 0, w, h, data); return (urls = SNAPS.map((_, i) => { const [x, up] = [i % GRID[0] * WIDE, i < GRID[0] ? HIGH : 0]; for (let r = 0; r < HIGH; r++) paper.data.set(data.subarray(((up + HIGH - 1 - r) * w + x) * 4, ((up + HIGH - 1 - r) * w + x + WIDE) * 4), r * WIDE * 4); for (let k = 3; k < paper.data.length; k += 4) paper.data[k] = 255; pen.putImageData(paper, 0, 0); return board.toDataURL('image/jpeg', 0.9); })); },
    drop() { out.dispose(); },
  };
}

/** ページの切り替えに使う、閉めたカーテンの片側（左）。部屋のカーテンを、そのまま 1 度だけ写す。右の端の LACE の分は、向こうの透けるレース（lib/miside/cover.ts の LACE とそろえる） */
export function drape({ renderer, scene, set }: Tools) {
  const light = set.nothing(MOODS.booth), eye = new OrthographicCamera(PANE.x - 1.665, PANE.x + 0.093, ROD.y - 0.035, ROD.y - 1.90, 0.1, 20); eye.position.set(0, 0, 6); eye.updateProjectionMatrix(); eye.updateMatrixWorld(true); scene.environmentIntensity = light.env; set.veil(true); const art = print(renderer, scene, eye, 886, 940); set.veil(false); return art;
}
