import { BufferAttribute, BufferGeometry, Color, Group, Mesh, RepeatWrapping, ShaderMaterial, type Texture } from 'three';
import { R } from '../../forest/view';
import { rest } from '../../rest';
import { dress, per, undress, worn } from '../skins';
import { NOISE, stuff } from '../stuff';
import type { Colours, Light } from './days';
import { BROOK, chart, heightAt, LAP, SEA, SPAN } from './land';
import { plate } from './sky';

/** 地面を、島に沿って分ける数（見えない所は描かない） */
const PARTS = 14, TILE = 2.8;
/** 道のまんなか（land.ts の road）を、シェーダーでも使えるように、横のずれだけを 1 列にしまう（足あとが、道に沿うように） */

/** 島の地面：芝・土の道・砂浜・川底。1 枚の質感で、地図（land.ts の chart）を見ながら塗り分ける。雪は、色と向きだけを替えて積もらせる */
export async function ground(small: boolean) {
  const sharp = small ? 4 : 8, [turf, earth, sand] = await Promise.all([plate('turf'), dress('earth-dry', 0.24, sharp), dress('sand-ripple', 0.62, sharp)]), map = await chart(), all = new Group(); turf.wrapS = turf.wrapT = RepeatWrapping; turf.anisotropy = sharp; turf.needsUpdate = true; await rest();
  const own = { ...worn('earth', earth), ...worn('sand', sand), lawn: { value: turf as Texture }, chart: { value: map as Texture }, deep: { value: new Color() }, pale: { value: new Color() }, snow: { value: 0 }, time: { value: 0 }, tide: { value: 0 } };
  const look = stuff({ own, shiny: 0.5, head: 'vec2 tilt_ = vec2(0.0); float ell(vec2 p, vec2 r) { return (length(p / r) - 1.0) * min(r.x, r.y); }', paint: `metal = 0.0; kind = 0; gloss = 0.08; vec2 at = vStuff; vec4 far = texture2D(chart, vec2(at.x / ${(SPAN * 2).toFixed(1)} + 0.5, at.y / ${LAP.toFixed(4)}));
vec3 g = texture2D(lawn, at / ${TILE.toFixed(1)}).rgb; float big = n3(vec3(at * 0.16, 1.0)), mid = n3(vec3(at * 0.62, 5.0)), jag = (g.b - 0.5) * 0.20 + (mid - 0.5) * 0.10;
// 芝：もようは、耳の長いうさぎの顔。升目に、互いちがいに並べる
vec2 cell = at / 1.7; cell.x += 0.5 * mod(floor(cell.y), 2.0); vec2 m = (fract(cell) - vec2(0.5, 0.42)) * 1.7; m.x = abs(m.x); vec2 e = m - vec2(0.085, 0.215); e = vec2(0.970 * e.x - 0.242 * e.y, 0.242 * e.x + 0.970 * e.y); float hare = min(ell(m, vec2(0.150, 0.125)), ell(e, vec2(0.052, 0.150))), wide = fwidth(at.y) * 0.6 + 0.006, mark = smoothstep(wide, -wide, hare + jag * 0.06);
vec3 lawnTone = mix(deep, pale, 0.5 + 0.34 * (big - 0.5) + 0.62 * mark) * (0.90 + 0.18 * mid) * mix(1.0, 0.45 + 1.1 * g.b, 0.42); vec2 lawnTilt = (g.rg - 0.5) * 0.42;
// 雪：吹きだまりの、ゆるい起伏。もようは、うっすらとくぼむ
vec3 snowTone = vec3(0.880, 0.915, 0.960) * (0.95 + 0.08 * big) * (1.0 - 0.07 * mark); vec2 snowTilt = vec2(n3(vec3(at * 0.9 + vec2(0.2, 0.0), 2.0)) - n3(vec3(at * 0.9 - vec2(0.2, 0.0), 2.0)), n3(vec3(at * 0.9 + vec2(0.0, 0.2), 2.0)) - n3(vec3(at * 0.9 - vec2(0.0, 0.2), 2.0))) * 0.62 + (g.rg - 0.5) * 0.05;
// 道：踏みかためた土。冬は、踏まれた雪
vec2 k = at * ${per(earth)} * 0.62; vec3 roadTone = mix(texture2D(earthArt, k).rgb * ${earth.gain.toFixed(3)}, vec3(0.42, 0.275, 0.155), 0.55) * vec3(1.16, 1.02, 0.86); vec2 roadTilt = (texture2D(earthNor, k).rg - 0.5) * 0.85; roadTone = mix(roadTone, vec3(0.600, 0.660, 0.760) * (0.9 + 0.16 * mid), snow * 0.86); roadTilt *= 1.0 - 0.45 * snow;
// 浜：乾いた砂から、ぬれた砂へ
vec2 q = at.yx * ${per(sand)} * 0.8; float ripple = texture2D(sandOrm, q).b; vec3 beach = vec3(0.800, 0.640, 0.405) * (0.88 + 0.18 * ripple + 0.10 * (big - 0.5)); vec2 beachTilt = (texture2D(sandNor, q).gr - 0.5) * 0.7; float wet = smoothstep(-0.75, -0.05, far.b + (mid - 0.5) * 0.35); beach *= mix(vec3(1.0), vec3(0.56, 0.52, 0.50), wet); beachTilt *= 1.0 - 0.75 * wet;
float cold = snow * smoothstep(0.30, 0.62, snow + (mid - 0.5) * 0.4 + (snow - 0.5) * 0.7), onRoad = smoothstep(0.035, -0.035, far.r + jag * 0.55), onSand = smoothstep(-0.035, 0.035, far.g + jag * 0.9), bed = smoothstep(0.10, -0.12, far.a + jag * 0.5);
vec3 tone = mix(lawnTone, snowTone, cold); vec2 tilt = mix(lawnTilt, snowTilt, cold); gloss = mix(0.10, 0.22, cold);
// 草の縁：土の側へ、短い陰りを落とす
float lip = exp(-max(0.0, -far.r - jag * 0.55) / 0.055) * onRoad, brim = exp(-max(0.0, far.g + jag * 0.9) / 0.075) * onSand; tone = mix(tone, roadTone * (1.0 - 0.42 * lip), onRoad); tilt = mix(tilt, roadTilt, onRoad); tone = mix(tone, beach * (1.0 - 0.30 * brim), onSand); tilt = mix(tilt, beachTilt, onSand); gloss = mix(gloss, 0.12 + 0.52 * wet, onSand);
// 川：岸の土と、小石の川底
vec3 stones = mix(vec3(0.30, 0.235, 0.150), vec3(0.52, 0.47, 0.36), smoothstep(0.30, 0.72, n3(vec3(at * 5.0, 2.0)))); tone = mix(tone, mix(stones, roadTone * 0.62, smoothstep(-0.7, 0.0, far.a)), bed); tilt = mix(tilt, roadTilt, bed); gloss = mix(gloss, 0.2, bed); tilt_ = tilt; diffuseColor.rgb = tone;`,
    lean: `(vec3(1.0, 0.0, 0.0) * tilt_.x + vec3(0.0, vWorld.z, -(vWorld.y + ${R.toFixed(1)})) / ${R.toFixed(1)} * tilt_.y)` });
  // 高さは、島ぜんたいで先に決めておき、となりの部品との境目でも、面の向きをそろえる
  const [cols, rows] = small ? [56, 40] : [96, 64], total = rows * PARTS, high = new Float32Array((cols + 1) * total), X = (i: number) => (i / cols * 2 - 1) * SPAN, step = LAP / total, at = (i: number, j: number) => high[((j + total) % total) * (cols + 1) + Math.min(cols, Math.max(0, i))];
  for (let j = 0; j < total; j++) { if (j % 48 === 0) await rest(); for (let i = 0; i <= cols; i++) high[j * (cols + 1) + i] = heightAt(X(i), j * step); }
  for (let part = 0; part < PARTS; part++) {
    const spot: number[] = [], normal: number[] = [], uv: number[] = [], tint: number[] = [], index: number[] = [];
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) {
      const row = part * rows + j, s = row * step, a = s / R, r = R + at(i, row), dx = (at(i + 1, row) - at(i - 1, row)) / (SPAN * 4 / cols), ds = (at(i, row + 1) - at(i, row - 1)) / (step * 2), l = Math.hypot(dx, ds, 1), [nx, nu, ns] = [-dx / l, 1 / l, -ds / l], [c, n] = [Math.cos(a), Math.sin(a)];
      spot.push(X(i), r * c, -r * n); normal.push(nx, nu * c - ns * n, -nu * n - ns * c); uv.push(X(i), s); tint.push(1, 1, 1); if (i < cols && j < rows) { const o = j * (cols + 1) + i; index.push(o, o + 1, o + cols + 1, o + 1, o + cols + 2, o + cols + 1); }
    }
    const shape = new BufferGeometry(); shape.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); shape.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3)); shape.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); shape.setAttribute('color', new BufferAttribute(new Float32Array(tint), 3)); shape.setIndex(index);
    const one = new Mesh(shape, look); one.receiveShadow = true; all.add(one); if (part % 3 === 2) await rest();
  }
  const water = sea(map); all.add(water.all);
  return {
    all,
    set(now: Light, year: Colours, time: number) { own.deep.value.copy(year.turf[0]); own.pale.value.copy(year.turf[1]); own.snow.value = year.snow; own.time.value = time; water.set(now, time); },
    drop() { all.traverse(one => { if (one instanceof Mesh) one.geometry.dispose(); }); look.dispose(); turf.dispose(); map.dispose(); undress({ earth, sand }); water.drop(); },
  };
}
/** 海と川。寄せては返す波打ちぎわ・浅い所の色・日のきらめき。色は、時刻ごとに決めた、見えるままの色 */
function sea(map: Texture) {
  const all = new Group(), base = { chart: { value: map }, near: { value: new Color() }, deep: { value: new Color() }, haze: { value: new Color() }, glint: { value: new Color() }, time: { value: 0 } };
  const vertex = `varying vec2 at; varying vec3 spot; varying vec3 up; void main() { at = uv; vec4 w = modelMatrix * vec4(position, 1.0); spot = w.xyz; up = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * w; }`;
  const fragment = `uniform sampler2D chart; uniform vec3 near, deep, haze, glint; uniform float time, brook; varying vec2 at; varying vec3 spot, up; ${NOISE}
void main() { vec4 far = texture2D(chart, vec2(clamp(at.x, -15.8, 15.8) / ${(SPAN * 2).toFixed(1)} + 0.5, at.y / ${LAP.toFixed(4)})); float d = brook > 0.5 ? -far.a : far.b + max(0.0, abs(at.x) - 15.8);
  float a = n3(vec3(at * 0.42, time * 0.16)), b = n3(vec3(at * vec2(1.1, 1.5) + 7.0, time * 0.30)), wash = brook > 0.5 ? 0.0 : 0.34 * sin(time * 0.62 + at.y * 0.22 + a * 2.4) - 0.18, edge = d - wash + (b - 0.5) * 0.30; if (edge < -0.05) discard;
  float depth = brook > 0.5 ? 0.42 : 1.0 - exp(-max(0.0, d) / 3.4); vec3 c = mix(near, deep, depth); c *= 0.94 + 0.12 * a;
  // 浅い所に、ゆらゆらする光の網
  vec2 w = at * (brook > 0.5 ? vec2(1.3, 1.6) : vec2(1.05, 1.35)) + vec2(sin(time * 0.31 + at.y * 0.8), cos(time * 0.27 + at.x * 0.7)) * 0.22 + (brook > 0.5 ? vec2(time * 0.55, 0.0) : vec2(0.0)); float web = 1.0 - abs(2.0 * n3(vec3(w * 1.5, time * 0.22)) - 1.0); web = pow(web, 7.0); c += glint * web * (0.16 * (1.0 - depth) + 0.03);
  vec3 n = normalize(normalize(up) + vec3((a - 0.5) * 0.10, 0.0, (b - 0.5) * 0.10)), v = normalize(cameraPosition - spot); float graze = pow(1.0 - clamp(dot(n, v), 0.0, 1.0), 4.0); c = mix(c, haze, clamp(graze * 0.86, 0.0, 0.92));
  // 白い泡：波の先と、少し沖の、消えかけの 1 本
  float foam = smoothstep(0.17, 0.02, edge) + 0.55 * smoothstep(0.09, 0.0, abs(edge - 0.62 - 0.25 * sin(time * 0.4 + at.y * 0.3))) * smoothstep(0.35, 0.62, b) * (1.0 - brook); c = mix(c, mix(haze, vec3(1.25), 0.72), clamp(foam, 0.0, 1.0) * (brook > 0.5 ? 0.42 : 0.86));
  gl_FragColor = vec4(c, max(clamp(foam, 0.0, 1.0) * 0.9, mix(brook > 0.5 ? 0.62 : 0.34, 1.0, smoothstep(0.0, 1.7, edge)))); }`;
  const sheet = (r: number, xs: number[], from: number, to: number, rows: number, brook: number) => {
    const spot: number[] = [], normal: number[] = [], uv: number[] = [], index: number[] = [], wide = xs.length;
    for (let j = 0; j <= rows; j++) { const s = from + (to - from) * j / rows, a = s / R; xs.forEach((x, i) => { spot.push(x, r * Math.cos(a), -r * Math.sin(a)); normal.push(0, Math.cos(a), -Math.sin(a)); uv.push(x, s); if (i < wide - 1 && j < rows) { const o = j * wide + i; index.push(o, o + 1, o + wide, o + 1, o + wide + 1, o + wide); } }); }
    const shape = new BufferGeometry(); shape.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); shape.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3)); shape.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); shape.setIndex(index);
    const look = new ShaderMaterial({ uniforms: { ...base, brook: { value: brook } }, vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false }), one = new Mesh(shape, look); one.renderOrder = -5; all.add(one); return look;
  };
  const wide = [-90, -50, -30, -20, -14, -10, -5, 0, 5, 10, 14, 20, 30, 50, 90], looks = [sheet(R + SEA, wide, 0, LAP, 240, 0), sheet(R + BROOK, [-14, -7, 0, 7, 14], 44, 95, 34, 1)];
  return {
    all,
    set(now: Light, time: number) { base.near.value.copy(now.sea[0]); base.deep.value.copy(now.sea[1]); base.haze.value.copy(now.haze); base.glint.value.copy(now.sun).multiplyScalar(0.25 * now.power + 0.15); base.time.value = time; },
    drop() { looks.forEach(look => look.dispose()); },
  };
}
