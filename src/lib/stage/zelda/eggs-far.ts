import { AdditiveBlending, BoxGeometry, ConeGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry, ShaderMaterial, SphereGeometry, Vector3 } from 'three';
import { say } from '../../zelda/deck';
import { hop, reel } from '../reel';
import type { Act, Egg } from './eggs-near';
import { part, rock, weld } from '../forge';
import type { Hare } from './hare';
import { clamp, mix, ramp, WATER } from './land';
import { light, toon } from './look';
import { beam } from './iron';
import { facing, seat } from './route';
import { carrot, type Puffs } from './treats';

/** またたく星（岩が飛んでいった先・宝の光）。十字の、細い光 */
function glint(tone: string, size: number, /** 手前のものに隠れる（うしろから光る） */ behind = false) {
  const one = new Mesh(new PlaneGeometry(1, 1), new ShaderMaterial({ transparent: true, depthWrite: false, depthTest: behind, blending: AdditiveBlending, uniforms: { ...light, power: { value: 0 }, size: { value: size }, tone: { value: new MeshBasicMaterial({ color: tone }).color } },
    vertexShader: 'uniform float size; varying vec2 vUv; void main() { vUv = uv * 2.0 - 1.0; vec4 w = viewMatrix * modelMatrix * vec4(0.0, 0.0, 0.0, 1.0); w.xy += position.xy * size; gl_Position = projectionMatrix * w; }',
    fragmentShader: 'uniform float power, veil; uniform vec3 tone; varying vec2 vUv; void main() { vec2 a = abs(vUv); float k = max(0.0, 1.0 - a.x) * exp(-a.y * 26.0) + max(0.0, 1.0 - a.y) * exp(-a.x * 26.0) + exp(-dot(a, a) * 30.0) * 1.4; gl_FragColor = vec4(tone * k * power * (1.0 - veil), 1.0); }' }));
  one.renderOrder = 9; one.visible = false; one.frustumCulled = false;
  return { one, set(power: number) { one.visible = power > 0.01; (one.material as ShaderMaterial).uniforms.power.value = power; } };
}

