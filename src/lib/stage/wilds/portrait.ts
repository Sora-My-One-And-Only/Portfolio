import { BackSide, Mesh, PerspectiveCamera, Scene, ShaderMaterial, SphereGeometry, type WebGLRenderer } from 'three';
import type { View } from '../views';
import { hunter, type makings, relaxed } from './hunter';
import { AIR, light } from './look';

/** ハンターカードの、動く半身像。カードの窓の向こうに、猟師が、ほんとうに立っている */
export function portrait(parts: Awaited<ReturnType<typeof makings>>) {
  const scene = new Scene(), camera = new PerspectiveCamera(25, 1, 0.1, 60), me = hunter(parts), pose = relaxed(); me.sling(); me.all.rotation.y = Math.PI - 0.30; scene.add(me.all);
  // うしろは、傾いた日の、かすんだ空と草の色だけ
  const back = new Mesh(new SphereGeometry(20, 24, 16), new ShaderMaterial({ side: BackSide, depthWrite: false, uniforms: { ...light }, vertexShader: 'varying vec3 way; void main() { way = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `${AIR} varying vec3 way; void main() { vec3 d = normalize(way); float a = atan(d.x, d.z); vec3 sky = mix(vec3(0.98, 0.72, 0.40), vec3(0.42, 0.52, 0.66), smoothstep(0.0, 0.42, d.y)), hill = mix(vec3(0.62, 0.38, 0.20), vec3(0.86, 0.60, 0.33), smoothstep(-0.05, 0.10, d.y)); vec3 c = mix(sky, hill, smoothstep(0.004, -0.004, d.y - 0.075 - 0.03 * sin(a * 7.0) - 0.022 * sin(a * 17.0 + 1.0))); c = mix(c, vec3(0.78, 0.50, 0.17), smoothstep(0.0, -0.05, d.y)); gl_FragColor = show(c * 0.62);
    #include <colorspace_fragment>
  }` })); back.renderOrder = -5; scene.add(back);
  camera.position.set(0.02, 0.98, 2.85); camera.lookAt(0.02, 0.91, 0);
  let hello = 0;
  return {
    scene, camera,
    /** hot は、カードを指している強さ */
    draw(renderer: WebGLRenderer, view: View, high: number, unit: number, { time, dt, wind, hot, seat }: { time: number; dt: number; wind: { x: number; y: number }; hot: boolean; seat: { x: number; y: number; z: number } }) {
      hello += ((hot ? 1 : 0) - hello) * (1 - Math.exp(-dt * 6)); pose.look = 0.22 + 0.14 * Math.sin(time * 0.5) - 0.42 * hello; pose.nod = 0.02 * Math.sin(time * 0.8); pose.tip = 0.05 * Math.sin(time * 0.6) + 0.14 * hello; pose.arms = [[0.20, 0.30], [0.20 + 2.35 * hello, 0.30 + hello * (0.30 + 0.22 * Math.sin(time * 9))]];
      // 影は落とさない所（本編のうさぎと離れた場所）に置く
      me.all.position.set(seat.x, seat.y, seat.z); back.position.copy(me.all.position); camera.position.set(seat.x + 0.02, seat.y + 0.98, seat.z + 2.85); me.pose(pose, time, { x: wind.x * 0.8, y: 0 });
      const [x, y, w, h] = [view.x * unit, (high - view.y - view.h) * unit, view.w * unit, view.h * unit]; renderer.setViewport(x, y, w, h); renderer.setScissor(Math.max(0, x), Math.max(0, y), Math.max(0, Math.min(w, w + x)), Math.max(0, Math.min(h, h + y))); renderer.setScissorTest(true); if (Math.abs(camera.aspect - w / h) > 0.001) { camera.aspect = w / h; camera.updateProjectionMatrix(); }
      const auto = renderer.autoClear, on = light.shadeOn.value; renderer.autoClear = false; light.shadeOn.value = 0; renderer.clearDepth(); renderer.render(scene, camera); light.shadeOn.value = on; renderer.autoClear = auto; renderer.setScissorTest(false);
    },
    drop() { me.drop(); },
  };
}
