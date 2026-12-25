import { useSyncExternalStore } from 'react';
import { listen, told } from '../../lib/stage/egg';

/** 場面の中で、いま起きていること（lib/stage/egg.ts の tell） */
export const useTold = (name: string) => useSyncExternalStore(listen, () => told(name));
