import {
  BoxGeometry, BufferAttribute, BufferGeometry, Color, CubicBezierCurve3, CylinderGeometry, Group, MathUtils, Mesh, MeshStandardMaterial, PlaneGeometry, Points, ShaderMaterial, Vector2, Vector3, Vector4, type Texture, type Vector3Tuple,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { soundFX } from '../../sound';
import { calm, isPointed, keepDrawing, poked } from '../egg';
import type { Gate } from '../gate';
import { seeded, wind } from '../leaves';
import type { Room, Stage } from '../room';
import { serve, type bake } from './cake';
import { bolt, dayMoon, lunar } from './daymoon';

const { clamp, damp, lerp, smoothstep } = MathUtils;
/** 月へつながる戸の立つ所（x, z）。広い画面では左の奥、縦長の画面では真ん中の近く */
export const SEATS: Record<'wide' | 'tall', [number, number]> = { wide: [-1.98, -5.35], tall: [-0.3, -5.35] };
/** 穴の真ん中の高さと、板の下の端・上の端（穴の真ん中から、m） */
const MIDDLE = 1.22, FOOT = -1.62, HEAD = 1.18, WIDE = 1.64;
const EYE = [0, -0.7] as const;

/** 押してからの、出来事の時刻（秒）：弾が月に届く（光で 1.3 秒かかる）・板が出る・戸が開く・ケーキが浮く・戸をくぐる・うさぎが受け止める・戸が閉まる・板が沈む・ケーキが返ってくる */
export const AT = { hits: 1.3, waits: 1.8, rises: 1.9, opens: 2.85, lifts: 3.45, enters: 4.4, caught: 4.85, shuts: 7.0, sinks: 7.5, falls: 9.3, lands: 10.3, ends: 11.2 };
/** 訪れるたびに残っている切れの数。最後は、お返しの餅になり、その次には、まるごと戻ってくる */
const LEFT = [8, 7, 5, 2, 0];

/** 戸の中の、開け閉めする穴。場所と向きは、画面の形に合わせて書き換える */
export const DOOR: Gate = { at: [SEATS.wide[0], MIDDLE, SEATS.wide[1]], turn: 0, size: [1.3, 2.12], color: '#ff7a14', ajar: { value: 0 } };
/** 戸へ吸いよせる風（leaves.ts の pull） */
export const GUST = { value: new Vector4(...SEATS.wide, 0, 3.1) };
export const PINS: NonNullable<Room['pins']> = { moon: [0, 200, -400] };
/** いまの様子。月の側（moon.ts）が読む。time は押してからの秒（-1 で何もなし）、cake は、戸から見たケーキの場所 */
export const TRIP = { time: -1, left: 8, cake: new Vector3(), spin: 0, tilt: 0 };
/** 月のうさぎがケーキを受け止める所（戸の穴の真ん中から、m） */
const PAWS: Vector3Tuple = [-0.15, -0.22, -2.46];

/** 穴の形に抜ける、板の質感。板の部品は、どれも、穴の真ん中を原点にした形で作る */
function pierced(skin: MeshStandardMaterial, name: string) {
  const before = skin.onBeforeCompile;
  skin.onBeforeCompile = (shader, renderer) => {
    before.call(skin, shader, renderer);
    Object.assign(shader.uniforms, { slabOpen: DOOR.ajar!, slabHue: { value: new Color(DOOR.color) } });
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vSlab;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vSlab = position.xy;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vSlab; uniform float slabOpen; uniform vec3 slabHue;')
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n  float slabRing = length(vSlab / vec2(${(DOOR.size[0] / 2).toFixed(3)}, ${(DOOR.size[1] / 2).toFixed(3)}));\n  if (slabRing < slabOpen * 0.985) discard;`)
      // 日なたの白い板では、足すだけの光は白く飛ぶ。縁のまわりの板そのものを、穴の色に染める
      .replace('#include <color_fragment>', '#include <color_fragment>\n  diffuseColor.rgb = mix(diffuseColor.rgb, slabHue, 0.92 * step(0.001, slabOpen) * exp(-max(0.0, slabRing - slabOpen) * 8.0));');
  };
  skin.customProgramCacheKey = () => `slab ${name}`;
  return skin;
}

/** 麦の中からせり上がる、白い板。表は、しみのない白いパネル 2 枚、裏は鉄の箱と、両脇の柱 */
function slab(bump: Texture) {
  const [face, back, steel] = [pierced(new MeshStandardMaterial({ color: '#f4f6f7', roughness: 0.6, normalMap: bump, normalScale: new Vector2(0.3, 0.3) }), 'face'), pierced(new MeshStandardMaterial({ color: '#23282c', metalness: 0.6, roughness: 0.55 }), 'back'), new MeshStandardMaterial({ color: '#8d959b', metalness: 0.9, roughness: 0.34 })];
  const group = new Group(), high = (HEAD - FOOT) / 2;
  const add = (shape: BufferGeometry, skin: MeshStandardMaterial, x: number, y: number, z: number) => { const one = new Mesh(shape.translate(x, y, z), skin); one.receiveShadow = true; group.add(one); };
  for (const i of [0, 1]) add(new RoundedBoxGeometry(WIDE - 0.02, high - 0.02, 0.14, 2, 0.018), face, 0, FOOT + (i + 0.5) * high, -0.07);
  add(new BoxGeometry(WIDE - 0.12, 2 * high - 0.08, 0.30), back, 0, (HEAD + FOOT) / 2, -0.29);
  for (const side of [-1, 1]) {
    add(new CylinderGeometry(0.030, 0.030, 2 * high - 0.3, 16), steel, side * (WIDE / 2 + 0.035), (HEAD + FOOT) / 2 - 0.1, -0.24);
    for (const y of [FOOT + 0.8, 0.35, HEAD - 0.32]) add(new RoundedBoxGeometry(0.13, 0.09, 0.15, 2, 0.015), back, side * (WIDE / 2 + 0.01), y, -0.24);
  }
  return group;
}

/** 戸へ吸いこまれていく、麦のくず */
function chaff(count: number) {
  const random = seeded(61), shape = new BufferGeometry(), uniforms = { clock: wind, much: { value: 0 }, high: { value: 1 } };
  const from = Float32Array.from({ length: count * 3 }, (_, i) => [(random() - 0.5) * 7, -1.4 + 2.6 * random() ** 1.5, 0.8 + 4.2 * random()][i % 3]);
  shape.setAttribute('position', new BufferAttribute(from, 3));
  shape.setAttribute('own', new BufferAttribute(Float32Array.from({ length: count * 3 }, random), 3));
  const dust = new Points(shape, new ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, uniforms,
    vertexShader: `attribute vec3 own; uniform float clock, much, high; varying float a, tone;
void main() { float u = fract(own.x + clock * (0.50 + 0.45 * own.y)), near = u * u * (1.6 - 0.6 * u), turn = near * (own.z - 0.3) * 3.4;
  vec3 at = mix(position, vec3((own.y - 0.5) * 0.7, (own.z - 0.5) * 1.1, -0.1), near); at.xy = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * at.xy;
  vec4 seen = modelViewMatrix * vec4(at, 1.0); gl_Position = projectionMatrix * seen;
  float wide = (0.010 + 0.020 * own.z) * high * projectionMatrix[1][1] / max(0.3, -seen.z); gl_PointSize = clamp(wide, 1.6, 40.0);
  a = much * smoothstep(0.0, 0.16, u) * smoothstep(1.0, 0.9, u) * min(1.0, wide / 1.6); tone = own.y; }`,
    fragmentShader: 'varying float a, tone; void main() { vec2 p = gl_PointCoord * 2.0 - 1.0; float s = sin(tone * 40.0), k = cos(tone * 40.0); p = mat2(k, -s, s, k) * p; float d = length(p * vec2(1.0, 2.1)); gl_FragColor = vec4(mix(vec3(0.95, 0.62, 0.20), vec3(1.25, 0.98, 0.52), tone), a * (1.0 - smoothstep(0.7, 1.0, d))); }',
  }));
  dust.frustumCulled = false;
  dust.renderOrder = 9;
  dust.onBeforeRender = renderer => { uniforms.high.value = (renderer.getRenderTarget()?.height ?? renderer.domElement.height) / 2; };
  dust.layers.set(1);
  return { dust, much: uniforms.much };
}

/**
 * 昼の月。押すと、青い光の弾が月まで飛び、麦の中から板がせり上がって、月へつながる穴が開く。真空に吸われたケーキを、
 * 月のうさぎが受け止めて、しばらくすると、ひと切れ減って、空から返ってくる
 */
export function moonshot({ scene, camera, dome, each, light }: Stage, [bump, sweets]: [Texture, Awaited<ReturnType<typeof bake>>], stand: Vector3Tuple) {
  const moon = dayMoon(dome.material.uniforms), ray = bolt(), door = slab(bump), gale = chaff(light ? 110 : 240), cake = serve(sweets, false);
  const shade = new Mesh(new PlaneGeometry(1.0, 1.0).rotateX(-Math.PI / 2), new ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, uniforms: { power: { value: 0.5 } },
    vertexShader: 'varying vec2 q; void main() { q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 q; uniform float power; void main() { float d = length(q - 0.5) * 2.0; gl_FragColor = vec4(0.03, 0.025, 0.03, power * (1.0 - smoothstep(0.35, 1.0, d))); }',
  }));
  shade.position.set(stand[0] + 0.05, stand[1] + 0.006, stand[2] - 0.04);
  cake.body.scale.setScalar(2);
  scene.add(moon.disc, ray.shot, door, gale.dust, cake.body, shade);

  const pressed = poked('moon', 'shot', 'glint', 'slab', 'wind', 'close', 'cake');
  const [start, way, spot] = [new Vector3(...stand), new Vector3(), new Vector3()];
  const path = new CubicBezierCurve3();
  let [round, hover, hop, force, speed, waited, seen, eaten] = [0, 0, 0, 0, 0, 0, 0, false];
  const eat = () => { if (!eaten) TRIP.left = LEFT[round = (round + 1) % LEFT.length]; eaten = true; };
  const finish = () => { TRIP.time = -1; DOOR.ajar!.value = 0; };
  finish();
  TRIP.left = LEFT[0];

  each((now, seconds) => {
    const here = now.chapter > 4.98, before = TRIP.time;
    // 途中で離れたら、戻ってきたときに続きからにしない
    if (TRIP.time >= 0 && (!here || Math.abs(now.clock - seen) > 1.5)) { if (TRIP.time > AT.lifts) eat(); finish(); }
    seen = now.clock;
    if (pressed() && here && TRIP.time < 0) [TRIP.time, waited, eaten] = [0, 0, false];
    else if (TRIP.time >= 0) {
      TRIP.time += seconds;
      // 月の側が、まだ組み立て中なら、板を出す手前で待つ
      if (TRIP.time > AT.waits && before <= AT.waits && !DOOR.ajar!.ready) { TRIP.time = AT.waits; waited += seconds; if (waited > 12) finish(); }
      if (TRIP.time > (calm ? AT.shuts + 0.5 : AT.ends)) finish();
    }
    const { time } = TRIP, on = time >= 0, passed = (at: number) => on && before < at && time >= at;
    if (on) keepDrawing();

    // 月。指すと、少し明るくなって、海の模様のうさぎが跳ねる
    hover = damp(hover, isPointed('moon') && here ? 1 : 0, 6, seconds);
    hop = hover > 0.01 ? hop + seconds * 6.4 : 0;
    moon.place(lunar(now.aspect, camera, way));
    PINS.moon.splice(0, 3, ...spot.copy(way).multiplyScalar(400).add(camera.position).toArray());
    moon.uniforms.power.value = 1 + 0.35 * hover;
    moon.uniforms.hop.value = 0.13 * hover * Math.abs(Math.sin(hop));
    // 弾が届くと、月の上に、青い光が開き、戸が閉まるまで残る
    moon.uniforms.spark.value = !on ? 0 : calm ? +(time < AT.shuts) * 0.5 : smoothstep(time, AT.hits, AT.hits + 0.12) * (0.42 + 1.5 * Math.exp(-Math.max(0, time - AT.hits - 0.1) * 3.2)) * (1 - smoothstep(time, AT.shuts, AT.shuts + 0.3));

    // 弾
    const fly = calm ? 1 : clamp(time / 0.74, 0, 1);
    ray.shot.visible = on && fly < 1;
    if (ray.shot.visible) {
      const { head, tail, wide, ratio, power } = ray.uniforms, go = (k: number) => 1 - (1 - clamp(k, 0, 1)) ** 3.2;
      spot.set(...PINS.moon).project(camera);
      const [near, far] = [go(fly), go(fly - 0.16)];
      head.value.set(lerp(0.10, spot.x, near), lerp(-1.15, spot.y, near));
      tail.value.set(lerp(0.10, spot.x, far), lerp(-1.15, spot.y, far));
      wide.value = lerp(0.085, 0.010, near ** 0.7);
      ratio.value = now.aspect;
      power.value = 1 - smoothstep(fly, 0.86, 1);
    }

    // 板。画面の形に合わせた所に立ち、カメラのほうを向く
    const seat = SEATS[now.aspect < 1.1 ? 'tall' : 'wide'], sunk = 2.95;
    DOOR.at = [seat[0], MIDDLE, seat[1]];
    DOOR.turn = Math.atan2(EYE[0] - seat[0], EYE[1] - seat[1]);
    const up = (time - AT.rises) / 0.66, settle = time - AT.rises - 0.66;
    let low = !on || time < AT.rises ? sunk : up < 1 ? sunk * (1 - up) ** 2.4 : -0.05 * Math.sin(Math.min(1, settle / 0.3) * Math.PI);
    if (time > AT.sinks) low = sunk * clamp((time - AT.sinks) / 0.8, 0, 1) ** 1.9;
    if (calm) low = on && time < AT.shuts ? 0 : sunk;
    door.visible = low < sunk;
    door.position.set(seat[0], MIDDLE - low, seat[1]);
    door.rotation.y = DOOR.turn;
    const wide = clamp((time - AT.opens) / 0.42, 0, 1), shut = clamp((time - AT.shuts) / 0.3, 0, 1);
    DOOR.ajar!.value = !on ? 0 : calm ? +(time < AT.shuts) : (1 - (1 - wide) ** 3 + 0.05 * Math.sin(wide * Math.PI)) * (1 - shut * shut);

    // 風。はじめは、せり上がる板に押しのけられ、戸が開くと吸いよせられ、閉まると、はね返る
    const pull = !on || calm ? 0 : time > AT.opens && time < AT.shuts + 0.12 ? 1.15 * smoothstep(time, AT.opens, AT.opens + 0.7) : time > AT.rises && time < AT.rises + 0.5 ? -0.5 : 0;
    const step = Math.min(seconds, 0.034);
    speed += ((pull - force) * 46 - speed * 6.5) * step;
    force = Math.abs(force) + Math.abs(speed) < 0.002 && !pull ? 0 : force + speed * step;
    GUST.value.set(seat[0], seat[1], force, 3.1);
    gale.much.value = clamp(force, 0, 1) * 0.95;
    gale.dust.visible = gale.much.value > 0.01;
    gale.dust.position.set(...DOOR.at);
    gale.dust.rotation.y = DOOR.turn;

    // ケーキ：震えて、浮き上がり、戸をくぐる。返ってくるときは、空から落ちて、立方体の上で 1 度だけ弾む
    if (passed(AT.lifts)) {
      door.updateMatrixWorld(true);
      const local = (x: number, y: number, z: number) => door.localToWorld(new Vector3(x, y, z));
      path.v0.copy(start); path.v1.copy(start).add(spot.set(0.1, 0.85, 0.3)); path.v2.copy(local(0.55, 0.02, 1.7)); path.v3.copy(local(0.03, -0.18, 0));
    }
    if (passed(calm ? AT.shuts : AT.falls)) eat();
    const { body } = cake, gone = calm ? on && time < AT.shuts : time > AT.enters + 0.3 && time < AT.falls;
    cake.show(TRIP.left);
    body.visible = !gone;
    body.position.copy(start);
    body.rotation.set(0, 0.4, 0);
    let high = 0;
    if (calm) high = 0;
    else if (time > AT.opens + 0.25 && time < AT.lifts) { const fret = smoothstep(time, AT.opens + 0.25, AT.lifts); body.rotation.set(0.045 * fret * Math.sin(time * 41), 0.4, 0.05 * fret * Math.sin(time * 47)); }
    else if (time >= AT.lifts && time < AT.enters) {
      const u = clamp((time - AT.lifts) / (AT.enters - AT.lifts), 0, 1) ** 1.7;
      path.getPoint(u, body.position);
      body.rotation.set(0.35 * Math.sin(u * Math.PI), 0.4 - 5.2 * u, 0.3 * Math.sin(u * Math.PI));
      high = u * 9;
    } else if (time >= AT.falls && time < AT.lands) { const k = 1 - (time - AT.falls) / (AT.lands - AT.falls); high = 6.2 * (1 - (1 - k) ** 2); body.position.add(spot.set(-1.3 * k, high, -1.1 * k)); body.rotation.set(0.5 * k, 0.4 + 3 * k, 0.4 * k); }
    else if (time >= AT.lands && time < AT.lands + 0.34) { high = 0.085 * Math.sin((time - AT.lands) / 0.34 * Math.PI); body.position.y += high; }
    // 戸をくぐったあとの場所と向き。月の側が、同じケーキを、同じ場所に描く
    const inside = clamp((time - AT.enters) / (AT.caught - AT.enters), 0, 1);
    if (time >= AT.enters) TRIP.cake.set(0.03, -0.18, 0).lerp(spot.set(...PAWS), 1 - (1 - inside) ** 1.5); else TRIP.cake.copy(door.worldToLocal(spot.copy(body.position)));
    if (time >= AT.enters && time < AT.falls && !gone && !calm) { body.position.copy(door.localToWorld(spot.copy(TRIP.cake))); body.rotation.set(0, -4.8, 0); high = 9; }
    [TRIP.spin, TRIP.tilt] = [body.rotation.y - DOOR.turn, body.rotation.x];
    (shade.material as ShaderMaterial).uniforms.power.value = gone ? 0 : 0.55 * (1 - smoothstep(high, 0.0, 1.1));

    if (!here) return;
    const sound = (at: number, name: string, how?: Parameters<typeof soundFX.playEgg>[1]) => { if (passed(at)) soundFX.playEgg(name, how); };
    if (calm) { sound(0, 'slab'); sound(AT.shuts, 'close'); return; }
    sound(0, 'shot'); sound(AT.hits - 0.1, 'glint', { pan: -0.2, level: 0.8 }); sound(AT.rises - 0.05, 'slab', { pan: -0.4 }); sound(AT.opens + 0.05, 'wind', { pan: -0.3 }); sound(AT.shuts - 0.28, 'close', { pan: -0.4 }); sound(AT.lands - 0.04, 'cake', { pan: 0.4 });
  });
}
