/**
 * 本文が溶けている間、画面に落ちてきて、張り付き、重くなると垂れていくしずくの動き。描くのは lib/drip-shader.ts。
 * 位置と大きさは CSS の px、y は下向き。
 */
import { NEAR_SECONDS, READ_SECONDS } from './melt';

export interface Drop {
  x: number; y: number;
  /** 半径と、これより大きくなると支えきれずに垂れる半径 */
  r: number; limit: number;
  /** 落ちる速さ（px／秒） */
  vy: number;
  /** 空中を落ちている間は、張り付く高さ */
  land?: number;
  /** 張り付いた直後のつぶれ具合（1 → 0） */
  squash: number;
  /** 垂れながら、次の粒を残すまでの距離 */
  trail: number;
  /** 蛇行と、輪郭のゆがみのくせ */
  sway: number;
  /** 垂れてきた跡が、上へ残っている長さ */
  run: number;
  /** ふくらむ速さ（px／秒） */
  swell: number;
}

/** 溶け始めて、しばらくしてから 1 滴目が落ちる（秒）。気のせいかと思える間を空ける */
export const FIRST_DROP = READ_SECONDS + 3.5;
/** 次の 1 滴までの間（秒）。はじめと、いちばん多いとき */
const SPARSE = 3;
const DENSE = 0.13;
/** 画面に残る数の上限（残した粒は別に数える）。狭い画面では、広さに合わせて減らす */
const MOST = 130;
const MOST_BEADS = 140;
/** これより小さいものは、しずくが残した粒とみなす */
const BEAD_R = 3;
const FALL_SPEED = 1500;
const MOST_R = 26;
/** 垂れた跡の、いちばん長いときの長さと、乾いて縮む速さ（1 秒あたりの割合） */
const MOST_RUN = 170;
const DRY = 0.45;

/** seconds の時点での、次の 1 滴までの間（秒）。まだ落ちてこないうちは Infinity */
export function dropGap(seconds: number) {
  if (seconds < FIRST_DROP) return Infinity;
  const p = Math.min(1, (seconds - FIRST_DROP) / (NEAR_SECONDS - FIRST_DROP));
  return SPARSE * (DENSE / SPARSE) ** p;
}

const random = (from: number, to: number) => from + Math.random() * (to - from);

export class Drips {
  drops: Drop[] = [];
  private due = 0;

  /** gap は次の 1 滴までの間。Infinity なら増やさず、張り付いている分も全部流れ落ちる（drain）。戻り値は、いま画面に当たったしずく */
  step(dt: number, width: number, height: number, gap: number, drain = false): Drop[] {
    const landed: Drop[] = [];
    const most = Math.min(MOST, (width * height) / 6500);
    const beads = this.drops.filter(({ r }) => r <= BEAD_R).length;
    this.due -= dt;
    if (gap === Infinity) this.due = 0;
    else while (this.due <= 0) {
      this.due += gap * random(0.6, 1.4);
      if (this.drops.length - beads < most) this.add(width, height);
    }

    const left: Drop[] = [];
    for (const drop of this.drops) {
      this.move(drop, dt, height, drain, landed, left);
    }
    this.drops.push(...left.slice(0, Math.max(0, MOST_BEADS - beads)));
    this.merge();
    this.drops = this.drops.filter(({ y, r }) => y < height + r * 4 && r > 0.6);
    return landed;
  }

  private add(width: number, height: number) {
    const r = Math.random() < 0.3 ? random(8, 13) : random(3.5, 8);
    const base = { x: random(0.02, 0.98) * width, r, limit: random(7, 13), squash: 0, trail: 0, sway: random(0, 6), run: 0, swell: random(0.3, 0.9) };
    // 上の端ににじみ出て、ふくらんでから垂れるものと、落ちてきて画面に当たるもの。
    if (Math.random() < 0.35) this.drops.push({ ...base, y: -r * 0.5, vy: 0, limit: random(7, 11), swell: random(1.2, 2.6) });
    else this.drops.push({ ...base, y: -r * 4, vy: FALL_SPEED, land: random(0.06, 0.9) * height });
  }

  private move(drop: Drop, dt: number, height: number, drain: boolean, landed: Drop[], left: Drop[]) {
    if (drop.land !== undefined) {
      drop.y += drop.vy * dt;
      if (drop.y < drop.land) return;
      Object.assign(drop, { y: drop.land, land: undefined, vy: 0, squash: 1 });
      landed.push(drop);
      // はね返りの小さな粒。
      for (let i = 0; i < 3 && drop.r > 5; i += 1) {
        const angle = random(0, Math.PI * 2);
        left.push(this.bead(drop.x + Math.cos(angle) * drop.r * random(1.8, 3.4), drop.y + Math.sin(angle) * drop.r * random(1.8, 3), drop.r * random(0.14, 0.28)));
      }
      return;
    }
    drop.run *= Math.exp(-dt * DRY);
    drop.squash = Math.max(0, drop.squash - dt * 3.2);
    const limit = drain ? 0 : drop.limit;
    if (drop.r <= limit) {
      // 溶けたものが集まって、ゆっくりふくらむ。小さな粒は、そのまま残る。
      if (drop.r > BEAD_R) drop.r += dt * drop.swell;
      drop.vy = Math.max(0, drop.vy - dt * 160);
    } else {
      // 引っかかっては、また滑る。
      const slip = 0.35 + 0.65 * Math.max(0, Math.sin(drop.y * 0.021 + drop.sway) + Math.sin(drop.y * 0.0083 + drop.sway * 2.3) * 0.6);
      const goal = (drain ? 260 : 0) + (24 + (drop.r - limit) * 26) * slip;
      drop.vy += (goal - drop.vy) * Math.min(1, dt * 2.6);
    }
    if (drop.vy < 1) return;
    const down = drop.vy * dt;
    drop.y += down;
    drop.run = Math.min(MOST_RUN, drop.run + down);
    drop.x += Math.sin(drop.y * 0.035 + drop.sway) * down * 0.09;
    drop.trail -= down;
    if (drop.trail < 0 && drop.r > 5 && drop.y < height && !drain) {
      drop.trail = random(16, 52);
      const r = drop.r * random(0.16, 0.34);
      left.push(this.bead(drop.x + random(-1.5, 1.5), drop.y - drop.r * 1.5, r));
      drop.r = Math.cbrt(drop.r ** 3 - r ** 3);
    }
  }

  private bead(x: number, y: number, r: number): Drop {
    return { x, y, r, limit: random(9, 15), vy: 0, squash: 0, trail: 0, sway: random(0, 6), run: 0, swell: 0 };
  }

  /** 垂れてきたしずくが、触れた粒を飲み込む。重くなるので、さらに速く垂れる */
  private merge() {
    for (const drop of this.drops) {
      if (drop.vy < 1 || drop.land !== undefined || drop.r <= 0) continue;
      for (const other of this.drops) {
        if (other === drop || other.r <= 0 || other.land !== undefined || other.r > drop.r) continue;
        // 自分が残したばかりの粒（すぐ上）は、飲み込まない。
        if (other.y < drop.y - drop.r * 0.6) continue;
        if (Math.hypot(other.x - drop.x, other.y - drop.y) > (drop.r + other.r) * 0.85) continue;
        drop.r = Math.min(MOST_R, Math.cbrt(drop.r ** 3 + other.r ** 3));
        other.r = 0;
      }
    }
  }
}