/** 池に沈んだ箱。磁力で引き上げると、中から、にんじん。うさぎは、両手で高くかかげる */
export function chest(me: Hare, puff: Puffs, splash: (x: number, z: number) => void): Egg {
  const all = new Group(), box = new Group(), lid = new Group(), iron = toon({ metal: true, soft: 0.14 }), ray = beam(), prize = carrot(), shine = glint('#ffd98a', 2.6, true), tape = reel(8.4, 4.2);
  const band = '#c9a24e', wood = '#6d5138', deep = seat(2, -1.55, 11.2); deep.y = WATER - 0.30;
  const shore = seat(2, 0.45, 8.5); shore.y = WATER + 0.28;
  box.add(new Mesh(weld([part(new BoxGeometry(1.0, 0.52, 0.66), wood, { at: [0, 0.26, 0] }), ...[-1, 0, 1].map(s => part(new BoxGeometry(0.09, 0.56, 0.71), band, { at: [s * 0.42, 0.27, 0] })), part(new BoxGeometry(1.05, 0.07, 0.71), band, { at: [0, 0.04, 0] })]), iron), lid);
  const arch = new CylinderGeometry(0.35, 0.35, 1.0, 14, 1, false, 0, Math.PI).rotateZ(Math.PI / 2);
  lid.add(new Mesh(weld([part(arch, '#7a5c40', { at: [0, 0, 0.33], size: [1, 0.72, 0.95] }), ...[-1, 0, 1].map(s => part(new CylinderGeometry(0.365, 0.365, 0.09, 14, 1, false, 0, Math.PI).rotateZ(Math.PI / 2), band, { at: [s * 0.42, 0, 0.33], size: [1, 0.74, 0.97] })), part(new BoxGeometry(0.14, 0.17, 0.06), '#e6c777', { at: [0, 0.02, 0.68] })]), iron));
  lid.position.set(0, 0.52, -0.33); box.rotation.y = facing(2) + 0.35; box.position.copy(deep); box.traverse(one => one.layers.enable(1)); prize.visible = false; prize.scale.setScalar(0.85);
  all.add(box, ray.mesh, prize, shine.one);
  const [hand, grip, over] = [new Vector3(), new Vector3(), new Vector3()], away = new Vector3(-Math.sin(facing(2)), 0, -Math.cos(facing(2)));
  let [nudge, beat] = [0, 0];
  return {
    all, at: deep.clone().setY(WATER + 0.18), r: 0.75, stop: 2,
    press() { if (tape.start()) beat = 0; }, look() { if (!tape.on) { nudge = 1; splash(deep.x, deep.z); } },
    tick(dt, time, here, calm) {
      const t = tape.go(dt, calm); nudge = Math.max(0, nudge - dt * 1.2);
      if (t < 0) { if (beat) { beat = 0; prize.visible = false; shine.set(0); ray.set(hand, grip, 0, 0.5); lid.rotation.x = 0; } box.position.copy(deep); box.position.y += 0.03 * Math.sin(time * 1.2) + 0.10 * nudge * Math.sin(time * 9); box.rotation.z = 0.10; return null; }
      const lift = ramp(0.1, 0.9, t) * (1 - ramp(6.8, 7.9, t)), carry = ramp(0.7, 1.9, t) * (1 - ramp(6.4, 7.4, t)), down = ramp(1.8, 2.15, t) * (1 - ramp(6.2, 6.5, t)), open = ramp(2.3, 2.75, t) * (1 - ramp(5.8, 6.2, t));
      box.position.lerpVectors(deep, shore, carry); box.position.y = mix(mix(deep.y, WATER + 1.5, lift), shore.y, down); box.rotation.z = 0.10 * (1 - lift) + 0.09 * Math.sin(time * 3.4) * lift * (1 - down); lid.rotation.x = -1.75 * open;
      if ((t > 0.35 && beat < 1) || (t > 7.6 && beat < 5)) { beat = beat < 1 ? 1 : 5; for (const d of [-0.4, 0, 0.4]) splash(deep.x + d, deep.z + d * 0.4); }
      if (t > 2.15 && beat < 2) { beat = 2; puff.burst(shore, ['#d8c9a4', '#b9a888'], 10, { up: 0.8 }); }
      me.all.updateMatrixWorld(true); me.hand.localToWorld(hand.set(0, -0.26, 0)); grip.copy(box.position).y += 0.6; ray.set(hand, grip, ramp(0, 0.25, t) * (1 - ramp(1.9, 2.2, t)) + ramp(6.2, 6.45, t) * (1 - ramp(7.2, 7.6, t)), 0.5);
      const up = ramp(2.7, 3.3, t) * (1 - ramp(5.4, 5.8, t)); prize.visible = up > 0.02; over.copy(me.all.position).y += 1.98;
      prize.position.lerpVectors(grip, over, up); prize.position.y += hop(t, 2.7, 3.3) * 0.5; prize.rotation.set(0, time * 1.4, 0.25); shine.one.position.copy(prize.position).addScaledVector(away, 0.5); shine.set(up * (0.42 + 0.10 * Math.sin(time * 4)));
      if (t > 3.2 && beat < 3) { beat = 3; if (here) say({ egg: 'chest', word: 'carrot' }); }
      if (t > 5.5 && beat < 4) { beat = 4; say(null); }
      return { pose: { hold: 1 - up, raise: up, up: 0.3 - 0.2 * up }, face: 14 + 176 * up };
    },
  };
}

