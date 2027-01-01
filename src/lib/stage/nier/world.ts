import { compactGraphics, rasterBudget } from '../../graphics';
import { BufferAttribute, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, OrthographicCamera, Scene, type ShaderMaterial, WebGLRenderer } from 'three';
import type { Staged } from '../../scene/runner';
import { unit } from '../../nier/unit';
import { compiled } from '../practice';
import { crowd } from './crowd';
import { field, type Field, type Press, type Stand } from './field';
import { cityLook } from './look';
import { dice } from './plan';
import { COS, FACE, onGround, panned, PEAK, SIN, type View } from './view';

const [PIXELS, PIXELS_LIGHT, MOST] = [2_300_000, 1_000_000, 11_000];
/** スクロールした長さに対して、街がどれだけ動くか。専用ページでは、もっとゆっくり */
const [DRIFT, DRIFT_ASIDE] = [0.42, 0.14];
/** 文章のまわりに空ける、すき間（px） */
const ROOM = 16;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** 欠けた角から離れていく小さな立方体：上がる高さと、大きさ。4 回止まって、最後は消える（標志の右側と、同じ動き） */
const LIFTS = [[0, 0.8], [1.1, 0.54], [2.1, 0.32], [2.9, 0.17], [3.4, 0]];

/** 見えるのは、上・左・手前の 3 面だけ。ほかの面は作らない */
function brick() {
  const one = new InstancedBufferGeometry(), faces: [number[], number[]][] = [
    [[0, 1, 0], [-0.5, 1, 0.5, 0.5, 1, 0.5, 0.5, 1, -0.5, -0.5, 1, -0.5]], [[0, 0, 1], [-0.5, 0, 0.5, 0.5, 0, 0.5, 0.5, 1, 0.5, -0.5, 1, 0.5]], [[-1, 0, 0], [-0.5, 0, -0.5, -0.5, 0, 0.5, -0.5, 1, 0.5, -0.5, 1, -0.5]]];
  one.setAttribute('position', new BufferAttribute(new Float32Array(faces.flatMap(f => f[1])), 3));
  one.setAttribute('normal', new BufferAttribute(new Float32Array(faces.flatMap(f => [...f[0], ...f[0], ...f[0], ...f[0]])), 3));
  one.setIndex(faces.flatMap((_, i) => [0, 1, 2, 0, 2, 3].map(n => n + i * 4)));
  return one;
}

/**
 * NieR の世界：立方体で複製された、紙色の街。上から見下ろしたまま、スクロールに合わせて、ゆっくり流れていく。
 * 文章（data-clear）の下にかかる建物は、押されて平らになり、街路の網目だけが、界面の地紋として残る。
 */
