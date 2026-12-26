import { CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, LatheGeometry, Mesh, PlaneGeometry, ShaderMaterial, Shape, TorusGeometry, Vector2, type Vector3 } from 'three';
import { onto } from '../sheet';
import { part, rock, weld } from '../forge';
import { dice } from './land';
import { AIR, light, toon } from './look';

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
export function campfire(pot: boolean) {
  const all = new Group(), stones = Array.from({ length: 9 }, (_, i) => part(rock(i + 3, 1, 0.7), i % 2 ? '#8d857a' : '#a49a8b', { at: [Math.cos(i * 0.698) * 0.52, 0.05, Math.sin(i * 0.698) * 0.52], turn: [0, i, 0], size: 0.12 + dice(i, 1, 81) * 0.06 }));
  const logs = Array.from({ length: 5 }, (_, i) => part(new CylinderGeometry(0.045, 0.055, 0.62, 7), i % 2 ? '#5c4230' : '#6f5038', { at: [Math.cos(i * 1.257) * 0.15, 0.13, Math.sin(i * 1.257) * 0.15], turn: [Math.sin(i * 1.257) * -1.05, 0, Math.cos(i * 1.257) * 1.05] }));
  const iron = '#3b3a3d', bowl = [[0.02, 0], [0.26, 0.03], [0.40, 0.13], [0.45, 0.28], [0.43, 0.36], [0.47, 0.39], [0.40, 0.385], [0.36, 0.30], [0, 0.29]].map(([x, y]) => new Vector2(x, y));
  const legs = [0, 1, 2].map(i => part(new CylinderGeometry(0.022, 0.026, 0.62, 6), iron, { at: [Math.cos(i * 2.094) * 0.44, 0.31, Math.sin(i * 2.094) * 0.44], turn: [Math.sin(i * 2.094) * 0.14, 0, -Math.cos(i * 2.094) * 0.14] }));
  all.add(new Mesh(weld([...stones, ...logs]), toon({ flat: true, soft: 0.14 })));
  if (pot) all.add(new Mesh(weld([part(new LatheGeometry(bowl, 22), iron, { at: [0, 0.42, 0] }), part(new TorusGeometry(0.455, 0.022, 6, 28).rotateX(Math.PI / 2), '#59575b', { at: [0, 0.805, 0] }), part(new CylinderGeometry(0.37, 0.37, 0.01, 22), '#b98a4a', { at: [0, 0.725, 0] }), ...legs, ...[-1, 1].map(s => part(new TorusGeometry(0.07, 0.016, 6, 14), iron, { at: [s * 0.50, 0.72, 0] }))]), toon({ soft: 0.14, side: DoubleSide })));
  const fire = flame(pot ? 0.42 : 0.66); fire.position.y = 0.06; all.add(fire);
  all.traverse(one => { if (one !== fire) one.layers.enable(1); });
  return { all, fire };
}

/** 道しるべ：1 本の柱に、向きの違う 4 枚の板。板の面には、画面の文字をぴったり重ねる（data-sheet） */
export const [BOARD_W, BOARD_H] = [1.86, 0.33];
export function signpost(at: Vector3, face: number) {
  const all = new Group(), wood = toon({ soft: 0.16, paint: 'float grain = sin(vSpot.y * 46.0 + 2.2 * sin(vSpot.x * 3.1) + 3.0 * sin(vSpot.x * 0.9)) * 0.5 + 0.5; base *= 0.90 + 0.10 * grain; base *= 1.0 - 0.14 * smoothstep(0.90, 1.0, grain);' });
  all.position.copy(at); all.rotation.y = face;
  const pole = new Mesh(weld([part(new CylinderGeometry(0.075, 0.10, 2.75, 9), '#7d6248', { at: [0, 1.28, -0.085] }), part(new CylinderGeometry(0.10, 0.10, 0.06, 9), '#5d4733', { at: [0, 2.66, -0.085] }), part(rock(6, 1, 0.6), '#9b9184', { at: [0.20, 0.02, 0], size: 0.22 }), part(rock(8, 1, 0.6), '#857c70', { at: [-0.16, 0.0, 0.05], size: 0.17 })]), wood);
  all.add(pole);
  const boards = [0, 1, 2, 3].map(i => {
    const way = i % 2 ? -1 : 1, [w, h] = [BOARD_W / 2, BOARD_H / 2], shape = new Shape(), seat = new Group(), nail = (x: number) => part(new CylinderGeometry(0.014, 0.014, 0.02, 8).rotateX(Math.PI / 2), '#3d3530', { at: [0, x, 0.045] });
    // 片方の端は矢印の形、もう片方は、割れた木口
    ([[-w, -h * 0.86], [-w + 0.05, -h * 0.2], [-w - 0.02, h * 0.3], [-w + 0.03, h], [w - 0.16, h * 0.96], [w + 0.13, 0.01], [w - 0.17, -h]] as const).forEach(([x, y], k) => (k ? shape.lineTo(x * way, y) : shape.moveTo(x * way, y)));
    const plank = new ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1 }); plank.translate(0, 0, -0.02);
    const mesh = new Mesh(weld([part(plank, ['#b08a5c', '#a37d54', '#b8946a', '#9c7850'][i]), nail(0.075), nail(-0.075)]), wood);
    seat.add(mesh); seat.position.set(way * 0.16, 2.22 - i * 0.44, 0.02); seat.rotation.set(0, [0.10, -0.12, 0.05, -0.08][i], [0.035, -0.03, -0.045, 0.028][i]);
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
