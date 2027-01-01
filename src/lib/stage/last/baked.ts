import { HemisphereLight, LinearFilter, Mesh, PlaneGeometry, ShaderMaterial, SRGBColorSpace, Texture } from 'three';
import { drift } from '../drift';
import { wind } from '../leaves';
import type { Room } from '../room';
import type { Set3D } from '../stage';
import type { Voice } from './voice';
import { reader } from './reader';
import { visitor } from './visit';
import { PINS, WIDE, YEAR, seasonsFor } from './year';

const art = import.meta.glob<string>('../../../assets/street/*', { eager: true, query: '?url', import: 'default' });

/**
 * scripts/bake-street.mjs の逆深度から、章ごとに街の起伏を戻す。風と水面、雪と葉、手前の役者はその場で動かす。
 * fine は、性能に余裕のある携帯の分：縦横とも 2 倍細かい絵を使い、うさぎの毛も生やす（縦長の画面には、絵の左右の半分しか写らず、粗いほうでは、ぼやけて見えるため）
 */
export const bakedStreet = (voice: Voice, fine: boolean): Set3D & Room => ({
  baked: true, counted: true, cut: true, wide: WIDE, pins: PINS,
  bloom: { power: 0, edge: 1 },
  moods: YEAR.map(item => ({
    ...item, seen: 0, rays: 0, grade: { contrast: 0, corner: 0, aside: item.grade?.aside },
    sun: item.sun && { ...item.sun, power: item.from === 5 ? 3.2 : 0.62 },
  })),
  async build(stage) {
    const { scene, each } = stage;
    const frames = await Promise.all(Array.from({ length: 6 }, async (_, i) => {
      const open = async (ext: string) => {
        const url = art[`../../../assets/street/${i}.${ext}`];
        const response = await fetch(url);
        if (!response.ok) throw Error('Street ' + response.status);
        const texture = new Texture(await createImageBitmap(await response.blob(), { imageOrientation: 'flipY', colorSpaceConversion: 'none' }));
        texture.needsUpdate = true;
        return texture;
      };
      const [color, depth] = await Promise.all([open(fine ? 'fine.webp' : 'webp'), open('png')]);
      color.colorSpace = SRGBColorSpace;
      depth.generateMipmaps = false;
      depth.minFilter = LinearFilter;
      return { color, depth };
    }));
    const u = {
      color: { value: frames[0].color }, depth: { value: frames[0].depth },
      clock: wind, walk: { value: 0 }, tilt: { value: 0 }, ratio: { value: 1 }, season: { value: 0 },
    };
    // 網の目は、奥行きの絵の半分。粗くすると、ギターの首のような細い物が、途中で曲がる
    const view = new Mesh(new PlaneGeometry(2, 2, 120, 135), new ShaderMaterial({
      uniforms: u, depthWrite: false, depthTest: false,
      vertexShader: `
        uniform sampler2D depth;
        uniform float walk, tilt, ratio;
        varying vec2 at;
        void main() {
          at = uv;
          float inverseZ = min(0.65, texture2D(depth, uv).r);
          float dz = 1.0 - inverseZ * walk * 0.46;
          vec2 p = position.xy * vec2(max(1.0, ratio), max(1.0, 1.0/ratio)) * 1.075;
          p.x += (tilt - 0.085 * walk) * inverseZ;
          gl_Position = vec4(p, 0.99 * dz, dz);
        }`,
      fragmentShader: `
        varying vec2 at;
        uniform float clock, season;
        uniform sampler2D color, depth;
        void main() {
          float near = texture2D(depth, at).r;
          float water = (1.0 - smoothstep(0.09,0.31,at.y)) * step(0.07,near);
          float sway = sin(15.0*at.y + clock * 1.2 + 4.0*at.x) * 0.002;
          float ripple = sin(at.y*541.0 + clock*2.8 + at.x*14.0) * 0.0022;
          vec2 drift = vec2(sway*smoothstep(0.04,0.32,near), ripple*water);
          gl_FragColor = texture2D(color, at + (season == 3.0 ? vec2(0.0) : drift));
        }`,
    }));
    view.frustumCulled = false;
    view.renderOrder = -10;
    const show = seasonsFor(scene);
    scene.add(view, new HemisphereLight(0xe3edff, 0xc4c6bc, 1.65),
      ...show('snowfall', drift({ count: 1800, size: 0.064, box: [26,13,26], flow: [2.6,-1.9,1.2], stray: 0.5, color: '#ffffff', power: 1.1, opacity: 0.85 })),
      ...show('leaves', drift({ count: 100, size: 0.17, box: [17,9,15], flow: [0.5,-0.75,-0.5], stray: 0.8, color: '#e07a28', power: 0.9, shape: 'leaf', floor: 0 })),
      ...show('pollen', drift({ count: 240, size: 0.028, box: [16,7,16], flow: [0.14,0.03,0.1], stray: 0.5, color: '#ffe8b4', power: 2.4, opacity: 0.7, glow: true, blink: 0.4, floor: 0 })));
    each(({ clock, chapter, aspect, pointer }) => {
      const i = Math.min(5, Math.floor(chapter));
      wind.value = clock;
      u.color.value = frames[i].color;
      u.depth.value = frames[i].depth;
      u.ratio.value = 8 / 9 / aspect;
      u.season.value = i;
      u.walk.value = Math.min(chapter - i, 1);
      u.tilt.value = -0.055 * pointer[0] + 0.012 * Math.sin(clock * 0.37);
    });
    await Promise.all([reader(stage, PINS, null, voice, fine), visitor(stage, PINS, true, voice)]);
  },
});
