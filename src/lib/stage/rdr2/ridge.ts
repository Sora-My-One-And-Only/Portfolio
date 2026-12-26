import { Mesh, PerspectiveCamera, Scene, Vector3 } from 'three';
import { clamp, mix, ramp } from '../maths';
import type { View } from '../views';
import type { Folk } from './folk';
import { type Horse, WALK } from './horse';
import { belt, crest, cutout, dead, fir, grass, ground, star } from './land';
import { flat, INK, type Light, light } from './print';

export interface Rider { horse: Horse; man: Folk }
export type Mount = (coat: string, look: { coat: string; fur: string; ears?: string; hero?: boolean }, lamp: Light, saddled?: boolean) => Rider;
const FAR = 100, LONG = 72, SPOTS = [7.4, 2.6, -1.6, -5.9, -10.8];

/** 表紙：日の沈む尾根を、帽子の一行が進んでいく。いちばん前が、白い馬に乗った主役。いちばん後ろの 1 羽だけ、少し遅れている */
export function ridge(mount: Mount) {
  const scene = new Scene(), camera = new PerspectiveCamera(12, 1.6, 1, 600), lamp = light([-0.62, 0.50, -0.60], { cut: [0.30, 0.50] }), line = crest(LONG, 3, [[1, 0.42], [2, 0.36], [5, 0.12], [9, 0.05]]);
  const near = cutout(); ground(near, line, LONG, 0.5, 26); grass(near, line, LONG, 2100, 0.34, 7); for (const [x, h, s] of [[6, 5.4, 1], [8.2, 3.8, 2], [31, 6.2, 3], [33.4, 4.4, 4], [35.0, 2.9, 5], [58, 4.8, 6]]) fir(near, x, line(x), h, s); dead(near, 19, line(19), 4.4, 8); dead(near, 47, line(47), 3.6, 11);
  for (let i = 0; i < 7; i++) { const x = 40.2 + i * 1.55; near.bar([x, line(x) - 0.2], [x + 0.04, line(x) + 1.0], 0.11); if (i < 6) for (const y of [0.42, 0.82]) near.bar([x, line(x) + y], [x + 1.55, line(x + 1.55) + y + (i % 2 ? 0.05 : -0.04)], 0.055); }
  const mid = cutout(), mids = crest(150, 9, [[1, 2.4], [3, 1.3], [7, 0.4]]); ground(mid, mids, 150, 1, 40); for (let i = 0; i < 46; i++) { const x = (i * 3.37 + 2.2 * Math.sin(i * 5.1) + 150) % 150; if (Math.sin(x * 0.11) > -0.35) fir(mid, x, mids(x) - 0.3, 2.1 + 1.7 * Math.abs(Math.sin(i * 2.3)), i + 20); }
  const far = cutout(), fars = crest(260, 5, [[2, 6.5], [5, 3.4], [11, 1.3]], 0.9); ground(far, fars, 260, 1.3, 70);
  const belts = [belt(near.done(), flat(INK), LONG, 3), belt(mid.done(), flat('#6b0c10'), 150, 3, -80), belt(far.done(), flat('#a01219'), 260, 3, -230)]; belts.forEach(one => scene.add(one.root));
  const flag = cutout(); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) star(flag, s * (8.4 + i * 4.3), -3.55 + 0.14 * Math.sin(i * 3 + s), 0.92 - i * 0.05, 0.16 * Math.sin(i * 5 + s)); const stars = new Mesh(flag.done(0.5), flat('#2b080a')); scene.add(stars);
  const party = SPOTS.map((x, i) => { const one = mount(i === 0 ? '#f3efe6' : i === 2 ? '#8a1d12' : '#2a1512', i === 0 ? { coat: '#c4141b', fur: '#f3efe6', hero: true } : { coat: ['#23100c', '#8a1d12', '#23100c', '#3a1a12'][i - 1], fur: ['#d9b48a', '#f3efe6', '#7a4a30', '#d9b48a'][i - 1] }, lamp); one.horse.root.rotation.y = Math.PI / 2 - 0.36; one.horse.root.position.set(x, 0, 1); scene.add(one.horse.root); return one; });
  const last = new Vector3();
  return {
    scene, camera, last,
    /** 山の線が、画面のどこにあるか（描く所の高さを 1 とした、下からの割合） */
    draw(view: View, base: number, { miles, beat, greet, tall }: { miles: number; beat: number; greet: number; tall: boolean }) {
      const high = tall ? 15.5 : 21, aspect = view.w / view.h; camera.fov = Math.atan(high / 2 / FAR) * 360 / Math.PI; camera.position.set(0, high * (0.5 - base), FAR); camera.updateProjectionMatrix();
      belts[0].slide(miles, -high * aspect * 0.5 - 4); belts[1].slide(miles, -high * aspect * 0.95 - 8); belts[2].slide(miles, -high * aspect * 1.8 - 10); belts[1].root.position.y = high * (0.055 - base) * 0.8; belts[2].root.position.y = high * (0.085 - base) * 2.3;
      // 縦長の画面では、前の 2 騎だけが見えている
      const end = tall ? 1 : SPOTS.length - 1; stars.visible = !tall; const shift = tall ? -SPOTS[0] + high * aspect * 0.22 : 0;
      party.forEach(({ horse, man }, i) => {
        const x = SPOTS[i] + shift + (tall ? i * 0.7 : 0), own = beat + i * 0.37, y = line(((x + miles) % LONG + LONG) % LONG), slope = (line(x + miles + 0.8) - line(x + miles - 0.8)) / 1.6; horse.root.position.set(x, y - 0.02, 1); horse.root.rotation.z = Math.atan(slope) * 0.7; horse.go(WALK, own); man.ride(own, 0);
        // 帽子のあいさつ：見えている中で、いちばん後ろから、前へ、順に伝わる
        const t = greet < 0 ? -1 : greet - Math.max(0, end - i) * 0.42, up = t < 0 ? 0 : ramp(0, 0.32, t) * (1 - ramp(1.35, 1.75, t)); man.cap.position.y = 0.285 + 0.20 * up; man.cap.rotation.z = -0.32 * up; man.head.rotation.y = mix(man.head.rotation.y, up * 0.9 + (i === end && greet < 0 ? 0.35 : 0), 0.2); if (up > 0.01) man.pose(man.arms[1], mix(0.42, 2.55, up), mix(0.10, 0.45, up), mix(1.10, 1.25, up)); man.ears.forEach((one, e) => { one.scale.y = 1 + 0.16 * up * Math.max(0, Math.sin(clamp(t * 1.4) * 9 + e)); });
        if (i === end) last.set(x, y + 1.9, 1);
      });
    },
  };
}