/** 大きな岩。押すと、時が止まり（金色）、うさぎが、にんじんで 3 回叩く。時が動くと、岩は空のかなたへ飛び、星になる */
export function boulder(me: Hare, puff: Puffs): Egg & { top: number } {
  const all = new Group(), hold = { value: 0 }, big = 1.15, home = seat(3, -5.7, 10.4), at = home.clone(); at.y += 0.62;
  const stone = new Mesh(part(rock(44, 2, 0.86, 0.16), '#a99b85'), toon({ flat: true, soft: 0.14, uniforms: { hold }, lib: 'uniform float hold;', paint: 'base *= 0.92 + 0.14 * smoothstep(-0.4, 0.8, n.y); base = mix(base, vec3(0.27, 0.35, 0.10), smoothstep(0.78, 0.93, n.y) * 0.5 * (1.0 - hold)); base = mix(base, vec3(1.0, 0.66, 0.10), hold * 0.82);', glow: '{ vec2 q = vec2(atan(vSpot.x, vSpot.z) * 1.9 + vSpot.y * 1.4, vSpot.y * 2.4 - atan(vSpot.x, vSpot.z) * 0.8); float link = smoothstep(0.10, 0.04, abs(fract(q.y) - 0.5) - 0.02 - 0.07 * step(0.5, fract(q.x * 2.6))); c += vec3(1.0, 0.72, 0.18) * hold * (0.20 + link * 0.9 + 0.5 * pow(1.0 - abs(dot(n, normalize(cameraPosition - at))), 3.0)); }' }));
  stone.scale.setScalar(big); stone.layers.enable(1);
  const arrow = new Group(), tint = toon({ soft: 0.4, uniforms: { heat: { value: 0 } }, lib: 'uniform float heat;', glow: 'c = mix(mix(vec3(1.0, 0.80, 0.10), vec3(1.0, 0.36, 0.03), clamp(heat, 0.0, 1.0)), vec3(0.95, 0.05, 0.03), clamp(heat - 1.0, 0.0, 1.0)) * (0.9 + 0.2 * n.y);' }), rod = new Mesh(part(new CylinderGeometry(0.13, 0.13, 1, 10).translate(0, 0.5, 0), '#ffffff'), tint), tip = new Mesh(part(new ConeGeometry(0.36, 0.62, 14).translate(0, 0.31, 0), '#ffffff'), tint);
  arrow.add(rod, tip); arrow.visible = false; const way = new Vector3(-0.20, 0.72, -0.66).normalize(); arrow.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), way);
  const club = carrot(), star = glint('#fff3c4', 90), tape = reel(10.2, 1.9); club.scale.setScalar(0.95); club.position.set(0, -0.62, 0); club.rotation.x = Math.PI; club.visible = false; me.hand.add(club);
  all.add(stone, arrow, star.one);
  const foot = seat(3, -4.35, 8.7), top = 0.62 + big * 0.86 - 0.10, move = new Vector3(), HITS = [1.05, 1.5, 1.95];
  let [nudge, beat] = [0, 0];
  return {
    all, at: at.clone(), r: 1.2, stop: 3, top,
    press() { if (tape.start()) beat = 0; }, look() { if (!tape.on) nudge = 1; },
    tick(dt, time, _, calm): Act | null {
      const t = tape.go(dt, calm); nudge = Math.max(0, nudge - dt * 1.4); stone.rotation.set(0.2, 0.6, Math.sin(time * 18) * 0.025 * nudge);
      if (t < 0) { stone.position.copy(at); stone.visible = true; hold.value = 0; arrow.visible = club.visible = false; star.set(0); return nudge ? { move: move.set(0, 0.02 * Math.abs(Math.sin(time * 18)) * nudge, 0) } : null; }
      const go = Math.max(0, t - 2.7), fly = go * 62, fall = 8 * go * go, back = ramp(7.6, 8.25, t); hold.value = calm ? 1 : ramp(0, 0.3, t) * (t < 2.7 ? 1 : 0);
      stone.visible = go < 2.3 || t > 7.6; if (t > 7.6) stone.position.copy(at).setY(at.y + (1 - back) ** 2 * 26 + hop(t, 8.25, 8.6) * 0.18); else stone.position.copy(at).addScaledVector(way, fly).setY(at.y + way.y * fly - fall);
      if (go && t < 7.6) stone.rotation.x += go * 9;
      const heat = HITS.filter(hit => t > hit).length; arrow.visible = heat > 0 && t < 2.7; arrow.position.copy(at).addScaledVector(way, big * 0.95); (tint.uniforms.heat as { value: number }).value = (heat - 1); const long = 0.5 + heat * 0.75; rod.scale.y = long; tip.position.y = long;
      star.one.position.copy(at).addScaledVector(way, 62 * 2.4).setY(at.y + way.y * 62 * 2.4 - 46); star.set(ramp(2.1, 2.35, go) * (1 - ramp(2.6, 3.2, go)));
      HITS.forEach((hit, i) => { if (t > hit && beat === i) { beat++; puff.burst(foot.clone().lerp(at, 0.6), ['#ffd257', '#ffb02e', '#fff0b0'], 9, { speed: 2.2, up: 1.2, big: 0.08, long: 0.6 }); } });
      if (t > 2.7 && beat === 3) { beat = 4; puff.burst(home, ['#c8b790', '#a9966f', '#e0d3b0'], 18, { speed: 2.6, up: 1.4, big: 0.16 }); }
      if (t > 8.25 && beat === 4) { beat = 5; puff.burst(home, ['#c8b790', '#a9966f', '#e0d3b0'], 18, { speed: 2.6, up: 1, big: 0.16 }); }
      const ground = ramp(0.35, 0.8, t) * (1 - ramp(8.9, 9.5, t)); club.visible = t > 0.6 && t < 3.2;
      move.copy(foot).sub(at).setY(foot.y - at.y - top + 0.62).multiplyScalar(ground); move.y += (hop(t, 0.35, 0.8) + hop(t, 8.9, 9.5)) * 0.7;
      const swing = HITS.reduce((sum, hit) => sum + ramp(hit - 0.26, hit - 0.08, t) * (1 - ramp(hit - 0.06, hit, t)), 0), aim = Math.atan2(at.x - foot.x, -(at.z - foot.z)) / Math.PI * 180;
      return { move, face: mix(42, aim, ground), tilt: calm ? 0 : 13 * ramp(2.8, 3.7, t) * (1 - ramp(6.3, 7.3, t)), pose: { raise: swing, hold: clamp(ramp(0.7, 0.85, t) * (1 - ramp(2.1, 2.4, t)) - swing), up: ramp(2.7, 3.2, t) * (1 - ramp(6, 7, t)) * 0.55 + ramp(7.2, 7.5, t) * (1 - ramp(8.2, 8.4, t)) * 0.5, look: 0 } };
    },
  };
}

