import { DirectionalLight, FogExp2, Mesh, Scene, Texture, type Material, type PerspectiveCamera, type Vector3Tuple, type WebGLRenderer } from 'three';
import type { Moment } from '../scene/runner';
import { fillAir } from './air';
import { hole, type Gate, type Hole } from './gate';
import { SMALL } from './leaves';
import type { Sheet } from './sheet';
import { skyDome } from './sky';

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
  /** この場所にいる間、1 コマごとに呼ぶもの */
  each: (act: (now: Moment, seconds: number) => void) => void;
  /** 太陽の影を描き直す（影を落とす物を動かしたとき） */
  reshade: () => void;
  /** 力の弱い端末か */
  light: boolean;
}

/** 組み立て終わった場所。明かりの数で質感のプログラムが変わるので、場面（Scene）ごと分ける */
export interface Furnished {
  scene: Scene;
  dome: ReturnType<typeof skyDome>;
  sun: DirectionalLight;
  acts: ((now: Moment, seconds: number) => void)[];
  hole?: Hole;
}

export async function furnish(room: Room, camera: PerspectiveCamera, light: boolean): Promise<Furnished> {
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
  await room.build({ scene, camera, light, each: act => acts.push(act), reshade: () => { sun.shadow.needsUpdate = true; } });
  const door = room.exit && hole(room.exit);
  if (door) { scene.add(door.group); door.group.updateMatrixWorld(true); }
  fillAir(scene);
  return { scene, dome, sun, acts, hole: door };
}

const pause = () => new Promise(done => setTimeout(done, 0));

/** 質感のプログラムを裏で組み立て、絵を 1 枚ずつ GPU へ送っておく（入った瞬間に、まとめて止まらないように） */
export async function warm(renderer: WebGLRenderer, { scene }: Furnished, camera: PerspectiveCamera) {
  const pictures = new Set<Texture>();
  scene.traverse(one => {
    if (one instanceof Mesh) for (const skin of [one.material].flat() as Material[]) for (const value of Object.values(skin)) if (value instanceof Texture && value.image) pictures.add(value);
  });
  for (const one of pictures) { renderer.initTexture(one); await pause(); }
  await renderer.compileAsync(scene, camera);
}
