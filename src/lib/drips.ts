/**
 * 本文が溶けている間、画面に張り付き、重くなると流れ落ちていく液体の動き。描くのは lib/drip-shader.ts。
 * 位置と大きさは CSS の px、y は下向き。
 * 流れる道すじは高さだけで決まり（pathAt）、通ったあとの筋も同じ道に残る。頭と一緒に筋まで動かすと、全体が左右に揺れて見える。
 */
import { NEAR_SECONDS, READ_SECONDS } from './melt';

export interface Drop {
  x: number; y: number;
  /** いま見えている半径と、本当の大きさ。飲み込んだ分や、当たった直後は、なめらかに追いつく */
  r: number; size: number;
  /** これより大きくなると、支えきれずに流れ始める */
  limit: number;
  /** 落ちる速さ（px／秒） */
  vy: number;
  flowing: boolean;
  /** 通ったあとの筋が、上へ残っている長さ */
  run: number;
  /** 道すじの曲がりと、輪郭のゆがみのくせ */
  phase: number; bend: number;
  /** ふくらむ速さ（px／秒） */
  swell: number;
}

/** 溶け始めて、しばらくしてから 1 滴目が付く（秒）。気のせいかと思える間を空ける */
export const FIRST_DROP = READ_SECONDS + 3.5;
/** 次の 1 滴までの間（秒）。はじめと、いちばん多いとき */
const SPARSE = 2.6;
const DENSE = 0.17;
/** 画面に残る数の上限。狭い画面では、広さに合わせて減らす */
const MOST = 110;
const MOST_R = 18;
/** 流れる速さの上限と、全部流してしまうときの速さ（px／秒） */
const MOST_SPEED = 170;
const DRAIN_SPEED = 380;
/** 流れながら、筋に残して減っていく大きさ（1px あたり） */
const SHED = 0.0055;
/** 流れ始めの大きさのこの割合まで減ると、また引っかかる */
const STOPS_AT = 0.7;
/** 筋が乾いて短くなる割合（1 秒あたり）。頭が画面の下へ抜けたあとは速く消す */
const DRY = 0.05;
const DRY_GONE = 0.55;

/** seconds の時点での、次の 1 滴までの間（秒）。まだ付かないうちは Infinity */
export function dropGap(seconds: number) {
  if (seconds < FIRST_DROP) return Infinity;
  const p = Math.min(1, (seconds - FIRST_DROP) / (NEAR_SECONDS - FIRST_DROP));
  return SPARSE * (DENSE / SPARSE) ** p;
}

/** 高さ y での、道すじの横のずれ。drip-shader.ts の path と同じ式にする */
export const pathAt = ({ phase, bend }: Pick<Drop, 'phase' | 'bend'>, y: number) =>
  bend * (Math.sin(y * 0.009 + phase) + 0.45 * Math.sin(y * 0.023 + phase * 2.1));

const random = (from: number, to: number) => from + Math.random() * (to - from);

export class Drips {
  drops: Drop[] = [];
  private due = 0;

  /** gap は次の 1 滴までの間。Infinity なら増やさず、張り付いている分も全部流れ落ちる（drain）。戻り値は、いま画面に当たったしずく */
  step(dt: number, width: number, height: number, gap: number, drain = false): Drop[] {
    const landed: Drop[] = [];
    const most = Math.min(MOST, (width * height) / 8500);
    this.due -= dt;
    if (gap === Infinity) this.due = 0;
    else while (this.due <= 0) {
      this.due += gap * random(0.6, 1.4);
      if (this.drops.length < most) this.add(width, height, landed);
    }
    for (const drop of this.drops) this.move(drop, dt, height, drain);
    this.merge();
    this.drops = this.drops.filter(({ y, r, run, size }) => size > 0 && y - run < height + r * 2);
    return landed;
  }

  private add(width: number, height: number, landed: Drop[]) {
    const x = random(0.02, 0.98) * width;
    // 上の端から流れこんでくるもの。溶けた本文が、上から垂れてきたように見せる。
    if (Math.random() < 0.4) {
      const size = random(6, 13);
      this.drops.push({ ...this.drop(x, -size * 2, size), r: size, limit: size * 0.9, bend: random(2, 6) });
      return;
    }
    // 画面に当たって張り付くもの。大半は小さく、ときどき大きい。
    const drop = this.drop(x, random(0.04, 0.92) * height, 1.4 + 8 * Math.random() ** 2.2);
    this.drops.push(drop);
    if (drop.size < 3) return;
    landed.push(drop);
    for (let i = random(0, 3); i > 1; i -= 1) {
      const angle = random(0, Math.PI * 2);
      const away = drop.size * random(1.6, 3.2);
      this.drops.push(this.drop(drop.x + Math.cos(angle) * away, drop.y + Math.sin(angle) * away, drop.size * random(0.12, 0.26)));
    }
  }

  private drop(x: number, y: number, size: number): Drop {
    return { x, y, r: 0, size, limit: random(7, 12), vy: 0, flowing: false, run: 0, phase: random(0, 6.28), bend: random(1, 4), swell: size > 3 ? random(0.15, 0.6) : 0 };
  }

  private move(drop: Drop, dt: number, height: number, drain: boolean) {
    drop.r += (drop.size - drop.r) * Math.min(1, dt * 9);
    if (drain || drop.size > drop.limit) drop.flowing = true;
    else if (drop.size < drop.limit * STOPS_AT) drop.flowing = false;
    // 粘りがあるので、ゆっくり動きだし、ゆっくり止まる。
    const goal = drain ? DRAIN_SPEED : drop.flowing ? Math.min(MOST_SPEED, 26 + drop.size * 9) : 0;
    drop.vy += (goal - drop.vy) * Math.min(1, dt * (drain ? 2 : 0.9));
    if (!drop.flowing) drop.size += dt * drop.swell;
    const down = drop.vy * dt;
    drop.y += down;
    drop.run = (drop.run + down) * Math.exp(-dt * (drain || drop.y > height ? DRY_GONE : DRY));
    if (!drain && drop.y < height) drop.size = Math.max(1, drop.size - down * SHED);
  }

  /** 流れてきたしずくが、触れた粒を飲み込む。重くなるので、さらに速く流れる */
  private merge() {
    for (const drop of this.drops) {
      if (drop.vy < 4 || !drop.size) continue;
      const x = drop.x + pathAt(drop, drop.y);
      for (const other of this.drops) {
        if (other === drop || !other.size || other.size > drop.size) continue;
        const dy = other.y - drop.y;
        if (dy < -drop.r || dy > drop.r + other.r) continue;
        if (Math.hypot(other.x + pathAt(other, other.y) - x, dy) > (drop.r + other.r) * 0.8) continue;
        // 筋を引いているものを消すと、筋まで一瞬で消えて見える。
        if (other.run > other.r * 2) continue;
        drop.size = Math.min(MOST_R, Math.cbrt(drop.size ** 3 + other.size ** 3));
        other.size = 0;
      }
    }
  }
}
