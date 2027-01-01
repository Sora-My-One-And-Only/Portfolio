import { CanvasTexture, LinearMipmapLinearFilter, type MeshPhysicalMaterial, Vector2 } from 'three';
import { spin } from './shapes';

const [WIDE, HIGH] = [1024, 512];
let sheet: CanvasTexture | null = null;

/** 基板の配線の絵。赤が、彫った溝で、緑が、灯りの点。45° に折れる線の束が、真ん中の画面の縁から、外へ伸びる。1 枚だけ作って、どの殻でも使い回す */
function traces() {
  if (sheet) return sheet;
  const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d')!;
  [canvas.width, canvas.height] = [WIDE, HIGH];
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, WIDE, HIGH);
  ctx.lineJoin = 'miter'; ctx.globalCompositeOperation = 'source-over';
  const dots: [number, number, boolean][] = [];
  // 束ごとに、縁のどこかから外へ。太い線を、白・黒・白と細くしながら重ねると、平行な線の束になる
  for (let i = 0; i < 34; i++) {
    const r = (n: number) => spin(i * 7.3 + n), side = i % 4, down = side > 1 ? 1 : -1, many = 1 + Math.floor(r(1) * 3), pitch = 5;
    let [x, y] = side < 2 ? [WIDE / 2 + (side ? 1 : -1) * (440 + r(2) * 20), HIGH * (0.14 + 0.72 * r(3))] : [WIDE * (0.06 + 0.88 * r(3)), HIGH / 2 + down * (170 + r(2) * 12)];
    const way = side < 2 ? [side ? 1 : -1, 0] : [0, down], turn = r(4) < 0.5 ? -1 : 1, line: [number, number][] = [[x, y]];
    const step = (dx: number, dy: number, long: number) => { x += dx * long; y += dy * long; line.push([x, y]); };
    step(way[0], way[1], 12 + r(5) * 16);
    if (side < 2) { step(way[0], turn, 10 + r(6) * 18); step(0, turn, 16 + r(7) * 60); } else { step(turn, way[1], 10 + r(6) * 18); step(turn, 0, 30 + r(7) * 110); step(turn, way[1], 8 + r(8) * 14); }
    for (let k = many * 2 - 1, on = true; k > 0; k -= 2, on = !on) {
      ctx.strokeStyle = on ? '#f00' : '#000'; ctx.lineWidth = k * pitch * 0.5; ctx.beginPath(); line.forEach(([a, b], n) => (n ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.stroke();
    }
    dots.push([line[0][0], line[0][1], false], [x, y, r(9) < 0.34]);
  }
  for (const [x, y, lit] of dots) { ctx.fillStyle = '#f00'; ctx.beginPath(); ctx.arc(x, y, 7.5, 0, 7); ctx.fill(); ctx.fillStyle = lit ? '#0f0' : '#000'; ctx.beginPath(); ctx.arc(x, y, 3.8, 0, 7); ctx.fill(); }
  sheet = new CanvasTexture(canvas);
  sheet.minFilter = LinearMipmapLinearFilter; sheet.generateMipmaps = true; sheet.anisotropy = 8;
  return sheet;
}

/** 殻の正面に、配線の浅い溝と、灯りの点を彫る。wide・high は、絵を当てる広さ（殻の座標）。丸く回りこんだ所では、絵が伸びる前に消す */
export function etched(skin: MeshPhysicalMaterial, wide: number, high: number, deep = 1) {
  skin.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, { trace: { value: traces() }, span: { value: new Vector2(wide, high) } });
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 onShell;').replace('#include <begin_vertex>', '#include <begin_vertex>\nonShell = vec3(position.xy, normal.z);');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 onShell; uniform sampler2D trace; uniform vec2 span; uniform mat3 normalMatrix;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      vec2 cut = onShell.xy / span + 0.5; vec3 wire = texture2D(trace, cut).rgb; float here = smoothstep(0.24, 0.62, onShell.z) * ${deep.toFixed(2)};
      vec2 lean = vec2(texture2D(trace, cut + vec2(${(1.6 / WIDE).toFixed(6)}, 0.0)).r - texture2D(trace, cut - vec2(${(1.6 / WIDE).toFixed(6)}, 0.0)).r, texture2D(trace, cut + vec2(0.0, ${(1.6 / HIGH).toFixed(6)})).r - texture2D(trace, cut - vec2(0.0, ${(1.6 / HIGH).toFixed(6)})).r);
      normal = normalize(normal + normalMatrix * vec3(lean, 0.0) * 0.5 * here);
      diffuseColor.rgb *= 1.0 - 0.34 * wire.r * here;`)
      .replace('#include <clearcoat_normal_fragment_begin>', 'vec3 clearcoatNormal = normal;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(0.02, 0.5, 1.0) * 1.9 * wire.g * here;');
  };
  return skin;
}
