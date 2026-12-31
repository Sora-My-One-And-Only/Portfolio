import { BufferAttribute, BufferGeometry, DataTexture, Group, LinearFilter, LinearMipmapLinearFilter, Mesh, PlaneGeometry, ShaderMaterial } from 'three';
import { stuff } from '../stuff';
import type { Looks } from './looks';
import { C, glsl, HEARTS } from './tones';

/** 縦横それぞれに 1 回ずつなぞって、いちばん近い印までの遠さ（px）を求める */
function spread(seed: Float32Array, w: number, h: number) {
  const long = Math.max(w, h), f = new Float32Array(long), v = new Int32Array(long), z = new Float32Array(long + 1);
  const line = (from: number, step: number, n: number) => {
    for (let i = 0; i < n; i++) f[i] = seed[from + i * step];
    let k = 0; v[0] = 0; z[0] = -1e9; z[1] = 1e9;
    for (let q = 1; q < n; q++) { let s = 0; do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e9; }
    k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; seed[from + q * step] = (q - v[k]) ** 2 + f[v[k]]; }
  };
  for (let x = 0; x < w; x++) line(x, w, h); for (let y = 0; y < h; y++) line(y * w, 1, w);
  return seed.map(Math.sqrt);
}
/** 縦横に、小さくぼかす（形の段を消す） */
function soften(a: Float32Array, w: number, h: number, r: number) { const b = new Float32Array(a.length), n = 2 * r + 1; for (let y = 0; y < h; y++) { let sum = 0; for (let x = -r; x < w; x++) { sum += (x + r < w ? a[y * w + x + r] : 0) - (x - r - 1 >= 0 ? a[y * w + x - r - 1] : 0); if (x >= 0) b[y * w + x] = sum / n; } } for (let x = 0; x < w; x++) { let sum = 0; for (let y = -r; y < h; y++) { sum += (y + r < h ? b[(y + r) * w + x] : 0) - (y - r - 1 >= 0 ? b[(y - r - 1) * w + x] : 0); if (y >= 0) a[y * w + x] = sum / n; } } return a; }

/** 字の形に、綿を詰める。RG は面の傾き、B は縁の撚りひも、A は形 */
function stuffing(text: string, font: string, size: number) {
  const board = document.createElement('canvas'), pen = board.getContext('2d', { willReadFrequently: true })!, chars = [...text], pad = Math.ceil(size * 0.20); pen.font = `${font.replace('SIZE', `${size}px`)}`;
  const total = pen.measureText(text).width, w = board.width = Math.ceil(total + pad * 2), h = board.height = Math.ceil(size * 1.5); pen.font = `${font.replace('SIZE', `${size}px`)}`; pen.textBaseline = 'alphabetic'; pen.lineJoin = pen.lineCap = 'round'; pen.fillStyle = pen.strokeStyle = '#fff'; pen.lineWidth = size * 0.045; const base = size * 1.12; pen.fillText(text, pad, base); pen.strokeText(text, pad, base);
  const from = pen.getImageData(0, 0, w, h).data, inn = new Float32Array(w * h), out = new Float32Array(w * h), far = 1e8; for (let i = 0; i < w * h; i++) { const on = from[i * 4 + 3] > 127; inn[i] = on ? far : 0; out[i] = on ? 0 : far; }
  const deep = spread(inn, w, h), away = spread(out, w, h), R = size * 0.125, cord = size * 0.052, high = new Float32Array(w * h), rope = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) { const t = Math.min(1, deep[i] / R), x = i % w, y = (i / w) | 0; high[i] = deep[i] > 0 ? Math.sqrt(1 - (1 - t) ** 2) * R * 0.95 * (1 + 0.10 * (1 - t) * Math.sin(x * 32 / size + Math.sin(y * 21 / size) * 2.2) * Math.sin(y * 29 / size + 1.7)) : 0; const k = Math.min(1, away[i] / cord); rope[i] = away[i] > 0 && k < 1 ? Math.sqrt(1 - (2 * k - 1) ** 2) * cord * 0.72 : 0; }
  const soft = Math.max(1, Math.round(size * 0.012)); soften(high, w, h, soft); soften(high, w, h, soft); soften(rope, w, h, 1);
  const data = new Uint8Array(w * h * 4), all = (x: number, y: number) => { const i = Math.min(h - 1, Math.max(0, y)) * w + Math.min(w - 1, Math.max(0, x)); return away[i] > 0 ? rope[i] : high[i] + cord * 0.2; };
  // 画布は上から、絵は下から始まる
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, o = ((h - 1 - y) * w + x) * 4, nx = (all(x - 1, y) - all(x + 1, y)) * 0.5, ny = (all(x, y + 1) - all(x, y - 1)) * 0.5, l = Math.hypot(nx, ny, 1); data[o] = 127.5 + 127.5 * nx / l; data[o + 1] = 127.5 + 127.5 * ny / l; data[o + 2] = away[i] > 0 ? 255 : 0; data[o + 3] = 255 * Math.min(1, Math.max(0, cord - away[i] + 0.5)); }
  const art = new DataTexture(data, w, h); art.generateMipmaps = true; art.minFilter = LinearMipmapLinearFilter; art.magFilter = LinearFilter; art.anisotropy = 4; art.needsUpdate = true;
  let sum = pad; const edges = [0]; chars.forEach((one, i) => { sum = pad + pen.measureText(chars.slice(0, i + 1).join('')).width; edges.push(i === chars.length - 1 ? w : sum); void one; }); return { art, w, h, edges, chars, pad, base };
}

