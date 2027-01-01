import { Color, Group, Mesh, MeshStandardMaterial, PlaneGeometry, type Object3D } from 'three';
import bloom from '../../../assets/models/last/bloom.pack?url';
import bus from '../../../assets/models/last/bus.pack?url';
import cinema from '../../../assets/models/last/cinema.pack?url';
import east from '../../../assets/models/last/east.pack?url';
import far from '../../../assets/models/last/far.pack?url';
import gear from '../../../assets/models/last/gear.pack?url';
import ground from '../../../assets/models/last/ground.pack?url';
import ivy from '../../../assets/models/last/ivy.pack?url';
import kerb from '../../../assets/models/last/kerb.pack?url';
import radio from '../../../assets/models/last/radio.pack?url';
import reed from '../../../assets/models/last/reed.pack?url';
import ruin from '../../../assets/models/last/ruin.pack?url';
import song from '../../../assets/models/last/song.pack?url';
import wagon from '../../../assets/models/last/wagon.pack?url';
import west from '../../../assets/models/last/west.pack?url';
import bush from '../../../assets/models/plants/bush.pack?url';
import frond from '../../../assets/models/plants/frond.pack?url';
import meadow from '../../../assets/models/plants/meadow.pack?url';
import sprig from '../../../assets/models/plants/sprig.pack?url';
import litter from '../../../assets/models/trees/litter.pack?url';
import streetTree from '../../../assets/models/trees/street.pack?url';
import trail from '../../../assets/models/trees/trail.pack?url';
import climber from '../../../assets/models/trees/vines.pack?url';
import young from '../../../assets/models/trees/young.pack?url';
import moss from '../../../assets/surfaces/leafy_grass-diff.webp';
import { thin } from '../air';
import { built } from '../clad';
import { drift } from '../drift';
import { field as planted } from '../field';
import { dye, leafy, seeded, wind, type Look, type Patch } from '../leaves';
import { isMesh, model, tiled } from '../load';
import { put } from '../put';
import { staged, type Set3D } from '../stage';
import { water } from '../water';
import { weather } from '../weather';
import { reader } from './reader';
import { visitor } from './visit';
import { voice } from './voice';
import { FLOOD, YEAR, PINS, WIDE, crowns, greens, seasonsFor, snow, vines } from './year';

/** 盛り上がった道（x, 通りの奥への長さ, 半径）・歩道のふち・交差点の手前の角。scripts/scenes/make_street.py と同じ */
const ISLES = [[5.8, 0.9, 3.4], [4.4, 9.5, 1.7], [9.6, 17, 2.2], [3.6, 21, 2.4], [11, 7.4, 1.3], [6.6, 29, 2.6], [3, 45, 4]] as const;
const [KERB, CORNER] = [[2.6, 11.4], 27.4];
const isle = (x: number, y: number) => Math.max(0, ...ISLES.map(([a, b, r]) => 1 - Math.hypot(x - a, y - b) / r));

/** 地面の高さ。make_street.py の ground と同じ式 */
function floor(x: number, z: number) {
  const y = -z;
  if (y < CORNER && (x < KERB[0] || x > KERB[1])) return 0;
  const rise = isle(x, y) ** 0.75;
  return -0.33 + 0.36 * rise + (0.030 * Math.sin(x * 1.3 + 0.7 * Math.sin(y * 0.5)) + 0.022 * Math.sin(y * 1.9 + x * 0.6) + 0.012 * Math.sin(x * 4.1 - y * 3.3)) * (1 + rise);
}

type Span = [number, number, number, number];
/** 背の高い草を生やさない所：表紙と、お礼の章のカメラのすぐ前、ギターの椅子のまわり */
const CLEAR = [[3.7, 3.2, 1.7], [7.1, 3, 2.1], [6.0, 0.2, 1.1], [7.7, -18.2, 2.2]] as const;
const clear = (x: number, z: number, size: number) => size > 1.2 && CLEAR.some(([a, b, r]) => Math.hypot(x - a, z - b) < r);
/** 草を 1 本も見せない所：表紙のうさぎのまわりと、そのわきを抜けるカメラの道 */
const BARE = [[4.45, 1.6, 0.5], [4.35, 2.15, 0.5], [3.9, 1.0, 0.75]] as const;
const bare = (x: number, z: number) => BARE.some(([a, b, r]) => Math.hypot(x - a, z - b) < r);

