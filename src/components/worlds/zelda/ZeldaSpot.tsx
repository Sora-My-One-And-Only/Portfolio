import type { FC } from 'react';
import { touch, type Egg } from '../../../lib/zelda/deck';
import { Spot } from '../Spot';

export const ZeldaSpot: FC<{ egg: Egg; label: string }> = props => <Spot {...props} className="ze-spot" touch={touch} />;
