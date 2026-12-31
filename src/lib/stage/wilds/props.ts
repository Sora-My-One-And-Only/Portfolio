import { CylinderGeometry, ExtrudeGeometry, Group, type Mesh, OrthographicCamera, Path, PerspectiveCamera, Scene, type ShaderMaterial, Shape, SphereGeometry, TorusGeometry, Vector2, type Vector3Tuple, type WebGLRenderer } from 'three';
import { SAG } from '../../wilds/cord';
import { herdArt } from '../../wilds/stampede';
import { dice } from '../maths';
import { primed, print } from '../print';
import { KIND } from '../weave';
import { beast, type Hide, quiet } from './beast';
import { light } from './look';
import { bit, fuse, solid, taper } from './make';

/** 画面の部品に貼る小物：釘・封蝋・骨の札（3 通り）・革ひも */
type Prop = 'nail' | 'seal' | 'tag-0' | 'tag-1' | 'tag-2' | 'cord';
/** 骨の札。角の丸い、いびつな板に、穴をあけて、ひもを通してある */
function tag(seed: number) {
  const plate = new Shape(), many = 26, spot = (i: number): [number, number] => { const a = i / many * 6.2832, k = 1 + 0.045 * (dice(i % many, seed) - 0.5) * 2, c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.abs(c) ** 0.42 * 1.62 * k, Math.sign(s) * Math.abs(s) ** 0.50 * 0.98 * k - 0.16]; };
  plate.moveTo(...spot(0)); plate.splineThru(Array.from({ length: many }, (_, i) => new Vector2(...spot(i + 1)))); [-0.98, 0.98].forEach(x => { const hole = new Path(); hole.absarc(x, 0.60, 0.075, 0, 6.2832, true); plate.holes.push(hole); });
  const body = new ExtrudeGeometry(plate, { depth: 0.10, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.075, bevelSegments: 6, curveSegments: 6 });
  const strings: Vector3Tuple[][] = [-1, 1].map(s => [[s * 0.98, 0.52, 0.02], [s * 0.985, 0.66, 0.24], [s * 0.90, 0.92, 0.14], [s * 0.80, 1.36, 0.02]]);
  return fuse([bit(body, '#cdb486', {}, 0.34, KIND.bone), ...strings.map(way => bit(taper(way, () => 0.034, 22, 10), '#7a4a28', {}, 0.26, KIND.leather)), ...[-1, 1].map(s => bit(new TorusGeometry(0.052, 0.036, 10, 22), '#643a1e', { at: [s * 0.80, 1.34, 0.02] }, 0.26, KIND.leather))]);
}
const wax = () => { const disc = new CylinderGeometry(1, 1.06, 0.26, 44, 3).rotateX(Math.PI / 2), spot = disc.getAttribute('position'); for (let i = 0; i < spot.count; i++) { const [x, y] = [spot.getX(i), spot.getY(i)], a = Math.atan2(y, x), k = 1 + 0.045 * Math.sin(a * 5 + 1) + 0.035 * Math.sin(a * 9 + 2.4); spot.setXY(i, x * k, y * k); } disc.computeVertexNormals(); const ink = '#8f160f'; return fuse([bit(disc, ink, {}, 0.75), bit(new TorusGeometry(0.80, 0.10, 8, 44), ink, { at: [0, 0, 0.12] }, 0.75), bit(new SphereGeometry(0.27, 20, 14), ink, { at: [0, -0.20, 0.10], size: [1, 0.9, 0.55] }, 0.75), ...[-1, 1].map(s => bit(new SphereGeometry(0.115, 14, 12), ink, { at: [s * 0.15, 0.24, 0.12], size: [1, 2.6, 0.8], turn: [0, 0, s * -0.16] }, 0.75))]); };
const nail = () => fuse([bit(new CylinderGeometry(0.72, 0.95, 0.24, 7, 1).rotateX(Math.PI / 2), '#8a8178', {}, 0.60, 0.8 + KIND.steel), bit(new SphereGeometry(0.60, 7, 5), '#a0968c', { at: [0, 0, 0.10], size: [1, 1, 0.28] }, 0.62, 0.8 + KIND.steel)]);
/** 革ひも。2 本をよって、真ん中がたるんだ、1 本の線にする（たるみ方は lib/wilds/cord と同じ） */
const cord = () => fuse([0, Math.PI].map((turn, i) => bit(taper(Array.from({ length: 150 }, (_, k) => { const x = k / 149 * 16.4 - 8.2, a = x * 5.2 + turn; return [x, -SAG(x / 8) * 1.0 + Math.sin(a) * 0.046, Math.cos(a) * 0.046]; }), () => 0.062, 620, 8), i ? '#7a4d2a' : '#98663a', {}, 0.28, KIND.leather)));

