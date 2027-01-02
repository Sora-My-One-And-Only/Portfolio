import { AdditiveBlending, BoxGeometry, type BufferGeometry, Color, Group, type Material, Mesh, Sprite, SpriteMaterial } from 'three';
import { dice } from '../maths';
import { bit, fuse } from '../parts';
import { HALF, POST_X, POST_Y, POSTS } from './gas';
import { type Heaven, heaven } from './heaven';
import { gaslight, heap, type Heap, house, settle } from './house';
import { lamp } from './look';
import { darkPane, litPane } from './panes';
import { road } from './road';
import { type Cloth, halo } from './room';
import { brickwork, cutOf, masonry, painted } from './stone';

export interface Mood extends Heaven {
  /** 窓の明かり：色・明るさ・ともっている割合 */ warm: [hex: string, power: number, share: number];
  /** ガス灯：色・石に届く強さ */ glow: [hex: string, power: number]; /** 道の照り返しの強さ */ gleam?: number;
}
/** 両側に並ぶ家。1 棟ごとに、幅・階数・前後の位置を変える */
function row(into: Heap, side: number, warm: number) {
  for (let z = side < 0 ? 6 : -1, i = side < 0 ? 0 : 20; z > -46; i++) { const w = 5.2 + 2.0 * dice(i, 1), at = HALF + 0.25 * dice(i, 3), far = z - w / 2; settle(house(i, w, 2 + (dice(i, 2) > 0.45 ? 1 : 0), warm), into, one => one.rotateY(-side * Math.PI / 2).translate(side * at, 0, far)); z -= w + 0.04; }
}
/** 雨上がりの、石の街の通り。町並みは、道に映りこむ */
export function street({ sky, disc, warm, glow: [fire, power], gleam = 1 }: Mood, { stones, brick }: Cloth, small: boolean) {
  const all = new Group(), town = heap(), glow = new Color(fire), slab = (w: number, h: number, x: number, tint: string, kind: 'slab' | 'kerb') => town.stone.push(bit(new BoxGeometry(w, h, 60), tint, { at: [x, h / 2, -20] }, 0.6, cutOf(kind)));
  for (const s of [-1, 1]) { row(town, s, warm[2]); slab(2.4, 0.13, s * 4.55, '#6e7278', 'slab'); slab(0.20, 0.16, s * 3.30, '#8d9196', 'kerb'); }
  for (const [s, z] of POSTS) settle(gaslight(), town, one => one.translate(s * POST_X, POST_Y, z));
  const add = (parts: BufferGeometry[], look: Material, shade = false) => { if (!parts.length) return; const one = new Mesh(fuse(parts), look); one.receiveShadow = shade; one.renderOrder = 1; all.add(one); };
  add(town.stone, masonry(stones.stone, glow, power), true); add(town.brick, brickwork(brick, glow, power), true); add(town.paint, painted(glow, power, new Color(sky[2])), true);
  add(town.glass, darkPane(new Color(sky[2]), new Color(sky[1]), glow)); add(town.lit, litPane(new Color(warm[0]), warm[1])); add(town.flame, lamp(fire, 5.2));
  const flares = POSTS.map(([s, z]) => { const one = new Sprite(new SpriteMaterial({ map: halo(), color: glow.clone().multiplyScalar(0.46), blending: AdditiveBlending, depthWrite: false, fog: false })); one.position.set(s * POST_X, 3.42, z); all.add(one); return one; });
  const back = heaven({ sky, disc }), ground = road(stones.sett, { glow, power, gleam }, small); /* 人と剣、家、道、空の順に、手前から描く */ ground.one.renderOrder = 2; all.add(back.one, ground.one);
  return {
    all, reflect: ground.reflect,
    tick(time: number) { back.tick(time); flares.forEach((one, i) => { one.scale.setScalar(2.1 + 0.05 * Math.sin(time * 3.1 + i * 2)); }); },
    drop() { ground.drop(); all.traverse(one => { if (one instanceof Mesh) (one.geometry as BufferGeometry).dispose(); }); },
  };
}
