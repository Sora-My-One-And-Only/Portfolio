import type { FC } from 'react';

/** 作品の題名。副題があれば、区切りの記号を行の端に残さないよう、行を分けて小さく添える */
export const WorkTitle: FC<{ title: string; as?: 'h1' | 'h3' }> = ({ title, as: Tag = 'h1' }) => {
  const [name, subtitle] = title.split(/｜|: /);
  return <Tag><span>{name}</span>{subtitle && <> <small>{subtitle}</small></>}</Tag>;
};
