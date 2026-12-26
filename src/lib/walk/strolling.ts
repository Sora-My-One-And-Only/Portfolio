import { useSyncExternalStore } from 'react';

const root = document.documentElement;
function watch(tell: () => void) { const eye = new MutationObserver(tell); eye.observe(root, { attributes: true, attributeFilter: ['data-strolling'] }); return () => eye.disconnect(); }
/** 場面が動いていて、版面が道の上に立っている間は true（広い画面だけ。印は、場面のほうが付ける） */
export const useStrolling = () => useSyncExternalStore(watch, () => root.hasAttribute('data-strolling'));