/** 撮るための明かり。草原の時刻に合わせず、いつも、左上から照らす */
function studio() { light.sunWay.value.set(-0.42, 0.62, 0.66).normalize(); light.sunTone.value.set(2.5, 2.25, 1.95); light.skyTone.value.set(0.62, 0.66, 0.74); light.floorTone.value.set(0.32, 0.24, 0.17); light.hazeKey.value.x = 0; light.shadeOn.value = 0; light.bolt.value.w = 0; light.lamps.value.forEach(one => { one.w = 0; }); light.blobs.value.forEach(one => { one.w = 0; }); }

/** 小物と、切り替えのときに駆けてくる獣を、1 回だけ絵に起こす。fill は、あとから出てきた部品にも、毎コマ、足りない分だけ貼る */
export async function props(renderer: WebGLRenderer, hide: Hide, look: ShaderMaterial, rest: () => Promise<void>) {
  const shaded = light.shadeOn.value, flat = (w: number, h: number) => { const eye = new OrthographicCamera(-w, w, h, -h, 0.1, 40); eye.position.z = 10; return eye; }, made = new Map<Prop, HTMLCanvasElement>();
  const shot = async (name: Prop, one: Mesh, eye: OrthographicCamera, w: number, h: number) => { const scene = new Scene(); scene.add(one); await primed(renderer, scene, eye); studio(); made.set(name, print(renderer, scene, eye, w, h)); one.geometry.dispose(); await rest(); };
  const pin = solid(nail(), look); pin.rotation.set(0.10, -0.16, 0.4); await shot('nail', pin, flat(1.15, 1.15), 72, 72); await shot('seal', solid(wax(), look), flat(1.18, 1.18), 220, 220);
  for (const i of [0, 1, 2]) await shot(`tag-${i}` as Prop, solid(tag(i * 7 + 3), look), flat(1.85, 1.42), 444, 341);
  await shot('cord', solid(cord(), look), flat(8, 1.2), 2400, 360);
  // 駆けてくる獣：正面から、足の運びを 2 通り
  const herd = new Group(), one = beast(hide, 1, { mane: '#47190f', maneTip: '#a8512a', buff: '#94693b', buffTip: '#dcbf86' }), mood = quiet(), eye = new PerspectiveCamera(27, 1.1, 0.5, 80), scene = new Scene(); herd.add(one.all); scene.add(herd); eye.position.set(0.8, 2.2, -17); eye.lookAt(0, 2.75, 0);
  await primed(renderer, scene, eye);
  for (const step of [0.9, 0.9 + Math.PI]) { mood.step = step; mood.stride = 1; mood.pitch = 0.26; mood.bristle = 0.25; mood.ears = [step > 2 ? 0.5 : -0.5, 0.5]; one.set(mood, -50); studio(); light.sunWay.value.set(0.35, 0.75, 0.35).normalize(); light.sunTone.value.set(3.4, 2.5, 1.5); light.floorTone.value.set(0.66, 0.46, 0.28); herdArt.push(print(renderer, scene, eye, 572, 520)); await rest(); }
  one.body.material.dispose(); one.locks.material.dispose(); light.shadeOn.value = shaded;
  return {
    fill() { for (const to of document.querySelectorAll<HTMLCanvasElement>('.world-wilds canvas[data-prop]:not([data-done])')) { const from = made.get(to.dataset.prop as Prop); if (!from) continue; to.width = from.width; to.height = from.height; to.getContext('2d')!.drawImage(from, 0, 0); to.setAttribute('data-done', ''); } },
  };
}