export const NIER_WORLD: Staged = {
  run(canvas, still, onFail, onReady) {
    const still_ = matchMedia('(prefers-reduced-motion: reduce)').matches, light = matchMedia('(pointer: coarse)').matches || innerWidth < 800;
    const lite = compactGraphics();
    let renderer: WebGLRenderer;
    try { renderer = new WebGLRenderer({ canvas, antialias: !lite, powerPreference: 'high-performance' }); } catch (error) { queueMicrotask(() => onFail(error)); return { pulse: () => false, stop() {} }; }
    renderer.debug.checkShaderErrors = import.meta.env.DEV;
    renderer.setPixelRatio(1);
    renderer.setClearColor('#d8d3be');
    const scene = new Scene(), camera = new OrthographicCamera(-1, 1, 1, -1, 1, 600), bricks = brick(), folk = crowd();
    const spot = new InstancedBufferAttribute(new Float32Array(MOST * 4), 4).setUsage(DynamicDrawUsage), make = new InstancedBufferAttribute(new Float32Array(MOST * 2), 2).setUsage(DynamicDrawUsage);
    bricks.setAttribute('spot', spot); bricks.setAttribute('make', make);
    const city = new Mesh(bricks); city.frustumCulled = false;
    scene.add(city, folk.all);

    const budget = rasterBudget(lite, 25, 30, 0.5, 0.84, 30);
    let [raf, last, clock, wake, stopped, size, layout] = [0, 0, 0, 0, false, '', ''];
    let [ground, look, base, first, many] = [null as Field | null, null as ShaderMaterial | null, 0, true, 0];
    const v: View = { wide: 2, high: 2, k: 24, x: 0, z: 0 }, mouse = { x: 0, y: 0, live: false };
    const point = (event: PointerEvent) => { if (event.pointerType !== 'mouse') return; mouse.x = event.clientX; mouse.y = event.clientY; mouse.live = true; };
    const leave = () => { mouse.live = false; };

    function fit() {
      const [wide, high] = [Math.max(2, canvas.clientWidth), Math.max(2, canvas.clientHeight)], scale = Math.min(lite ? 1 : 2, devicePixelRatio || 1, Math.sqrt((lite ? 400_000 : light ? PIXELS_LIGHT : PIXELS) / (wide * high))) * budget.scale, next = `${wide}x${high}@${scale}`;
      if (next === size) return;
      const same = v.wide === wide && v.high === high;
      size = next;
      renderer.setSize(Math.round(wide * scale), Math.round(high * scale), false);
      Object.assign(v, { wide, high, k: clamp(Math.min(wide / 62, high / 34), 15, 44) });
      [camera.left, camera.right, camera.top, camera.bottom] = [-wide / 2 / v.k, wide / 2 / v.k, high / 2 / v.k, -high / 2 / v.k];
      camera.updateProjectionMatrix();
      if (!same || !ground) {
        ground?.texture.dispose(); look?.dispose();
        ground = field(v); look = cityLook(ground.texture, ground.size); city.material = look; layout = '';
      }
      look!.uniforms.view.value.set(Math.round(wide * scale), Math.round(high * scale));
      look!.uniforms.unit.value = v.k; look!.uniforms.peak.value = PEAK + 2;
    }

    const panOf = (px: number, calm: boolean, page: number | null) => (page === null ? px * (calm ? 1 : DRIFT) : base + px * (calm ? 1 : DRIFT_ASIDE));
    /** 決まった場所に立つもの（data-stand）の、地面での場所。その章に着いたとき、ちょうど、その要素の足もとに見えるように決める */
    function survey(calm: boolean) {
      const marks = [...document.querySelectorAll<HTMLElement>('.world-nier main [data-stand]')].filter(mark => mark.offsetParent), key = `${v.wide}x${v.high}|${calm}|${marks.length}|${document.documentElement.scrollHeight}`;
      if (key === layout) return;
      layout = key;
      const end = document.documentElement.scrollHeight - innerHeight;
      const stands = marks.map((mark): Stand & { mark: HTMLElement } => {
        const top = mark.closest('section')!.getBoundingClientRect().top + scrollY, rest = Math.min(top, end), tall = +(mark.dataset.tall ?? 0);
        const at = onGround({ ...v, ...panned(panOf(rest, calm, null), v.k) }, mark.offsetLeft + mark.offsetWidth / 2, top - rest + mark.offsetTop + mark.offsetHeight, tall);
        return { id: mark.dataset.stand!, x: Math.round(at.x), z: Math.round(at.z), tall, mark };
      });
      ground!.build(stands);
      folk.settle(stands);
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      const gap = now - last, dt = last ? Math.min(0.05, gap / 1000) : 0.016;
      last = now;
      if (document.hidden) return;
      try { draw(dt, gap); } catch (error) { stop(); onFail(error); }
    }

    function draw(dt: number, gap: number) {
      const calm = still_ || !unit.has('motion'), page = still();
      if (!calm) { clock += dt; }
      wake += calm ? 9 : dt;
      fit();
      if (page === null) { base = panOf(scrollY, calm, null); survey(calm); }
      Object.assign(v, panned(panOf(scrollY, calm, page), v.k));
      // 文章の場所。章をまたいで流れていく間も、街のほうが、よけ続ける
      const presses: Press[] = [];
      for (const one of document.querySelectorAll('.world-nier [data-clear], .world-nier > .relative.z-10:not(main) > :first-child')) {
        const box = one.getBoundingClientRect();
        if (box.width && box.bottom > -40 && box.top < v.high) presses.push({ left: box.left - ROOM, right: box.right + ROOM, top: box.top - ROOM, bottom: box.bottom + ROOM });
      }
      if (page === null) presses.push(...folk.place(v, ground!));
      const mark = page === null ? document.querySelector('.world-nier main [data-dark]')?.getBoundingClientRect() : null, ink = mark && mark.bottom > -80 ? mark : null;
      const ending = page === null ? document.getElementById('ending')?.getBoundingClientRect().top ?? 1e9 : 1e9, rise = clamp((1 - ending / v.high) * 1.12);
      const finger = mouse.live && !calm && !light ? onGround(v, mouse.x, mouse.y) : null;
      many = 0;
      const put = (x: number, z: number, low: number, tall: number, wide: number, kind: number) => { if (many >= MOST) return; spot.setXYZW(many, x, z, low, tall); make.setXY(many++, wide, kind); };
      put(Math.round(v.x), Math.round(v.z), 0, 0, 500, -1);
      ground!.tick(v, dt, presses, wake, rise, finger, ink, clock, calm, (x, z, low, tall, plot, dark) => {
        put(x, z, low, tall, 1, (low > 0.02 ? 9 : plot.kind) + (dark ? 20 : 0));
        if (!plot.broken || low || calm || tall < 2 || tall < plot.tall - 0.1 || dice(x, z, 41) < 0.55) return;
        const t = ((clock * 0.2 + dice(x, z, 42)) % 1) * 4, i = Math.floor(t), k = clamp((t - i) / 0.4), go = k * k * (3 - 2 * k), [y, s] = [0, 1].map(n => LIFTS[i][n] + (LIFTS[i + 1][n] - LIFTS[i][n]) * go);
        if (s > 0.03) put(x, z, tall + y, s, s, 9);
      });
      bricks.instanceCount = many;
      spot.clearUpdateRanges(); make.clearUpdateRanges();
      spot.addUpdateRange(0, many * 4); make.addUpdateRange(0, many * 2);
      spot.needsUpdate = make.needsUpdate = true;
      look!.uniforms.lines.value = +unit.has('lines'); look!.uniforms.shades.value = +unit.has('shade');
      folk.tick(dt, calm, page === null);
      camera.position.set(v.x + Math.sin(FACE) * COS * 260, SIN * 260, v.z + Math.cos(FACE) * COS * 260);
      camera.lookAt(v.x, 0, v.z);
      renderer.render(scene, camera);
      if (first) { first = false; wake = still_ ? 9 : 0; onReady(); }
      budget.sample(gap, !calm && page === null);
    }

    const lost = (event: Event) => { event.preventDefault(); stop(); onFail(event); };
    canvas.addEventListener('webglcontextlost', lost);
    addEventListener('pointermove', point, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    function stop() {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(raf);
      folk.stop();
      canvas.removeEventListener('webglcontextlost', lost);
      removeEventListener('pointermove', point);
      document.documentElement.removeEventListener('pointerleave', leave);
      ground?.texture.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    }
    // シェーダーは、裏で組み立て終わるのを待ってから描き始める（入った瞬間に止まらないように）
    fit();
    compiled(renderer, [[scene, camera]]).then(() => { if (!stopped) raf = requestAnimationFrame(frame); }).catch(error => { if (!stopped) { stop(); onFail(error); } });
    return { pulse: () => false, stop };
  },
};
