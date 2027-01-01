import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { pinnedStep, watchWheel, wheelSteps } from '../src/lib/glide-input.ts';
import { animateScrollTo, animateSpringScrollTo, cancelActiveSmoothScroll } from '../src/lib/smooth-scroll.ts';

test('small horizontal deltas add up after a long idle and the tail only turns once', () => {
  const wheel = wheelSteps();
  assert.deepEqual([0, 18, 36, 54, 72].map(ms => wheel(17, 5000 + ms)), [0, 0, 0, 1, 0]);
  assert.equal(wheel(140, 5100), 0);
  assert.equal(wheel(-62, 5340), -1);
});

test('a pause or change of direction discards only the previous partial gesture', () => {
  const wheel = wheelSteps();
  assert.equal(wheel(52, 100), 0);
  assert.equal(wheel(11, 550), 0);
  assert.equal(wheel(-31, 570), 0);
  assert.equal(wheel(-30, 600), -1);
});

test('wheel listener handles line and page units and leaves vertical motion and zoom alone', () => {
  const box = Object.assign(new EventTarget(), { clientWidth: 380 });
  const steps = [];
  const detach = watchWheel(box, step => steps.push(step));
  function wheel(timeStamp, deltaX, deltaY, deltaMode = 0, ctrlKey = false) {
    const event = new Event('wheel', { cancelable: true });
    Object.defineProperty(event, 'timeStamp', { value: timeStamp });
    Object.assign(event, { deltaX, deltaY, deltaMode, ctrlKey });
    box.dispatchEvent(event);
    return event.defaultPrevented;
  }
  assert.equal(wheel(100, 76, 74), false);
  assert.equal(wheel(105, 0, 140), false);
  assert.equal(wheel(110, 72, 0, 0, true), false);
  assert.equal(wheel(115, 4, 0, 1), true);
  assert.equal(wheel(400, -1, 0, 2), true);
  detach();
  assert.equal(wheel(800, 90, 0), false);
  assert.deepEqual(steps, [1, -1]);
});

test('pinned steps stay inside the section and are disabled without enough scroll range', () => {
  assert.equal(pinnedStep(0, 900, 900, 5), null);
  assert.equal(pinnedStep(0, 900.5, 900, 5), null);
  assert.equal(pinnedStep(0, 700, 900, 5), null);
  assert.equal(pinnedStep(0, 3400, 900, 1), null);
  assert.equal(pinnedStep(451, 3400, 900, 5), null);
  assert.equal(pinnedStep(-3000, 3400, 900, 5), null);
  assert.deepEqual([90, 0, -625, -1250, -1875, -2500, -2640].map(y => pinnedStep(y, 3400, 900, 5)), [0, 0, 1, 2, 3, 4, 4]);
});

function viewport(t, reduce = false) {
  const queue = new Map();
  const win = Object.assign(new EventTarget(), {
    scrollY: 0,
    innerHeight: 900,
    matchMedia: () => ({ matches: reduce }),
    scrollTo(x, y) { this.scrollY = typeof x === 'number' ? y : x.top; },
  });
  let id = 0;
  const globals = {
    window: win, document: { documentElement: { scrollHeight: 8000 } }, HTMLElement: class {},
    requestAnimationFrame: callback => { queue.set(++id, callback); return id; },
    cancelAnimationFrame: token => queue.delete(token),
  };
  const saved = Object.keys(globals).map(name => [name, Object.getOwnPropertyDescriptor(globalThis, name)]);
  Object.assign(globalThis, globals);
  t.after(() => {
    cancelActiveSmoothScroll();
    for (const [name, desc] of saved) {
      if (desc) Object.defineProperty(globalThis, name, desc);
      else delete globalThis[name];
    }
  });
  return { win, queue };
}

test('the latest navigation rechecks the destination after late images change the layout', t => {
  const { win, queue } = viewport(t);
  animateScrollTo(1600, 800, () => assert.fail('previous request still active'));
  let target = 3000;
  animateScrollTo(target, 800, () => target);
  target += 212;
  assert.equal(queue.size, 1);
  queue.values().next().value(performance.now() + 1000);
  assert.equal(win.scrollY, 3212);
  assert.equal(queue.size, 0);
});

test('manual scroll or pointer input interrupts a chapter jump, handled keys stay with the carousel', t => {
  const { win, queue } = viewport(t);
  for (const event of [new Event('wheel'), new Event('touchstart'), new Event('pointerdown'), Object.assign(new Event('keydown'), { key: 'End' })]) {
    animateScrollTo(4000);
    const key = Object.assign(new Event('keydown', { cancelable: true }), { key: 'Home' });
    key.preventDefault();
    win.dispatchEvent(key);
    assert.equal(queue.size, 1);
    win.dispatchEvent(event);
    assert.equal(queue.size, 0);
  }
});

test('reduced motion jumps directly, including the return to the top', t => {
  const { win, queue } = viewport(t, true);
  animateScrollTo(99999);
  assert.equal(win.scrollY, 7100);
  animateSpringScrollTo();
  assert.equal(win.scrollY, 0);
  assert.equal(queue.size, 0);
});

test('swipe areas without a box hand their touch range to the children', () => {
  const read = pattern => globSync(pattern).map(file => readFileSync(file, 'utf8'));
  const areas = read('src/components/worlds/*/*.tsx').flatMap(text => [...text.matchAll(/className="([\w -]+)"[^<>]*\{\.\.\.(?:\w+\.)?bind\}/g)].map(found => found[1].split(' ')[0]));
  const boxless = read('src/styles/world-*.css').flatMap(text => [...text.matchAll(/([^{}]+)\{[^{}]*display:\s*contents/g)].map(found => found[1]));
  const shared = readFileSync('src/styles/world.css', 'utf8').split('\n').find(line => line.includes('touch-action: pan-y'));
  const names = (text, name) => new RegExp(`\\.${name}(?![\\w-])`).test(text);
  const needed = areas.filter(name => boxless.some(selector => names(selector, name)));
  assert.ok(needed.length > 8, 'the pattern no longer finds the swipe areas');
  assert.deepEqual(needed.filter(name => !names(shared, name)), []);
});
