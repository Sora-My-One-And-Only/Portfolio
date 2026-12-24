import { Group, type Object3D, type Vector3Tuple } from 'three';

/** 同じ物を、場所と向き（上の軸まわり）と大きさを変えて置く。形と質感は、もとの物と分け合う */
export function put(source: Object3D, [x, y, z]: Vector3Tuple, turn = 0, size: number | Vector3Tuple = 1) {
  const seat = new Group().add(source.clone());
  seat.position.set(x, y, z);
  seat.rotation.y = turn;
  if (typeof size === 'number') seat.scale.setScalar(size); else seat.scale.set(...size);
  return seat;
}
