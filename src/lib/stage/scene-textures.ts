import { Texture, TextureLoader } from 'three';
import { decodedImage } from '../decoded-image';

/** 通常版では Three.js の読み込みをそのまま使う。 */
export const SceneTextureLoader = import.meta.env?.MODE !== 'offline' ? TextureLoader : class extends TextureLoader {
  override load(...args: Parameters<TextureLoader['load']>) {
    if (location.protocol !== 'file:') return super.load(...args);
    const [url, onLoad, , onError] = args;
    const texture = new Texture<HTMLImageElement>();
    this.manager.itemStart(url);
    void decodedImage(url).then(image => {
      texture.image = image;
      texture.needsUpdate = true;
      onLoad?.(texture);
    }, error => {
      this.manager.itemError(url);
      onError?.(error);
    }).finally(() => this.manager.itemEnd(url));
    return texture;
  }
};
