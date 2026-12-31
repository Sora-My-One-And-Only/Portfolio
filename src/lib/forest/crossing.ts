/**
 * 海を渡って、島に着くまで（lib/passage/forest）と、島から帰るとき。海の岸と、うしろの 3D の島が、同じ 1 つの筒の上で、一緒に回るように、
 * 島が着く場所まで、あとどれだけ回るか（章と章の間を 1 とする）を、毎コマ伝える
 */
let left = 0, told = -Infinity;
export function sail(ahead: number) { left = ahead; told = performance.now(); }
/** 途切れたら（渡り終えたか、途中でやめたら）、着いたことにする。ページの組み立てで、しばらくつかえる間は、待つ */
export const ahead = () => (performance.now() - told < 1500 ? left : 0);
