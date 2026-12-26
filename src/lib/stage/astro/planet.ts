import { Color, Matrix3, Matrix4, Mesh, Quaternion, SphereGeometry, Vector3 } from 'three';
import { plastic } from './studio';

/** 星球の半径。章は、横の軸のまわりに並ぶ（ひと回りすると、表紙に戻る） */
export const R = 10;
const deg = Math.PI / 180;
/** 表紙・プロフィール・作品・記事・海・連絡先・お礼の、真ん中の角度と、地面の始まる角度。海には章がなく、記事から連絡先へ転がる間に通る */
export const NOON = [0, 62, 108, 156, 204, 256, 308].map(a => a * deg);
const EDGES = [-11, 52, 97, 146, 194, 245, 298].map(a => a * deg);
/** その章を見ている間に、画面の下の端まで見えている地面の長さ。継ぎ目は、ここまで下がっていて、次の章へ転がるにつれて上がってくる */
const REACH = [48, 40, 54, 68, 66, 40, 64].map(a => a * deg);
/** 縦に長い画面では、章が長く、文章も地面の下のほうまで続く。途中で色が変わらないように、ずっと下まで延ばす */
const DEEP = [92, 40, 104, 104, 92, 40, 86].map(a => a * deg);
/** 章ごとの地面の色と、その上に重なる板の色 */
const GROUNDS: [string, string][] = [['#4fc02c', '#74d944'], ['#ffae1f', '#ffc64a'], ['#f4c665', '#ffdd8e'], ['#ff6f90', '#ff91aa'], ['#12c4b2', '#3fdcc9'], ['#b9a2ff', '#d0c0ff'], ['#41bff0', '#74d8ff']];

/** 1 つの大きな球。章の境には、厚みのある板の継ぎ目がある。境は、ゆるく波うつ */
export function planet() {
  const shared = {
    paints: { value: GROUNDS.flat().map(one => new Color(one)) }, edges: { value: [...EDGES] }, dye: { value: new Color(GROUNDS[2][0]) }, old: { value: new Color(GROUNDS[2][0]) }, dyed: { value: 9 },
    hub: { value: new Vector3(0, 1, 0) }, unspin: { value: new Matrix3() },
  };
  const skin = plastic('#ffffff', { roughness: 0.6, clearcoat: 0.75, clearcoatRoughness: 0.17, envMapIntensity: 0.7 });
  skin.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, shared);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 spot;').replace('#include <begin_vertex>', '#include <begin_vertex>\nspot = position;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 spot;
      uniform vec3 paints[14], dye, old, hub; uniform float edges[7], dyed; uniform mat3 unspin;
      float wave(float x, float k) { return 0.034 * sin(x * 7.0 + k * 2.1) + 0.017 * sin(x * 17.0 + k); }
      /** その場所の色（rgb）と、板の高さ（a） */
      vec4 ground(vec3 n) {
        // 継ぎ目は、横に転がしても（作品の帯）、いつも横向きのまま動かさない。板の模様だけが、地面と一緒に流れる
        vec3 v = unspin * n;
        float a = atan(v.z, v.y), x = asin(clamp(v.x, -1.0, 1.0)), best = 9.0, edge = 9.0, k = 0.0;
        for (int i = 0; i < 7; i++) {
          float d = mod(a - edges[i] + PI, PI2) - PI + wave(x, float(i)), s = d < 0.0 ? d + PI2 : d;
          if (s < best) { best = s; k = float(i); }
          edge = min(edge, abs(d));
        }
        edge *= max(0.12, cos(x));
        int i = int(k + 0.5) * 2;
        vec3 low = paints[i], high = paints[i + 1];
        vec3 g = n * 6.4 + k * 1.7; g += sin(g.yzx * 0.8) * 0.5;
        float plate = smoothstep(0.0, 0.2, sin(g.x) * sin(g.y) + sin(g.y) * sin(g.z) + sin(g.z) * sin(g.x) - 0.74);
        if (i == 4) {
          // 選んだ作品の色が、カプセルの足もとから広がる
          float d = acos(clamp(dot(n, hub), -1.0, 1.0)), in01 = smoothstep(dyed + 0.02, dyed - 0.02, d);
          low = mix(old, dye, in01); high = mix(low, vec3(1.0), 0.16); plate *= 0.6;
        }
        vec3 c = mix(low, high, plate);
        // 継ぎ目では、板の高さをそろえる（段が残ると、黒い点の列が出る）
        float h = plate * 0.42 * smoothstep(0.01, 0.07, edge) + smoothstep(0.0, 0.05, edge) * 1.2;
        c *= mix(0.70, 1.0, smoothstep(0.0, 0.032, edge));
        return vec4(c, h);
      }`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec4 earth = ground(normalize(spot)); diffuseColor.rgb = earth.rgb;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition); float hx = dFdx(earth.w), hy = dFdy(earth.w), face = smoothstep(0.06, 0.42, normal.z);
        vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx); float det = dot(dpx, r1);
        vec3 slope = sign(det) * (hx * r1 + hy * r2) * 0.16 * face; normal = normalize(abs(det) * normal - slope); }`)
      .replace('#include <clearcoat_normal_fragment_begin>', 'vec3 clearcoatNormal = normalize(mix(nonPerturbedNormal, normal, 0.75));');
  };
  const ball = new Mesh(new SphereGeometry(R, 160, 120), skin);
  ball.receiveShadow = ball.castShadow = true;
  return {
    ball, shared,
    /** 継ぎ目を、いまの章に合わせて動かす。close は、その章にどれだけ近いか（0〜1）。angle は章の角度、belt は横の回り */
    seams(close: (k: number) => number, angle: number, belt: number, tall: boolean) {
      shared.unspin.value.setFromMatrix4(m0.makeRotationX(angle).multiply(m1.makeRotationZ(belt)).multiply(m2.makeRotationX(-angle)));
      for (let k = 0; k < 7; k++) { const next = (k + 1) % 7, plain = EDGES[next] + (next ? 0 : Math.PI * 2), at = Math.max(plain, plain + (NOON[k] + (tall ? DEEP : REACH)[k] - plain) * close(k)); shared.edges.value[next] = at - (next ? 0 : Math.PI * 2); }
      // 延びた地面の先の継ぎ目は、追いこされないように、順に押し下げる
      for (let k = 1; k < 7; k++) shared.edges.value[k] = Math.max(shared.edges.value[k], shared.edges.value[k - 1] + 0.14);
    },
  };
}

const [m0, m1, m2] = [new Matrix4(), new Matrix4(), new Matrix4()];
const [EX, EZ, side, fore] = [new Vector3(1, 0, 0), new Vector3(0, 0, 1), new Quaternion(), new Quaternion()];
/** 章 k の真ん中から、lon（右へ）・lat（手前へ）だけ離れた所に立てる */
export function plant(k: number, lon: number, lat: number, turn: Quaternion, spot: Vector3, up = 0) {
  // Rx(章) · Rz(横) · Rx(手前)
  turn.setFromAxisAngle(EX, NOON[k]).multiply(side.setFromAxisAngle(EZ, -lon)).multiply(fore.setFromAxisAngle(EX, lat));
  return spot.set(0, R + up, 0).applyQuaternion(turn);
}
