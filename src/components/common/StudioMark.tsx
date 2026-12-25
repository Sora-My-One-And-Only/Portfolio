import { useId, type FC } from 'react';
import { BOW, EAR, EYE_RADIUS, EYES, FRAME_LINE, GAP_LINE, HEAD, HEXAGON, KNOT, STITCH, THIN_LINE } from '../../lib/mark-shape';

/**
 * 工作室のマーク（オリジナル）。
 * 六角形の枠に、ボタンの目（× の縫い目）をした垂れ耳うさぎのぬいぐるみと、首のリボンを入れたもの。形は lib/mark-shape.ts。
 * 面は currentColor。目・リボン・耳と頭のすき間はマスクで透明に抜くので、どの背景色の上でもそのまま使える。
 * 目（studio-eye）と縫い目（studio-stitch）は、表版の表紙でだけ、マウスのほうを向く（styles/omote-gaze.css）。
 * 耳（studio-ear）とリボン（studio-bow）は、原版の表紙でだけ揺れる（styles/cover-mark.css）。
 * （以前の線画ロゴ public/brand/sora-mark.svg は素材として残している）
 */
export const StudioMark: FC<{ className?: string; title?: string; /** 六角形の枠を付けず、うさぎだけにする */ frameless?: boolean }> = ({ className = 'w-8 h-8', title, frameless }) => {
  const mask = `studio-mark-${useId().replace(/:/g, '')}`;
  return (
    <svg
      viewBox="0 0 120 120"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <defs>
        {/* 白＝塗る、黒＝抜く。上に描いたものが下を上書きする */}
        <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="120" height="120">
          <path className="studio-ear" d={EAR} fill="white" />
          <g transform="translate(120 0) scale(-1 1)"><path className="studio-ear" d={EAR} fill="white" /></g>
          {/* 頭。黒い縁取りで耳との間にすき間を作る */}
          <ellipse cx={HEAD.x} cy={HEAD.y} rx={HEAD.rx} ry={HEAD.ry} fill="white" stroke="black" strokeWidth={GAP_LINE} />
          <g fill="none" stroke="black" strokeWidth={THIN_LINE} strokeLinecap="round">
            {EYES.map(({ x, y }) => (
              <g key={x} className="studio-eye">
                <circle cx={x} cy={y} r={EYE_RADIUS} />
                <path className="studio-stitch" d={`M${x - STITCH} ${y - STITCH} L${x + STITCH} ${y + STITCH} M${x + STITCH} ${y - STITCH} L${x - STITCH} ${y + STITCH}`} />
              </g>
            ))}
          </g>
          <g className="studio-bow" fill="black" stroke="white" strokeWidth={THIN_LINE} strokeLinejoin="round">
            {BOW.map(loop => <path key={loop[1][0]} d={`M${loop.map(point => point.join(' ')).join(' L')} Z`} />)}
          </g>
          <circle cx={KNOT.x} cy={KNOT.y} r={KNOT.r} fill="white" />
        </mask>
      </defs>

      {/* 六角形の枠（表紙の紋章） */}
      {!frameless && <polygon points={HEXAGON.join(' ')} fill="none" stroke="currentColor" strokeWidth={FRAME_LINE} strokeLinejoin="round" />}
      <rect width="120" height="120" fill="currentColor" mask={`url(#${mask})`} />
    </svg>
  );
};
