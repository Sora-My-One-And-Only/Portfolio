import { lazy } from 'react';

// 表版と宇宙は、世界へ直接来た読者には不要。開く直前には遷移の裏で読み始めておく。
export const loadOmote = () => import('./omote/entry');
export const loadGate = () => import('./cover/UniverseGate').then(({ UniverseGate }) => ({ default: UniverseGate }));
export const OmoteEntrance = lazy(loadOmote);
export const UniverseGate = lazy(loadGate);
