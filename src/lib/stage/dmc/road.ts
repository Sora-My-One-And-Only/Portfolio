import { Color, HalfFloatType, LinearMipmapLinearFilter, Mesh, type PerspectiveCamera, PlaneGeometry, type Scene, Vector4, WebGLRenderTarget, type WebGLRenderer } from 'three';
import { GAS, HALF } from './gas';
import { stuff, unlit } from './look';
import { even, laid, rate, type Stones } from './stone';

/**
 * 雨上がりの石畳。角の取れた石の目地から水がたまり、深い所では、石の頭だけが出る。
 * 道に映る町は、場面をまるごと逆さにして、先に描いておく。ぬれた石の上では、石の丸みで上下に細かくちぎれ、水たまりでは、まっすぐ映る
 */
export function road(sett: Stones['sett'], { glow, power, gleam }: { glow: Color; power: number; /** 照り返しの強さ */ gleam: number }, small: boolean) {
  const mirror = new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: small ? 0 : 2, generateMipmaps: true, minFilter: LinearMipmapLinearFilter }), pane = { value: new Vector4(0, 0, 4, 4) };
  const look = unlit(stuff({
    own: { ...laid('sett', sett), mirror: { value: mirror.texture }, gleam: { value: gleam }, glow: { value: glow.clone().multiplyScalar(power) } },
    head: `uniform vec4 pane; ${GAS} vec3 bent; float pool, fine, high;`,
    paint: `
      vec2 p = vSpot.xz, t = p * ${rate('sett')}, w = fwidth(p); fine = smoothstep(0.10, 0.012, max(w.x, w.y * 0.5)); vec3 art = texture2D(settArt, t).rgb * ${even('sett')}, mat = texture2D(settMat, t).xyz; high = mat.z;
      float level = n3(vec3(p * vec2(0.55, 0.30), 5.0)) * 0.68 + n3(vec3(p * vec2(1.7, 0.95), 8.0)) * 0.32, water = (level - 0.43) * 3.4; pool = smoothstep(-0.05, 0.16, water - high * mix(0.45, 1.0, fine));
      float big = n3(vec3(p * 0.9, 2.0)); diffuseColor.rgb = vec3(0.038, 0.040, 0.044) * mix(art, vec3(1.0), 0.15) * (0.70 + 0.55 * big) * mix(0.55, 1.0, high); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.006, 0.007, 0.009), pool);
      metal = 0.0; gloss = mix(0.60 + 0.16 * big - 0.22 * (1.0 - high), 0.95, pool); bent = vec3(mat.x * 2.0 - 1.0, 0.0, -(mat.y * 2.0 - 1.0)) * fine * (1.0 - pool) * 0.85;`,
    lean: 'bent',
    shine: `
      vec2 at = (gl_FragCoord.xy - pane.xy) / pane.zw; float look_ = clamp(normalize(vViewPosition).y, 0.0, 1.0), f = 0.035 + 0.965 * pow(1.0 - look_, 5.0), wide = mix(0.085, 0.0015, pool);
      vec2 tilt = clamp(vec2(bent.x, -bent.z), -0.5, 0.5) * vec2(0.060, 0.170); vec3 sum = vec3(0.0);
      for (int i = 0; i < 4; i++) { float j = float(i) - 1.5; sum += min(textureLod(mirror, clamp(at + tilt + vec2(tilt.x * 0.15 * j, j * wide), 0.003, 0.997), mix(3.4, 0.0, pool)).rgb, 1.7); }
      lit += sum * 0.25 * f * gleam * mix(0.34 + 0.50 * high * fine, 0.92, pool) + diffuseColor.rgb * glow * (gas(vSpot, normalize(vec3(0.0, 1.0, 0.0) + bent), -1.0) + gas(vSpot, normalize(vec3(0.0, 1.0, 0.0) + bent), 1.0));`,
  }));
  // 月の光の照りは、映りこみのほうで描いている。明かりの計算の分は、道が白く飛ばないように弱める
  { const base = look.onBeforeCompile; look.onBeforeCompile = (shader, renderer) => { shader.uniforms.pane = pane; base.call(look, shader, renderer); shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directSpecular *= 0.22;'); }; }
  const one = new Mesh(new PlaneGeometry(HALF * 2, 66).rotateX(-Math.PI / 2).translate(0, 0, -22), look); one.receiveShadow = true;
  return {
    one,
    reflect(renderer: WebGLRenderer, scene: Scene, camera: PerspectiveCamera, area: [number, number, number, number]) {
      const k = small ? 0.4 : 0.5, [w, h] = [Math.max(8, Math.round(area[2] * k)), Math.max(8, Math.round(area[3] * k))]; if (mirror.width !== w || mirror.height !== h) mirror.setSize(w, h);
      one.visible = false; scene.scale.y = -1; scene.updateMatrixWorld(true); renderer.setRenderTarget(mirror); renderer.clear(); renderer.render(scene, camera); scene.scale.y = 1; one.visible = true; scene.updateMatrixWorld(true); pane.value.set(...area);
    },
    drop() { mirror.dispose(); one.geometry.dispose(); },
  };
}
