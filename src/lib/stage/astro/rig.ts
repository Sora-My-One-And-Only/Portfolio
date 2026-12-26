import { PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { R } from './planet';
import type { Seat } from './seats';

/** カメラから、星球の真ん中までの遠さと、星球の輪郭が枠にちょうど収まる画角 */
const FAR = R * 5, TAN = R / Math.sqrt(FAR * FAR - R * R);

/** 星球を、画面の丸い枠（席）に、いつも真円で収めるカメラ。画面の点と、場面の点とを、行き来させる */
export function rig() {
  const camera = new PerspectiveCamera(Math.atan(TAN) * 360 / Math.PI, 1, 14, FAR + R * 1.6);
  camera.position.set(0, 0, FAR);
  const way = new Vector3();
  let seat: Seat = { x: 0, y: 0, r: 1 };
  return {
    camera,
    get seat() { return seat; },
    set(next: Seat, wide: number, high: number) { seat = next; camera.setViewOffset(2 * next.r, 2 * next.r, next.r - next.x, next.r - next.y, wide, high); },
    /** 場面の点が、画面のどこに見えるか */
    pin(at: Vector3) { const k = seat.r / (TAN * (FAR - at.z)); return { x: seat.x + at.x * k, y: seat.y - at.y * k, k }; },
    /** 画面の点の先が、奥行き z の面で当たる所 */
    plane(x: number, y: number, z: number, out: Vector3) { const k = TAN * (FAR - z) / seat.r; return out.set((x - seat.x) * k, (seat.y - y) * k, z); },
    /** 画面の点の先が、星球に当たる所。外れたら、立っているものの高さで受ける。戻り値は、当たったか */
    ground(x: number, y: number, out: Vector3) {
      way.set((x - seat.x) / seat.r * TAN, (seat.y - y) / seat.r * TAN, -1).normalize();
      const b = FAR * way.z, d = b * b - (FAR * FAR - R * R);
      if (d < 0) { this.plane(x, y, 2.4, out); return false; }
      out.set(0, 0, FAR).addScaledVector(way, -b - Math.sqrt(d));
      return true;
    },
  };
}

/** a から b へ、近いほうから回る角度 */
export const nearest = (from: number, to: number) => { const d = (to - from) % (Math.PI * 2); return from + (d > Math.PI ? d - Math.PI * 2 : d < -Math.PI ? d + Math.PI * 2 : d); };
export const X = new Vector3(1, 0, 0), Z = new Vector3(0, 0, 1);
/** 章の角度と、帯の回りから、星球の向きを出す */
const lean = new Quaternion();
export const facing = (out: Quaternion, angle: number, belt: number) => out.setFromAxisAngle(Z, belt).multiply(lean.setFromAxisAngle(X, -angle));
