import { DirectionalLight, FogExp2, HalfFloatType, Light, Mesh, Object3D, PointLight, Scene, Texture, WebGLRenderTarget, type LightShadow, type Material, type PerspectiveCamera, type Vector3Tuple, type WebGLRenderer } from 'three';
import { rest } from '../rest';
import type { Moment } from '../scene/runner';
import { fillAir } from './air';
import { hole, type Gate, type Hole } from './gate';
import { SMALL } from './leaves';
import { settled } from './practice';
import type { Sheet } from './sheet';
import { skyDome } from './sky';
import { studio, type Panel } from './studio';

/** 1 つの場所。はじめて要るとき（か、手の空いたとき）に、組み立てる */
export interface Room {
  /** 太陽が影を落とす範囲の真ん中と、半分の幅。書かなければ、太陽は影を落とさない */
  shadow?: { around: Vector3Tuple; reach: number };
  /** 画面に浮かべる印の、世界の中の場所。data-pin="名前" の要素に、--pin として渡す */
  pins?: Record<string, Vector3Tuple>;
  /** 画面の要素を貼る、世界の中の板。data-sheet="名前" の要素に、--sheet として渡す */
  sheets?: Record<string, Sheet>;
  /** 次の場所へ抜ける穴と、前の場所から入ってくる穴（gate.ts）。ひと続きに通りぬけられるので、幕をはさまない */
  exit?: Gate;
  entry?: Gate;
  build: (stage: Stage) => Promise<void>;
}

export interface Stage {
  scene: Scene;
  camera: PerspectiveCamera;
  /** 空の丸天井。空に浮かべる物が、雲の場所を知るために見る */
  dome: ReturnType<typeof skyDome>;
  /** この場所にいる間、1 コマごとに呼ぶもの */
  each: (act: (now: Moment, seconds: number) => void) => void;
  /** 太陽の影を描き直す（影を落とす物を動かしたとき） */
  reshade: () => void;
  /** 力の弱い端末か */
  light: boolean;
  /** 手前の物だけに映りこませる部屋（studio.ts）。材料の envMap に渡す。空の丸天井だけを映すと、屋根の下の物は、どこを向いても同じ明るさで、塗りも金属も見分けがつかない */
  mirror: (wall: string, panels: Panel[]) => Promise<Texture>;
}

/** 組み立て終わった場所。明かりの数で質感のプログラムが変わるので、場面（Scene）ごと分ける */
export interface Furnished {
  scene: Scene;
  dome: ReturnType<typeof skyDome>;
  sun: DirectionalLight;
  acts: ((now: Moment, seconds: number) => void)[];
  hole?: Hole;
}

const shows = (one: Object3D | null): boolean => !one || (one.visible && shows(one.parent));

/** 明かりの数が変わると、質感のプログラムが全部作り直しになり、画面が止まる。物と一緒に隠れる明かりは場面の根もとへ移し、隠れている間は、光を 0 にするだけにする */
function settle(scene: Scene) {
  const lamps: PointLight[] = [];
  scene.traverse(one => { if (one instanceof PointLight && one.parent !== scene) lamps.push(one); });
  const kept = lamps.map(lamp => {
    const stand = new Object3D();
    stand.position.copy(lamp.position);
    lamp.parent!.add(stand);
    scene.add(lamp);
    return { lamp, stand, power: lamp.intensity, lit: true };
  });
  return () => {
    for (const one of kept) {
      const lit = shows(one.stand);
      if (lit !== one.lit) {
        if (lit) one.lamp.intensity = one.power; else one.power = one.lamp.intensity;
        one.lit = lit;
      }
      if (!lit) { one.lamp.intensity = 0; continue; }
      one.stand.updateWorldMatrix(true, false);
      one.lamp.position.setFromMatrixPosition(one.stand.matrixWorld);
    }
  };
}

