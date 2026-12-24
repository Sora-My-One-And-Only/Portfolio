declare module 'n8ao' {
  import type { Pass } from 'postprocessing';
  import type { Camera, Color, Scene } from 'three';

  /** 使っている所だけの型（配布物に型が入っていないため） */
  export class N8AOPostPass extends Pass {
    constructor(scene: Scene, camera: Camera, width: number, height: number);
    autoDetectTransparency: boolean;
    configuration: {
      aoRadius: number; distanceFalloff: number; intensity: number; color: Color;
      halfRes: boolean; transparencyAware: boolean; aoSamples: number; denoiseSamples: number; denoiseRadius: number;
    };
  }
}
