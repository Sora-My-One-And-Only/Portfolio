import { Color, Matrix3, Matrix4, Mesh, Quaternion, SphereGeometry, Vector2, Vector3 } from 'three';
import { SOILS, soils } from './soils';
import { plastic } from './studio';

/** 星球の半径。章は、横の軸のまわりに並ぶ（ひと回りすると、表紙に戻る） */
export const R = 10;
const deg = Math.PI / 180;
/** 表紙・プロフィール・作品・記事・海・連絡先・お礼の、真ん中の角度と、地面の始まる角度。海には章がなく、記事から連絡先へ転がる間に通る */
export const NOON = [0, 62, 108, 156, 204, 256, 308].map(a => a * deg);
const EDGES = [-11, 52, 97, 146, 194, 245, 298].map(a => a * deg);
/** その章を見ている間に、画面の下の端まで見えている地面の長さ。継ぎ目は、ここまで下がっていて、次の章へ転がるにつれて上がってくる */
const REACH = [48, 76, 54, 68, 66, 74, 66].map(a => a * deg);
/** 縦に長い画面では、章が長く、文章も地面の下のほうまで続く。途中で色が変わらないように、ずっと下まで延ばす */
const DEEP = [92, 76, 104, 104, 92, 74, 86].map(a => a * deg);
/** 章ごとの地面の色。絵で敷く章（丸石・かけら）は、絵の色を使う。表紙の草地は、葉を 1 枚ずつ生やす（lawn.ts） */
const GROUNDS = ['#4fc02c', '#ffae1f', '#f4c665', '#ff7f9c', '#14c8b6', '#b9a2ff', '#62c8f5'];

/** 1 つの大きな球。章ごとに、地面の材質が違う（soils.ts）。章の境には、厚みのある縁どうしの継ぎ目がある。境は、ゆるく波うつ */
export function planet() {
  const ground = soils(), shared = {
    paints: { value: GROUNDS.map(one => new Color(one)) }, edges: { value: [...EDGES] }, dye: { value: new Color(GROUNDS[2]) }, old: { value: new Color(GROUNDS[2]) }, dyed: { value: 9 },
    hub: { value: new Vector3(0, 1, 0) }, unspin: { value: new Matrix3() }, tide: { value: 0 }, noon: { value: NOON.map(a => new Vector2(Math.cos(a), Math.sin(a))) },
  };
  const skin = plastic('#ffffff', { envMapIntensity: 0.7 });
  skin.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, shared, ground.maps);
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 spot;').replace('#include <begin_vertex>', '#include <begin_vertex>\nspot = position;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 spot;
      uniform vec3 paints[7], dye, old, hub; uniform float edges[7], dyed; uniform vec2 noon[7]; uniform mat3 unspin, normalMatrix;
      ${SOILS}
      float wave(float x, float k) { return 0.034 * sin(x * 7.0 + k * 2.1) + 0.017 * sin(x * 17.0 + k); }
      vec3 noonward(vec3 v, vec2 t) { return vec3(v.x, v.y * t.x + v.z * t.y, v.z * t.x - v.y * t.y); }
      /** その場所の材質を、earth・rough などへ出し、面の向き（球の座標）を返す */
      vec3 ground(vec3 n) {
        // 継ぎ目は、横に転がしても（作品の帯）、いつも横向きのまま動かさない。模様だけが、地面と一緒に流れる
        vec3 v = unspin * n, nx = dFdx(n), ny = dFdy(n);
        float a = atan(v.z, v.y), x = asin(clamp(v.x, -1.0, 1.0)), best = 9.0, next = 9.0; int k = 0;
        for (int i = 0; i < 7; i++) {
          float d = mod(a - edges[i] + PI, PI2) - PI + wave(x, float(i)), s = d < 0.0 ? d + PI2 : d;
          if (s < best) { best = s; k = i; }
          next = min(next, d > 0.0 ? PI2 - d : -d);
        }
        float flat01 = max(0.12, cos(x)), from = best * flat01, to = next * flat01, edge = min(from, to);
        vec2 t = noon[k];
        // 作品の帯は、回っても模様が付いてくるように、球そのものの向きで敷く。ほかの章は、章の真ん中を上にして敷く
        soil(k, noonward(n, t), noonward(nx, t), noonward(ny, t), n, to, paints[k]);
        if (k != 2) lean = vec3(lean.x, lean.y * t.x - lean.z * t.y, lean.z * t.x + lean.y * t.y);
        // 継ぎ目：どちらの地面も、縁がまるく落ちこみ、間が暗い。海と砂浜の間だけは、溝にしない
        float sea = (k == 3 && to < from) || (k == 4 && from < to) ? 0.0 : 1.0, lip = smoothstep(0.045, 0.0, edge) * sea;
        vec3 down = transpose(unspin) * vec3(0.0, -v.z, v.y) * (from < to ? -1.0 : 1.0) / max(flat01, 0.2);
        earth *= mix(1.0, 0.66, smoothstep(0.03, 0.0, edge) * sea); coat *= 1.0 - lip; rough = mix(rough, 0.7, lip);
        return normalize(n + lean * (1.0 - lip) + down * lip * lip * 1.3);
      }`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nvec3 facing = ground(normalize(spot)); diffuseColor.rgb = earth;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = rough;')
      .replace('#include <normal_fragment_maps>', 'normal = normalize(normalMatrix * facing);')
      .replace('#include <clearcoat_normal_fragment_begin>', 'vec3 clearcoatNormal = normal;')
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat = coat;')
      .replace('#include <aomap_fragment>', `float hollow = mix(0.45, 1.0, open);
      reflectedLight.indirectDiffuse *= hollow; reflectedLight.indirectSpecular *= hollow; clearcoatSpecularIndirect *= hollow;`);
  };
  const ball = new Mesh(new SphereGeometry(R, 160, 120), skin);
  ball.receiveShadow = ball.castShadow = true;
  return {
    ball, shared,
    /** 地面の絵が届いたら（届かなくても）、済む */
    ready: ground.ready, stop: ground.stop,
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
