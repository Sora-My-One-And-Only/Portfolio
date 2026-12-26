import type { FC } from 'react';
import type { Locale } from '../../../content/interface-copy';
import { PORTAL_WORDS, type PortalEgg } from '../../../content/world-words/portal';
import '../../../styles/world-portal-eggs.css';
import { Egg } from '../Egg';

const SIZES: Record<PortalEgg, number> = { den: 200, turret: 120, moon: 76 };

/** その部屋に隠した物の、押す所。何が起きるかは lib/stage/portal/ の den・turret・moonshot */
export const PortalEggs: FC<{ locale: Locale; room: number; names: PortalEgg[] }> = ({ locale, room, names }) => (
  <>{names.map(name => <Egg key={name} name={name} label={PORTAL_WORDS[locale][name]} room={room} size={SIZES[name]} />)}</>
);
