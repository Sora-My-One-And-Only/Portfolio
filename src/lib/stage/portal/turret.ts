import { Box3, Color, CylinderGeometry, Group, MathUtils, Mesh, PlaneGeometry, ShaderMaterial, Vector3, type MeshStandardMaterial, type Object3D, type Vector3Tuple } from 'three';
import shell from '../../../assets/models/portal/turret.pack?url';
import lobe from '../../../assets/models/portal/turret_ear.pack?url';
import shin from '../../../assets/models/portal/turret_leg.pack?url';
import { soundFX } from '../../sound';
import { calm, isPointed, keepDrawing, poked, tell } from '../egg';
import { SMALL } from '../leaves';
import { isMesh, model } from '../load';
import type { Room, Stage } from '../room';

const { clamp, damp, degToRad, lerp, smoothstep } = MathUtils;
/** 立つ所（x, z）。はじめは出口の真ん前で、よけるたびに右へずれる。縦長の画面では、横に出ていかないよう、小さくずれる */
const SPOTS = { wide: [[1.25, -9.3], [2.25, -9.2], [3.0, -9.3]], tall: [[1.25, -9.3], [1.9, -9.2], [2.4, -9.3]] };
const SIZE = 1.2;
/** 脚の付け根の向き、耳の付け根、鼻（scripts/scenes/make_turret.py） */
const HIPS = [-142, -38, 90].map(degToRad), EAR = [0.112, 0.945] as const, NOSE: Vector3Tuple = [0, 0.722, 0.19];
/** たおれるときに軸になる、足もとの縁（真ん中から、m）。右には立方体があって隠れるので、いつも左へたおれる */
const EDGE = 0.25;
const side = -1;
/** 1 歩（秒）・眠るまで（秒）・台詞を出しておく長さ（秒） */
const [HOP, DOZE, HOLD] = [0.29, 13, 4.4];
/** たおれてからの、出来事の時刻（秒）：床に着く・あやまる・耳で床を押す・立つ・もとの所へ戻る */
const FALL = { hits: 0.95, says: 1.45, pushes: 4.9, stands: 5.75, back: 6.5 };

/** 出口の前に立つ、うさぎの番人の場所と、台詞の札の場所。動くたびに書き換える */
export const PINS: NonNullable<Room['pins']> = { turret: [1.25, 0.7, -9.3], 'turret-say': [1.25, 1.8, -9.3] };

export const wake = () => Promise.all([model(shell), model(lobe), model(shin)] as const);

const soft = (fragment: string, uniforms: Record<string, { value: unknown }>, flat = true) => new ShaderMaterial({
  transparent: true, depthWrite: false, fog: false, uniforms, polygonOffset: flat, polygonOffsetFactor: -2,
  vertexShader: 'varying vec2 q; void main() { q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `varying vec2 q; uniform float power, fade; uniform vec3 hue; void main() { ${fragment} }`,
});

/** 足もとの影（部屋の明かりの影は、はじめに 1 回だけ描いてあり、動く物の影は落ちないため）と、鼻から出る赤い光の筋、その先の点 */
function light() {
  // 床も壁も白いので、光を足すのではなく、赤を重ねる（足すだけでは、白に埋もれて見えない）
  const [hue, shade, beam, dot] = [{ value: new Color('#ff1206') }, { value: 0.5 }, { value: 0 }, { value: 0 }];
  const fade = { value: 0 };
  const under = new Mesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), soft('float d = length(q - 0.5) * 2.0; gl_FragColor = vec4(0.02, 0.025, 0.03, power * pow(1.0 - smoothstep(0.0, 1.0, d), 1.6));', { power: shade, hue }));
  const line = new Mesh(new CylinderGeometry(0.0075, 0.0075, 1, 6, 1, true).translate(0, 0.5, 0), soft('gl_FragColor = vec4(hue * 1.6, power * (0.42 + 0.58 * exp(-q.y * 6.0)) * mix(1.0, 1.0 - smoothstep(0.55, 1.0, q.y), fade));', { power: beam, hue, fade }, false));
  const spot = new Mesh(new PlaneGeometry(0.24, 0.24).rotateX(-Math.PI / 2), soft('float d = length(q - 0.5) * 2.0; gl_FragColor = vec4(hue * 1.8, power * max(1.0 - smoothstep(0.16, 0.34, d), 0.55 * exp(-d * 3.6) * (1.0 - smoothstep(0.7, 1.0, d))));', { power: dot, hue }));
  under.renderOrder = 1;
  for (const one of [line, spot]) { one.layers.set(SMALL); one.renderOrder = 9; one.frustumCulled = false; }
  return { under, line, spot, shade, beam, dot, fade };
}

