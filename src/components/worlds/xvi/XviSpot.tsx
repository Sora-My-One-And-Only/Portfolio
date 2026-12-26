import type { FC } from 'react';
import { touch, type Egg } from '../../../lib/xvi/deck';
import { Spot } from '../Spot';

export const XviSpot: FC<{ egg: Egg; label: string }> = props => <Spot {...props} className="xv-spot" touch={touch} />;
