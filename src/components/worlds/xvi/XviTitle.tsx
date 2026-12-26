import type { FC, ReactNode } from 'react';

/** 章の題名：細くて背の高い字と、同じ長さの細い線。章に入るのに合わせて、火が線の上を走る */
export const XviTitle: FC<{ children: ReactNode }> = ({ children }) => <h2 className="xv-title"><span>{children}</span><i className="xv-fuse" aria-hidden="true" /></h2>;

const TEN: [number, string][] = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
/** ローマ数字（1〜39） */
export function roman(n: number) { let out = ''; for (const [value, sign] of TEN) while (n >= value) { out += sign; n -= value; } return out; }