export async function furnish(room: Room, camera: PerspectiveCamera, light: boolean, renderer: WebGLRenderer): Promise<Furnished> {
  const scene = new Scene();
  scene.fog = new FogExp2(0, 0.01);
  const [dome, sun] = [skyDome(), new DirectionalLight('#fff', 0)];
  const acts: Furnished['acts'] = [];
  scene.add(dome, sun, sun.target);
  sun.shadow.autoUpdate = false;
  if (room.shadow) {
    const { around, reach } = room.shadow;
    sun.target.position.set(...around);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(light ? 2048 : 4096);
    Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.5, far: reach * 4.5 });
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.035;
    sun.shadow.radius = 2.2;
    sun.shadow.camera.layers.enable(SMALL);
  }
  const mirror: Stage['mirror'] = async (wall, panels) => (await studio(renderer, wall, panels)).texture;
  await room.build({ scene, camera, dome, light, mirror, each: act => acts.push(act), reshade: () => { sun.shadow.needsUpdate = true; } });
  acts.push(settle(scene));
  const door = room.exit && hole(room.exit);
  if (door) { scene.add(door.group); door.group.updateMatrixWorld(true); }
  fillAir(scene);
  return { scene, dome, sun, acts, hole: door };
}

/** 下見のときだけ使う層。ふつうのカメラには写らない */
const REHEARSAL = 30;
const BATCH = 40;

/** 物を少しずつ、小さな画布に描いてみる。形の送りこみと、影の描き手の組み立ては、はじめて描いたときに起きるので、入る前に済ませておく。時間のかかる、はじめて見る質感だけは 1 つずつ描き、残りはまとめる */
async function rehearse(renderer: WebGLRenderer, scene: Scene, camera: PerspectiveCamera, target: WebGLRenderTarget) {
  const probe = camera.clone();
  probe.layers.set(REHEARSAL);
  const [first, others]: Object3D[][] = [[], []], lamps: (Light & { shadow?: LightShadow })[] = [], met = new Set<unknown>();
  scene.traverse(one => {
    if (one instanceof Light) lamps.push(one);
    else if ('material' in one) { (met.has(one.material) ? others : first).push(one); met.add(one.material); }
  });
  const batches = [...first.map(one => [one]), ...Array.from({ length: Math.ceil(others.length / BATCH) }, (_, i) => others.slice(i * BATCH, (i + 1) * BATCH))];
  for (const lamp of lamps) lamp.layers.enable(REHEARSAL);
  let since = performance.now();
  for (const batch of batches) {
    const culled = batch.filter(one => one.frustumCulled);
    for (const one of culled) one.frustumCulled = false;
    for (const one of batch) one.layers.enable(REHEARSAL);
    for (const { shadow } of lamps) if (shadow) shadow.needsUpdate = true;
    const before = renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    renderer.render(scene, probe);
    renderer.setRenderTarget(before);
    for (const one of batch) one.layers.disable(REHEARSAL);
    for (const one of culled) one.frustumCulled = true;
    if (performance.now() - since > 5) { await rest(); since = performance.now(); }
  }
  // 影は、入ったときに、全部の物で描き直す
  for (const lamp of lamps) { lamp.layers.disable(REHEARSAL); if (lamp.shadow) lamp.shadow.needsUpdate = true; }
}

/** 質感のプログラムを裏で組み立て、絵と形を少しずつ GPU へ送っておく（入った瞬間に、まとめて止まらないように） */
export async function warm(renderer: WebGLRenderer, { scene }: Furnished, camera: PerspectiveCamera) {
  const pictures = new Set<Texture>();
  scene.traverse(one => {
    if (one instanceof Mesh) for (const skin of [one.material].flat() as Material[]) for (const value of Object.values(skin)) if (value instanceof Texture && value.image) pictures.add(value);
  });
  for (const one of pictures) { renderer.initTexture(one); await rest(); }
  // 描く先が画面か、仕上げ前の絵かで、別のプログラムになる。実際に描くのと同じ種類の先を選んでから頼む
  const [target, before] = [new WebGLRenderTarget(4, 4, { type: HalfFloatType }), renderer.getRenderTarget()];
  renderer.setRenderTarget(target);
  renderer.compile(scene, camera);
  renderer.setRenderTarget(before);
  await settled(renderer);
  await rehearse(renderer, scene, camera, target);
  target.dispose();
}
