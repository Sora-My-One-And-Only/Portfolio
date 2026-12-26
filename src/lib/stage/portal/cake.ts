import { CylinderGeometry, Group, LatheGeometry, Mesh, MeshStandardMaterial, SphereGeometry, Vector2, type Object3D } from 'three';
import whole from '../../../assets/models/portal/cake.pack?url';
import piece from '../../../assets/models/portal/cakeslice.pack?url';
import { isMesh, model } from '../load';

/** なくなっていく順番（45 度ずつの、何番目か）。野原のカメラのほうを向いている切れから減る */
const ORDER = [5, 4, 6, 3, 7, 2, 1, 0];
const DISH: [number, number][] = [[0, 0], [0.090, 0], [0.150, 0.007], [0.153, 0.010], [0.148, 0.011], [0.090, 0.005], [0, 0.005]];
/** お返しの餅の、皿の上の場所と大きさ */
const RICE = [[-0.045, 0.030, 0.044], [0.050, 0.022, 0.041], [0.002, -0.050, 0.043]];

type Batter = Promise<[Object3D, Object3D]>;
let ready: Batter | undefined;
/** 野原と月の両方に、同じケーキを置く。モデルを読むのは、1 回だけにする */
export const bake = (): Batter => ready ??= Promise.all([model(whole), model(piece)] as const).then(made => [...made] as [Object3D, Object3D], error => { ready = undefined; throw error; });

/** 約束のケーキ 1 台。show(left) で、残りの切れの数を変える（8 はまるごと、0 は、お返しの餅だけ） */
export function serve([full, slice]: Awaited<Batter>, shadow: boolean) {
  // 場所ごとに明かりの数が違うので、形と絵は分け合い、質感だけを写す
  const own = (one: Object3D) => {
    const body = one.clone();
    body.traverse(part => { if (isMesh(part)) { part.material = part.material.clone(); part.castShadow = shadow; } });
    return body;
  };
  const part = (mesh: Mesh) => { mesh.castShadow = shadow; mesh.receiveShadow = true; return mesh; };
  const china = new MeshStandardMaterial({ color: '#d4d7d7', roughness: 0.2 }), rice = new MeshStandardMaterial({ color: '#efede6', roughness: 0.55 });
  const [cut, uncut, wedge] = [new Group(), own(full), own(slice)];
  const wedges = Array.from({ length: 8 }, (_, i) => { const one = new Group().add(i ? wedge.clone() : wedge); one.rotation.y = i * Math.PI / 4; return one; });
  const candle = part(new Mesh(new CylinderGeometry(0.0042, 0.0042, 0.062, 12).translate(0, 0.111, 0), rice));
  const balls = RICE.map(([x, z, r]) => { const one = part(new Mesh(new SphereGeometry(r, 24, 16), rice)); one.position.set(x, 0.005 + r * 0.72, z); one.scale.y = 0.76; return one; });
  cut.add(part(new Mesh(new LatheGeometry(DISH.map(([r, y]) => new Vector2(r, y)), 64), china)), ...wedges, candle, ...balls);
  const body = new Group().add(uncut, cut);
  const show = (left: number) => {
    uncut.visible = left === 8;
    cut.visible = left < 8;
    wedges.forEach((one, i) => { one.visible = ORDER.indexOf(i) >= 8 - left; });
    candle.visible = left > 0;
    for (const one of balls) one.visible = !left;
  };
  return { body, show };
}
