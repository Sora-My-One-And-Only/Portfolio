import compact from '../../../assets/compact/last/giraffe.pack?url';
import { Group, MathUtils, Matrix4, Mesh, Quaternion, ShaderChunk, Vector2, Vector3, Vector4, type MeshStandardMaterial } from 'three';
import giraffe from '../../../assets/models/last/giraffe.pack?url';
import { letThrough } from '../leaves';
import { isMesh, model, solid } from '../load';

/**
 * キリンの人形。頭と首は 1 枚の皮で、頭の中の座標（左右の目の真ん中が原点、鼻先が +z、上が +y。m）のまま持ち、
 * 首は、頭の付け根から体まで、1 本の曲線に沿って曲げる。数は scripts/scenes/last_giraffe.py とそろえる
 */
const [JOINT, AXIS, LONG] = [new Vector3(0, -0.038, -0.15), new Vector3(0, -0.2756, -0.9613), 1.95];
const [EYE, EAR, TONGUE] = [new Vector3(0.0855, 0, 0), new Vector3(0.078, 0.034, -0.122), new Vector3(0, -0.162, 0.39)];
/** 舌：出し入れする長さ・くちびるの先（ここから反り始める）（m）・鼻すじに沿うまでに反る角度（ラジアン） */
const [SLIDE, LIPS, OVER] = [0.24, 0.445, 2.53];
/** まぶたは、閉じた形で作ってある。この軸のまわりに、この角度だけ回すと、開ききる */
const [LID, OPEN] = [new Vector3(0, Math.sin(Math.PI / 18), -Math.cos(Math.PI / 18)), -Math.PI / 3];
/** 首の曲線の、両端の引っぱり（m）。長さの 3 分の 1 にすると、模様が伸び縮みしない */
const PULL = LONG / 3;

/** 耳の向き：付け根から先へ・内側の向く先。ふだん・ぴんと立てたとき・力を抜いて伏せたとき */
const EARS = ([[[0.80, 0.40, -0.34], [0.30, 0.05, 0.92]], [[0.50, 0.86, -0.04], [0.34, -0.14, 0.93]], [[0.80, -0.06, -0.60], [0.42, -0.50, 0.75]]] as const).map(([way, face]) => {
  const up = new Vector3(...way).normalize(), open = new Vector3(...face), side = new Vector3();
  open.addScaledVector(up, -open.dot(up)).normalize();
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(side.crossVectors(up, open), up, open));
});

export interface Pose {
  /** 下あごの開き（ラジアン）と横ずれ（m）、上くちびるの上がり（m） */
  jaw: number;
  slide: number;
  lip: number;
  /** まぶた（0 で閉じる、1 で開く）・耳（-1 で伏せる、0 でふだん、1 で立てる）・手前の耳だけのひと振り */
  lids: number;
  ears: number;
  flick: number;
  /** 舌の出ぐあいと、鼻先への押しつけぐあい（0〜1） */
  lick: number;
  press: number;
}

const vec = ({ x, y, z }: Vector3) => `vec3(${[x, y, z].map(v => v.toFixed(5)).join(', ')})`;
const BEND = `uniform vec3 bow[4];
const vec3 JOINT = ${vec(JOINT)}, AXIS = ${vec(AXIS)};
vec3 bowAt(float t) { float u = 1.0 - t; return u * u * u * bow[0] + 3.0 * u * t * (u * bow[1] + t * bow[2]) + t * t * t * bow[3]; }
vec3 bowWay(float t) { float u = 1.0 - t; return normalize(u * u * (bow[1] - bow[0]) + 2.0 * u * t * (bow[2] - bow[1]) + t * t * (bow[3] - bow[2])); }
// まっすぐな首の向き（AXIS）を、曲線の向きへ、いちばん短く回す。ねじれない
vec3 swing(vec3 v, vec3 way) { vec3 w = cross(AXIS, way); return v + cross(w, v) + cross(w, cross(w, v)) / (1.0 + dot(AXIS, way)); }`;

