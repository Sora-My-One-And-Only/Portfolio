import { AdditiveBlending, Group, Mesh, MeshBasicMaterial, type Texture } from 'three';
import { EYES, type Eyes } from './bots';
import { gasket, inlay, paint, RUBBER } from './shapes';
import { GLASS, plastic, SEAL, toy } from './studio';

/** 主役の顔：殻（onto）にはめこんだ黒いガラスに、ロボットたちと同じ、灯りの目が 2 つ。wide・high は、ガラスの幅と高さの半分。sheet は、目の絵（bots.ts） */
export function face(sheet: Texture, wide: number, high: number, onto: (x: number, y: number) => number) {
  const all = new Group(), map = sheet.clone(); map.repeat.set(0.25, 0.5); map.needsUpdate = true;
  const glass = new Mesh(inlay(wide, high, 3.4, onto, 0.05), plastic(GLASS, { roughness: 0.16, clearcoatRoughness: 0.03 })), ring = new Mesh(paint(gasket(wide, high, 3.4, onto, 0.055), SEAL, RUBBER), toy());
  const tall = high * 0.82, led = new Mesh(inlay(tall * 1.76, tall, 9, (x, y) => onto(x, y) + 0.065, 0, 6, 40), new MeshBasicMaterial({ map, transparent: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false }));
  all.add(glass, ring, led);
  let now = '';
  return { all, look(eyes: Eyes) { if (eyes === now) return; now = eyes; const i = EYES.indexOf(eyes); map.offset.set(i % 4 / 4, i < 4 ? 0.5 : 0); } };
}
