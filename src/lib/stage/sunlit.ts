import { DepthTexture, LessEqualCompare, LinearFilter, type Matrix4, MeshBasicMaterial, OrthographicCamera, type Scene, type Texture, UnsignedIntType, Vector3, type WebGLRenderer, WebGLRenderTarget } from 'three';

/** 影を読むのに要る値。世界ごとの光の組（look.ts の light）に入れておく */
export interface Shade { sunWay: { value: Vector3 }; /** 太陽から見た、いちばん手前までの深さ */ shadeMap: { value: Texture | null }; shadeView: { value: Matrix4 }; shadeOn: { value: number } }

/** その場所に、日が当たっているか（0〜1） */
export const SUNLIT = `
uniform sampler2DShadow shadeMap; uniform mat4 shadeView; uniform float shadeOn;
float sunlit(vec3 at) {
  vec3 s = (shadeView * vec4(at, 1.0)).xyz * 0.5 + 0.5; vec2 e = abs(s.xy - 0.5);
  float rim = smoothstep(0.5, 0.40, max(e.x, e.y)) * step(s.z, 1.0) * shadeOn;
  if (rim <= 0.0) return 1.0;
  // 比べながら読む絵（sampler2DShadow）なので、1 回で、まわりの 4 点がならされる
  const float t = 0.9 / 2048.0; float z = s.z - 0.0007;
  float k = texture(shadeMap, vec3(s.xy + vec2(t, 1.8 * t), z)) + texture(shadeMap, vec3(s.xy + vec2(-1.8 * t, t), z)) + texture(shadeMap, vec3(s.xy + vec2(-t, -1.8 * t), z)) + texture(shadeMap, vec3(s.xy + vec2(1.8 * t, -t), z));
  return mix(1.0, k * 0.25, rim);
}`;

/** 影：太陽のほうから、いちばん手前までの深さを 1 枚に写しておく。写すのは、場面の近く（reach の範囲）だけ。影を落とすものには、層 1 を付ける */
export function shadeMap(scene: Scene, light: Shade, lite = false) {
  const SIZE = lite ? 2 : 2048;
  let cleared = false;
  const target = new WebGLRenderTarget(SIZE, SIZE, { depthTexture: new DepthTexture(SIZE, SIZE, UnsignedIntType) }), eye = new OrthographicCamera(-1, 1, 1, -1, 1, 220), plain = new MeshBasicMaterial({ colorWrite: false }), side = new Vector3();
  eye.layers.set(1); const deep = target.depthTexture!; deep.compareFunction = LessEqualCompare; deep.minFilter = deep.magFilter = LinearFilter;
  light.shadeMap.value = target.depthTexture;
  return {
    draw(renderer: WebGLRenderer, mid: Vector3, reach: number) {
      // sampler2DShadow には有効な深度テクスチャが要る。簡易版では白のまま一度だけ用意する。
      if (lite) {
        if (!cleared) {
          const old = renderer.getRenderTarget();
          renderer.setRenderTarget(target); renderer.clear(); renderer.setRenderTarget(old);
          cleared = true;
        }
        light.shadeOn.value = 0;
        return;
      }
      const way = light.sunWay.value;
      // 日が低すぎると、影が伸びすぎて形をなくすので、少し高い所から射すことにする
      eye.position.copy(mid).addScaledVector(side.set(way.x, Math.max(0.16, way.y), way.z).normalize(), 110);
      eye.up.set(0, 1, 0); eye.lookAt(mid);
      [eye.left, eye.right, eye.top, eye.bottom] = [-reach, reach, reach, -reach];
      eye.updateProjectionMatrix(); eye.updateMatrixWorld();
      // カメラが動いても影の縁がちらつかないよう、升目に合わせる
      const step = reach * 2 / SIZE; side.copy(mid).applyMatrix4(eye.matrixWorldInverse);
      eye.projectionMatrix.elements[12] += (Math.round(side.x / step) * step - side.x) / reach; eye.projectionMatrix.elements[13] += (Math.round(side.y / step) * step - side.y) / reach;
      light.shadeView.value.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse);
      light.shadeOn.value = 0;
      const old = scene.overrideMaterial;
      scene.overrideMaterial = plain;
      renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, eye); renderer.setRenderTarget(null);
      scene.overrideMaterial = old;
      light.shadeOn.value = 1;
    },
    drop() { target.depthTexture?.dispose(); target.dispose(); plain.dispose(); },
  };
}