type Uniforms = Record<string, { value: unknown }>;
/** 頂点を動かすシェーダーを足した質感にする。glow は、毛やうすい耳を、夕日が透ける色 */
function moved(base: MeshStandardMaterial, name: string, uniforms: Uniforms, { head = '', normal = '', at = '', paint, hair, glow }: { head?: string; normal?: string; at?: string; paint?: [string, string]; hair?: boolean; glow?: string }) {
  const skin = base.clone();
  skin.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${head}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${normal}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${at}`);
    if (paint) shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n${paint[0]}`).replace('#include <map_fragment>', `#include <map_fragment>\n${paint[1]}`);
    // 毛は、うすい板でできている。裏から見ても、毛並みの向きのまま光を受ける
    if (hair) shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'));
    if (glow) shader.fragmentShader = letThrough(shader.fragmentShader, glow);
  };
  skin.customProgramCacheKey = () => `giraffe ${name}`;
  return skin;
}

export async function puppet(lite: boolean) {
  const parts: Record<string, Mesh<Mesh['geometry'], MeshStandardMaterial>> = {};
  (await model(lite ? compact : giraffe)).traverse(one => { if (isMesh(one)) parts[one.name.replace(/_\d+$/, '')] = one; });
  const bow = { value: [JOINT.clone(), JOINT.clone().addScaledVector(AXIS, PULL), new Vector3(), new Vector3()] };
  const [chew, curl] = [{ value: new Vector4() }, { value: new Vector2(1, 0.03) }];
  const bent = { head: BEND, normal: 'float along = dot(position - JOINT, AXIS); vec3 bowed = bowWay(clamp(along / ' + LONG.toFixed(2) + ', 0.0, 1.0)); if (along > 0.0) objectNormal = swing(objectNormal, bowed);', at: `if (along > 0.0) transformed = bowAt(along / ${LONG.toFixed(2)}) + swing(position - JOINT - AXIS * along, bowed);` };
  const { coat, hair } = { coat: parts.head.material, hair: parts.mane.material };
  // 点の色は、色ではなく、あごと上くちびるの動く割合
  const skins = {
    head: moved(coat, 'coat', { bow, chew }, {
      ...bent, head: `${BEND}\nuniform vec4 chew; attribute vec3 weight; varying vec4 vMouth;`,
      at: `vMouth = vec4(position, weight.x); float gape = chew.x * weight.x * smoothstep(0.12, 0.40, position.z); vec2 hung = transformed.yz - vec2(-0.065, -0.045);
transformed.yz = vec2(-0.065, -0.045) + vec2(hung.x * cos(gape) - hung.y * sin(gape), hung.x * sin(gape) + hung.y * cos(gape));
transformed.x += chew.y * weight.x; transformed += vec3(chew.y * 0.25, chew.z, chew.z * 0.5) * weight.y;
${bent.at}`,
      // 上下のくちびるは、ひと続きの皮なので、口を開けると、間がのびる。重みが急に変わる所だけを、口の中の暗い色にする
      paint: ['uniform vec4 chew; varying vec4 vMouth;', `float steep = max(abs(dFdx(vMouth.w)) / max(1e-7, length(dFdx(vMouth.xyz))), abs(dFdy(vMouth.w)) / max(1e-7, length(dFdy(vMouth.xyz))));
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.045, 0.020, 0.022), smoothstep(45.0, 75.0, steep) * smoothstep(0.10, 0.25, vMouth.w) * (1.0 - smoothstep(0.75, 0.90, vMouth.w)) * smoothstep(0.006, 0.02, chew.x));`],
    }),
    mane: moved(hair, 'mane', { bow }, { ...bent, hair: true, glow: 'vec3(0.20, 0.20, 0.17)' }),
    ear: moved(coat, 'ear', {}, { glow: 'vec3(0.10, 0.085, 0.07)' }), lid: coat.clone(), eye: parts.eye.material,
    lash: moved(hair, 'hair', {}, { hair: true, glow: 'vec3(0.14, 0.12, 0.09)' }),
    tongue: moved(parts.tongue.material, 'tongue', { curl }, {
      head: `uniform vec2 curl; const float OVER = ${OVER};`,
      // くちびるを出た所から、上へ反って、そのあとは、鼻すじに沿ってまっすぐ
      normal: 'float beyond = max(0.0, position.z - curl.x), bendy = min(beyond / curl.y, OVER), past = max(0.0, beyond - curl.y * OVER); objectNormal.yz = vec2(objectNormal.y * cos(bendy) + objectNormal.z * sin(bendy), objectNormal.z * cos(bendy) - objectNormal.y * sin(bendy));',
      at: 'transformed.yz = vec2(curl.y * (1.0 - cos(bendy)) + past * sin(OVER), min(position.z, curl.x) + curl.y * sin(bendy) + past * cos(OVER)) + position.y * vec2(cos(bendy), -sin(bendy));',
    }),
  };
  for (const skin of [skins.head, skins.ear, skins.lid]) skin.vertexColors = false;
  // 青い空の映りこみで、毛が紫がかるのを抑える
  for (const skin of [skins.mane, skins.lash]) [skin.roughness, skin.envMapIntensity] = [1, 0.7];

  const root = new Group();
  const made = (name: string, skin: MeshStandardMaterial) => {
    const shape = solid(parts[name]);
    if (!skin.vertexColors && shape.hasAttribute('color')) shape.setAttribute('weight', shape.getAttribute('color')).deleteAttribute('color');
    const one = new Mesh(shape, skin);
    one.receiveShadow = true;
    one.frustumCulled = false;
    return one;
  };
  const tongue = new Group().add(made('tongue', skins.tongue));
  root.add(made('head', skins.head), made('mane', skins.mane), tongue);
  // 耳・目・まぶたは、左を作って、右へ写す
  const sides = [1, -1].map(face => {
    const [half, ear, eye, lid] = [new Group(), new Group(), new Group(), new Group()];
    half.scale.x = face;
    ear.position.copy(EAR);
    ear.add(made('ear', skins.ear), made('earhair', skins.lash));
    eye.position.copy(EYE);
    eye.add(made('eye', skins.eye));
    lid.position.copy(EYE);
    lid.add(made('lid', skins.lid), made('lash', skins.lash));
    root.add(half.add(ear, eye, lid));
    return { face, ear, eye, lid };
  });

  const [spot, way, turn] = [new Vector3(), new Vector3(), new Quaternion()];
  /** 首の先（体の側）を、世界の中の base に置く。out は、そこでの、頭から体への向き */
  function reach(base: Vector3, out: Vector3) {
    root.updateMatrixWorld(true);
    bow.value[3].copy(root.worldToLocal(spot.copy(base)));
    way.copy(out).applyQuaternion(turn.copy(root.quaternion).invert());
    bow.value[2].copy(bow.value[3]).addScaledVector(way, -PULL);
  }
  /** 顔を動かす。look は、見ている先（世界の中の場所） */
  function pose({ jaw, slide, lip, lids, ears, flick, lick, press }: Pose, look: Vector3) {
    chew.value.set(jaw, slide, lip, 0);
    tongue.visible = lick > 0.01;
    tongue.position.copy(TONGUE).z += SLIDE * (lick - 1);
    curl.value.set(LIPS - tongue.position.z, MathUtils.lerp(0.055, 0.030, press));
    root.updateMatrixWorld(true);
    root.worldToLocal(spot.copy(look));
    for (const { face, ear, eye, lid } of sides) {
      way.set(spot.x * face - EYE.x, spot.y - EYE.y, spot.z - EYE.z).normalize();
      eye.rotation.set(0, MathUtils.clamp(-Math.atan2(way.z, Math.max(0.2, way.x)), -0.5, 0.3), MathUtils.clamp(Math.asin(way.y), -0.32, 0.32), 'YZX');
      lid.quaternion.setFromAxisAngle(LID, OPEN * lids);
      ear.quaternion.slerpQuaternions(EARS[0], EARS[ears > 0 ? 1 : 2], Math.min(1, Math.abs(ears)));
      if (face > 0) ear.rotateX(flick);
    }
  }
  return { root, reach, pose };
}
