/** 背景が透明な絵を、景色に重ねるために読みこむ。uv は左下が (0, 0)。色には、濃さが掛けてある。into には、先に渡しておいた入れ物を書ける */
export async function cutout(gl: WebGL2RenderingContext, url: string, into?: WebGLTexture): Promise<WebGLTexture> {
  const blob = await (await fetch(url)).blob();
  const image = await createImageBitmap(blob, { imageOrientation: 'flipY', premultiplyAlpha: 'premultiply' });
  const texture = into ?? gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  image.close();
  return texture;
}
