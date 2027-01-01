import { SceneTextureLoader } from '../scene-textures';
import { Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, PlaneGeometry, ShaderMaterial, type Texture } from 'three';
import bank from '../../../assets/scenes/zelda/cloud-bank.webp';
import drift from '../../../assets/scenes/zelda/cloud-drift.webp';
import heap from '../../../assets/scenes/zelda/cloud-heap.webp';
import puff from '../../../assets/scenes/zelda/cloud-puff.webp';
import tower from '../../../assets/scenes/zelda/cloud-tower.webp';
import wisp from '../../../assets/scenes/zelda/cloud-wisp.webp';
import { AIR, light } from './look';

/** 雲の形（scripts/make-zelda-sky.py で作る）と、絵の縦横の比。遠いものから順に重ねる */
const KINDS = { wisp: [wisp, 1120 / 384], bank: [bank, 1600 / 290], tower: [tower, 760 / 800], drift: [drift, 1000 / 340], heap: [heap, 940 / 440], puff: [puff, 480 / 250] } as const;
type Kind = keyof typeof KINDS;

/** 方角（度。0 が正面、右が正）・底の高さ（度）・幅（度。負なら左右を裏返す：光は、絵の右上から当たっている） */
type Cloud = [Kind, number, number, number];
/**
 * 章ごとの空。どの章も、ほとんど同じほうを見ているので、雲を分けないと、どの時刻にも同じ雲が浮かぶ。
 * 夜明けは、日の脇に立つ入道雲。朝は、ちぎれ雲。昼は、少しだけ。午後は、左の山の向こうの入道雲。夕暮れは、下から照らされた筋雲。夜は、月にかかる薄い雲
 */
const SKIES: Cloud[][] = [
  [['tower', 15.5, -1, 17], ['drift', 36, 10.5, 23], ['puff', -2.5, 13.2, 8], ['wisp', 3, 15, 34], ['bank', -22, 1.2, 46]],
  [['heap', 27, 11.5, 25], ['puff', 2, 18.5, 11], ['puff', 12.5, 24, -7], ['drift', -24, 24, 24], ['bank', 8, 6.5, 62]],
  [['drift', 27, 12, 27], ['puff', 9, 16.5, -9], ['heap', -24, 10, 24], ['bank', 4, 2, 60]],
  [['tower', -7, 2.5, -25], ['drift', 20, 20.5, -30], ['puff', -26.5, 20, -9], ['bank', -34, 5, -44]],
  [['wisp', -3, 24, -58], ['wisp', 33, 27, 40], ['tower', 43, 1, -28], ['drift', 27, 10.5, -19], ['bank', -6, 7.5, -66]],
  [['wisp', 20, 9.5, 50], ['drift', 31, 8.5, 22], ['heap', -30, 17, 21], ['puff', -4, 24.5, 9], ['bank', 24, 1.5, 54]],
];
/** 飛んでいる間に横を向くと見える、ほかの方角の雲。いつも出ている */
const AROUND: Cloud[] = [['heap', 78, 11, 28], ['tower', 112, 1, 24], ['drift', 150, 12, 34], ['bank', 128, 2.5, 76], ['heap', -76, 12, -26], ['tower', -118, 1, 26], ['drift', -152, 13, -34], ['bank', -124, 2.5, 76], ['bank', 180, 2.5, 70]];

/** 雲：1 枚ずつ、いつもカメラのほうを向く、遠くの板。体積の光を先に計算しておいた絵に、時刻の色を付ける。hour は、いまの章（間は小数） */
export function clouds(tints: ShaderMaterial['uniforms'], hour: { value: number }) {
  const all = new Group(), load = new SceneTextureLoader(), plane = new PlaneGeometry(1, 1), list = [...SKIES.flatMap((sky, i) => sky.map(one => [...one, i] as const)), ...AROUND.map(one => [...one, -1] as const)], maps: Texture[] = [];
  Object.entries(KINDS).forEach(([kind, [src, ratio]], order) => {
    const mine = list.filter(one => one[0] === kind), shape = new InstancedBufferGeometry().copy(plane as unknown as InstancedBufferGeometry), map = load.load(src);
    maps.push(map); shape.instanceCount = mine.length;
    shape.setAttribute('seat', new InstancedBufferAttribute(new Float32Array(mine.flatMap(([, az, up, wide, at]) => [az, up, wide, at])), 4));
    const mesh = new Mesh(shape, new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...light, ...tints, hour, map: { value: map }, ratio: { value: ratio } },
      vertexShader: `attribute vec4 seat; uniform float time, ratio, hour; varying vec2 vUv; varying vec3 vWay; varying float vHere;
        void main() {
          // 章の間では、前の空の雲が消えながら、次の空の雲が出てくる。出ていない雲は、1 点につぶして、塗る手間をなくす
          vHere = seat.w < 0.0 ? 1.0 : 1.0 - smoothstep(0.34, 0.78, abs(hour - seat.w));
          // 章の中の置き場所から流れ去らないように、ごくゆっくり、行って戻る
          float az = radians(seat.x + 3.2 * sin(time * 0.013 + seat.x)), up = radians(seat.y), wide = vHere < 0.004 ? 0.0 : 2.0 * tan(radians(abs(seat.z)) * 0.5);
          vUv = vec2(seat.z < 0.0 ? 1.0 - uv.x : uv.x, uv.y);
          vec3 mid = vec3(sin(az) * cos(up), sin(up), -cos(az) * cos(up)), side = vec3(cos(az), 0.0, sin(az)), high = cross(side, mid);
          vec3 p = (mid + side * position.x * wide + high * (position.y + 0.5) * wide / ratio) * 3900.0; vWay = p;
          gl_Position = projectionMatrix * viewMatrix * vec4(p + cameraPosition, 1.0);
        }`,
      fragmentShader: `${AIR} uniform sampler2D map; uniform vec3 cloudLit, cloudShade, cloudBack; varying vec2 vUv; varying vec3 vWay; varying float vHere;
        void main() {
          vec4 t = texture2D(map, vUv); vec3 w = normalize(vWay); float near = max(0.0, dot(w, sunWay));
          vec3 c = mix(cloudShade * (0.62 + 0.38 * t.b), cloudLit, smoothstep(0.06, 0.96, t.r)) + cloudBack * t.g * (0.16 + 1.15 * pow(near, 7.0));
          // 地平に近いほど、空気に溶ける
          c = mix(c, mix(hazeCool, hazeWarm, pow(near, 4.0)), 0.72 * smoothstep(0.17, 0.0, w.y));
          gl_FragColor = vec4(sink(c), t.a * vHere * smoothstep(-0.015, 0.05, w.y));
          #include <colorspace_fragment>
        }` }));
    mesh.renderOrder = -8 + order * 0.1; mesh.frustumCulled = false; all.add(mesh);
  });
  return { all, drop: () => maps.forEach(map => map.dispose()) };
}