/** 草の茂りやすさ（0〜1）。壁ぎわと歩道のふち、水から出た所ほど、よく茂る。交差点の先は、草原に戻りかけている */
function lush(x: number, z: number) {
  const near = (at: number, wide: number) => Math.max(0, 1 - Math.abs(x - at) / wide);
  const beyond = z < -30 ? 0.55 + 0.45 * Math.sin(x * 0.45 + Math.sin(z * 0.3) * 2) : 0;
  return Math.max(isle(x, -z), beyond, ...(-z < CORNER ? [near(0.5, 1.1), near(KERB[0], 1.0), near(KERB[1], 1.0), near(13.7, 1.2)] : []));
}

/** The Last of Us の世界：人のいなくなった大通りの 1 年 */
export const street = {
  moods: YEAR,
  cut: true,
  // world-last-sections.css の、横長の版面の条件とそろえる
  wide: WIDE,
  shadow: { around: [7, 0, -14], reach: 30 },
  // 建物には、陰りを焼きこんである。ここでは、草や車の足もとを沈めるだけ
  shade: { radius: 1.1, power: 2.2, least: 0.62 },
  bloom: { power: 0.6, edge: 1 },
  pins: PINS,
  counted: true,
  async build(stage, sceneryOnly: boolean = false) {
    const { scene, each } = stage;
    const show = seasonsFor(scene);
    const surface = tiled(moss, true);
    const [blocks, [cars, seat, set, flowers, tall, low, ferns, stems, shrubs, dead], [hung, wall, big, slim, side], soak] = await Promise.all([
      Promise.all([west, east, ruin, far, cinema, ground, gear, kerb].map(built)),
      Promise.all([Promise.all([wagon, bus].map(model)), ...[song, radio, bloom, reed, meadow, frond, sprig, bush, litter].map(model)]),
      Promise.all([trail, climber, streetTree, young, ivy].map(built)),
      surface.then(async green => {
        const soak = (root: Object3D) => weather(root, { moss: green, tint: '#8c9670', top: 0.92, wall: 0.42, rise: 4, stain: 0.6, wet: FLOOD - 0.2, snow }, name => /^(glass|dark|black)/.test(name));
        if (!sceneryOnly) await reader(stage, PINS, soak, voice);
        return soak;
      }),
      !sceneryOnly && visitor(stage, PINS, false, voice),
    ]);
    const all = <T extends Object3D>(root: T, name: string, act: (one: Mesh<Mesh['geometry'], MeshStandardMaterial>) => void) => { root.traverse(one => { if (isMesh(one) && one.material.name === name) act(one); }); return root; };

    // 建物と車：同じ雨風を通して、苔と雨だれと水ぎわの染みを付ける
    const [car, coach] = cars;
    const wrecks = [put(car, [2.9, -0.10, -5.0], 2.52), put(car, [11.2, -0.34, -3.2], -0.5), put(coach, [8.4, -0.62, -22.6], 1.06)];
    // もう 1 台は、日に焼けた砂色に
    wrecks[1].traverse(one => { if (isMesh(one)) { one.material = one.material.clone(); one.material.color.multiply(new Color(1.7, 1.12, 0.8)); } });
    const town = new Group().add(...blocks, ...wrecks);
    soak(town);
    // 奥の 2 つの塔。霧を薄くしすぎると、手前の信号や道の札と、見分けがつかなくなる
    thin(blocks[3], 0.7);
    // 建物と地面は、草や木や車よりあとに描く（奥の塔は、いちばんあと）。手前の物に隠れた所では、壁の重い計算を省けるので、小さなグラフィックで 1 割ほど速くなる
    blocks.forEach((block, i) => block.traverse(one => { one.renderOrder = i === 3 ? 2 : 1; }));
    // 秋は、壁の前に立つ物をどける。写真に重なってしまうため
    show('kerb', blocks[6], blocks[7], wrecks[0]);
    scene.add(town);

    // つたと木
    for (const one of [hung, wall, side]) all(one, 'Ivy', leaf => { leafy(leaf.material, { sway: 0.015, upright: 0.25, through: 0.8, skin: vines }); leaf.name = 'crown'; });
    for (const one of [big, slim]) all(one, 'Leaf', leaf => { leafy(leaf.material, { sway: 0.03, upright: 0.35, through: 1.1, skin: crowns }); leaf.name = 'crown'; });
    const trees = [
      put(big, [1.8, -0.3, -45], 0.8, 1), put(big, [18, -0.3, -41], 2.4, 0.92), put(big, [27, -0.3, -58], 4.1, 1.1),
      put(slim, [1.5, 0, -25.7], 1.1, 1.15), put(slim, [12.4, 0, -17.4], 2.6, 1), put(slim, [12.3, 0, -26.2], 0.4, 1.3),
      put(slim, [2.6, -0.3, -38], 5.0, 1.2), put(slim, [13.6, -0.3, -46], 3.4, 1.4), put(slim, [4.4, -0.3, -57], 0.2, 1.3), put(slim, [12.0, -0.3, -64], 1.8, 1.5),
      put(slim, [12.6, 0, 4.2], 4.4, 0.9),
    ];
    const creepers = [side,
      // 右の楽器店の屋根からと、くずれた床から垂れるつた
      put(hung, [13.86, 4.7, -20.2], -Math.PI / 2), put(hung, [13.84, 4.5, -14.6], -Math.PI / 2, [0.9, 0.7, 1]), put(hung, [14.4, 4.6, -20.3], 0.1, [0.9, 1.25, 1]), put(hung, [14.8, 7.9, -21], 0.05, [0.9, 1.1, 1]),
      put(hung, [13.8, 11.4, -25.2], -Math.PI / 2, [0.75, 1.3, 1]), put(wall, [13.92, 0, 4.6], -Math.PI / 2, [1, 1.1, 1]),
      // 映画館の両わき
      put(wall, [22.6, 0, 13.86], Math.PI, [1, 0.9, 1]), put(wall, [5.0, 0, 13.86], Math.PI, [1, 1, 1]), put(hung, [16.6, 2.6, 10.86], Math.PI, [0.8, 0.8, 1])];
    // 冬は、葉が落ちて、つると枝だけになる
    for (const one of [...trees, ...creepers]) one.traverse(leaf => { if (leaf.name === 'crown') show('crown', leaf); });
    scene.add(...trees, ...creepers);
    // 木やつたが風に揺れるのは頂点シェーダー側。動かない街の行列は一度でよい。
    for (const fixed of [town, ...trees, ...creepers]) {
      fixed.updateWorldMatrix(true, true);
      fixed.traverse(one => { one.matrixAutoUpdate = one.matrixWorldAutoUpdate = false; });
    }

    const random = seeded(7), scatter = planted(stage);
    const plant = (source: Object3D, spots: Patch[], look?: Look) => scatter(source, spots, random, look);
    /** 茂りやすさ how に合わせて、count 株をまく。span は（x の範囲, z の範囲） */
    const spread = (count: number, size: number, how: number, [x0, x1, z0, z1]: Span = [0.3, 13.8, -29, 5]): Patch[] => {
      const spots: Patch[] = [];
      for (let tries = 0; spots.length < count && tries < count * 60; tries++) {
        const [x, z] = [x0 + random() * (x1 - x0), z0 + random() * (z1 - z0)];
        // 抜いてしまうと、乱数の並びがずれて、通りじゅうの草の場所が変わるので、見えないほど小さくするだけにする
        if (random() < lush(x, z) ** how && !clear(x, z, size)) spots.push({ x, y: floor(x, z), z, size: bare(x, z) ? 0.001 : size });
      }
      return spots;
    };
    const away: Span = [-1, 24, -74, -29];
    scene.add(
      ...plant(low, [...spread(1500, 2.1, 1.2), ...spread(300, 3, 1.4, away)], { skin: greens }),
      ...plant(tall, [...spread(420, 0.92, 1.8), ...spread(620, 1.5, 1.2, away)], { skin: greens }),
      ...plant(stems, [...spread(260, 1.25, 1.4), ...spread(90, 2.4, 1, away)], { skin: greens }),
      ...plant(ferns, spread(170, 1.05, 2), { skin: greens }),
      ...plant(shrubs, [...spread(90, 3.4, 3), ...spread(110, 6, 2, away)], { skin: greens }),
      ...show('bloom', ...plant(flowers, [...spread(760, 1.15, 1.3), ...spread(260, 1.7, 1.2, away)])));

    // 秋：歩道と水面に散った葉。3 つの色をまぜる
    const fallen = (count: number): Patch[] => Array.from({ length: count }, () => {
      const [x, z] = [0.35 + random() ** 1.5 * 13, random() * 32 - 27];
      const land = floor(x, z);
      // 浮いた葉は、水面にぴったり寝かせる
      return land > FLOOD ? { x, y: land + 0.012 + random() * 0.03, z, size: 1.5, lean: 0.7 } : { x, y: FLOOD + 0.028, z, size: 1.5, lean: 0.05 };
    });
    for (const [colour, count] of [['#d9581e', 900], ['#b3301a', 600], ['#e0a02c', 800]] as const) scene.add(...show('litter', ...plant(dead, fallen(count), { sway: 0, upright: 0.5, through: 0.3, skin: dye(colour, 0.85) })));

    // 冬：水は凍り、その上に、風の跡のある雪が積もる
    const field = new PlaneGeometry(70, 110, 140, 220).rotateX(-Math.PI / 2);
    const spots = field.getAttribute('position');
    const wave = (x: number, z: number) => 0.05 * Math.sin(x * 0.9 + 0.6 * Math.sin(z * 0.5)) + 0.03 * Math.sin(z * 1.7 + x * 0.4) + 0.018 * Math.sin(x * 3.1 - z * 2.3);
    for (let i = 0; i < spots.count; i++) spots.setY(i, wave(spots.getX(i), spots.getZ(i)));
    field.computeVertexNormals();
    const drifted = new Mesh(field, new MeshStandardMaterial({ color: '#e9eef4', roughness: 0.92 }));
    drifted.position.set(8, 0.06, -28);
    drifted.receiveShadow = true;
    scene.add(...show('ice', drifted));

    const guitar = put(seat, [5.75, 0, -0.7], 0.42);
    const flood = water({ size: [68, 112], at: [8, FLOOD, -28], deep: '#26331f', murk: 0.8, ripple: 0.45 });
    scene.add(...show('water', flood.plane),
      ...show('snowfall', drift({ count: 5200, size: 0.05, box: [26, 13, 26], flow: [2.6, -1.9, 1.2], stray: 0.5, color: '#ffffff', power: 1.1, opacity: 0.85 })),
      ...show('leaves', drift({ count: 150, size: 0.17, box: [17, 9, 15], flow: [0.5, -0.75, -0.5], stray: 0.8, color: '#e07a28', power: 0.9, shape: 'leaf', floor: 0 })),
      ...show('pollen', drift({ count: 420, size: 0.022, box: [16, 7, 16], flow: [0.14, 0.03, 0.1], stray: 0.5, color: '#ffe8b4', power: 2.4, opacity: 0.7, glow: true, blink: 0.4, floor: 0 })),
      // 春の無線機は、防護柵の上。奥からふり返るカメラのほうへ、顔を向ける
      ...show('radio', put(set, [9.35, 0.595, -11.95], Math.PI - 0.15, 1.1)), ...show('song', guitar));
    each(now => {
      wind.value = now.clock;
      flood.flow(now.clock);
      // 縦長の画面では、横に写る幅が狭い。ギターが切れないよう、真ん中へ寄せる
      const x = now.aspect < 0.9 ? 6.42 : 5.75;
      guitar.position.set(x, floor(x, -0.7), -0.7);
    });
  },
} satisfies Set3D;

export const LAST_STREET = staged(street);
