import {
  BackSide, BoxGeometry, Color, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PlaneGeometry,
  Scene, ShaderMaterial, SphereGeometry, Vector2, Vector3, type ColorRepresentation, type MeshPhysicalMaterialParameters, type WebGLRenderer,
} from 'three';
import { reflected } from '../practice';

/** 玩具の色。白い殻・黒いガラス・青い関節・灯り・橙の線 */
export const SHELL = '#fbfcff', GLASS = '#04050c', JOINT = '#1f45ff', LED = '#19b4ff', GLOW = '#c8f3ff', CABLE = '#ff6a1a', NAVY = '#0b1c96';

/** つやのある樹脂。上に透明な塗りが 1 枚あるので、面が荒くても、窓の形がくっきり映る */
export const plastic = (color: ColorRepresentation, more: MeshPhysicalMaterialParameters = {}) => new MeshPhysicalMaterial({ color, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.09, ...more });

/** 画面の黒い縁。映りこみを抑えて、絵のまわりを静かにする */
export const bezel = () => plastic(GLASS, { roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.5, envMapIntensity: 0.3 });

/** 映りこむ、撮影用の小部屋：青い壁に、大きな白い灯りを 3 枚 */
export async function reflections(renderer: WebGLRenderer) {
  const room = new Scene();
  const wall = new Mesh(new SphereGeometry(20, 32, 24), new ShaderMaterial({
    side: BackSide,
    vertexShader: 'varying vec3 at; void main() { at = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec3 at; void main() { float h = at.y; vec3 c = mix(vec3(0.13, 0.18, 0.52), vec3(0.66, 0.72, 1.0), smoothstep(-0.7, 0.75, h)); gl_FragColor = vec4(c + vec3(0.12), 1.0); }',
  }));
  room.add(wall);
  const lamp = (x: number, y: number, z: number, w: number, h: number, power: number) => {
    const one = new Mesh(new BoxGeometry(w, h, 0.1), new MeshBasicMaterial({ color: new Color(power, power, power * 1.02) }));
    one.position.set(x, y, z);
    one.lookAt(0, 0, 0);
    room.add(one);
  };
  lamp(-7, 12, 7, 11, 7, 9);
  lamp(12, 6, 3, 3, 12, 5);
  lamp(3, 4, 15, 9, 2.4, 1.7);
  lamp(-13, 1, -3, 2.5, 9, 2.4);
  return (await reflected(renderer, room, 0, 0.1, 60)).texture;
}

/** 影の出る主な灯りと、輪郭を起こす、うしろからの青い灯り */
export function lights(map = 2048) {
  const all = new Group(), key = new DirectionalLight('#fff7ee', 3.1), rim = new DirectionalLight('#5f8dff', 1.3), front = new DirectionalLight('#ffffff', 0.62);
  key.castShadow = true;
  key.shadow.mapSize.set(map, map);
  key.shadow.normalBias = 0.05;
  key.shadow.bias = -0.0006;
  key.shadow.radius = 3.4;
  rim.position.set(9, 7, -12);
  front.position.set(3, 5, 20);
  all.add(key, key.target, rim, front, new HemisphereLight('#ffffff', '#8fa6ff', 0.95));
  const from = new Vector3(-0.5, 0.86, 0.62).normalize();
  return {
    all,
    /** 見えている所だけに、影の絵を合わせる */
    aim(spot: Vector3, half: number) {
      key.target.position.copy(spot);
      key.position.copy(spot).addScaledVector(from, 40);
      const eye = key.shadow.camera;
      if (Math.abs(eye.right - half) > 0.2) { [eye.left, eye.right, eye.top, eye.bottom, eye.near, eye.far] = [-half, half, half, -half, 8, 72]; eye.updateProjectionMatrix(); }
    },
  };
}

/** 青い宇宙。真ん中ほど明るく、星は少しだけ。星球のまわりには、うすい空気の光 */
export function sky() {
  const paint = new ShaderMaterial({
    depthWrite: false, depthTest: false, toneMapped: false,
    uniforms: { frame: { value: new Vector2(1, 1) }, ball: { value: new Vector3(0, 0, 1) }, clock: { value: 0 } },
    vertexShader: 'varying vec2 uv01; void main() { uv01 = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 1.0, 1.0); }',
    fragmentShader: `
      varying vec2 uv01; uniform vec2 frame; uniform vec3 ball; uniform float clock;
      float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }
      void main() {
        vec2 px = uv01 * frame;
        float far = distance(px, vec2(0.5, 0.56) * frame) / length(frame) * 1.7;
        vec3 c = mix(lin(vec3(0.110, 0.225, 0.985)), lin(vec3(0.030, 0.070, 0.520)), smoothstep(0.05, 1.0, far));
        float d = (distance(px, ball.xy) - ball.z) / frame.y;
        c += lin(vec3(0.10, 0.52, 1.0)) * (0.62 * exp(-max(d, 0.0) * 13.0) + 0.16 * exp(-max(d, 0.0) * 3.2));
        // 星は、升目に 1 つずつ。ほとんどの升は空のまま
        vec2 cell = floor(px / 86.0), in01 = fract(px / 86.0);
        float r = hash(cell), s = 0.7 + 1.5 * hash(cell + 7.0);
        vec2 spot = vec2(0.2 + 0.6 * hash(cell + 3.0), 0.2 + 0.6 * hash(cell + 5.0));
        float dot01 = smoothstep(s, s - 1.1, distance(in01, spot) * 86.0);
        c += vec3(0.75, 0.88, 1.0) * dot01 * step(0.72, r) * (0.55 + 0.35 * sin(clock * (0.6 + r) + r * 40.0));
        gl_FragColor = linearToOutputTexel(vec4(c, 1.0));
      }`,
  });
  const quad = new Mesh(new PlaneGeometry(2, 2), paint);
  quad.frustumCulled = false;
  quad.renderOrder = -10;
  return { quad, set(width: number, height: number, x: number, y: number, r: number, clock: number) { paint.uniforms.frame.value.set(width, height); paint.uniforms.ball.value.set(x, height - y, r); paint.uniforms.clock.value = clock; } };
}
