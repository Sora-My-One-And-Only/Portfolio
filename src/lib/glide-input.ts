/** トラックパッドは小さな差分を連続して送る。休み時間と最後の入力時刻は別に覚える。 */
export function wheelSteps() {
  let sum = 0, last = -Infinity, until = -Infinity;
  return (delta: number, time: number) => {
    if (time < until) return 0;
    if (time - last > 400 || time < last || delta * sum < 0) sum = 0;
    last = time;
    sum += delta;
    if (Math.abs(sum) < 60) return 0;
    const step = Math.sign(sum);
    sum = 0;
    until = time + 260;
    return step;
  };
}

/** トラックパッドの横送りだけを受け取り、縦のスクロールとピンチ操作はブラウザーに任せる。 */
export function watchWheel(box: HTMLElement, step: (by: number) => void) {
  const steps = wheelSteps();
  const turn = (event: WheelEvent) => {
    if (event.ctrlKey || event.defaultPrevented || Math.abs(event.deltaX) <= Math.abs(event.deltaY) * 1.2) return;
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? box.clientWidth : 1;
    const by = steps(event.deltaX * unit, event.timeStamp);
    if (by) step(by);
  };
  box.addEventListener('wheel', turn, { passive: false });
  return () => box.removeEventListener('wheel', turn);
}

/** 留めている距離がなくなったとき（回転・版面切替中など）は、送り先を決めない。 */
export function pinnedStep(top: number, height: number, viewport: number, count: number) {
  const distance = height - viewport;
  if (distance <= 1 || count < 2 || top > viewport / 2 || top + height < viewport / 2) return null;
  return Math.round(Math.min(1, Math.max(0, -top / distance)) * (count - 1));
}
