import { Color, Uniform, Vector3, Vector4 } from 'three';
import { BlendFunction, Effect } from 'postprocessing';

type Three = [number, number, number];

/** 仕上げの色。どれも、書かなければ何もしない */
export interface Grade {
  exposure?: number;
  /** 色の濃さ（1 がそのまま）と、明暗の差 */
  colour?: number;
  contrast?: number;
  /** 暗い所と明るい所へ、うっすら足す色 */
  shadow?: Three;
  high?: Three;
  /** 四隅の暗さ */
  corner?: number;
  /** 専用ページを開いている間、この色へ寄せる（rgb と割合） */
  aside?: [number, number, number, number];
}

/** 露出・映画のフィルムのような明るい所の抑え方・色の調整・四隅の暗がり・章の間の幕・縞を消すゆらぎを、1 回でかける */
export class GradeEffect extends Effect {
  constructor(baked = false) {
    super('Grade', `uniform vec4 body, gone; uniform vec3 shadow, high, mist; uniform float corner, aside, veil;
vec3 filmic(vec3 x) {
  const mat3 a = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777);
  const mat3 b = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);
  vec3 v = a * x;
  v = (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.4329510) + 0.238081);
  return clamp(b * v, 0.0, 1.0);
}
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 c = ${baked ? "clamp(inputColor.rgb, 0.0, 1.0)" : "filmic(max(inputColor.rgb, 0.0) * body.x)"};
  float grey = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = grey + (c - grey) * body.y;
  c += shadow * pow(1.0 - grey, 3.0) + high * grey * grey;
  c = sRGBTransferOETF(vec4(clamp(c, 0.0, 1.0), 1.0)).rgb;
  c += (c - 0.5) * body.z * (1.0 - abs(c * 2.0 - 1.0));
  vec2 p = uv * 2.0 - 1.0;
  c *= 1.0 - corner * pow(clamp(dot(p, p) * 0.5, 0.0, 1.0), 1.2);
  c = mix(mix(c, gone.rgb, aside * gone.a), mist, veil);
  c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
  outputColor = sRGBTransferEOTF(vec4(clamp(c, 0.0, 1.0), 1.0));
}`, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, Uniform>(Object.entries({ body: new Vector4(1, 1, 0, 0), gone: new Vector4(), shadow: new Vector3(), high: new Vector3(), mist: new Vector3(), corner: 0, aside: 0, veil: 0 }).map(([name, value]) => [name, new Uniform(value)])),
    });
  }

  private put(name: string, value: unknown) { this.uniforms.get(name)!.value = value; }

  set aside(value: number) { this.put('aside', value); }
  set veil(value: number) { this.put('veil', value); }
  /** 幕の色（書かなければ黒） */
  set mist(color: string) { const { r, g, b } = new Color(color).convertLinearToSRGB(); this.put('mist', new Vector3(r, g, b)); }

  dress({ exposure = 1, colour = 1, contrast = 0.08, shadow = [0, 0, 0], high = [0, 0, 0], corner = 0.35, aside = [0, 0, 0, 0.6] }: Grade) {
    this.put('body', new Vector4(exposure, colour, contrast, 0));
    this.put('shadow', new Vector3(...shadow));
    this.put('high', new Vector3(...high));
    this.put('corner', corner);
    this.put('gone', new Vector4(...aside));
  }
}
