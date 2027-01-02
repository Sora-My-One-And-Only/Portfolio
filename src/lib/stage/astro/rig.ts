import { PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { BEND, CORE, R, STAGE } from './planet';
import type { Seat } from './seats';

/** カメラから、星球の真ん中までの遠さと、器の輪郭が枠にちょうど収まる画角 */
const FAR = R * 5, TAN = R / Math.sqrt(FAR * FAR - R * R);

/** 星球の器を、画面の丸い枠（席）に、いつも真円で収めるカメラ。画面の点と、場面の点とを、行き来させる */
export function rig() {
  const camera = new PerspectiveCamera(Math.atan(TAN) * 360 / Math.PI, 1, 14, FAR + R * 1.6);
  camera.position.set(0, 0, FAR);
  const [from, way, gap] = [new Vector3(), new Vector3(), new Vector3()], undo = new Quaternion();
  let seat: Seat = { x: 0, y: 0, r: 1 };
  return {
    camera,
    get seat() { return seat; },
    set(next: Seat, wide: number, high: number) { seat = next; camera.setViewOffset(2 * next.r, 2 * next.r, next.r - next.x, next.r - next.y, wide, high); },
    /** 場面の点が、画面のどこに見えるか */
    pin(at: Vector3) { const k = seat.r / (TAN * (FAR - at.z)); return { x: seat.x + at.x * k, y: seat.y - at.y * k, k }; },
    /** 画面の点の先が、奥行き z の面で当たる所 */
    plane(x: number, y: number, z: number, out: Vector3) { const k = TAN * (FAR - z) / seat.r; return out.set((x - seat.x) * k, (seat.y - y) * k, z); },
    /** 画面の点から、奥へ伸びる線を、傾いた星球の座標で覚える。lean は、星球の傾き */
    aim(x: number, y: number, lean: Quaternion) {
      undo.copy(lean).invert();
      way.set((x - seat.x) / seat.r * TAN, (seat.y - y) / seat.r * TAN, -1).normalize().applyQuaternion(undo);
      from.set(0, 0, FAR).applyQuaternion(undo);
    },
    /** 覚えた線が、点（星球の座標）から、どれだけ離れて通るか */
    off(at: Vector3) { return gap.copy(at).sub(from).cross(way).length(); },
    /** 覚えた線が、舞台の地面に当たる所。外れたら、真ん中に立つ面で受ける。戻り値は、当たったか */
    ground(out: Vector3) {
      gap.copy(from); gap.y -= CORE;
      const b = gap.dot(way), d = b * b - (gap.lengthSq() - BEND * BEND);
      if (d > 0) { out.copy(from).addScaledVector(way, -b - Math.sqrt(d)); if (out.x * out.x + out.z * out.z < STAGE * STAGE) return true; }
      out.copy(from).addScaledVector(way, -from.z / way.z);
      return false;
    },
  };
}
