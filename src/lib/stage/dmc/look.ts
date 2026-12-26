import { BackSide, BoxGeometry, Color, Mesh, MeshBasicMaterial, Scene, type Vector3Tuple, type WebGLRenderer } from 'three';
import { reflected } from '../practice';

export { DoubleSide, lamp, NOISE, stuff } from '../stuff';

/** 物に映りこむ、暗い撮影所：上に冷たい大きな灯り、右に赤、左に青緑、細い縦の灯りが何本か */
export async function studio(renderer: WebGLRenderer) {
  const room = new Scene(), box = new BoxGeometry(), panel = (hex: string, power: number, at: Vector3Tuple, size: Vector3Tuple, turn = 0) => { const one = new Mesh(box, new MeshBasicMaterial({ color: new Color(hex).multiplyScalar(power) })); one.position.set(...at); one.scale.set(...size); one.rotation.y = turn; room.add(one); };
  room.add(Object.assign(new Mesh(box, new MeshBasicMaterial({ color: new Color('#0a0f1a'), side: BackSide })), {})); room.children[0].scale.set(20, 12, 20);
  panel('#cfe0ff', 9, [-3, 5.6, 2], [6, 0.1, 4]); panel('#9fb8e8', 3.2, [4, 5.0, -4], [5, 0.1, 3]); panel('#ff2a3c', 5.5, [9.4, 0.6, 1], [0.1, 3.4, 5]); panel('#1fd0c4', 3.2, [-9.4, 0.2, -1], [0.1, 2.6, 4]);
  panel('#ffffff', 13, [-5.5, 1.5, 9.2], [0.5, 6, 0.1]); panel('#dfe9ff', 9, [2.6, 2.0, 9.4], [0.28, 7, 0.1]); panel('#dfe9ff', 6, [6.5, 1.0, 8.2], [1.4, 3.0, 0.1], 0.4); panel('#8aa4d8', 2.2, [0, 1.0, -9.6], [9, 3.4, 0.1]); panel('#1a2233', 1, [0, -5.9, 0], [18, 0.1, 18]);
  const made = await reflected(renderer, room, 0.02); room.traverse(one => { if (one instanceof Mesh) (one.material as MeshBasicMaterial).dispose(); }); box.dispose(); return made;
}
