/** WebGL に渡す絵は、ローカルプレビューでも読み取り可能な URL で開く。 */
export async function decodedImage(url: string) {
  const image = new Image();
  if (import.meta.env?.MODE === 'offline' && location.protocol === 'file:' && !/^(?:data|blob):/.test(url)) {
    const source = URL.createObjectURL(await (await fetch(url)).blob());
    try {
      image.src = source;
      await image.decode();
    } finally {
      URL.revokeObjectURL(source);
    }
  } else {
    image.src = url;
    await image.decode();
  }
  return image;
}
