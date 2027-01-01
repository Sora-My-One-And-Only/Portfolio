import { frontArticles } from '../../../content/front-page';
import { BoxGeometry, CylinderGeometry, Group, Mesh, PlaneGeometry, Scene, SphereGeometry, Vector3 } from 'three';
import { part, weld } from '../forge';
import { dice } from '../maths';
import { ground, ink, look } from './ink';
import { LAND } from './orbit';
import { chip } from './parts';
import { across, type Frame, type Moment } from './view';

const R = 4.05, MANY = frontArticles('dive').length, LEAN = 0.80;
/** 星の置き場所：内と外の 2 つの輪に、交互に */
const PLACE = Array.from({ length: MANY }, (_, i) => ({ a: i / MANY * Math.PI * 2, r: R * (i % 2 ? 0.50 : 0.86), up: 0.52 + 0.30 * dice(i, 31), size: 0.36 + 0.13 * dice(i, 32) }));
const turnTo = (i: number) => Math.PI - PLACE[i].a;

/** ゲーム分析：艦橋の、丸い星図。1 つの星が 1 本の記事で、選んだ星が、こちらへ回ってきて、下から黄色に塗り替わる */
export function chart() {
  const scene = new Scene(), sky = ground(), table = new Group(), wheel = new Group(), flat = look({ flat: true }), smooth = look();
  // 光る円盤：輪と、区域の境目と、目盛り
  const plate = new Mesh(part(new PlaneGeometry(R * 2.1, R * 2.1), ink('steel')), look({ clear: true, paint: `vec2 q = (vUv - 0.5) * 2.1; float r = length(q), a = atan(q.y, q.x) / 6.2831853, w = fwidth(r) * 0.9; if (r > 1.045) discard;
float line = 0.0; for (int i = 1; i <= 4; i++) line = max(line, (1.0 - smoothstep(w, w * 2.0, abs(r - float(i) * 0.25))) * (i == 4 ? 1.0 : 0.62));
float band = floor(r * 4.0), many = band < 1.0 ? 6.0 : band < 2.0 ? 12.0 : 24.0, s = abs(fract(a * many + band * 0.5) - 0.5) / many * 6.2831853 * r, ray = 1.0 - smoothstep(w, w * 2.0, r * 0.0 + abs(0.5 / many * 6.2831853 * r - s)); if (r < 1.0) line = max(line, ray * 0.46);
float tick = step(r, 1.035) * step(1.005, r) * step(abs(fract(a * 120.0) - 0.5), 0.16); line = max(line, tick * 0.8);
float cellId = floor(a * many + band * 0.5) + band * 31.0, lit = step(0.80, fract(sin(cellId * 12.9898) * 43758.5453)) * step(r, 1.0);
c = mix(vec3(0.055, 0.115, 0.145), vec3(0.45, 0.80, 0.88), line); alpha = 1.0; c = mix(c, c + vec3(0.028, 0.062, 0.076), lit);` }));
  // 円盤をのせる、分厚い台
  const base = weld([part(new CylinderGeometry(R * 1.10, R * 1.02, 0.42, 48).rotateX(Math.PI / 2), ink('shell'), { at: [0, 0, -0.25] }), part(new CylinderGeometry(R * 1.02, R * 0.70, 0.8, 48).rotateX(Math.PI / 2), ink('shell', -0.3), { at: [0, 0, -0.85] }), ...Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2; return part(chip(0.62, 0.12, 0.06, 0.03), ink(i % 4 ? 'steel' : 'mark'), { at: [Math.cos(a) * R * 1.072, Math.sin(a) * R * 1.072, -0.02], turn: [0, 0, a + Math.PI / 2] }); })]);
  const own = PLACE.map((_, i) => ({ on: { value: 0 }, seed: { value: i * 5.7 + 1.3 } })), ball = part(new SphereGeometry(1, 48, 32), ink('steel')), stars: Mesh[] = [];
  PLACE.forEach(({ a, r, up, size }, i) => {
    const one = new Mesh(ball, look({ uniforms: own[i], head: `${LAND} uniform float on, seed;`, paint: 'float at = seed > 30.0 ? 0.5 + 0.16 * sin(vRest.y * 9.0 + 1.4 * n3(vRest * 2.0 + seed)) : land(vRest * 1.5 + seed), edge = fwidth(at) * 1.2; k += mix(-0.10, 0.16, smoothstep(0.50 - edge, 0.50 + edge, at)); if (vRest.y < on * 2.3 - 1.15) kind = 2;' }));
    one.scale.setScalar(size); one.position.set(Math.cos(a) * r, Math.sin(a) * r, up); wheel.add(one); stars.push(one);
    wheel.add(new Mesh(weld([part(new CylinderGeometry(0.014, 0.014, up, 6).rotateX(Math.PI / 2), ink('steel', 0.5), { at: [Math.cos(a) * r, Math.sin(a) * r, up / 2] }), part(new CylinderGeometry(size * 0.72, size * 0.72, 0.02, 24).rotateX(Math.PI / 2), ink('steel', -0.1), { at: [Math.cos(a) * r, Math.sin(a) * r, 0.02] })]), flat));
  });
  // 選んだ星を囲む、4 つの角のしるし
  const aim = new Group(), corner = weld([0, 1, 2, 3].flatMap(i => { const [x, y] = [[-1, -1], [1, -1], [1, 1], [-1, 1]][i]; return [part(new BoxGeometry(0.34, 0.09, 0.03), ink('mark'), { at: [x * 0.86, y * 1.0, 0] }), part(new BoxGeometry(0.09, 0.34, 0.03), ink('mark'), { at: [x * 1.0, y * 0.86, 0] })]; })); aim.add(new Mesh(corner, look({ paint: 'k = 0.8;' })));
  table.add(new Mesh(base, smooth), plate, wheel); table.rotation.x = -LEAN; scene.add(sky.sheet, table, aim);
  let turn = turnTo(0), pop = 0, last = 0; const v = new Vector3(), places = PLACE.map(() => ({ at: new Vector3(), stop: 3 }));
  return {
    scene, ground: sky, places,
    /** 選んだ星の、いまの場所 */
    chosen: v,
    tick({ dt, time, calm }: Moment, { aspect, slim }: Frame, star: number) {
      const soft = (speed: number) => (calm ? 1 : 1 - Math.exp(-dt * speed));
      if (star !== last) { last = star; pop = 0; } pop += dt;
      let gap = (turnTo(star) - turn) % (Math.PI * 2); if (gap > Math.PI) gap -= Math.PI * 2; if (gap < -Math.PI) gap += Math.PI * 2; turn += gap * soft(4.2);
      table.position.set(slim ? 0 : across(0.742, aspect), slim ? -2.35 : -0.52, 0); table.scale.setScalar(slim ? Math.min(0.70, HALF_FIT * aspect) : Math.min(1, aspect / 1.74)); wheel.rotation.z = turn + (calm ? 0 : 0.012 * Math.sin(time * 0.35));
      stars.forEach((one, i) => { const to = +(i === star); own[i].on.value += (to - own[i].on.value) * soft(5); one.scale.setScalar(PLACE[i].size * (1 + 0.55 * own[i].on.value)); one.rotation.set(1.1, 0, -wheel.rotation.z + time * (calm ? 0 : 0.10 + 0.02 * i)); });
      table.updateMatrixWorld(true);
      stars.forEach((one, i) => { one.getWorldPosition(places[i].at); if (i === star) v.copy(places[i].at); places[i].at.y -= one.scale.x * table.scale.x + 0.12; });
      const size = stars[star].scale.x * table.scale.x * 1.42; aim.position.copy(v); aim.scale.setScalar(size * (1 + (calm ? 0 : 0.7 * Math.exp(-pop * 7)))); aim.rotation.z = calm ? 0 : 0.8 * Math.exp(-pop * 6);
    },
  };
}
/** 縦長の画面で、円盤が横幅に収まる大きさ */
const HALF_FIT = 1.02;
