import { Color, Mesh, PlaneGeometry, ShaderMaterial } from 'three';
import { NOISE } from './look';

/** 空の色：上・まん中・地平と、月か朝日（色・大きさ・場所。空の板の上の m） */
export interface Heaven { sky: [string, string, string]; disc: [hex: string, size: number, x: number, y: number] }
/** 通りの奥の空：月（朝は日）と、ゆっくり流れる、厚い雲 */
export function heaven({ sky, disc }: Heaven) {
  const now = { value: 0 }, tint = (hex: string) => ({ value: new Color(hex) });
  const one = new Mesh(new PlaneGeometry(96, 60), new ShaderMaterial({
    depthWrite: false, uniforms: { now, top: tint(sky[0]), mid: tint(sky[1]), low: tint(sky[2]), tint: tint(disc[0]), ball: { value: [disc[2], disc[3], disc[1]] } },
    vertexShader: 'varying vec2 at; void main() { at = position.xy + vec2(0.0, 26.0); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `precision highp float; varying vec2 at; uniform float now; uniform vec3 top, mid, low, tint, ball; ${NOISE}
float f3(vec3 p) { return n3(p) * 0.50 + n3(p * 2.1) * 0.27 + n3(p * 4.3) * 0.15 + n3(p * 8.7) * 0.08; }
void main() {
  float h = at.y / 30.0; vec3 c = mix(low, mid, smoothstep(0.0, 0.34, h)); c = mix(c, top, smoothstep(0.24, 0.95, h));
  vec2 d = at - ball.xy; float r = length(d) / ball.z, out_ = max(r - 1.0, 0.0), veil = f3(vec3(at.x * 0.085 + now * 0.012, at.y * 0.21, 3.0 + now * 0.006)), cloud = smoothstep(0.38, 0.70, veil), rim = exp(-out_ * 1.5);
  float crater = 0.80 + 0.26 * n3(vec3(d * 2.25 / ball.z, 7.0)) + 0.05 * n3(vec3(d * 7.0 / ball.z, 2.0)); vec3 face = tint * crater * smoothstep(1.0, 0.985, r);
  c += tint * (0.30 * rim + 0.09 * exp(-out_ * 0.32)) * (0.55 + 0.45 * cloud);
  // 雲：月に近い所だけ、ふちが明るい。ほかは、空より暗い塊
  vec3 body = c * mix(0.50, 0.86, veil) + tint * (0.05 + 0.34 * rim) * smoothstep(0.72, 0.44, veil); gl_FragColor = vec4(mix(c + face, body, cloud * 0.72), 1.0);
}`,
  })); one.position.set(0, 26, -58); /* 家と人を先に描く。隠れる所の計算を、省ける */ one.renderOrder = 5;
  return { one, tick(time: number) { now.value = time; } };
}
