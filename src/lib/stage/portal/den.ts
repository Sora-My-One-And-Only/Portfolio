import { compactGraphics } from '../../graphics';
import smallMural from '../../../assets/compact/portal/mural.webp';
import {
  BufferAttribute, BufferGeometry, Color, DoubleSide, Group, InstancedMesh, LinearFilter, MathUtils, Matrix4, Mesh, MeshStandardMaterial, PointLight, Vector3, type Object3D, type Vector3Tuple,
} from 'three';
import burrow from '../../../assets/models/portal/den.pack?url';
import backing from '../../../assets/models/portal/flap.pack?url';
import mural from '../../../assets/scenes/portal/mural.webp';
import running from '../../../assets/scenes/portal/runner.webp';
import { soundFX } from '../../sound';
import { calm, isPointed, keepDrawing, poked, tell } from '../egg';
import { flame } from '../flame';
import { wind } from '../leaves';
import { isMesh, model, tiled } from '../load';
import { cloudy } from '../noise';
import type { Room, Stage } from '../room';
import type { Mood } from '../stage';
import { THICK, TILE, tile } from './panels';

const { damp, degToRad, lerp, smoothstep } = MathUtils;
/** 入り口の、床の真ん中と、隠れ家の幅・高さ・奥行き（m）。壁のパネル 2 枚 × 2 枚分が、開き戸になる */
const AT: Vector3Tuple = [0, 0, -12];
const [WIDE, HIGH, DEEP] = [2.4, 2.4, 1.3];
/** ろうそくの先と、つるした明かり（入り口から。scripts/scenes/make_den.py と同じ） */
const CANDLES: Vector3Tuple[] = [[-0.95, 0.510, -0.99], [-0.85, 0.560, -1.12], [-0.62, 0.135, -0.24], [0.86, 0.175, -0.42]];
const LAMP: Vector3Tuple = [-0.30, 1.98, -0.66];
/** 開き戸の角度（度）。左は閉まっていて、右だけ、いつも少し開いている */
const REST = [0, 40], OPEN = [96, 88];

/** のぞきこんでいる深さ（0〜1）。カメラの道（world.ts）と、手に持った道具が見る */
export const LEAN = { value: 0 };
const spot = new Vector3();
/** 戸を開けている間、カメラを入り口の前まで寄せる。縦長の画面では、横が切れないよう、少し手前で止める */
export const lean: Mood['steer'] = (now, _, eye, aim) => {
  if (!LEAN.value) return;
  eye.lerp(spot.set(0.1, 1.5, lerp(-6.9, -8.6, smoothstep(now.aspect, 0.55, 1.5))), LEAN.value);
  aim.lerp(spot.set(0, 1.2, -13), LEAN.value);
};

export const PINS: NonNullable<Room['pins']> = { den: [AT[0], HIGH / 2, AT[2]] };

/** 絵とモデルを読みこむ */
export const dig = () => Promise.all([model(burrow), model(backing), tiled(compactGraphics() ? smallMural : mural, true), tiled(running, true)] as const);

/** 壁の中は、入り口から奥へ行くほど、外の光が届かない */
function cave(skin: MeshStandardMaterial, day: { value: number }, name: string) {
  const before = skin.onBeforeCompile;
  skin.onBeforeCompile = (shader, renderer) => {
    before.call(skin, shader, renderer);
    shader.uniforms.caveDay = day;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying float vDeep;')
      .replace('#include <fog_vertex>', '#include <fog_vertex>\n  vDeep = (modelMatrix * vec4(transformed, 1.0)).z;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vDeep; uniform float caveDay;')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n  float cDay = caveDay * mix(0.10, 0.50, smoothstep(-13.2, -12.0, vDeep)); reflectedLight.indirectDiffuse *= cDay; reflectedLight.indirectSpecular *= cDay;');
  };
  skin.customProgramCacheKey = () => `cave ${name}`;
}

