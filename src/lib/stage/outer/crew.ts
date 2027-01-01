import { BufferGeometry, DataTexture, DoubleSide, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, SRGBColorSpace, Vector4, type Texture } from 'three';
import banjo from '../../../assets/models/outer/banjo.pack?url';
import drums from '../../../assets/models/outer/drums.pack?url';
import flute from '../../../assets/models/outer/flute.pack?url';
import harmonica from '../../../assets/models/outer/harmonica.pack?url';
import piano from '../../../assets/models/outer/piano.pack?url';
import whistle from '../../../assets/models/outer/whistle.pack?url';
import { calm, keepDrawing } from '../egg';
import { isMesh, model, solid } from '../load';
import { bask, glow, type Glow } from './hearth';

const SOURCES = { whistle, drums, banjo, flute, harmonica, piano };
export type Member = keyof typeof SOURCES;
export const CREW = Object.keys(SOURCES) as Member[];

/**
 * うなずき（pose.x）・首のかしげ（pose.y）・耳のそり（pose.z）と、太鼓を打つ右手と左手の上げ下げ（hands）。
 * 人形は 1 つの形なので、首（高さ 0.95）から上の点だけを、なめらかに回す。背中の荷の針金は、動かさない
 */
const BEND = {
  head: `uniform vec4 pose, hands;
float neck(vec3 p) { return smoothstep(0.84, 1.06, p.y) * smoothstep(-0.44, -0.24, p.z); }
vec3 turn(vec3 p, vec2 a) { vec2 s = sin(a), c = cos(a); p = vec3(p.x, p.y * c.x - p.z * s.x, p.y * s.x + p.z * c.x); return vec3(p.x * c.y - p.y * s.y, p.x * s.y + p.y * c.y, p.z); }`,
  normal: 'objectNormal = turn(objectNormal, pose.xy * neck(position));',
  place: `{ vec3 o = position; float ear = smoothstep(1.46, 2.15, o.y) * step(-0.44, o.z);
    transformed.z -= pose.z * ear * ear * 0.55; transformed.y -= abs(pose.z) * ear * 0.10;
    float beat = smoothstep(0.24, 0.50, o.z) * smoothstep(0.605, 0.70, o.y) * smoothstep(1.02, 0.94, o.y);
    transformed.y += beat * (o.x > 0.0 ? hands.x : hands.y);
    transformed = turn(transformed - vec3(0.0, 0.95, 0.0), pose.xy * neck(o)) + vec3(0.0, 0.95, 0.0); }`,
};

let blank: DataTexture | undefined;
/** 人形が届くまでの、1 画素の絵。絵のある質感のプログラムを、先に組み立てておくため */
function plain() {
  if (blank) return blank;
  blank = new DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1);
  blank.needsUpdate = true;
  return blank;
}

export interface Traveller {
  body: Group;
  doll: Mesh;
  fire: Glow;
  /** 前へのうなずき・横へのかしげ・耳のそり（ラジアン） */
  pose: Vector4;
  /** 右手と左手の高さ */
  hands: Vector4;
}

/** 旅人 1 人。形と絵は、景色を見せたあとに、裏で読みこむ（開くのを待たせないため）。質感のプログラムだけは、先に組み立てておく */
export function traveller(who: Member, soon: Promise<unknown>): Traveller {
  const [pose, hands, fire, body] = [new Vector4(), new Vector4(), glow(3.4), new Group()];
  // 三角 1 枚の、見えないほど小さな形で待つ
  const wait = new BufferGeometry();
  for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2]] as const) wait.setAttribute(name, new Float32BufferAttribute(new Float32Array(3 * size), size));
  // お礼の章では、爆発の光の幕（nova.ts、順番 30）より手前に描く（camps.ts）ので、透ける物として扱う
  const skin = bask(new MeshStandardMaterial({ side: DoubleSide, transparent: true, roughness: 1, metalness: 1, map: plain(), normalMap: plain(), roughnessMap: plain(), metalnessMap: plain() }), fire, 'traveller', { ...BEND, uniforms: { pose: { value: pose }, hands: { value: hands } } });
  const doll = new Mesh(wait, skin);
  doll.frustumCulled = false;
  body.add(doll);
  void soon.then(() => model(SOURCES[who])).then(made => {
    made.traverse(one => {
      if (!isMesh(one)) return;
      const { map, normalMap, roughnessMap, metalnessMap } = one.material;
      if (map) map.colorSpace = SRGBColorSpace;
      Object.assign(skin, { map, normalMap, roughnessMap, metalnessMap } satisfies Record<string, Texture | null>);
      doll.geometry = solid(one);
    });
    // 舞台の準備が早いと、旅人が届く前に静止画の描画が終わる。届いた姿をもう一度映す。
    if (calm) keepDrawing();
  }).catch(error => console.warn(error));
  return { body, doll, fire, pose, hands };
}
