import { type Color, Group, Mesh, PerspectiveCamera, Scene, Vector3 } from 'three';
import { K } from '../../scarlet/wide';
import { dice, mix } from '../maths';
import { agent, calmly, type Closet } from './agent';
import { raw } from '../raw';
import { air, backdrop, paint, TONE } from './cel';
import { framed, INKS, type Pen } from './strokes';
import { shards } from './things';
import { type Point, seenAt, type View } from './views';

/** 白い霧の色と、力が通った色 */
const REST = ['#e6ebf1', '#b9c4d1'].map(raw), LIVE = ['#ffa24c', '#da1c16'].map(raw), RIM = ['#ffffff', '#fff0d2'].map(raw);

/** 借りる 4 つの力：透かして見る・もう 1 羽に分かれる・ものすごく速く動く・電気を流す。1 つおきに、逆さにつるされている */
export function powers(kit: Closet) {
  const v = new Vector3(), lerp = (to: Color, [a, b]: Color[], k: number) => to.copy(a).lerp(b, k);
  return [0, 1, 2, 3].map(i => {
    const flip = i % 2 === 1, sky = air({ low: '#eef1f5', high: '#cfd7e1', fog: [90, 99, -9, -8], back: flip ? [0.55, -0.62, -0.56] : [0.55, 0.62, -0.56], sun: flip ? [-0.45, 0.30, 0.80] : [-0.45, 0.62, 0.64] }), scene = new Scene(), camera = new PerspectiveCamera(22, 1.5, 0.3, 30), room = new Group();
    const crew = Array.from({ length: [1, 2, 3, 1][i] }, () => agent(kit, sky, { xray: i === 0 })), bits = new Mesh(shards(i === 2 ? 34 : 16, i + 31, [2.6, 1.7, 1.6], [TONE.black, TONE.hot, TONE.black, '#ffffff'], [0.010, 0.050]), paint(sky, { thin: true }));
    room.add(...crew.map(one => one.all)); bits.position.set(0, 0.8, 0); scene.add(backdrop(sky), room, bits); if (flip) { room.rotation.z = Math.PI; room.position.y = 1.6; } framed(scene, i + 1); camera.position.set(0, 0.8, 3.36);
    let spin = 0;
    return {
      scene, camera, sky, flip,
      /** k：線がつながっているか（0〜1） */
      tick(time: number, dt: number, k: number) {
        sky.time.value = time; sky.low.value.copy(REST[0]).lerp(LIVE[0], k); sky.high.value.copy(REST[1]).lerp(LIVE[1], k); lerp(sky.edge.value, RIM, k); spin += dt * (0.05 + 0.10 * k);
        const sway = Math.sin(time * 0.7 + i * 1.9), limp: [number, number] = flip ? [-0.25 + 0.12 * sway, 0.25 + 0.12 * sway] : [-2.75, 2.75];
        if (flip) { room.rotation.z = Math.PI + 0.035 * Math.sin(time * 0.9 + i) * (1 - 0.4 * k); }
        bits.visible = k > 0.01; bits.scale.setScalar(mix(0.7, 1, k)); bits.rotation.set(0.10 * Math.sin(spin * 2), spin * (i === 2 ? 0.25 : 1), 0); bits.position.x = 0;
        if (i === 0) { crew[0].pose(calmly({ on: k, turn: 0.22 * sway * k, nod: mix(0.20, 0, k) }), time, dt); crew[0].wear.slit.value.set(camera.aspect / 2 - 0.289 + 0.17 * Math.sin(time * 0.75), 0.135 * k); }
        else if (i === 1) crew.forEach((one, n) => { const s = n ? -1 : 1; one.all.visible = n === 0 || k > 0.03; one.all.position.set(s * 0.235 * k, 0, n ? -0.02 : 0); one.all.rotation.y = s * -0.72 * k; one.pose(calmly({ on: k, limp, nod: 0.10 * Math.max(0, Math.sin(time * 2.1 + n * Math.PI)) * k, ears: n ? [-1.45, 0.10] : [-0.10, 1.45], reach: [n ? 0 : 0.35 * k, n ? 0.35 * k : 0] }), time, dt, n * 2); });
        else if (i === 2) crew.forEach((one, n) => { one.all.visible = n === 0 || k > 0.03; one.all.position.set(mix(0, [0.20, -0.14, -0.46][n], k) + 0.012 * Math.sin(time * 1.3 - n * 0.6) * k, 0, -0.06 * n); one.all.rotation.set(0, 0.62 * k, -0.17 * k); one.pose(calmly({ on: k, nod: mix(0.20, 0.10, k), ghost: [0, 0.52, 0.76][n] * k, ears: [-1.25, 1.05], reach: [0.4 * k, 0] }), time, dt, n * 0.2); });
        else crew[0].pose(calmly({ on: k, limp, spread: k, turn: 0.16 * sway, ears: [-0.45, 1.10] }), time, dt);
      },
      /** 枠の中に、線で描き足す */
      draw(pen: Pen, view: View, time: number, k: number) {
        if (k < 0.02) return; const { x, y, w, h } = view, wide = Math.max(1, h / 400);
        if (i === 0) for (const s of [-1, 1]) { const { value } = crew[0].wear.slit, from = x + (value.x + s * value.y) * h; pen.line(from, y + h, from + h * K, y, 9 * wide, INKS.hot, 0.5 * k, { soft: 5 * wide }); pen.line(from, y + h, from + h * K, y, 2.4 * wide, INKS.white, k); }
        if (i === 2) for (let n = 0; n < 12; n++) { const at = 1.25 - ((time * (0.45 + 0.5 * dice(n, 3)) + dice(n, 4)) % 1) * 1.6, long = w * (0.10 + 0.22 * dice(n, 5)), high = y + h * (0.06 + 0.90 * dice(n, 6)); pen.line(x + at * w, high, x + at * w + long, high, (1 + 2.4 * dice(n, 7)) * wide, n % 3 ? INKS.white : INKS.hot, 0, { fade: 0.85 * k }); }
        if (i === 3) crew[0].arms.forEach((arm, side) => {
          const hand = seenAt(v.set(0, -0.27, 0.01).applyMatrix4(arm.matrixWorld), camera, view), way = hand.x < x + w / 2 ? -1 : 1;
          for (let n = 0; n < 4; n++) {
            const goal: Point = n < 3 ? { x: x + w / 2 + way * w * (0.30 + 0.16 * n), y: y + h * (0.02 + 0.13 * n + 0.10 * Math.sin(time * 0.8 + n * 2 + side)) } : { x: x + w / 2 + way * 6, y: y + h * 0.92 }; let last = hand;
            for (let j = 1; j <= 8; j++) { const u = j / 8, bend = Math.sin(u * Math.PI) * h * 0.075, next = { x: mix(hand.x, goal.x, u) + bend * Math.sin(time * 5.1 + j * 2.4 + n * 3 + side), y: mix(hand.y, goal.y, u) + bend * Math.sin(time * 4.3 + j * 3.1 + n * 5) }; pen.line(last.x, last.y, next.x, next.y, 11 * wide, INKS.hot, 0.34 * k, { soft: 6 * wide }); pen.line(last.x, last.y, next.x, next.y, (3 - u * 1.6) * wide, INKS.white, 0.95 * k); last = next; }
          }
        });
      },
    };
  });
}