/** 左の壁・正面・右の壁・天井。壁の絵は、3 面をひと続きに開いた帯（strip、m）に貼る */
function hollow(skin: MeshStandardMaterial) {
  const [front, back] = [AT[2] - 0.06, AT[2] - 0.06 - DEEP], x = WIDE / 2;
  const faces: [Vector3Tuple, Vector3Tuple, Vector3Tuple, number, number, number][] = [
    [[-x, 0, front], [0, 0, -1], [0, 1, 0], DEEP, HIGH, 0], [[-x, 0, back], [1, 0, 0], [0, 1, 0], WIDE, HIGH, DEEP],
    [[x, 0, back], [0, 0, 1], [0, 1, 0], DEEP, HIGH, DEEP + WIDE], [[-x, HIGH, back], [1, 0, 0], [0, 0, 1], WIDE, DEEP + 0.1, -99],
  ];
  const [at, normal, uv, strip, order]: number[][] = [[], [], [], [], []], [corner, right, up, point] = Array.from({ length: 4 }, () => new Vector3());
  for (const [from, side, high, w, h, start] of faces) {
    const first = at.length / 3;
    corner.set(...from); right.set(...side); up.set(...high);
    for (const [u, v] of [[0, 0], [w, 0], [w, h], [0, h]]) {
      at.push(...point.copy(corner).addScaledVector(right, u).addScaledVector(up, v).toArray());
      normal.push(...point.crossVectors(right, up).toArray());
      uv.push((start + u) / 1.7, v / 1.7);
      strip.push(start + u, v);
    }
    order.push(first, first + 1, first + 2, first, first + 2, first + 3);
  }
  const shape = new BufferGeometry();
  for (const [name, list, size] of [['position', at, 3], ['normal', normal, 3], ['uv', uv, 2], ['strip', strip, 2]] as const) shape.setAttribute(name, new BufferAttribute(new Float32Array(list), size));
  shape.setIndex(order);
  const walls = new Mesh(shape, skin);
  walls.castShadow = walls.receiveShadow = true;
  return walls;
}

