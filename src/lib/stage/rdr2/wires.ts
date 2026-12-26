import { BoxGeometry, BufferAttribute, BufferGeometry, ConeGeometry, CylinderGeometry, DoubleSide, InstancedMesh, LatheGeometry, Matrix4, Mesh, PerspectiveCamera, Scene, ShaderMaterial, Sphere, SphereGeometry, Vector2, Vector3 } from 'three';
import { part, weld } from '../forge';
import { clamp, dice, mix, ramp } from '../maths';
import { raw } from '../raw';
import type { View } from '../views';
import { WALK } from './horse';
import { crest, cutout, dead, grass, ground } from './land';
import { air, BASE, flat, INK, light } from './print';
import type { Mount } from './ridge';

const [STEP, MANY, LANE] = [17, 24, 3.1], WIRES = [[-0.92, 6.86], [-0.40, 6.86], [0.40, 6.86], [0.92, 6.86], [-0.72, 6.10], [0.72, 6.10]] as const, sag = (t: number) => -1.05 * 4 * t * (1 - t);
/** 電線の上の 1 点。u は、手前の柱から数えた、柱いくつ分か */
const along = (wire: number, u: number, to = new Vector3()) => to.set(LANE + WIRES[wire][0], WIRES[wire][1] + sag(u - Math.floor(u)), 9 - u * STEP);

/** 電線。どんなに遠くても、細くなりすぎない。電码（光の粒）は、手前から奥へ走る */
function strands() {
  const [at, next, side, far]: number[][] = [[], [], [], []], index: number[] = [], a = new Vector3(), b = new Vector3(), cuts = 12;
  WIRES.forEach((_, w) => { for (let i = 0; i < (MANY - 1) * cuts; i++) { const u = i / cuts, base = at.length / 3; along(w, u, a); along(w, u + 0.9999 / cuts, b); for (const [p, q, s] of [[a, b, 1], [a, b, -1], [b, a, -1], [b, a, 1]] as const) { at.push(p.x, p.y, p.z); next.push(q.x, q.y, q.z); side.push(p === a ? s : -s); far.push(p === a ? u : u + 1 / cuts); } index.push(base, base + 1, base + 2, base + 1, base + 3, base + 2); } });
  const shape = new BufferGeometry(); shape.setAttribute('position', new BufferAttribute(new Float32Array(at), 3)); shape.setAttribute('ahead', new BufferAttribute(new Float32Array(next), 3)); shape.setAttribute('edge', new BufferAttribute(new Float32Array(side), 1)); shape.setAttribute('far', new BufferAttribute(new Float32Array(far), 1)); shape.setIndex(index); shape.boundingSphere = new Sphere(new Vector3(), 9999);
  const m = new ShaderMaterial({ side: DoubleSide, uniforms: { ...air, ink: { value: raw(INK) }, hot: { value: raw('#ffd23c') }, code: { value: 0 }, power: { value: 0 } },
    vertexShader: `attribute vec3 ahead; attribute float edge, far; uniform vec4 pane; uniform float code, power; varying float vHot; float lump(float d) { return exp(-d * d * 90.0); }
      void main() { vec4 a = projectionMatrix * modelViewMatrix * vec4(position, 1.0), b = projectionMatrix * modelViewMatrix * vec4(ahead, 1.0); vec2 d = (b.xy / max(0.02, b.w) - a.xy / max(0.02, a.w)) * pane.zw; if (far > 0.0 && dot(d, d) < 1e-9) d = vec2(1.0, 0.0);
        float s = fract(far * 0.42 - code), g = max(max(lump(s - 0.5), lump(s - 0.42)), lump(s - 0.30)); vHot = g * power; vec2 n = normalize(vec2(-d.y, d.x)); float w = max(1.1, 0.018 * pane.w * projectionMatrix[1][1] / a.w) * (1.0 + vHot * 2.2); a.xy += n * edge * w / pane.zw * a.w; gl_Position = a; }`,
    fragmentShader: `${BASE}uniform vec3 ink, hot; varying float vHot; void main() { gl_FragColor = vec4(eyed(mix(ink, hot, smoothstep(0.25, 0.5, vHot))), 1.0); }` });
  const one = new Mesh(shape, m); one.frustumCulled = false; return { one, own: m.uniforms };
}
/** 電線に止まる鳥：どの wire の、どこに（u）。電码が足もとを通ると、跳ねる */
const FLOCK = [[0, 1.30], [0, 1.42], [1, 1.86], [3, 1.24], [3, 1.62], [3, 1.71], [4, 2.35], [5, 2.20], [2, 2.72], [0, 2.62], [3, 3.40]] as const;

