import type { TemperId } from './deal';
import { drawing } from './drawing';
import type { Kit, Temper } from './kit';
import { mimic } from './mimic';
import { scribble } from './scribble';
import { shy } from './shy';
import { torn } from './torn';

/** 性子ごとの反応。ink だけは、題名の文字そのものを塗るので、hooks/useStains.ts と hooks/useProdding.ts が受け持つ */
export const REACTIONS = { scribble, torn, shy, drawing, mimic } satisfies Record<Exclude<TemperId, 'ink'>, (kit: Kit) => Temper>;
export type { Kit, Spot, Temper } from './kit';
