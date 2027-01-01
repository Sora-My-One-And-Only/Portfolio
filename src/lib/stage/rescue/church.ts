import { MeshStandardMaterial, PointLight, SpotLight, type Vector3Tuple } from 'three';
import church from '../../../assets/models/rescue/church.pack?url';
import intro from '../../../assets/scenes/rescue/glass-intro.webp';
import pane from '../../../assets/scenes/rescue/glass-pane.webp';
import playlog from '../../../assets/scenes/rescue/glass-playlog.webp';
import qa from '../../../assets/scenes/rescue/glass-qa.webp';
import skills from '../../../assets/scenes/rescue/glass-skills.webp';
import { compactGraphics } from '../../graphics';
import { built } from '../clad';
import { CUE } from '../cue';
import { drift } from '../drift';
import { flame } from '../flame';
import { wind } from '../leaves';
import { isMesh, tiled } from '../load';
import type { Room } from '../room';
import { shaft } from '../shaft';
import { congregation } from './congregation';

/** ななめの壁の、窓の左上・右上・左下（右の窓は、左右を返す） */
const side = (m: 1 | -1): [Vector3Tuple, Vector3Tuple, Vector3Tuple] => {
  const [far, near] = [[-2.76, -21.54], [-5.09, -19.21]] as const;
  const [a, b] = m < 0 ? [near, far] : [far, near];
  const at = ([x, z]: readonly [number, number], y: number): Vector3Tuple => [m < 0 ? x - 0.4 : -x + 0.4, y, z - 0.4];
  return [at(a, 17.2), at(b, 17.2), at(a, 8.9)];
};

/**
 * 内陣の 4 枚の色ガラス：質感の名前と絵、窓の左上・右上・左下、光の進む向き、床へ落とす光の色。並びは、プロフィールの項目の順。
 * 絵は scripts/make-rescue-glass.py で、項目ごとに描いた。場所は scripts/scenes/make_church.py と同じ
 */
const WINDOWS: { name: string; art: string; from: [Vector3Tuple, Vector3Tuple, Vector3Tuple]; way: Vector3Tuple; tone: string }[] = [
  { name: 'glass-intro', art: intro, from: side(-1), way: [6, -13, 8], tone: '#8c9dff' },
  { name: 'glass-qa', art: qa, from: [[-1.65, 17.2, -22.5], [1.65, 17.2, -22.5], [-1.65, 8.9, -22.5]], way: [0, -13, 15], tone: '#ff8a70' },
  { name: 'glass-playlog', art: playlog, from: side(1), way: [-6, -13, 8], tone: '#b6e08a' },
  { name: 'glass-skills', art: skills, from: [[-1.45, 6.7, -26.9], [1.45, 6.7, -26.9], [-1.45, 1.75, -26.9]], way: [0, -3, 9], tone: '#9db0ff' },
];

/** ろうそくの火（祭壇・燭台・床）。make_church.py が書き出す場所。はじめの 3 つだけが、まわりを照らす */
const FLAMES: Vector3Tuple[] = [
  [-2.15, 2.44, -19.1], [2.15, 2.44, -19.1], [0.92, 1.91, -20.6],
  [-1.18, 1.89, -20.6], [-0.92, 1.86, -20.6], [1.18, 1.9, -20.6],
  [-1.86, 2.22, -19.19], [-2.15, 2.18, -19.4], [-2.43, 2.17, -19.2], [-2.33, 2.23, -18.86], [-1.98, 2.16, -18.85],
  [2.44, 2.23, -19.19], [2.15, 2.2, -19.4], [1.87, 2.18, -19.2], [1.97, 2.24, -18.86], [2.32, 2.19, -18.85],
  [-3.55, 0.6, -18.6], [-3.75, 0.5, -18.75], [-3.36, 0.46, -18.8], [-3.62, 0.54, -18.95],
  [3.55, 0.6, -18.6], [3.75, 0.5, -18.75], [3.36, 0.46, -18.8], [3.62, 0.54, -18.95],
];

