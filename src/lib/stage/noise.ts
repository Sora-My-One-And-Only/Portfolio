import { Data3DTexture, LinearFilter, RedFormat, RepeatWrapping } from 'three';
import { seeded } from './leaves';

let made: Data3DTexture | undefined;

/** どの面にもむらを付けるための、立体のもや。画素ごとに計算するより、絵を 1 回引くほうがずっと速い */
export function cloudy() {
  if (made) return made;
  const size = 32, random = seeded(41);
  const texture = new Data3DTexture(Uint8Array.from({ length: size ** 3 }, () => random() * 255), size, size, size);
  Object.assign(texture, { format: RedFormat, minFilter: LinearFilter, magFilter: LinearFilter, wrapS: RepeatWrapping, wrapT: RepeatWrapping, wrapR: RepeatWrapping, unpackAlignment: 1, needsUpdate: true });
  return made = texture;
}
