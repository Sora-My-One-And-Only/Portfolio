import { BoxGeometry, type BufferGeometry, ConeGeometry, CylinderGeometry, DoubleSide, Group, LatheGeometry, Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, Vector3 } from 'three';
import { grid, loose, part, rock, weld } from '../forge';
import { clamp, dice, mix, ramp } from '../maths';
import { raw } from '../raw';
import type { View } from '../views';
import type { Folk } from './folk';
import { WALK } from './horse';
import { cutout, fir } from './land';
import { air, BASE, cut, flat, INK, light, RED, RUST, SUN } from './print';
import type { Mount } from './ridge';
import { DISC } from './sky';

export type Sitter = (look: { coat: string; fur: string; hero?: boolean }, lamp: ReturnType<typeof light>) => Folk;
/** 炎：3 色の、輪郭のはっきりした舌が、立ちのぼる */
const flame = () => new ShaderMaterial({ uniforms: { ...air, red: { value: raw('#d8321a') }, sun: { value: raw(SUN) }, core: { value: raw('#fff1c4') } }, side: DoubleSide, transparent: true, depthWrite: false,
  vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `${BASE}uniform vec3 red, sun, core; varying vec2 vUv; void main() {
    float y = vUv.y, x = (vUv.x * 2.0 - 1.0) + (noise(vec2(y * 2.2 - time * 1.4, 3.0)) - 0.5) * 0.7 * y, lick = noise(vec2(x * 3.0 + 7.0, y * 2.3 - time * 2.3)) * 0.75 + noise(vec2(x * 7.0, y * 5.0 - time * 3.7)) * 0.35;
    float k = 1.02 - y * 1.02 - abs(x) * (1.15 + y * 0.9) + (lick - 0.55) * (0.30 + y * 1.25), w = fwidth(k); vec3 c = mix(mix(red, sun, smoothstep(-w, w, k - 0.22)), core, smoothstep(-w, w, k - 0.58)); gl_FragColor = vec4(eyed(c), smoothstep(-w, w, k - 0.03)); }` });
/** 焚き火に照らされた地面。日と同じ、筋の切れた丸 */
const hearth = () => new ShaderMaterial({ uniforms: { ...air, a: { value: raw('#7a1610') }, b: { value: raw('#c4301a') }, spin: { value: 0 } }, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `${BASE}uniform vec3 a, b; uniform float spin; varying vec2 vUv; ${DISC} void main() { vec2 d = vUv * 2.0 - 1.0; float beat = 0.94 + 0.05 * noise(vec2(time * 3.0, 1.0)); gl_FragColor = vec4(eyed(mix(a, b, disc(d, 0.46 * beat))), disc(d, 0.92 * beat)); }` });

