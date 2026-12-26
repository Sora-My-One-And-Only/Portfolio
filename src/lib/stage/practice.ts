import { PMREMGenerator, type Scene, type WebGLRenderer } from 'three';

type Program = { isReady: () => boolean };

/**
 * 描く代わりに、描くのに使うプログラムの組み立てだけを頼み、裏でできあがるのを待つ。描くときに組み立てると、1 つ終わるごとに待たされて、入った瞬間に、長いと何秒も止まる。
 * 同じ質感でも、画面へ直に描くときと、絵（描き先）に描くときとでは、別のプログラムになる。compileAsync は、いま選んでいる先の分しか組み立てないので、draw の中で、実際と同じ先へ、ひととおり描いてみせる
 */
export async function practice(renderer: WebGLRenderer, draw: () => void) {
  const { render } = renderer, waiting = new Set<Program>();
  renderer.render = (scene, camera) => {
    // 影の下描きのように、ぜんぶを 1 つの質感で塗るときは、それぞれの質感を使わない
    if ((scene as Scene).overrideMaterial) return;
    for (const skin of renderer.compile(scene, camera)) {
      const { currentProgram } = renderer.properties.get(skin) as { currentProgram?: Program };
      if (currentProgram) waiting.add(currentProgram);
    }
  };
  try { draw(); } finally { renderer.render = render; }
  while (true) {
    for (const one of waiting) if (one.isReady()) waiting.delete(one);
    if (!waiting.size) return;
    await new Promise(done => setTimeout(done, 10));
  }
}

/** まわりの映りこみに使う絵を、場面 1 つを写して作る。写すのに使うプログラムも、先に裏で組み立てておく */
export async function reflected(renderer: WebGLRenderer, room: Scene, blur = 0, near = 0.1, far = 100) {
  const maker = new PMREMGenerator(renderer), shoot = () => maker.fromScene(room, blur, near, far);
  await practice(renderer, () => shoot().dispose());
  const made = shoot();
  maker.dispose();
  return made;
}
