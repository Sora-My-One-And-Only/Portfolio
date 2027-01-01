import { Mesh, PlaneGeometry, ShaderMaterial, Texture, Vector2, type WebGLRenderer } from 'three';
import { picture } from '../load';
import { BRUSH } from './look';
import { FRONT_WORKS } from '../../../content/front-page';

/** 壁の絵の、いちばん大きい大きさ（m）。どの絵も、もとの比のまま、この中に収める */
export const SHOT = { wide: 3.2, high: 1.9, y: 1.80 };
/** 筆を振る腕の付け根（絵の真ん中から見た場所）と、振りはじめ・振りおわりの角度 */
export const PIVOT = { x: -1.86, y: -0.86 }, ARC = [1.54, -0.50];
/** 絵の具の先の角度。m は 0〜1、b は、何本目の筆あとか */
export const angle = (m: number, b = 0, from = 0) => { const t = Math.max(0, Math.min(1, (m - from - 0.05 * b) / 0.60)), k = t * t * (3 - 2 * t); return ARC[0] + (ARC[1] - ARC[0]) * k; };

/** 作品の絵：壁に、下塗りをしてから、じかに描いてある。替えるときは、うさぎが棍を振った弧の形に、赤い絵の具が走り、その下から次の絵が出てくる */
export function mural(small: boolean) {
  const own = { a: { value: null as Texture | null }, b: { value: null as Texture | null }, sa: { value: new Vector2(SHOT.wide, 1.8) }, sb: { value: new Vector2(SHOT.wide, 1.8) }, m: { value: 0 }, flip: { value: 0 } }, one = new PlaneGeometry(4.0, 2.7);
  const look = new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: own, vertexShader: 'varying vec2 q; void main() { q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `precision highp float; varying vec2 q; uniform sampler2D a, b; uniform vec2 sa, sb; uniform float m, flip; ${BRUSH}
/** 下塗りの上の絵。下塗りは、絵より少し大きく、ふちは筆のあとのまま */
vec4 art(sampler2D t, vec2 size) { vec2 e = abs(q) - size * 0.5; if (max(e.x, e.y) <= 0.0) return vec4(texture2D(t, q / size + 0.5).rgb * (1.0 + 0.05 * sweep(q * 2.2)), 1.0); float side = 0.05 + 0.12 * n2(vec2(q.y * 8.0, step(0.0, q.x) * 7.0)) + 0.06 * n2(vec2(q.y * 37.0, 2.0)), edge = 0.05 + 0.03 * n2(vec2(q.x * 3.0, step(0.0, q.y) * 5.0)); float k = step(e.x, side) * step(e.y, edge); vec3 c = vec3(0.80, 0.79, 0.70) * (0.92 + 0.26 * sweep(q * vec2(1.4, 3.0))); return vec4(c, k); }
float front(float t, float g) { t = clamp((t - 0.05 * g) / 0.60, 0.0, 1.0); return mix(${ARC[0].toFixed(3)}, ${ARC[1].toFixed(3)}, t * t * (3.0 - 2.0 * t)); }
void main() {
  vec4 c = art(a, sa);
  if (m > 0.001) {
    vec2 v = q - vec2(${PIVOT.x.toFixed(3)}, ${PIVOT.y.toFixed(3)}); float r = length(v), at = atan(v.y, v.x), g = floor(r / 1.02 + 0.10 * (n2(vec2(at * 5.0, 1.0)) - 0.5)); if (flip > 0.5) at = ${(ARC[0] + ARC[1]).toFixed(3)} - at;
    float h = 0.45 * n2(vec2(at * 1.6 + g * 7.0, r * 17.0)) + 0.33 * n2(vec2(at * 2.6 + g, r * 47.0)) + 0.22 * n2(vec2(at * 4.0, r * 118.0)), lift = 0.45 * n2(vec2(at * 1.6 + g * 7.0, (r + 0.007) * 17.0)) + 0.33 * n2(vec2(at * 2.6 + g, (r + 0.007) * 47.0)) + 0.22 * n2(vec2(at * 4.0, (r + 0.007) * 118.0)) - h;
    float d = (at - front(m, g)) * r - 0.05 * n2(vec2(r * 21.0, g)) - 0.03 * n2(vec2(r * 70.0, g)), e = (at - front(m - 0.24, g)) * r - 0.34 * h; float inside = step(max(abs(q.x) - 1.86 - 0.10 * n2(vec2(q.y * 11.0, 4.0)), abs(q.y) - 1.16 - 0.10 * n2(vec2(q.x * 3.0, 9.0))), 0.0);
    if (d > 0.0) { vec3 ink = vec3(0.70, 0.105, 0.09) * (0.68 + 0.62 * h + lift * 2.4) + max(0.0, lift) * 0.25; ink += vec3(0.24, 0.06, 0.04) * exp(-d * 9.0); ink *= 1.0 - 0.4 * exp(-d * 60.0); c = vec4(mix(c.rgb, ink, inside), max(c.a, inside)); vec4 next = art(b, sb); float bare = smoothstep(0.0, 0.05, e); c = mix(c, vec4(next.rgb, next.a), bare); }
    else c.rgb *= 1.0 - 0.28 * exp(d * 22.0) * inside;
  }
  if (c.a < 0.01) discard; gl_FragColor = c;
}` });
  const mesh = new Mesh(one, look), maps = FRONT_WORKS.map(() => new Texture()), sizes = FRONT_WORKS.map(() => new Vector2(SHOT.wide, 1.8));
  return {
    mesh, sizes,
    async load(renderer: WebGLRenderer, rest: () => Promise<void>, gone: () => boolean) {
      for (const [i, { image }] of FRONT_WORKS.entries()) {
        let bits: ImageBitmap; try { bits = await picture(image); } catch { continue; } if (gone()) return;
        const canvas = (typeof document === 'undefined' ? new OffscreenCanvas(1, 1) : document.createElement('canvas')), w = small ? 840 : 1280, h = Math.round(w * bits.height / bits.width); canvas.width = w; canvas.height = h; const pen = canvas.getContext('2d')!; pen.imageSmoothingQuality = 'high'; pen.drawImage(bits, 0, 0, w, h);
        const ratio = bits.width / bits.height, k = Math.min(SHOT.wide / ratio, SHOT.high); sizes[i].set(k * ratio, k); maps[i].image = canvas; maps[i].anisotropy = 8; maps[i].needsUpdate = true; renderer.initTexture(maps[i]); bits.close(); await rest();
      }
    },
    set(from: number, to: number, m: number, back: boolean) { own.a.value = maps[from]; own.b.value = maps[to]; own.sa.value = sizes[from]; own.sb.value = sizes[to]; own.m.value = m; own.flip.value = back ? 1 : 0; },
    drop() { one.dispose(); look.dispose(); maps.forEach(map => map.dispose()); },
  };
}
