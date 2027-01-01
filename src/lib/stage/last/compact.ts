import { compactGraphics } from '../../graphics';
import { staged } from '../stage';
import { bakedStreet } from './baked';
import { runStreet } from './run';
import { voice } from './voice';
import { WIDE } from './year';

export const COMPACT_STREET = {
  ...staged(bakedStreet(voice, !compactGraphics())),
  thread: { wide: WIDE, preferred: true, run: runStreet },
};
