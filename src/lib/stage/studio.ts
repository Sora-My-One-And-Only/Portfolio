import { BackSide, BoxGeometry, Color, Mesh, MeshBasicMaterial, Scene, type Vector3Tuple, type WebGLRenderer } from 'three';
import { reflected } from './practice';

/** 光る板：色・明るさ・場所・大きさ・向き */
export type Panel = [hex: string, power: number, at: Vector3Tuple, size: Vector3Tuple, turn?: number];
/** 物に映りこむ、撮影所のような部屋。壁の色と、光る板を並べて作る。金物や革は、これがないと、黒い塊に見える。texture を、場面の environment か、材料の env に渡す */
export async function studio(renderer: WebGLRenderer, wall: string, panels: Panel[]) {
  const room = new Scene(), box = new BoxGeometry(), shell = new Mesh(box, new MeshBasicMaterial({ color: new Color(wall), side: BackSide })); shell.scale.set(20, 12, 20); room.add(shell);
  for (const [hex, power, at, size, turn = 0] of panels) { const one = new Mesh(box, new MeshBasicMaterial({ color: new Color(hex).multiplyScalar(power) })); one.position.set(...at); one.scale.set(...size); one.rotation.y = turn; room.add(one); }
  const made = await reflected(renderer, room, 0.02); room.traverse(one => { if (one instanceof Mesh) (one.material as MeshBasicMaterial).dispose(); }); box.dispose(); return made;
}
