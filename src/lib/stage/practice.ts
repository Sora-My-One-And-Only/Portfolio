import { type Camera, type Object3D, PMREMGenerator, type Scene, type WebGLRenderer } from 'three';

type Program = { isReady: () => boolean };

/** 頼んであるプログラムが、ぜんぶ裏でできあがるのを待つ。1 つの質感が、物の形ごとに何通りものプログラムを持つことがあるのに、three.js の compileAsync は、最後の 1 通りしか待たない（残りは、はじめて描くときに、1 つずつ待たされる） */
export async function settled(renderer: WebGLRenderer) {
  while ((renderer.info.programs as unknown as Program[]).some(one => !one.isReady())) await new Promise(done => setTimeout(done, 10));
}

/** 場面で使うプログラムを、まとめて頼んでから、できあがるのを待つ（1 つの場面が済むのを待ってから次を頼むと、場面の数だけ、よけいに待たされる） */
export async function compiled(renderer: WebGLRenderer, scenes: [scene: Object3D, camera: Camera][]) {
  for (const [scene, camera] of scenes) renderer.compile(scene, camera);
  await settled(renderer);
}

/**
 * 描く代わりに、描くのに使うプログラムの組み立てだけを頼み、裏でできあがるのを待つ。描くときに組み立てると、1 つ終わるごとに待たされて、入った瞬間に、長いと何秒も止まる。
 * 同じ質感でも、画面へ直に描くときと、絵（描き先）に描くときとでは、別のプログラムになる。compile は、いま選んでいる先の分しか組み立てないので、draw の中で、実際と同じ先へ、ひととおり描いてみせる
 */
export async function practice(renderer: WebGLRenderer, draw: () => void) {
  const { render } = renderer;
  renderer.render = (scene, camera) => {
    // 影の下描きのように、ぜんぶを 1 つの質感で塗るときは、それぞれの質感を使わない
    if (!(scene as Scene).overrideMaterial) renderer.compile(scene, camera);
  };
  try { draw(); } finally { renderer.render = render; }
  await settled(renderer);
}

/** まわりの映りこみに使う絵を、場面 1 つを写して作る。写すのに使うプログラムも、先に裏で組み立てておく */
export async function reflected(renderer: WebGLRenderer, room: Scene, blur = 0, near = 0.1, far = 100) {
  const maker = new PMREMGenerator(renderer), shoot = () => maker.fromScene(room, blur, near, far);
  await practice(renderer, () => shoot().dispose());
  const made = shoot();
  maker.dispose();
  return made;
}
