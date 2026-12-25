import type { FC } from 'react';
import type { Locale } from '../../../../content/interface-copy';
import { PROFILE_COPY } from '../../../../content/profile';
import { DESIGN_SKILLS, TOOL_GROUPS } from '../../../../content/profile/skills';

/** スキル：できることは霧の上に直に並べ、ふだん使う道具は、荷物の目録（1 枚の伝票）にまとめる */
export const StrandSkills: FC<{ locale: Locale }> = ({ locale }) => {
  const t = PROFILE_COPY[locale];
  return (
    <>
      <section className="st-can">
        <h2>{t.designSkills}</h2>
        <ul>
          {DESIGN_SKILLS.map(skill => <li key={skill.code}><h3>{skill.name[locale]}</h3><p>{skill.desc[locale]}</p></li>)}
        </ul>
      </section>
      <section className="st-gear">
        <h2>{t.toolSkills}</h2>
        <div className="st-slip">
          {TOOL_GROUPS.map(group => (
            <div key={group.code}>
              <h3>{group.name[locale]}</h3>
              <ul>{group.items.map(item => <li key={item.name}><strong>{item.name}</strong>{item.note && <span>{item.note[locale]}</span>}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
};
