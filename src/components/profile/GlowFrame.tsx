import type { CSSProperties, FC, ReactNode } from 'react';

/**
 * 枠の光り方。
 *   ring    … 縁の太さ
 *   flow    … 縁を光が一周する（すべて同じ速さ・時計回り）
 *   ai      … 枠全体がグラデーションで光ってめぐり、外側に光晕がにじむ（Apple Intelligence の縁の光のような表現）。
 *             rainbow（1 番レア）→ gold（2 番）→ silver（3 番）の順に光晕が小さくなる
 */
export type GlowPreset = {
  color: string;
  ring: number;
  flow?: boolean;
  /** 縁を流れる光の本数 */
  streaks?: 1 | 2 | 4;
  /** 枠の金属の質感 */
  metal?: 'gold' | 'silver' | 'bronze';
  ai?: 'rainbow' | 'gold' | 'silver';
};

/** 流れる光の色 */
const FLOW_COLOR = { gold: '#FFC53D', silver: '#D3DAE4', bronze: '#C47A43' };

export const GLOW = {
  // Steam：すべての実績アイコンの縁を光が流れる。
  //   1 番レア … 虹色 / 2 番 … 金 / 3 番 … 銀：枠全体がグラデーションで光り、光晕がにじむ（光晕は順に小さく）
  //   それ以外 … 銅の金属の枠に、白い光が 1 本流れる
  // 流れる光はすべて同じ速さ（3 秒で 1 周）・時計回り。速さは index.css の .gf-flow で決めている
  steam1: { color: FLOW_COLOR.gold, ring: 3, flow: true, ai: 'rainbow' },
  steam2: { color: FLOW_COLOR.gold, ring: 2, flow: true, ai: 'gold' },
  steam3: { color: FLOW_COLOR.silver, ring: 2, flow: true, ai: 'silver' },
  steamRest: { color: FLOW_COLOR.bronze, ring: 1, flow: true, streaks: 1, metal: 'bronze' },
} satisfies Record<string, GlowPreset>;

/** 包み枠（外枠・台紙・内枠）。glow を渡すと縁を光が流れ、ai なら枠全体がグラデーションで光る */
export const GlowFrame: FC<{ glow?: GlowPreset; className?: string; children: ReactNode }> = ({
  glow,
  className = '',
  children,
}) => (
  <div
    className={`gf ${glow?.flow ? 'gf-flow' : ''} ${glow?.streaks ? `gf-streaks-${glow.streaks}` : ''} ${glow?.metal ? `gf-metal-${glow.metal}` : ''} ${glow?.ai ? `gf-ai gf-ai-${glow.ai}` : ''} ${className}`}
    style={
      glow
        ? ({
            padding: glow.ring,
            '--flow': glow.color,
          } as CSSProperties)
        : undefined
    }
  >
    <span className="gf-ring" aria-hidden />
    <div className="gf-mat">{children}</div>
  </div>
);