/** 題名：1 字ずつ、ちがう布で縫って、綿を詰めた字。標志の 4 文字と、同じ作り方 */
export function letters(looks: Looks) {
  return {
    /** size は、字の大きさ（m）。px は、1 m が何画素か。左の端と、字の下の線が、原点 */
    sew(text: string, font: string, size: number, px: number) {
      const { art, w, h, edges, chars, pad, base } = stuffing(text, font, Math.round(size * px)), k = size / Math.round(size * px), all = new Group(), spot: number[] = [], uv: number[] = [], index: number[] = [];
      let turn = 0; chars.forEach((one, i) => { if (!one.trim()) return; const [a, b] = [edges[i], edges[i + 1]], o = spot.length / 3, cloth = turn++ % 4; for (const [x, y] of [[a, 0], [b, 0], [a, h], [b, h]]) { spot.push((x - pad) * k, (y - (h - base)) * k, 0); uv.push(x / w, y / h + cloth * 2); } index.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); });
      const shape = new BufferGeometry(); shape.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); shape.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); shape.setAttribute('normal', new BufferAttribute(new Float32Array(spot.map((_, i) => (i % 3 === 2 ? 1 : 0))), 3)); shape.setAttribute('color', new BufferAttribute(new Float32Array(spot.length).fill(1), 3)); shape.setIndex(index);
      const look = stuff({ wear: looks.wear, fine: '0.9', own: { art: { value: art }, stars: looks.me.stars }, head: `${HEARTS} vec3 gBend = vec3(0.0); float gRope = 0.0;`, paint: `float cloth = floor(vStuff.y * 0.5 + 0.0001); vec4 a = textureGrad(art, vec2(vStuff.x, vStuff.y - cloth * 2.0), dFdx(vStuff), dFdy(vStuff)); vec2 n = a.rg * 2.0 - 1.0; vec2 q = vSpot.xy; gRope = a.b; gloss = 0.12; metal = 0.0;
        if (cloth < 0.5) { diffuseColor.rgb = ${glsl(C.knit)}; kind = 4; } else if (cloth < 1.5) { diffuseColor.rgb = mix(${glsl(C.lilac)}, ${glsl('#fff2f4')}, hearts(q, 0.066, 0.026) * 0.85); kind = 2; } else if (cloth < 2.5) { vec2 g = q / 0.052; g.x += mod(floor(g.y), 2.0) * 0.5; vec2 f = abs(fract(g) - 0.5); float x = smoothstep(0.075, 0.035, abs(f.x - f.y)) * smoothstep(0.24, 0.20, max(f.x, f.y)); diffuseColor.rgb = mix(${glsl('#d81f57')}, ${glsl('#5c0f33')}, x * 0.8); kind = 2; } else { diffuseColor.rgb = ${glsl(C.denim)}; kind = 2; }
        // 縁：白い撚りひも
        vec2 t = normalize(vec2(-n.y, n.x) + 1e-4); float twist = 0.5 + 0.5 * sin(dot(q, t) * 260.0 + dot(q, vec2(t.y, -t.x)) * 420.0); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.93, 0.87, 0.82) * (0.62 + 0.42 * twist), gRope); if (gRope > 0.5) kind = 3; gBend = vec3(n * 1.5, 0.0); diffuseColor.a = a.a;`, lean: 'gBend', shine: 'lit += diffuseColor.rgb * (0.06 + 0.42 * stars * vec3(1.0, 0.74, 0.66));' }); look.alphaToCoverage = true;
      const face = new Mesh(shape, look); face.position.z = 0.030; face.renderOrder = 1;
      // 壁に落ちる、やわらかい影
      const shade = new Mesh(new PlaneGeometry(w * k, h * k).translate((w / 2 - pad) * k + size * 0.030, (h / 2 - (h - base)) * k - size * 0.055, 0.002), new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { art: { value: art } }, vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 at; uniform sampler2D art; void main() { vec2 rim = smoothstep(vec2(0.0), vec2(0.03, 0.10), min(at, 1.0 - at)); float a = (texture2D(art, at, 3.4).a * 0.5 + texture2D(art, at, 4.6).a * 0.5) * rim.x * rim.y; gl_FragColor = vec4(0.10, 0.02, 0.04, a * 0.42); }' }));
      all.add(shade, face); return { all, wide: (w - pad * 2) * k, drop() { all.removeFromParent(); shape.dispose(); shade.geometry.dispose(); look.dispose(); (shade.material as ShaderMaterial).dispose(); art.dispose(); } };
    },
  };
}
export type Sewn = ReturnType<ReturnType<typeof letters>['sew']>;
