import type { FC } from 'react';
import { StudioMark } from '../../common/StudioMark';

/**
 * 2 階層目へ出入りするときの故障。画面が裂けて黒塗りの帯に覆われ、入るときだけ、暗闇の中をうさぎが目の前まで寄ってくる。
 * 動きはすべて styles/omote-dread.css にある（終わると消えて、操作も妨げない）。
 */
export const Dread: FC<{ way: 'in' | 'out' }> = ({ way }) => (
  <div className="omote-dread" data-way={way} aria-hidden="true">
    <i className="omote-dread-tear" /><i className="omote-dread-tear" /><i className="omote-dread-tear" />
    <i className="omote-dread-bits" />
    <i className="omote-dread-noise" />
    {way === 'in' && <div className="omote-dread-face"><i /><StudioMark className="relative w-full h-full" /></div>}
  </div>
);
