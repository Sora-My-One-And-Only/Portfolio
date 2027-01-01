import { type BufferGeometry, DoubleSide, Group, Mesh, PlaneGeometry, ShaderMaterial, type Vector3 } from 'three';
import { onto } from '../sheet';
import { dice } from './land';
import { AIR, light, toon } from './look';
import type { Pieces } from './pieces';
import { scatter, wild } from './stone';
import { forged, timber } from './wear';

/** 炎：重ねた板に、外は橙、中は黄の、2 段の色。揺れるだけで、明滅はさせない */
export function flame(size: number) {
  const mesh = new Mesh(new PlaneGeometry(1, 1.5).translate(0, 0.75, 0), new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide, uniforms: { ...light, size: { value: size } },
    vertexShader: 'uniform float size; varying vec2 vUv; void main() { vUv = uv; vec4 w = viewMatrix * modelMatrix * vec4(0.0, position.y * size, 0.0, 1.0); w.x += position.x * size; gl_Position = projectionMatrix * w; }',
    fragmentShader: `${AIR} varying vec2 vUv;
      float lick(vec2 p, float k) { p.x += (0.10 * sin(p.y * 6.0 - time * 5.2 + k) + 0.05 * sin(p.y * 13.0 - time * 8.0 + k * 2.0)) * p.y; float w = 0.40 * pow(max(0.0, 1.0 - p.y), 0.75) * smoothstep(-0.05, 0.16, p.y); return w - abs(p.x); }
      void main() {
        vec2 p = vec2(vUv.x - 0.5, vUv.y); float a = max(lick(p, 0.0), max(lick(vec2(p.x + 0.16, p.y * 1.45), 2.0), lick(vec2(p.x - 0.17, p.y * 1.30), 4.0))), b = lick(vec2(p.x * 1.55, p.y * 1.5 + 0.02), 1.0);
        vec3 c = mix(vec3(1.0, 0.30, 0.04), vec3(1.0, 0.78, 0.26), smoothstep(0.0, 0.05, b)); float on = smoothstep(0.0, 0.035, a);
        gl_FragColor = vec4(sink(c * 1.15), on * (1.0 - veil));
        #include <colorspace_fragment>
      }` }));
  mesh.renderOrder = 6;
  return mesh;
}

/** たき火：石の輪と、組んだ薪。pot を付けると、鍋がかかる */
export function campfire(pot: boolean, stone: BufferGeometry, kit: Pieces) {
  const all = new Group(), stones = scatter(stone, wild({ size: 0.42 }), Array.from({ length: 9 }, (_, i) => ({ at: [Math.cos(i * 0.698) * 0.52, 0.05, Math.sin(i * 0.698) * 0.52], turn: [0, i * 1.7, 0], size: 0.13 + dice(i, 1, 81) * 0.06, tone: 0.85 + dice(i, 2, 81) * 0.2 })));
  all.add(stones, new Mesh(kit.logs, timber(['#2c1e16', '#6b4a33'], ['#8b6340', '#d3a877'])));
  if (pot) all.add(new Mesh(kit.pot, forged(['#232429', '#5a5c66'], ['#232429', '#5a5c66'], 0.35)), new Mesh(kit.soup, toon({ soft: 0.14, paint: 'base = mix(vec3(0.30, 0.12, 0.03), vec3(0.52, 0.27, 0.08), smoothstep(0.42, 0.20, length(vSpot.xz))) * vTint.r * 1.25;' })));
  const fire = flame(pot ? 0.42 : 0.66); fire.position.y = 0.06; all.add(fire);
  all.traverse(one => { if (one !== fire) one.layers.enable(1); });
  return { all, fire };
}

/** 道しるべ：1 本の柱に、向きの違う 4 枚の板。板の面には、画面の文字をぴったり重ねる（data-sheet） */
export const [BOARD_W, BOARD_H] = [1.86, 0.33];
export function signpost(at: Vector3, face: number, stone: BufferGeometry, kit: Pieces) {
  const all = new Group(), plank = timber(['#8a6138', '#cba36e'], ['#7a5230', '#b98a58'], 0.7);
  all.position.copy(at); all.rotation.y = face;
  all.add(new Mesh(kit.pole, timber(['#4b3524', '#957250'], ['#8b6340', '#cda274'])), scatter(stone, wild({ size: 0.5 }), [{ at: [0.22, 0.03, 0.02], turn: [0, 0.6, 0], size: 0.24 }, { at: [-0.19, 0.0, 0.07], turn: [0.1, 2.4, 0], size: 0.19, tone: 0.9 }, { at: [0.03, -0.02, 0.17], turn: [0, 4.1, 0.1], size: 0.14, tone: 1.06 }]));
  const boards = [0, 1, 2, 3].map(i => {
    const way = i % 2 ? -1 : 1, seat = new Group();
    seat.add(new Mesh(kit[`board${i}`], plank)); seat.position.set(way * 0.16, 2.22 - i * 0.44, 0.02); seat.rotation.set(0, [0.10, -0.12, 0.05, -0.08][i], [0.035, -0.03, -0.045, 0.028][i]);
    all.add(seat);
    return { seat, home: seat.rotation.clone(), swing: 0, speed: 0, sheet: onto(seat, BOARD_W - 0.30, BOARD_H, [way * -0.03, 0, 0.045]) };
  });
  all.traverse(one => one.layers.enable(1));
  return {
    all, boards,
    /** 指された板は、釘を軸に、ぐらりと揺れる */
    tick(dt: number, on: number) {
      boards.forEach((one, i) => { if (on === i && one.swing === 0 && Math.abs(one.speed) < 0.01) one.speed = i % 2 ? 1.5 : -1.5; one.speed += (-one.swing * 90 - one.speed * 5.5) * dt; one.swing += one.speed * dt; if (Math.abs(one.swing) + Math.abs(one.speed) < 0.004) one.swing = one.speed = 0; one.seat.rotation.z = one.home.z + one.swing; });
    },
  };
}