/** からだ・3 本の脚・2 枚の耳を、付け根で動かせるように組む */
function puppet([body, ear, leg]: Awaited<ReturnType<typeof wake>>) {
  const [root, tip, frame] = [new Group(), new Group(), new Group()];
  const eyes = new Set<MeshStandardMaterial>();
  for (const one of [body, ear, leg]) one.traverse(part => { if (isMesh(part)) { part.castShadow = false; eyes.add(part.material); } });
  const hinge = (what: Object3D, x: number, y: number, z: number) => { const joint = new Group().add(what); joint.position.set(x, y, z); frame.add(joint); return joint; };
  const legs = HIPS.map(turn => { const swing = new Group().add(leg.clone()), hip = hinge(swing, 0.082 * Math.cos(turn), 0.400, -0.082 * Math.sin(turn)); hip.rotation.y = turn; return swing; });
  const long = new Box3().setFromObject(ear).max.y;
  const ears = [-1, 1].map(side => hinge(side < 0 ? ear : ear.clone(), side * EAR[0], EAR[1], 0));
  frame.add(body);
  root.add(tip.add(frame));
  root.scale.setScalar(SIZE);
  return { root, tip, frame, legs, ears, long, eyes: [...eyes] };
}

/** 耳を外へ turn まで開いて床を押したとき、からだがどこまで起き上がるか（度） */
const propped = (turn: number, long: number) => MathUtils.radToDeg(Math.atan2(EAR[1] + long * Math.cos(degToRad(turn)), Math.max(0.01, EAR[0] - EDGE + long * Math.sin(degToRad(turn)))));

/**
 * 出口の前に立っている、白い小さな番人。押すと起きて、ていねいに詫びながら、道をあける。3 度目には、よけそこねて転ぶ。
 * 押さなくても、出口へ歩いていくと、自分から、わきへよける。起きている間は、鼻の赤い光が、マウスを追う
 */