/** 連絡先：日が落ちきったあとの荒野。電線が、柱から柱へ、地平線まで続いている */
export function wires(mount: Mount) {
  const scene = new Scene(), camera = new PerspectiveCamera(42, 1.6, 0.1, 900), m = new Matrix4(), black = flat(INK), v = new Vector3();
  const post = weld([part(new CylinderGeometry(0.10, 0.155, 8.4, 9), INK, { at: [0, 3.6, 0] }), part(new BoxGeometry(2.3, 0.16, 0.14), INK, { at: [0, 6.66, 0.09] }), part(new BoxGeometry(1.8, 0.16, 0.14), INK, { at: [0, 5.90, 0.09] }), ...[-1, 1].map(s => part(new BoxGeometry(0.06, 0.95, 0.05), INK, { at: [0.36 * s, 6.28, 0.10], turn: [0, 0, 0.82 * s] })), ...WIRES.map(([x, y]) => part(new CylinderGeometry(0.045, 0.060, 0.20, 7), INK, { at: [x, y - 0.12, 0.09] }))]);
  const posts = new InstancedMesh(post, black, MANY); for (let i = 0; i < MANY; i++) posts.setMatrixAt(i, m.makeRotationZ((dice(i, 3) - 0.5) * 0.05).setPosition(LANE, -0.1, 9 - i * STEP)); posts.frustumCulled = false; scene.add(posts);
  const line = strands(); scene.add(line.one);
  const land = cutout(), hills = crest(900, 4, [[3, 5], [7, 3.2], [17, 1.1]], 0.7); ground(land, x => hills(x) + 6, 900, 6, 30); const ridge = new Mesh(land.done(), flat('#1c0708')); ridge.position.set(-450, 0, -420); scene.add(ridge);
  const soil = cutout(); soil.quad([-300, 0], [300, 0], [300, -400], [-300, -400]); const floor = new Mesh(soil.done(), black); floor.position.set(0, -0.02, 14); floor.rotation.x = Math.PI / 2; scene.add(floor);
  for (const [z, many, high, seed] of [[-1.5, 700, 0.62, 3], [-9, 700, 0.75, 5], [-24, 600, 0.9, 7], [-60, 500, 1.3, 9]] as const) { const reeds = cutout(), long = 26 + -z * 1.8; grass(reeds, () => 0, long, many, high, seed); const one = new Mesh(reeds.done(), black); one.position.set(-long / 2, 0, z); scene.add(one); }
  const bush = cutout(); dead(bush, 0, 0, 5.2, 17); const tree = new Mesh(bush.done(), black); tree.position.set(-14.5, -0.1, -30); scene.add(tree);
  const bird = weld([part(new SphereGeometry(0.105, 10, 8), INK, { at: [0, 0.12, 0], size: [0.85, 1.15, 1.25] }), part(new SphereGeometry(0.068, 9, 7), INK, { at: [0, 0.27, 0.075] }), part(new ConeGeometry(0.022, 0.085, 5), INK, { at: [0, 0.265, 0.165], turn: [Math.PI / 2, 0, 0] }), part(new BoxGeometry(0.085, 0.022, 0.24), INK, { at: [0, 0.055, -0.20], turn: [0.55, 0, 0] })]), birds = FLOCK.map(([wire, u], i) => { const one = new Mesh(bird, black); along(wire, u, one.position); one.rotation.y = 1.4 + dice(i, 5) * 1.4 * (i % 3 ? 1 : -1); scene.add(one); return one; });
  // 夜空の、緑がかった星の正体
  const saucer = new Mesh(new LatheGeometry([[0, -0.30], [0.9, -0.26], [2.4, 0.02], [2.5, 0.10], [1.15, 0.42], [1.0, 0.75], [0.62, 1.02], [0, 1.10]].map(([x, y]) => new Vector2(x, y)), 28), flat('#17260f')), lamps = new Mesh(weld(Array.from({ length: 11 }, (_, i) => { const a = i / 11 * Math.PI * 2; return part(new SphereGeometry(0.16, 8, 6), '#a9ff7a', { at: [Math.sin(a) * 1.95, -0.02, Math.cos(a) * 1.95] }); })), flat('#a9ff7a')), beam = cutout(); saucer.add(lamps); scene.add(saucer);
  beam.quad([-0.7, -0.3], [0.7, -0.3], [2.6, -9], [-2.6, -9]); const ray = new Mesh(beam.done(), flat('#7bd64a', { alpha: 0.42 })); saucer.add(ray);
  const lamp = light([0.1, 0.16, -1], { cut: [0.34, 0.60], lit: '#ff7a3a' }), rider = mount('#2a1512', { coat: '#c4141b', fur: '#f3efe6', hero: true }, lamp); rider.horse.root.position.set(-2.15, 0, -4.6); rider.horse.root.rotation.y = Math.PI - 0.62; scene.add(rider.horse.root);
  const star = new Vector3(), voice = new Vector3(-2.15, 3.05, -4.6), home = new Vector3(-7.2, 15.6, -34), over = new Vector3(-3.5, 9.6, -21); let code = 0;
  return {
    scene, camera, star, voice, home,
    /** call：メールのボタンを指している強さ。visit：空の星の彩蛋の時計（始まっていなければ -1） */
    draw(view: View, { time, dt, call, visit, shift }: { time: number; dt: number; call: number; visit: number; shift: number }) {
      const tall = view.w / view.h < 1.15; camera.fov = tall ? 50 : 42; camera.position.set(-0.6 + 0.05 * Math.sin(time * 0.21), 0.72, 9.5); camera.rotation.set(tall ? 0.165 : 0.200, 0, 0); if (shift) camera.setViewOffset(view.w, view.h, shift * view.w, 0, view.w, view.h); else camera.clearViewOffset(); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      code += dt * (0.15 + 0.85 * call); line.own.code.value = code; line.own.power.value += (call - line.own.power.value) * 0.12;
      const down = visit < 0 ? 0 : ramp(0.15, 1.7, visit), away = visit < 0 ? 0 : clamp((visit - 4.5) / 0.32) ** 2, here = visit >= 0.1 && visit < 4.85; saucer.visible = here; star.copy(home).lerp(over, down); star.y += (here ? 0.16 * Math.sin(time * 3.1) : 0) + away * 60; star.x += away * 90; star.z -= away * 60; saucer.position.copy(star); saucer.scale.setScalar(mix(0.05, 1, down ** 1.6)); saucer.rotation.y = time * 1.7; ray.rotation.y = -time * 1.7; saucer.rotation.z = 0.05 * Math.sin(time * 2.3); ray.visible = visit > 1.7 && visit < 4.45;
      birds.forEach((one, i) => { const [wire, u] = FLOCK[i], s = ((u * 0.42 - code) % 1 + 1) % 1, near = Math.exp(-((s - 0.44) ** 2) * 60) * line.own.power.value, still = here ? 1 : 0, look = Math.floor(time * 0.5 + dice(i, 2) * 7); along(wire, u, one.position); one.position.y += 0.26 * near * (1 - still); const turn = 1.4 + (dice(i, look, 5) - 0.3) * 2.6; one.rotation.y += ((still ? 0.2 : turn) - one.rotation.y) * 0.14; one.rotation.x = still ? -0.35 : 0.12 * Math.sin(time * 2.1 + i * 1.9); });
      const { horse, man } = rider; horse.go(WALK, 0.10, 0); horse.crest.rotation.x = 0.10 + 0.05 * Math.sin(time * 0.7); horse.dock.rotation.z = 0.30 * Math.sin(time * 1.2) * Math.max(0, Math.sin(time * 0.37)); man.ride(0.2, 0); const up = here ? ramp(0.5, 1.5, visit) : 0; man.head.rotation.x = mix(man.head.rotation.x, -0.62 * up, 0.2); man.head.rotation.y = up * 0.35; man.ears.forEach((one, i) => { one.rotation.z = -0.10 * (i ? -1 : 1) - 0.25 * up * (i ? -1 : 1); }); v.copy(star);
    },
    /** 空の星が、描く所のどこにあるか（heaven の座標） */
    spark(view: View) { v.copy(home).project(camera); return new Vector2((v.x + 1) / 2 * view.w / view.h, (v.y + 1) / 2); },
  };
}
