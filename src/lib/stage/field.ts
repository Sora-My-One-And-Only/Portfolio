import { DynamicDrawUsage, Frustum, InstancedMesh, Light, Matrix4, type LightShadow } from 'three';
import { plant } from './leaves';
import type { Stage } from './room';

/**
 * 街と村の草。地面に直に置く、同じ形・同じ質感の区画をひとまとめにする。
 * 地面の乱数・元の区画の境界・揺れ方はそのままに、見える区画だけを 1 回で描く。
 * 小さな草は水鏡のカメラには映さない。別のカメラでも使う部屋では plant のままにする。
 */
export function field({ scene, camera, each }: Pick<Stage, 'scene' | 'camera' | 'each'>) {
  const groups: ((view: Frustum | null) => void)[] = [];
  const view = new Frustum(), projection = new Matrix4();
  let shadows: LightShadow[] | undefined;
  each(() => {
    if (!shadows) {
      shadows = [];
      scene.traverse(one => {
        if (one instanceof Light && one.castShadow && 'shadow' in one) shadows!.push(one.shadow as LightShadow);
      });
    }
    // 光源から見れば、カメラの外にも草がある。影を更新するコマは全域を渡す。
    const all = shadows.some(shadow => shadow.needsUpdate || shadow.autoUpdate);
    if (!all) view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    for (const show of groups) show(all ? null : view);
  });

  function together(lots: InstancedMesh[]) {
    const first = lots[0];
    if (lots.length === 1 || Array.isArray(first.material) || first.material.transparent) return lots;
    const batch = new InstancedMesh(first.geometry, first.material, lots.reduce((n, lot) => n + lot.count, 0));
    batch.castShadow = first.castShadow;
    batch.receiveShadow = first.receiveShadow;
    batch.layers.mask = first.layers.mask;
    batch.instanceMatrix.setUsage(DynamicDrawUsage);
    const parts = lots.map(lot => ({ sphere: lot.boundingSphere!, matrices: lot.instanceMatrix.array, seen: false }));
    function show(frustum: Frustum | null) {
      if (!batch.visible) return;
      let changed = false;
      for (const part of parts) {
        const visible = !frustum || frustum.intersectsSphere(part.sphere);
        if (part.seen !== visible) { part.seen = visible; changed = true; }
      }
      if (!changed) return;
      let length = 0;
      for (const part of parts) if (part.seen) {
        batch.instanceMatrix.array.set(part.matrices, length);
        length += part.matrices.length;
      }
      batch.count = length / 16;
      batch.instanceMatrix.needsUpdate = true;
    }
    show(null);
    batch.computeBoundingSphere();
    groups.push(show);
    return [batch];
  }

  return (...args: Parameters<typeof plant>) => {
    // 形や質感の違うものは混ぜない。区画ごとの変換行列はそのまま転写する。
    const byKind = new Map<string, InstancedMesh[]>();
    for (const lot of plant(...args)) {
      const key = lot.geometry.id + '/' + lot.material.id;
      const same = byKind.get(key);
      if (same) same.push(lot); else byKind.set(key, [lot]);
    }
    return [...byKind.values()].flatMap(together);
  };
}