const smallGlass = import.meta.glob<string>('../../../assets/compact/glass/*.webp', { eager: true, import: 'default' });
const PINS: Record<string, Vector3Tuple> = { intro: [-3.75, 8.35, -20.2], qa: [0, 8.35, -21.9], playlog: [3.75, 8.35, -20.2], skills: [0, 0.5, -17.6] };
/** まわりから回りこむ光の強さ（world.ts の light と同じ） */
export const AMBIENT = 0.16;

/** 村の教会。色ガラスの光が、床まで落ちてくる。指した項目の窓だけが、強く光る。綱を引くと、鐘が鳴る（congregation.ts） */
export const CHURCH: Room = {
  pins: PINS,
  async build(stage) {
    const { scene, each, light } = stage;
    const lite = compactGraphics();
    const windows = [{ name: 'glass-pane', art: pane }, ...WINDOWS];
    const dusk = { value: 1 };
    const [, nave, plain, ...arts] = await Promise.all([congregation(stage, PINS, dusk), built(church), ...windows.map(({ name, art }) => {
      const small = smallGlass['../../../assets/compact/glass/' + name + '.webp'];
      return tiled(lite && small ? small : art, true);
    })]);
    const glass = new Map<string, MeshStandardMaterial>();
    nave.traverse(one => { if (isMesh(one) && /^(glass|pane)/.test(one.material.name)) glass.set(one.material.name, one.material); });
    const paint = (name: string, map: typeof plain, power: number) => {
      const skin = glass.get(name)!;
      skin.emissiveMap = map;
      skin.emissive.set('#fff');
      skin.emissiveIntensity = power;
      skin.needsUpdate = true;
      return skin;
    };
    paint('pane', plain, 0.55);
    scene.add(nave);
    const lit = WINDOWS.map(({ name, from, way, tone }, i) => {
      const { beam, power } = shaft({ from, way, map: arts[i], slices: light ? 12 : 26 });
      const [a, b, d] = from, middle = a.map((_, j) => (b[j] + d[j]) / 2);
      const lamp = new SpotLight(tone, 0, 60, 0.34, 0.9, 1);
      lamp.position.set(...middle.map((v, j) => v - way[j] * 0.35) as Vector3Tuple);
      lamp.target.position.set(...middle.map((v, j) => v + way[j]) as Vector3Tuple);
      scene.add(beam, lamp, lamp.target);
      return { glass: paint(name, arts[i], 1), power, lamp, on: 0 };
    });
    // 窓のまわりの石の面を、ほのかに照らす
    const fills = ([[0, 11, -17, 26], [0, 4.5, -24.2, 6]] as const).map(([x, y, z, power]) => {
      const fill = new PointLight('#93a6cc', power, 16, 1.6);
      fill.position.set(x, y, z);
      scene.add(fill);
      return { fill, power };
    });
    const flickers = FLAMES.map((at, i) => {
      const { fire, flicker } = flame({ at, size: [0.030, 0.10], core: '#ffe2ae', edge: '#ff8a34', power: i < 3 ? 9 : 0, reach: 10 });
      scene.add(fire);
      return flicker;
    });
    scene.add(drift({ count: 700, size: 0.018, box: [10, 9, 18], flow: [0.03, -0.03, 0.05], stray: 0.6, color: '#ffe9c4', power: 0.9, opacity: 0.6, glow: true }));
    // 鐘が鳴ると、明かりがいっせいに沈む
    each((now, seconds) => {
      wind.value = now.clock;
      scene.environmentIntensity = AMBIENT * dusk.value;
      for (const { fill, power } of fills) fill.intensity = power * dusk.value;
      for (const flicker of flickers) flicker(now.clock);
      lit.forEach((one, i) => {
        const want = CUE.value < 0 ? 0.5 : CUE.value === i ? 1 : 0.12;
        one.on += (want - one.on) * (1 - Math.exp(-seconds * 5));
        one.power.value = 0.25 * one.on * dusk.value;
        one.lamp.intensity = 62 * one.on * dusk.value;
        one.glass.emissiveIntensity = (0.7 + 2.2 * one.on) * (0.25 + 0.75 * dusk.value);
      });
    });
  },
};