const SEATS: [number, number, number][] = [[1.02, 0.40, -0.26], [0.62, 0.17, -1.62], [-2.15, 0.62, -1.75]];
/** プロフィール：夜の営火。主役は、火のそばで日記を書いている */
export function camp(sit: Sitter, mount: Mount) {
  const scene = new Scene(), camera = new PerspectiveCamera(27, 1.6, 0.1, 80), lamp = light([0, 0.52, 0.10], { point: true, cut: [0.10, 0.66], lit: '#ffc64a', reach: 2.1 }), bits = cut(lamp), wood = cut(lamp, { tone: '#6e2a16' }), put = (shape: BufferGeometry, m = bits) => { const one = new Mesh(shape, m); scene.add(one); return one; };
  const glow = new Mesh(new PlaneGeometry(7.6, 7.6).rotateX(-Math.PI / 2), hearth()); glow.position.y = 0.002; scene.add(glow); const soil = new Mesh(new PlaneGeometry(60, 30).rotateX(-Math.PI / 2), flat(INK)); soil.position.set(0, -0.004, -4); soil.renderOrder = -1; scene.add(soil);
  const trees = cutout(); trees.quad([-26, -0.2], [26, -0.2], [26, 0.5], [-26, 0.5]); for (let i = 0; i < 34; i++) fir(trees, -17 + i * 1.03 + 0.5 * Math.sin(i * 4.1), 0.2, 2.6 + 2.6 * dice(i, 3), i + 60); const wall = new Mesh(trees.done(-9), flat('#050303')); scene.add(wall);
  put(weld([...Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283; return part(rock(i + 2, 1), '#8a4a30', { at: [Math.sin(a) * 0.46, 0.05, Math.cos(a) * 0.40 + 0.05], size: 0.105 + 0.03 * Math.sin(i * 3) }); })]));
  put(weld([0.4, 1.5, 2.6, -0.5].map((a, i) => part(new CylinderGeometry(0.045, 0.055, 0.72, 8), '#5a2414', { at: [Math.sin(a) * 0.13, 0.085 + 0.022 * i, Math.cos(a) * 0.13 - 0.03], turn: [1.36, a, 0] }))), flat());
  put(part(new CylinderGeometry(0.15, 0.16, 1.05, 12), '#6e2a16', { at: [-1.22, 0.17, 0.02], turn: [Math.PI / 2, 0, 0.5] }), wood); put(part(new BoxGeometry(0.52, 0.36, 0.42), '#6e2a16', { at: [1.06, 0.18, -0.30], turn: [0, -0.5, 0] }), wood); put(part(new CylinderGeometry(0.17, 0.19, 0.27, 12), '#6e2a16', { at: [0.70, 0.135, 0.92] }), wood);
  // 天幕と荷馬車：火の側だけが、浮かび上がる
  const tent = (x: number, z: number, turn: number, s: number) => { const g = new Group(); g.add(new Mesh(weld([loose(grid((u, v) => [(u * 2 - 1) * 1.25, 1.75 * (1 - Math.abs(u * 2 - 1)) - 0.05 * Math.sin(v * 7) * u * (1 - u) * 4, (v - 0.5) * 2.6], 8, 6, () => '#d9b48a')), loose(part(new CylinderGeometry(0.03, 0.03, 1.95, 6), '#6e2a16', { at: [0, 0.95, 1.31] }))]), cut(lamp, { side: DoubleSide, teeth: 7, rough: 0.55 }))); g.position.set(x, 0, z); g.rotation.y = turn; g.scale.setScalar(s); scene.add(g); };
  tent(2.55, -2.5, -0.75, 1.05); tent(-3.6, -3.1, 0.75, 1.1);

  const hero = sit({ coat: RED, fur: '#f3efe6', hero: true }, lamp); hero.sit(); hero.root.position.set(-1.14, 0.38, 0.12); hero.root.rotation.y = 0.86; hero.chest.rotation.x = 0.20; scene.add(hero.root);
  const book = new Mesh(weld([part(new BoxGeometry(0.30, 0.018, 0.22), '#23100c'), part(new BoxGeometry(0.28, 0.02, 0.20), '#f3efe6', { at: [0, 0.012, 0] })]), bits); book.position.set(0, 0.105, 0.33); book.rotation.x = 0.50; hero.root.add(book);
  const pencil = new Mesh(part(new CylinderGeometry(0.008, 0.008, 0.16, 5), SUN), bits); pencil.position.set(0.02, -0.26, 0.05); pencil.rotation.x = -0.5; hero.arms[1].low.add(pencil);
  const LOOKS = [{ coat: '#23100c', fur: '#d9b48a' }, { coat: RUST, fur: '#7a4a30' }, { coat: '#3a1a12', fur: '#d9b48a' }], pals = LOOKS.map(look => [sit(look, lamp), sit({ coat: look.coat, fur: '#f3efe6', hero: true }, lamp)]);
  pals.forEach((pair, i) => pair.forEach(one => { if (i < 2) one.sit(); else one.stand(); one.root.position.set(...SEATS[i]); one.root.rotation.y = [-0.95, -0.30, 0.75][i]; scene.add(one.root); }));
  const nags = [[-1.0, -4.3, 1.9], [0.6, -4.9, 1.2]].map(([x, z, turn], i) => { const { horse } = mount(i ? '#3a1a12' : '#8a1d12', { coat: RUST, fur: '#d9b48a' }, lamp, false); horse.root.position.set(x, 0, z); horse.root.rotation.y = turn; scene.add(horse.root); return horse; });
  const bottle = new Mesh(weld([part(new LatheGeometry([[0, 0], [0.052, 0.004], [0.055, 0.15], [0.046, 0.185], [0.019, 0.215], [0.017, 0.275], [0.023, 0.28], [0.022, 0.295], [0, 0.296]].map(([x, y]) => new Vector2(x, y)), 16), '#a8541a'), part(new CylinderGeometry(0.057, 0.057, 0.075, 16, 1, true), '#f3efe6', { at: [0, 0.088, 0] })]), bits); bottle.position.set(0.70, 0.27, 0.92); scene.add(bottle);
  const fire = new Mesh(new PlaneGeometry(0.92, 1.25).translate(0, 0.56, 0), flame()); fire.position.set(0, 0.10, 0.24); fire.renderOrder = 2; scene.add(fire);
  const sparks = Array.from({ length: 16 }, () => { const one = new Mesh(new ConeGeometry(0.014, 0.035, 4), flat('#ffc64a')); scene.add(one); return one; }), at = new Vector3(0.70, 0.42, 0.92), heat = new Vector3(0, 0.55, 0.12), voice = new Vector3(-1.02, 1.78, 0.12);
  let [ink, face] = [0, 0];
  return {
    scene, camera, at, heat, voice,
    /** drunk：酒びんの彩蛋の時計（始まっていなければ -1）。書いている手は、押しても止まらない */
    draw(view: View, { time, shift, near, drunk, calm }: { time: number; shift: number; near: number; drunk: number; calm: boolean }) {
      const tall = view.w / view.h < 1.15, sway = drunk < 0 ? 0 : ramp(0.1, 1.2, drunk) * (1 - ramp(6.2, 7.4, drunk)); camera.fov = tall ? 25 : Math.atan(0.208 * Math.max(1, 1.78 * view.h / view.w)) * 360 / Math.PI; camera.position.set(0.10 * Math.sin(time * 0.23) + (calm ? 0 : 0.42 * sway * Math.sin(drunk * 1.7)), 1.42, 9.2); camera.lookAt(0, tall ? 0.98 : 1.20, 0); camera.rotation.z = calm ? 0 : sway * 0.105 * Math.sin(drunk * 1.9 + 0.4); if (shift) camera.setViewOffset(view.w, view.h, shift * view.w, 0, view.w, view.h); else camera.clearViewOffset(); camera.updateProjectionMatrix();
      lamp.reach.value = 2.1 + 0.16 * Math.sin(time * 7.3) * Math.sin(time * 3.1) + 0.10 * Math.sin(time * 12.7);
      // 書く手：何文字か書いては、止まって、火を見る
      const line = time * 0.32 % 1, writes = line < 0.78 ? 1 : 0; ink += (writes - ink) * 0.08; const [a, b] = [Math.sin(time * 9.5) * 0.05 * ink, Math.sin(time * 3.2) * 0.10 * ink]; hero.pose(hero.arms[0], 0.72, 0.10, 1.10, -0.55); hero.pose(hero.arms[1], 0.66 + a, 0.06, 1.24 + a, -0.42 + b); hero.head.rotation.set(0.26 * ink - 0.02, -0.12 - 0.35 * (1 - ink), 0); hero.ears.forEach((one, i) => { one.rotation.z = -0.10 * hero.legs[i].s + 0.03 * Math.sin(time * 1.3 + i * 2); });
      const other = drunk > 1.0 && drunk < 6.0; pals.forEach((pair, i) => pair.forEach((one, k) => {
        one.root.visible = !!k === other; const breathe = Math.sin(time * 1.4 + i * 2.1); one.chest.rotation.x = 0.10 + 0.025 * breathe; one.head.rotation.x = 0.04 + 0.03 * breathe - (i === 0 ? 0.10 * Math.max(0, Math.sin(time * 0.6)) : 0);
        const turn = drunk < 0 ? 0 : ramp(0.7 + i * 0.25, 1.5 + i * 0.25, drunk) * (1 - ramp(5.6, 6.6, drunk)); one.head.rotation.y = mix(0.14 * Math.sin(time * 0.35 + i * 1.7), [0.85, 0.05, -0.70][i], turn);
        const cheers = turn * Math.max(0, Math.sin((drunk - 2.2 - i * 0.3) * 2.4)); if (i < 2) { one.pose(one.arms[0], 0.80, 0.12, 0.90, -0.4); one.pose(one.arms[1], mix(0.95, 2.2, cheers), 0.12 + 0.3 * cheers, 1.05, -0.4); } else { one.pose(one.arms[0], 0.10, 0.12, 0.25); one.pose(one.arms[1], mix(0.55 + 0.25 * Math.max(0, Math.sin(time * 0.5)), 2.3, cheers), 0.12, 1.5, -0.3); } }));
      face += ((near > 0.5 ? 1 : 0) - face) * 0.15; bottle.rotation.z = 0.13 * face * Math.sin(time * 9) + (drunk >= 0 && drunk < 1 ? 0.6 * Math.sin(Math.min(1, drunk * 1.4) * Math.PI) : 0);
      nags.forEach((one, i) => { one.go(WALK, 0.12 + i * 0.3, 0); one.crest.rotation.x = 1.05 + 0.10 * Math.sin(time * 0.5 + i * 2); one.dock.rotation.z = 0.35 * Math.sin(time * 1.1 + i) * Math.max(0, Math.sin(time * 0.3 + i)); });
      sparks.forEach((one, i) => { const t = (time * (0.22 + 0.10 * dice(i, 1)) + dice(i, 2)) % 1; one.position.set(0.22 * Math.sin(i * 2.4) + 0.22 * Math.sin(t * 5 + i), 0.6 + t * 2.3, 0.05 + 0.2 * Math.cos(i * 1.7)); one.scale.setScalar(clamp((1 - t) * 1.6) * (0.7 + dice(i, 4))); one.rotation.z = t * 9 + i; });
    },
  };
}
