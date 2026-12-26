import type { FC } from 'react';
import sheet from '../../../assets/textures/sky/eggs.json';
import eggs from '../../../assets/textures/sky/eggs.webp';

const { size: [WIDTH, HEIGHT], cells } = sheet;

/** 景色に描く彩蛋と同じ絵を、画面の部品として置く。足もとが、置いた場所に来る。1 m の長さは --m */
export const SkyCell: FC<{ cell: keyof typeof cells; className?: string }> = ({ cell, className = '' }) => {
  const [x, y, width, height, footX, footY, metre] = cells[cell];
  const m = (pixels: number) => `calc(var(--m) * ${(pixels / metre).toFixed(4)})`;
  return <i className={`sk-cell ${className}`} style={{ left: m(-footX), top: m(-footY), width: m(width), height: m(height), background: `url(${eggs}) ${m(-x)} ${m(-y)} / ${m(WIDTH)} ${m(HEIGHT)} no-repeat` }} />;
};
