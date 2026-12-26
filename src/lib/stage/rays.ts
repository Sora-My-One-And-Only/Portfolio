import { HalfFloatType, MathUtils, ShaderMaterial, Vector2, Vector3, WebGLRenderTarget, type DepthPackingStrategies, type PerspectiveCamera, type Texture, type WebGLRenderer } from 'three';
import { Pass } from 'postprocessing';
import { AIR } from './air';

const VERTEX = 'varying vec2 q; void main() { q = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 1.0, 1.0); }';
/** ぼかしを 3 回に分けて重ねる。1 回で細かくたどるより、ずっと速く、縞もざらつきも出ない */
const STEPS = [1, 1 / 7, 1 / 49];

/** 太陽の前をさえぎる物の間からさす、光の筋。小さな絵の上で、太陽から放射状にぼかす */
export class RaysPass extends Pass {
  needsDepthTexture = true;
  private small = [0, 1].map(() => new WebGLRenderTarget(4, 4, { type: HalfFloatType, depthBuffer: false }));
  private at = new Vector2();
  private way = new Vector3();
  private mask = new ShaderMaterial({
    depthTest: false, depthWrite: false, vertexShader: VERTEX,
    uniforms: { depth: { value: null }, art: { value: null }, at: { value: this.at }, wide: { value: 1 } },
    fragmentShader: `varying vec2 q; uniform sampler2D depth, art; uniform vec2 at; uniform float wide;
void main() {
  float open = step(0.99999, texture2D(depth, q).r);
  float near = exp(-length((q - at) * vec2(wide, 1.0)) * 2.1);
  gl_FragColor = vec4(vec3(open * near), 1.0);
}`,
  });
  private blur = new ShaderMaterial({
    depthTest: false, depthWrite: false, vertexShader: VERTEX,
    uniforms: { art: { value: null }, at: { value: this.at }, reach: { value: 1 } },
    fragmentShader: `varying vec2 q; uniform sampler2D art; uniform vec2 at; uniform float reach;
void main() {
  vec2 step_ = (at - q) * reach * 0.82 / 7.0;
  vec3 sum = vec3(0.0);
  for (int i = 0; i < 7; i++) { vec2 p = q + step_ * float(i); sum += texture2D(art, clamp(p, 0.001, 0.999)).rgb; }
  gl_FragColor = vec4(sum / 7.0, 1.0);
}`,
  });
  private mix_ = new ShaderMaterial({
    depthTest: false, depthWrite: false, vertexShader: VERTEX,
    uniforms: { art: { value: null }, rays: { value: null }, depth: this.mask.uniforms.depth, power: { value: 1 }, clear: { value: 0 }, lens: { value: new Vector2() }, tone: AIR.airGlow },
    fragmentShader: `varying vec2 q; uniform sampler2D art, rays, depth; uniform float power, clear; uniform vec2 lens; uniform vec3 tone;
void main() {
  vec4 c = texture2D(art, q);
  float away = lens.x * lens.y / max(1e-4, lens.y - texture2D(depth, q).r * (lens.y - lens.x));
  gl_FragColor = vec4(c.rgb + tone * power * (clear > 0.0 ? smoothstep(0.3, 1.7, away / clear) : 1.0) * texture2D(rays, q).r, c.a);
}`,
  });

  power = 0;
  /** この近さ（m）までの物には、筋をほとんどかけない。0 なら、近さを見ない */
  clear = 0;

  constructor(private eye: PerspectiveCamera) { super('RaysPass'); }

  setDepthTexture(depth: Texture, _packing?: DepthPackingStrategies) { this.mask.uniforms.depth.value = depth; }

  setSize(width: number, height: number) { for (const one of this.small) one.setSize(Math.max(2, width >> 2), Math.max(2, height >> 2)); }

  private draw(renderer: WebGLRenderer, material: ShaderMaterial, to: WebGLRenderTarget | null) {
    this.fullscreenMaterial = material;
    renderer.setRenderTarget(to);
    renderer.render(this.scene, this.camera);
  }

  /** 太陽が画面の外にあるうちは使わないものも、1 回描いてみる（practice.ts で、先に組み立てておくため） */
  rehearse(renderer: WebGLRenderer) { for (const one of [this.mask, this.blur]) this.draw(renderer, one, this.small[0]); }

  render(renderer: WebGLRenderer, input: WebGLRenderTarget, output: WebGLRenderTarget) {
    const { eye, small, at } = this;
    this.way.copy(AIR.airSun.value as unknown as Vector3);
    const facing = eye.getWorldDirection(new Vector3()).dot(this.way);
    const seat = new Vector3().copy(eye.position).add(this.way).project(eye);
    at.set(seat.x * 0.5 + 0.5, seat.y * 0.5 + 0.5);
    const power = this.power * MathUtils.smoothstep(facing, 0.25, 0.75);
    this.mask.uniforms.wide.value = eye.aspect;
    if (power > 0) {
      this.draw(renderer, this.mask, small[0]);
      STEPS.forEach((reach, i) => {
        this.blur.uniforms.art.value = small[i % 2].texture;
        this.blur.uniforms.reach.value = reach;
        this.draw(renderer, this.blur, small[1 - i % 2]);
      });
    }
    const { uniforms } = this.mix_;
    uniforms.art.value = input.texture;
    uniforms.rays.value = small[1].texture;
    uniforms.power.value = power;
    uniforms.clear.value = this.clear;
    uniforms.lens.value.set(eye.near, eye.far);
    this.draw(renderer, this.mix_, this.renderToScreen ? null : output);
  }

  dispose() {
    super.dispose();
    for (const one of [...this.small, this.mask, this.blur, this.mix_]) one.dispose();
  }
}
