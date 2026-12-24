import { artOf } from './worlds';

async function read(url: string) {
  const reply = await fetch(url);
  if (!reply.ok) throw Error(`${url} ${reply.status}`);
  // 絵をほどくのは別の所で済ませて、画面を止めない。
  return createImageBitmap(await reply.blob());
}

function upload(gl: WebGL2RenderingContext, image: ImageBitmap) {
  const texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  // 遠くの小さなかけらがちらつかないよう、縮めた絵も持つ。
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
  image.close();
  return texture;
}

/** 世界の絵を読む。gone は、読んでいる間に片付けられたか */
export async function readWorld(gl: WebGL2RenderingContext, id: string, gone: () => boolean) {
  const image = await read(artOf(id));
  if (gone()) throw Error('gone');
  return upload(gl, image);
}
