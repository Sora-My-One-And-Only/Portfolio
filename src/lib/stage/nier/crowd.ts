import { Group } from 'three';
import { onCue, unit } from '../../nier/unit';
import { soundFX } from '../../sound';
import { fish, rabbit, type Rabbit } from './folk';
import { folkLook } from './look';
import { dice } from './plan';
import type { Field, Press, Stand } from './field';
import { FACE, onScreen, type View } from './view';

const ease = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
/** 魚を食べるまで：3 回跳ねて近づく・かがむ・起き上がる・倒れる・画面が終わる（秒） */
const EAT = { near: 1.35, bend: 1.5, up: 2.3, fall: 2.75, end: 3.5 };
/** 旗を上げている長さと、となりへ伝わるまでの間（秒） */
const [WAVE, NEXT] = [4.4, 0.5];

/** 街に住む、四角いうさぎたちと、広場の魚。場所は、画面の要素（data-stand）が決める */
export function crowd() {
  const look = folkLook(), all = new Group(), meal = fish(look), rabbits = new Map<string, { one: Rabbit; stand: Stand & { mark: HTMLElement }; hop: number; sunk: number }>();
  let [clock, raised, eating] = [0, -99, -99], pool: Rabbit[] = [], stands: (Stand & { mark: HTMLElement })[] = [], feet = new Map<string, number>(), here = new Set<string>();
  all.add(meal);
  meal.visible = false;
  const heard = onCue((name, id) => {
    if (name === 'look') { const who = rabbits.get(id === 'fish' ? 'eater' : id); if (who && clock - who.hop > 0.6) who.hop = clock; }
    else if (name === 'raise') { if (clock - raised > WAVE) { raised = clock; soundFX.playBlip(520); } }
    else if (name === 'eat' && clock - eating > EAT.end + 1) { eating = clock; soundFX.playBlip(340); }
  });
  return {
    all,
    settle(next: typeof stands) {
      stands = next;
      for (const { one } of rabbits.values()) { one.all.visible = false; pool.push(one); }
      rabbits.clear();
      for (const stand of stands) {
        if (stand.id === 'tower' || stand.id === 'fish') continue;
        const one = pool.pop() ?? rabbit(look);
        one.all.visible = true; one.all.rotation.y = FACE; one.all.position.set(stand.x, stand.tall, stand.z);
        all.add(one.all);
        rabbits.set(stand.id, { one, stand, hop: -9, sunk: 1 });
      }
    },
    /** 画面の要素を、物の見えている所へ重ねる。手前の建物が、物を隠さないように、その範囲を返す */
    place(v: View, ground: Field): Press[] {
      here.clear();
      return stands.flatMap(({ id, x, z, tall, mark }) => {
        const home = mark.closest('section')!.getBoundingClientRect();
        if (home.bottom < -200 || home.top > v.high + 200) return [];
        const y = Math.min(tall, ground.at(x, z)), at = onScreen(v, x, z, y), [w, h] = [mark.offsetWidth, mark.offsetHeight];
        feet.set(id, y);
        // その章が画面からほとんど出たら、屋上の中へ引っこむ（次の章の文章のそばに、足だけ残って見えないように）
        if (home.bottom > v.high * 0.3 && home.top < v.high * 0.8) here.add(id);
        mark.toggleAttribute('data-away', !here.has(id));
        mark.style.translate = `${(at.x - home.left - mark.offsetLeft - w / 2).toFixed(1)}px ${(at.y - home.top - mark.offsetTop - h).toFixed(1)}px`;
        return id === 'tower' ? [] : [{ left: at.x - w / 2, right: at.x + w / 2, top: at.y - h, bottom: at.y + 2, front: true }];
      });
    },
    tick(dt: number, calm: boolean, shown: boolean) {
      clock += dt;
      all.visible = shown;
      if (!shown) return;
      const t = clock - eating, goal = stands.find(s => s.id === 'fish');
      meal.visible = !!goal && here.has('fish') && !(t > EAT.up - 0.25 && t < EAT.end + 0.6);
      if (goal) { meal.position.set(goal.x, feet.get('fish') ?? 0, goal.z); meal.rotation.y = 0.7 + (t < 0.3 && t > 0 ? Math.sin(t * 40) * 0.1 : 0); }
      let i = 0;
      for (const [id, who] of rabbits) {
        const { one, stand, hop } = who;
        who.sunk = calm ? +!here.has(id) : Math.min(1, Math.max(0, who.sunk + (here.has(id) ? -dt : dt) / 0.35));
        one.all.visible = who.sunk < 1;
        const n = i++, order = id === 'flag' ? 0 : n + 1, u = clock - raised - (id === 'eater' ? 99 : order * NEXT), up = ease(u / 0.3) * (1 - ease((u - WAVE + 0.7) / 0.35));
        const beat = Math.floor(clock * 0.55 + n * 0.37), turn = calm ? 0 : (dice(beat, n, 51) - 0.5) * 1.1, was = calm ? 0 : (dice(beat - 1, n, 51) - 0.5) * 1.1, k = ease(((clock * 0.55 + n * 0.37) % 1) / 0.12);
        let y = calm ? 0 : Math.max(0, Math.sin(Math.min(1, (clock - hop) / 0.34) * Math.PI)) * 0.7, [x, z, roll, bow] = [stand.x, stand.z, 0, 0];
        if (id === 'eater' && goal && t > 0 && t < EAT.end + 0.6) {
          // 魚のすぐ手前まで
          const [dx, dz] = [goal.x - stand.x, goal.z - stand.z], long = Math.hypot(dx, dz) || 1, go = Math.min(1, t / EAT.near) * (long - 1.5) / long, hops = Math.min(3, t / EAT.near * 3);
          x += dx * go; z += dz * go;
          y = calm ? 0 : Math.abs(Math.sin(hops * Math.PI)) * 0.9;
          one.all.rotation.y = Math.atan2(dx, dz) + (FACE - Math.atan2(dx, dz)) * ease((t - EAT.up) / 0.3);
          bow = 0.95 * ease((t - EAT.bend) / 0.2) * (1 - ease((t - EAT.up) / 0.2));
          roll = -Math.PI / 2 * ease((t - EAT.fall) / 0.28) ** 2;
          if (t > EAT.end && t < EAT.end + 0.2 && !unit.look().last) unit.end('fish');
        } else one.all.rotation.y = FACE;
        one.all.position.set(x, (feet.get(id) ?? stand.tall) - 4.2 * ease(who.sunk), z);
        one.body.position.y = y; one.body.rotation.set(bow, 0, roll);
        one.pose(up, was + (turn - was) * k, calm ? 0 : Math.sin(clock * 5 + n));
      }
    },
    stop: heard,
  };
}