/** 隠れ家の壁の質感：白い壁と同じ絵を暗く汚し、その上に筆の絵を重ねる。うさぎは、橙の穴から青の穴へ、壁の中を走り続ける */
function scrawled(pale: MeshStandardMaterial, [wall, hare]: Awaited<ReturnType<typeof tiled>>[], awake: { value: number }) {
  wall.wrapS = wall.wrapT = hare.wrapS = hare.wrapT = 1001;
  Object.assign(hare, { generateMipmaps: false, minFilter: LinearFilter });
  const skin = new MeshStandardMaterial({ map: pale.map, normalMap: pale.normalMap, roughnessMap: pale.roughnessMap, normalScale: pale.normalScale, color: new Color(0.66, 0.62, 0.56), roughness: 0.95 });
  skin.shadowSide = DoubleSide;
  skin.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, { dMural: { value: wall }, dHare: { value: hare }, dClock: wind, dAwake: awake, dGrain: { value: cloudy() } });
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 strip; varying vec2 vStrip;').replace('#include <uv_vertex>', '#include <uv_vertex>\n  vStrip = strip;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vStrip; uniform sampler2D dMural, dHare; uniform float dClock, dAwake; uniform mediump sampler3D dGrain;
vec4 dRun(float middle, float pose) {
  vec2 q = vec2((vStrip.x - middle) / 0.70 + 0.5, (vStrip.y - 0.71) / 0.45);
  vec4 c = textureLod(dHare, vec2((pose + clamp(q.x, 0.004, 0.996)) / 8.0, 1.0 - clamp(q.y, 0.0, 1.0)), 0.0);
  c.a *= step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0) * step(1.68, vStrip.x) * step(vStrip.x, 3.32);
  return c;
}`).replace('#include <map_fragment>', `#include <map_fragment>
  float dSoot = 0.6 * texture(dGrain, vec3(vStrip * 0.055, 0.4)).r + 0.4 * texture(dGrain, vec3(vStrip * 0.19, 0.8)).r;
  diffuseColor.rgb *= 0.55 + 0.85 * dSoot;
  vec4 dPaint = texture2D(dMural, vec2(vStrip.x / 5.0, 1.0 - vStrip.y / 2.4));
  diffuseColor.rgb = mix(diffuseColor.rgb, dPaint.rgb, dPaint.a * step(0.0, vStrip.x) * (0.86 + 0.2 * dSoot));
  float dGone = mod(dClock * 1.1, 1.64), dPose = floor(mod(dClock * 10.0, 8.0));
  vec4 dA = dRun(3.32 - dGone, dPose), dB = dRun(dGone < 0.82 ? 1.68 - dGone : 4.96 - dGone, dPose);
  diffuseColor.rgb = mix(mix(diffuseColor.rgb, dA.rgb, dA.a * dAwake), dB.rgb, dB.a * dAwake);`);
  };
  return skin;
}

/** 開き戸 1 枚：表は、まわりと同じ白いパネル 2 枚、裏は鉄の枠と腕。蝶番は、外側の縁 */
function leaf(side: -1 | 1, pale: MeshStandardMaterial, back: Object3D) {
  const [skin, dress, key] = [pale.clone(), pale.onBeforeCompile, pale.customProgramCacheKey()], hinge = new Vector3(AT[0] + side * WIDE / 2, 0, AT[2]);
  // しみと苔は、場所で決まる模様なので、閉じていたときの場所で決めておく（開けたとき、模様だけが流れて見えないように）
  skin.onBeforeCompile = (shader, renderer) => {
    dress.call(pale, shader, renderer);
    shader.uniforms.leafAt = { value: hinge };
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 leafAt;')
      .replace('wPlace = (modelMatrix * wAt).xyz; wUp = normalize(mat3(modelMatrix) * wN);', 'wPlace = wAt.xyz + leafAt; wUp = normalize(wN);');
  };
  skin.customProgramCacheKey = () => `${key} leaf`;
  const face = new InstancedMesh(tile(), skin, 2), seat = new Matrix4(), tone = new Color();
  for (const i of [0, 1]) { face.setMatrixAt(i, seat.makeTranslation(-side * TILE / 2, (i + 0.5) * TILE, -THICK / 2)); face.setColorAt(i, tone.setScalar(0.93 + 0.05 * i)); }
  face.frustumCulled = false;
  face.receiveShadow = true;
  const frame = back.clone();
  frame.scale.x *= -side;
  const door = new Group().add(face, frame);
  door.position.copy(hinge);
  return { door, turn: (angle: number) => { door.rotation.y = side * degToRad(angle); } };
}

/**
 * 表紙の、奥の壁の裏にある隠れ家。1 枚だけ少し開いているパネルを押すと、開き戸になって左右へ開き、カメラが寄って、
 * だれかが暮らした跡と、うさぎを描いた壁の絵が見える。もう一度押すか、先へ進むと、閉まる
 */
export function den({ scene, each }: Stage, pale: MeshStandardMaterial, [inside, back, wall, hare]: Awaited<ReturnType<typeof dig>>) {
  const [day, awake] = [{ value: 0 }, { value: 0 }];
  const skin = scrawled(pale, [wall, hare], awake);
  cave(skin, day, 'wall');
  inside.traverse(one => { if (isMesh(one)) cave(one.material, day, 'room'); });
  inside.position.set(AT[0], AT[1], AT[2] - 0.04);
  const doors = [leaf(-1, pale, back), leaf(1, pale, back)];
  const lamp = new PointLight('#ffab5e', 0, 3.4, 1.6);
  lamp.position.set(AT[0] + LAMP[0], LAMP[1], AT[2] - 0.04 + LAMP[2]);
  const fires = CANDLES.map(([x, y, z]) => flame({ at: [AT[0] + x, y - 0.004, AT[2] - 0.04 + z], size: [0.030, 0.062], core: '#ffe9b8', edge: '#ff7a1e' }).fire);
  scene.add(hollow(skin), inside, lamp, ...doors.map(one => one.door), ...fires);

  const pressed = poked('den', 'open', 'shut', 'scamper');
  let [wide, speed, on, since, hover, near] = [0, 0, false, 0, 0, 0];
  tell('portal-den', '');
  each((now, seconds) => {
    const turns = pressed();
    if (turns % 2 && (on || now.chapter < 0.3)) {
      on = !on;
      since = 0;
      soundFX.playEgg(on ? 'open' : 'shut');
    }
    // 先へ進んだら、うしろで静かに閉めておく
    if (on && now.chapter > 0.34) on = false;
    tell('portal-den', on ? 'open' : '');
    if (on) {
      const before = since;
      since += seconds;
      if (before < 0.9 && since >= 0.9) soundFX.playEgg('scamper', { level: 0.7 });
    }
    if (calm) [wide, speed, near] = [on ? 1 : 0, 0, on ? 1 : 0];
    else {
      // 重い戸が、勢いよく開いて、少しだけ跳ね返る
      const step = Math.min(seconds, 0.034);
      speed += ((on ? 1 : 0) - wide) * 52 * step - speed * (on ? 10 : 12.5) * step;
      wide += speed * step;
      near = damp(near, on ? 1 : 0, 2.4, seconds);
    }
    if (on || Math.abs(speed) > 0.01) keepDrawing();
    hover = damp(hover, isPointed('den') && !on ? 1 : 0, 7, seconds);
    doors.forEach(({ turn }, i) => turn(lerp(REST[i] + hover * [3, 9][i], OPEN[i], wide)));
    LEAN.value = near < 0.002 ? 0 : smoothstep(near, 0, 1) * (1 - smoothstep(now.chapter, 0.02, 0.3));
    const glow = 0.55 + 0.45 * MathUtils.clamp(wide, 0, 1) + 0.25 * hover;
    day.value = 0.45 + 0.55 * MathUtils.clamp(wide, 0, 1);
    lamp.intensity = 5.2 * glow * (0.95 + 0.03 * Math.sin(now.clock * 6.1) + 0.02 * Math.sin(now.clock * 9.7));
    awake.value = on ? smoothstep(since, 0.8, 1.1) : damp(awake.value, 0, 6, seconds);
    if (calm) awake.value = 1;
  });
}