export function turret({ scene, each, camera }: Stage, parts: Awaited<ReturnType<typeof wake>>) {
  const { root, tip, frame, legs, ears, long, eyes } = puppet(parts), lamp = light();
  scene.add(root, lamp.under, lamp.line, lamp.spot);
  const pressed = poked('turret', 'ask', 'again', 'sorry', 'step', 'fall', 'rise');
  const [from, goal, look, aim, nose, way, up] = [new Vector3(), new Vector3(), new Vector3(1.25, 0, -7.6), new Vector3(), new Vector3(), new Vector3(), new Vector3(0, 1, 0)];
  let [seat, walk, steps, landed, silent, yielded] = [0, 1e3, 1, 0, false, false];
  let [time, tumble, awake, until, hover, yaw, shine] = [0, -1, 0, 0, 0, 0, 0];
  let speech: { line: number; at: number; tone: string; long: number } | null = null;
  tell('portal-turret', '');

  each((now, seconds) => {
    const lane = now.aspect < 1 ? SPOTS.tall : SPOTS.wide, here = now.chapter > 3.98 && now.chapter < 4.92;
    const place = (i: number, to: Vector3) => to.set(lane[i][0], 0, lane[i][1]);
    /** wait 秒たってから、小さく跳ねながら、次の所へ移る */
    const go = (to: number, wait: number, quiet = false) => {
      from.copy(root.position);
      place(to, goal);
      [seat, walk, steps, landed, silent] = [to, -wait, Math.max(2, Math.round(from.distanceTo(goal) / 0.25)), 0, quiet];
    };
    const say = (line: number, after: number, tone: string, long = HOLD) => { speech = { line, at: time + after, tone, long }; };
    time += seconds;
    const idle = tumble < 0 && walk >= steps * HOP;

    if (pressed() && here && idle) {
      yielded = false;
      until = time + DOZE;
      if (seat < 2) { say(seat, awake > 0.5 ? 0.1 : 0.4, seat ? 'again' : 'ask'); go(seat + 1, awake > 0.5 ? 0.8 : 1.2); } else { tumble = 0; speech = null; }
    }
    // 出口へ向かって歩いてくる人には、押されなくても、道をあける。戻っていったら、また真ん前に立つ
    if (idle && seat === 0 && now.chapter > 4.63 && here) { go(1, 0, true); [yielded, until] = [true, time + 5]; }
    if (idle && yielded && now.chapter < 4.56) { go(0, 0, true); [yielded, until] = [false, time + 3]; }

    // 跳ねて移る
    if (calm && walk < steps * HOP) walk = steps * HOP;
    walk += seconds;
    const paced = clamp(walk / HOP, 0, steps), k = Math.min(steps - 1, Math.floor(paced)), part = paced - k, moving = walk > 0 && paced < steps;
    if (idle) place(seat, root.position); else if (tumble < 0) root.position.lerpVectors(from, goal, (k + smoothstep(part, 0.12, 0.92)) / steps);
    if (Math.floor(paced) > landed) { landed = Math.floor(paced); if (!silent && here) soundFX.playEgg('step', { level: 0.75, vary: 0.12, pan: 0.15 }); }
    const air = moving ? Math.sin(Math.PI * clamp(part, 0, 1)) : 0;

    // たおれて、耳で起き上がる
    let [lying, push] = [0, 0];
    if (tumble >= 0) {
      const before = tumble, passed = (at: number) => before < at && tumble >= at;
      tumble += seconds;
      until = time + DOZE;
      if (passed(FALL.hits)) soundFX.playEgg('fall', { pan: 0.2 });
      // 起き上がるとき、札が顔に重ならないよう、その前に言い終える
      if (passed(FALL.says)) say(2, 0, 'sorry', FALL.pushes - FALL.says);
      if (passed(FALL.pushes)) soundFX.playEgg('rise');
      push = smoothstep(tumble, FALL.pushes, FALL.pushes + 0.45) * (1 - smoothstep(tumble, FALL.stands + 0.1, FALL.stands + 0.6));
      const drop = clamp((tumble - 0.45) / (FALL.hits - 0.45), 0, 1), after = tumble - FALL.hits;
      lying = tumble < 0.45 ? 9 * Math.sin(tumble * 15) * smoothstep(tumble, 0, 0.2) : 92 * drop ** 2.3;
      if (after > 0) lying = 92 - 7 * Math.abs(Math.sin(after * 11)) * Math.exp(-after * 5.5);
      if (tumble > FALL.pushes) lying = Math.min(92, propped(lerp(8, 104, push), long));
      if (tumble > FALL.pushes + 0.45) { const t = clamp((tumble - FALL.pushes - 0.45) / 0.55, 0, 1); lying = propped(104, long) * (1 - t) ** 2 * (1 - 2.4 * t); }
      if (calm) lying = tumble < FALL.pushes ? 92 : 0;
      if (tumble > FALL.back) { tumble = -1; lying = 0; push = 0; go(0, 0.3); say(3, 0.1, ''); }
    }
    tip.position.x = side * EDGE;
    frame.position.set(-side * EDGE, 0.055 * air, 0);
    tip.rotation.z = -side * degToRad(lying);
    frame.rotation.z = (k % 2 ? 1 : -1) * 0.085 * air;

    // 起きているほど、耳が立ち、目が明るくなる。指されると、片目を開けるように、耳だけ少し持ち上がる
    hover = damp(hover, isPointed('turret') && here ? 1 : 0, 8, seconds);
    awake = calm ? +(time < until) : damp(awake, time < until ? 1 : 0, time < until ? 7 : 2.2, seconds);
    const flop = tumble >= 0 ? smoothstep(tumble, 0.4, 0.9) * (1 - smoothstep(tumble, FALL.stands, FALL.stands + 0.5)) : 0, sway = Math.sin(time * 1.7);
    ears.forEach((ear, i) => {
      const out = i ? 1 : -1, under = out === side;
      const angle = lerp(lerp(156, 112, hover), 11 + 2.5 * sway * out + 16 * air, awake);
      ear.rotation.z = -out * degToRad(lerp(angle, under ? lerp(8, 104, push) : 34 + 6 * sway, flop));
    });
    legs.forEach((leg, i) => { leg.rotation.z = 0.10 * air + (i === k % 3 ? 0.24 * air : 0) + flop * 0.32 * (0.5 + 0.5 * Math.sin(time * 5.2 + i * 2.1)) * (1 - 0.7 * smoothstep(tumble, 1.6, 3.2)); });
    shine = damp(shine, (0.55 + 0.6 * hover) * (1 - awake) + 2.1 * awake * (1 - 0.75 * flop * (1 - smoothstep(tumble, 1.3, 1.8))), 9, seconds);
    for (const one of eyes) one.emissiveIntensity = shine;

    // 台詞。話している間は、鼻の光を、足もとへ下げる
    const talking = !!speech && time >= speech.at && time < speech.at + speech.long;
    if (speech && talking && speech.tone && time - seconds < speech.at) soundFX.playEgg(speech.tone, { level: 0.9 });
    tell('portal-turret', talking && here ? String(speech!.line) : '');
    aim.set(now.pointer[0], now.pointer[1], 0.5).unproject(camera).sub(camera.position).normalize();
    if (talking || calm || !here || (!now.pointer[0] && !now.pointer[1])) way.set(root.position.x, 0.004, root.position.z + 1.7);
    else way.copy(camera.position).addScaledVector(aim, Math.min(7.5, aim.y < -0.01 ? -camera.position.y / aim.y : 1e3)).setY(Math.max(0.004, way.y));
    if (calm) look.copy(way); else look.lerp(way, 1 - Math.exp(-seconds * 6));
    const face = tumble >= 0 ? 0 : clamp(Math.atan2(look.x - root.position.x, look.z - root.position.z), -0.9, 0.9) * awake;
    yaw = calm ? face : damp(yaw, face + (moving ? 0.4 * Math.sign(goal.x - from.x) : 0), 8, seconds);
    root.rotation.y = yaw;
    root.updateWorldMatrix(true, true);
    nose.set(...NOSE).applyMatrix4(frame.matrixWorld);
    way.subVectors(look, nose).normalize();
    const floor = way.y < -0.02 ? (0.004 - nose.y) / way.y : 1e3, far = Math.min(9, floor);
    lamp.beam.value = 0.62 * smoothstep(awake, 0.7, 1) * (1 - flop);
    lamp.dot.value = floor < 9 ? lamp.beam.value * 1.4 : 0;
    // 床に届かないときは、途中で薄れて消える
    lamp.fade.value = floor < 9 ? 0 : 1;
    lamp.line.position.copy(nose);
    lamp.line.quaternion.setFromUnitVectors(up, way);
    lamp.line.scale.set(1, far, 1);
    lamp.spot.position.copy(nose).addScaledVector(way, far).setY(0.012);
    lamp.under.position.set(root.position.x + side * 0.62 * flop * SIZE, 0.009, root.position.z);
    lamp.under.scale.set(lerp(0.86, 1.9, flop), 1, lerp(0.86, 0.95, flop)).multiplyScalar(1 - 0.2 * air);
    lamp.shade.value = 0.62 * (1 - 0.35 * air);

    PINS.turret.splice(0, 3, root.position.x + side * 0.5 * flop, lerp(0.70, 0.35, flop) * SIZE, root.position.z);
    PINS['turret-say'].splice(0, 3, root.position.x + side * 0.4 * flop, lerp(1.50, 0.72, flop) * SIZE, root.position.z);
    if (here && (!idle || talking || time < until)) keepDrawing();
  });
}
