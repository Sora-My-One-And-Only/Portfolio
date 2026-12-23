import { useId, type FC } from 'react';
import type { TrophyRank } from '../../content/profile/playlog';

/** トロフィーの線の色（グレードごとに 1 色・フラット） */
const TROPHY_COLOR: Record<TrophyRank, string> = {
  platinum: '#4F86C6',
  gold: '#C48F12',
  silver: '#858C96',
  bronze: '#A9652F',
};

/** グレードが上がるほど線と特効が増える（ブロンズ 0 → プラチナ 3） */
const TROPHY_TIER: Record<TrophyRank, number> = { bronze: 0, silver: 1, gold: 2, platinum: 3 };

/** 中心 (12,12)、半径 r の六角形（表紙の紋章と同じ向き） */
const hexPoints = (r: number, cy = 12) =>
  [-90, -30, 30, 90, 150, 210]
    .map((deg) => {
      const rad = (deg * Math.PI) / 180;
      return `${(12 + r * Math.cos(rad)).toFixed(2)},${(cy + r * Math.sin(rad)).toFixed(2)}`;
    })
    .join(' ');

/** 4 方向に尖ったきらめき（✦） */
const Star: FC<{ x: number; y: number; r: number; color: string; className?: string }> = ({ x, y, r, color, className }) => (
  <path
    d={`M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`}
    fill={color}
    stroke="none"
    className={className}
  />
);

/**
 * グレード別のトロフィー（フラットな線画）。
 * 六角形を基にした角ばった杯。グレードごとにシルエットが変わり、
 * 上のグレードほど線の特効（光線・きらめき・回転する枠）が加わる。
 */
