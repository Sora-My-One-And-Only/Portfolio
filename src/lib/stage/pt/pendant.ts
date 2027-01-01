import { CylinderGeometry, Group, SphereGeometry, Vector3 } from 'three';
import { bit, lathe, solid, taper } from '../parts';
import { fuse } from '../parts';
import { mesh, shining } from './kit';
import { LIT } from './look';
import { BULBS, HIGH } from './plan';
import type { Skins } from './skins';

/** 吊り灯り：天井の留め具・布巻きの線・琺瑯の笠・電球。天井を支点に揺れ、光の向きも一緒に動く */
export function pendant(skin: Skins, which: 0 | 1) {
  const [x, y, z] = BULBS[which], all = new Group(), long = HIGH - y, dark = '#20231c', at = LIT[which ? 'uBulb2' : 'uBulb1'].value, axis = LIT[which ? 'uAxis2' : 'uAxis1'].value, d = -long; all.position.set(x, HIGH, z);
  const shade = lathe([[0.168, d - 0.138], [0.172, d - 0.134], [0.170, d - 0.126], [0.150, d - 0.088], [0.112, d - 0.026], [0.074, d + 0.030], [0.052, d + 0.062], [0.040, d + 0.078], [0.032, d + 0.084], [0.031, d + 0.118], [0.022, d + 0.130], [0.008, d + 0.134]], 48);
  all.add(solid(fuse([bit(shade, dark, {}, 0.72), bit(lathe([[0.0005, -0.030], [0.030, -0.028], [0.052, -0.012], [0.055, 0]], 32), '#6d5a35', {}, 0.6, 1), bit(taper([[0, -0.02, 0], [0.002, -0.2, 0.001], [-0.001, -0.4, 0], [0, d + 0.13, 0]], () => 0.0042, 24, 8), '#3b2a1c', {}, 0.2), bit(new CylinderGeometry(0.019, 0.019, 0.05, 20).translate(0, d + 0.052, 0), '#7a6234', {}, 0.6, 1)]), skin.bits));
  const inside = lathe([[0.165, d - 0.137], [0.147, d - 0.090], [0.109, d - 0.028], [0.071, d + 0.028], [0.034, d + 0.070], [0.0005, d + 0.074]], 48);
  all.add(mesh([shining(inside, (_ => [1, 0.86, 0.62])(0) as [number, number, number], 0.075, which), shining(new SphereGeometry(0.031, 20, 14).scale(1, 1.18, 1), [1, 0.9, 0.68], 0.9, which, { at: [0, d, 0] })], skin.lamp, false)); all.traverse(one => { one.frustumCulled = false; });
  const down = new Vector3();
  return {
    all,
    /** 揺れ（ラジアン。x の向き・z の向き） */
    swing(a: number, b: number) { all.rotation.set(b, 0, a); all.updateMatrixWorld(); down.set(0, d, 0); at.copy(down.applyMatrix4(all.matrixWorld)); axis.set(0, -1, 0).transformDirection(all.matrixWorld); },
  };
}