/** 夕空を、ゆっくり泳ぐ長いもの（うさぎの耳がある）。押すと、うろこが 1 枚、光りながら落ちてくる */
export function dragon(puff: Puffs): Egg {
  const all = new Group(), long = 170, tube = new CylinderGeometry(1, 1, long, 9, 90, true).rotateZ(Math.PI / 2), spot = tube.getAttribute('position');
  for (let i = 0; i < spot.count; i++) { const k = spot.getX(i) / long + 0.5, r = 3.6 * Math.min(1, (k + 0.02) * 2.4) ** 0.7 * (0.55 + 0.45 * Math.min(1, (1 - k) * 9)); spot.setY(i, spot.getY(i) * r); spot.setZ(i, spot.getZ(i) * r); }
  const ear = (s: number) => part(new SphereGeometry(1, 10, 8), '#a9d9e6', { at: [long / 2 - 5, 6, s * 2.4], turn: [s * 0.35, 0, 1.0], size: [6.4, 1.1, 1.7] }), fin = Array.from({ length: 17 }, (_, i) => part(new ConeGeometry(1.0, 4.4, 5), '#e9f6f4', { at: [long / 2 - 16 - i * 8, 3.4 - i * 0.10, 0], turn: [0, 0, 0.7], size: 1 - i * 0.035 }));
  const swim = 'float roll = p.x * 0.055 - time * 0.75; p.y += sin(roll) * 7.0 * (1.0 - 0.35 * smoothstep(40.0, 85.0, p.x)); p.z += cos(roll * 0.8) * 5.0;';
  const body = new Mesh(weld([part(tube, (x) => new MeshBasicMaterial({ color: Math.sin(x * 0.5) > 0.2 ? '#6fb7cf' : '#8fd0dc' }).color), part(new SphereGeometry(4.4, 14, 10), '#8fd0dc', { at: [long / 2 + 1, 0, 0], size: [1.55, 0.92, 0.95] }), ear(-1), ear(1), ...fin]), toon({ soft: 0.2, sway: swim, uniforms: { wake: { value: 0 } }, lib: 'uniform float wake;', glow: 'c += vec3(0.22, 0.66, 0.80) * (0.26 + 0.35 * wake) * (0.6 + 0.4 * sin(vSpot.x * 0.12 - time * 2.0)) * (1.0 - veil) * (1.0 - pull);' }));
  body.frustumCulled = false; body.rotation.y = 0.12; body.scale.setScalar(1.35); all.add(body);
  const mid = seat(4, 0, 430), scale = new Mesh(part(new CylinderGeometry(0.16, 0.05, 0.04, 6).rotateX(Math.PI / 2), '#a8f0ff'), toon({ glow: 'c += vec3(0.35, 0.95, 1.0) * 0.9;' })), shine = glint('#8feaff', 1.6), land = seat(4, 2.5, 9.6), tape = reel(8, 5), wake = (body.material as ShaderMaterial).uniforms.wake as { value: number }, from = new Vector3(), at = new Vector3();
  scale.scale.setScalar(1.6); scale.visible = false; all.add(scale, shine.one); land.y += 0.75;
  let beat = 0;
  return {
    all, at, r: 26, stop: 4,
    press() { if (tape.start()) { beat = 0; wake.value = 1; from.copy(at); } }, look() { wake.value = Math.max(wake.value, 0.6); },
    tick(dt, time, here, calm) {
      const t = tape.go(dt, calm), run = ((time * 0.0085 + 0.42) % 1), x = mix(-330, 330, run); wake.value = Math.max(0, wake.value - dt * 0.35);
      body.position.set(mid.x + x, 212 + 16 * Math.sin(run * 6.283), mid.z - 30 * Math.sin(run * 3.14)); at.copy(body.position); at.x += long * 0.22;
      if (t < 0) { if (beat) { beat = 0; scale.visible = false; shine.set(0); say(null); } return null; }
      const k = ramp(0.2, 3.2, t), gone = ramp(7.2, 7.9, t); scale.visible = gone < 1; scale.position.lerpVectors(from, land, k ** 0.7); scale.position.y = mix(from.y, land.y, k * k) + 0.06 * Math.sin(time * 1.8); scale.rotation.set(time * 1.1, time * 1.7, 0); scale.scale.setScalar(mix(9, 1.6, k) * (1 - gone));
      shine.one.position.copy(scale.position); shine.one.scale.setScalar(1); (shine.one.material as ShaderMaterial).uniforms.size.value = mix(46, 1.7, k ** 0.6); shine.set((0.55 + 0.2 * Math.sin(time * 5)) * (1 - gone));
      if (t > 3.2 && beat < 1) { beat = 1; puff.burst(land, ['#a8f0ff', '#e6fbff', '#6fd6ee'], 12, { up: 1.2, fall: 1.2 }); if (here) say({ egg: 'dragon', word: 'scale' }); }
      return { pose: { up: mix(0.42, 0.02, k), look: 0.5 * k } };
    },
  };
}