export const TrophyIcon: FC<{
  rank: TrophyRank;
  className?: string;
  label?: string;
  /** 特効（きらめき・光線など）を付けるか */
  effects?: boolean;
  /** 線の上を白い光の帯が流れる（0〜1 で明るさ。なしなら流れない） */
  sheen?: number;
  /** 光が流れ始めるまでの秒数（並んだトロフィーを順に光らせて、光の波にする） */
  sheenDelay?: number;
}> = ({ rank, className = 'w-4 h-4', label, effects = true, sheen, sheenDelay = 0 }) => {
  const color = TROPHY_COLOR[rank];
  const tier = TROPHY_TIER[rank];
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const shapeId = `tr-shape-${uid}`;
  const sheenId = `tr-sheen-${uid}`;
  const reduceMotion =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  return (
    <svg
      viewBox="0 0 24 24"
      className={`shrink-0 overflow-visible ${className}`}
      fill="none"
      stroke={color}
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      {sheen !== undefined && (
        <defs>
          {/* 細く明るい斜めの光。左上から右下へ線の上をすべり、少し間をおいてまた流れる */}
          <linearGradient id={sheenId} gradientUnits="userSpaceOnUse" x1="-7" y1="-7" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.42" stopColor="#fff" stopOpacity={sheen * 0.35} />
            <stop offset="0.5" stopColor="#fff" stopOpacity={sheen} />
            <stop offset="0.58" stopColor="#fff" stopOpacity={sheen * 0.35} />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
            {!reduceMotion && (
              <animateTransform
                attributeName="gradientTransform"
                type="translate"
                values="-4 -4; 30 30; 30 30"
                keyTimes="0; 0.45; 1"
                calcMode="spline"
                keySplines="0.4 0 0.2 1; 0 0 1 1"
                dur="3.2s"
                begin={`${sheenDelay}s`}
                repeatCount="indefinite"
              />
            )}
          </linearGradient>
        </defs>
      )}
      <g id={shapeId}>
      {tier === 0 && (
        /* ブロンズ：シンプルなゴブレット */
        <>
          <path d="M7 4 H17 L15.2 11.5 H8.8 Z" />
          <path d="M12 11.5 V16.5" />
          <path d="M8.6 16.5 H15.4 L16.2 20.4 H7.8 Z" />
          {effects && <Star x={17.8} y={3.4} r={2} color={color} className="trophy-glint" />}
        </>
      )}

      {tier === 1 && (
        /* シルバー：丸い杯と大きな取っ手のラビングカップ */
        <>
          <path d="M5.8 5 H18.2" />
          <path d="M6.5 5 V8 A5.5 5.5 0 0 0 17.5 8 V5" />
          <path d="M6.5 6.4 C2.9 6.4 3 11.2 7.7 11.3 M17.5 6.4 C21.1 6.4 21 11.2 16.3 11.3" strokeWidth="1.1" />
          <path d="M12 13.5 V16.4" />
          <path d="M9.2 16.4 H14.8 L15.4 18.2 H8.6 Z" strokeWidth="1.1" />
          <path d="M7.4 18.2 H16.6 V20.6 H7.4 Z" />
          {effects && <Star x={20.2} y={2.6} r={2.4} color={color} className="trophy-twinkle" />}
        </>
      )}

      {tier === 2 && (
        /* ゴールド：蓋と飾りの付いた壺に、左右の翼 */
        <>
          {effects && (
            <g strokeWidth="1" className="trophy-rays">
              <path d="M12 -0.2 V-2 M9.4 0.3 L8.4 -1.2 M14.6 0.3 L15.6 -1.2" />
            </g>
          )}
          <path d="M12 0.9 L12.8 1.8 L12 2.7 L11.2 1.8 Z" strokeWidth="0.9" />
          <path d="M8.6 6 Q12 2.9 15.4 6" />
          <path d="M7.2 6 H16.8" />
          <path d="M7.6 6.6 H16.4 L15.9 9.6 L13.6 12.6 H10.4 L8.1 9.6 Z" />
          <path d="M12 7.6 L13 9.2 L12 10.8 L11 9.2 Z" strokeWidth="0.8" />
          {/* 翼（左右対称） */}
          <path d="M8 7.4 C6.2 5.6 4.2 4.6 2.2 4.4 C2.6 5.6 3.3 6.4 4.1 6.9 C3.3 7.1 2.9 7.8 2.9 8.5 C3.9 8.7 4.8 8.7 5.4 8.4 C4.9 9 4.9 9.7 5.2 10.3 C6.2 10.1 7.3 9.7 8.3 9.2" strokeWidth="1" />
          <path d="M8 7.4 C6.2 5.6 4.2 4.6 2.2 4.4 C2.6 5.6 3.3 6.4 4.1 6.9 C3.3 7.1 2.9 7.8 2.9 8.5 C3.9 8.7 4.8 8.7 5.4 8.4 C4.9 9 4.9 9.7 5.2 10.3 C6.2 10.1 7.3 9.7 8.3 9.2" strokeWidth="1" transform="translate(24 0) scale(-1 1)" />
          <path d="M12 12.6 V15.6" />
          <path d="M9.4 15.6 H14.6 L15.3 17.5 H8.7 Z" strokeWidth="1.1" />
          <path d="M6.9 17.5 H17.1 V20.2 H6.9 Z" />
          <path d="M5.4 20.2 H18.6" strokeWidth="1" />
          {effects && (
            <>
              <Star x={20.6} y={2} r={2.5} color={color} className="trophy-twinkle" />
              <Star x={3.4} y={2.6} r={1.6} color={color} className="trophy-twinkle trophy-twinkle-late" />
            </>
          )}
        </>
      )}

      {tier >= 3 && (
        /* プラチナ：表紙の紋章を思わせる六角柱のクリスタル */
        <>
          {effects && (
            <>
              <polygon points={hexPoints(9.4, 11)} strokeWidth="0.8" className="trophy-ripple" />
              <polygon points={hexPoints(11.6, 11)} strokeWidth="0.6" strokeDasharray="0.9 1.6" className="trophy-spin" />
              <g className="trophy-orbit">
                <circle cx="12" cy="-0.6" r="0.75" fill={color} stroke="none" />
              </g>
            </>
          )}
          <path d="M12 2.4 L15.6 5.6 V12.4 L12 15.4 L8.4 12.4 V5.6 Z" />
          <path d="M12 2.4 V15.4 M8.4 5.6 L12 7.8 L15.6 5.6" strokeWidth="0.8" />
          <path d="M8.4 11.2 L6.6 13.2 V15.4 H17.4 V13.2 L15.6 11.2" strokeWidth="1.1" />
          <path d="M8 15.4 L7 18.2 H17 L16 15.4" strokeWidth="1.1" />
          <path d="M5.6 18.2 H18.4 V20.8 H5.6 Z" />
          <path d="M9.6 19.5 H14.4" strokeWidth="0.7" />
          {effects && (
            <>
              <Star x={20.8} y={2.2} r={2.6} color={color} className="trophy-twinkle" />
              <Star x={3} y={4.4} r={1.7} color={color} className="trophy-twinkle trophy-twinkle-late" />
            </>
          )}
        </>
      )}
      </g>
      {/* 同じ線をもう一度、光の帯の色で重ねる → 線の上だけを光が流れる */}
      {sheen !== undefined && <use href={`#${shapeId}`} stroke={`url(#${sheenId})`} />}
    </svg>
  );
};

/** 上のグレードから順に並べる */
export const RANKS: TrophyRank[] = ['platinum', 'gold', 'silver', 'bronze'];

/** PS のトロフィーの線を流れる白い光の明るさ（上のグレードほど明るい。速さはすべて同じ） */
export const PS_SHEEN: Record<TrophyRank, number> = { platinum: 1, gold: 0.9, silver: 0.7, bronze: 0.5 };
/** プラチナ→ゴールド→シルバー→ブロンズの順に少しずつ遅らせ、光が左から右へ波のように渡る */
export const PS_SHEEN_DELAY: Record<TrophyRank, number> = { platinum: 0, gold: 0.18, silver: 0.36, bronze: 0.54 };
