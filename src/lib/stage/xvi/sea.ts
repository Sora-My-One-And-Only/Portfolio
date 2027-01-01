import { PlaneGeometry, type ShaderMaterial } from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { light, SKY } from './light';

/** 夜の海。結晶と街が、縦に長くのびて映る */
export function sea(small: boolean, lite = false) {
  const [wide, high] = lite ? [192, 256] : small ? [320, 480] : [768, 432];
  const water = new Reflector(new PlaneGeometry(1600, 1600), { textureWidth: wide, textureHeight: high, clipBias: 0.002, multisample: 0, shader: {
    name: 'xvi-sea', uniforms: { ...light, tDiffuse: { value: null }, color: { value: null }, textureMatrix: { value: null } },
    vertexShader: 'uniform mat4 textureMatrix; varying vec4 vUv4; varying vec3 vAt; void main() { vUv4 = textureMatrix * vec4(position, 1.0); vec4 w = modelMatrix * vec4(position, 1.0); vAt = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `${SKY} uniform sampler2D tDiffuse; uniform vec3 color; varying vec4 vUv4; varying vec3 vAt;
      vec2 swell(vec2 q) { vec2 s = vec2(0.0); float k = 0.55, a = 1.0; for (int i = 0; i < 5; i++) { vec2 way = vec2(cos(float(i) * 1.9 + 0.4), sin(float(i) * 1.9 + 0.4)); s += way * cos(dot(q, way) * k + time * (0.5 + 0.35 * float(i)) + 1.7 * sin(dot(q.yx, way) * k * 0.37)) * a; k *= 1.93; a *= 0.72; } return s; }
      void main() {
        vec3 ray = vAt - cameraPosition; float far = length(ray); vec2 s = swell(vAt.xz) * mix(1.0, 0.25, smoothstep(30.0, 260.0, far)), uv = vUv4.xy / vUv4.w; vec3 c = vec3(0.0);
        // 波の向きのちがう所を、縦に何か所か拾って、細長くのばす
        for (int i = 0; i < 5; i++) { float t = float(i) - 2.0; c += min(texture2D(tDiffuse, uv + vec2(s.x * 0.0035, s.y * 0.010 + t * 0.013 * (1.0 + 0.4 * s.x))).rgb, vec3(2.0)) * (i == 2 ? 0.28 : 0.18); }
        float up = max(0.0, -ray.y / far), f = 0.03 + 0.97 * pow(1.0 - up, 5.0);
        c = c * (0.30 + 0.70 * f) + mix(vec3(0.0016, 0.0040, 0.0085), vec3(0.030, 0.060, 0.080), dawn) * (1.0 - f) + color * 0.0;
        gl_FragColor = vec4(mist(c, vAt, 0.55), 1.0);
      }`,
  } });
  // Reflector は、渡した値を写しに替えてしまう。写しのままだと、海だけが、いつまでも夜で、波も止まる
  Object.assign((water.material as ShaderMaterial).uniforms, light);
  water.rotation.x = -Math.PI / 2; water.position.y = -1.2;
  return water;
}
