import { CanvasTexture, Object3D, SpotLight, Vector3 } from 'three';
import type { Moment } from '../scene/runner';
import type { Stage } from './room';

/** 懐中電灯の光の模様：真ん中の明るい芯と、レンズの縁の輪 */
function lens() {
  const paper = document.createElement('canvas');
  paper.width = paper.height = 256;
  const pen = paper.getContext('2d')!;
  const light = pen.createRadialGradient(128, 128, 0, 128, 128, 126);
  for (const [at, power] of [[0, 1], [0.24, 0.92], [0.4, 0.56], [0.62, 0.42], [0.74, 0.5], [0.8, 0.34], [0.93, 0.1], [1, 0]]) light.addColorStop(at, `rgb(${[1, 1, 1].map(() => Math.round(255 * power)).join()})`);
  pen.fillStyle = '#000';
  pen.fillRect(0, 0, 256, 256);
  pen.fillStyle = light;
  pen.fillRect(0, 0, 256, 256);
  return new CanvasTexture(paper);
}

export interface Torch { color?: string; power: number; reach?: number; /** 光の広がり（ラジアン） */ wide?: number; /** 手が届くまでの遅れ */ lag?: number }

/** 手に持った懐中電灯。マウスの指すほうを、少し遅れて照らす。マウスのない端末では、ゆっくりひとりでに見回す */
export function torch({ scene, camera, each, light }: Stage, { color = '#fff1dc', power, reach = 40, wide = 0.36, lag = 5 }: Torch) {
  const lamp = new SpotLight(color, power, reach, wide, 0.5, 1.35);
  const [aim, way, want] = [new Object3D(), new Vector3(), new Vector3()];
  lamp.target = aim;
  if (!light) {
    lamp.map = lens();
    lamp.castShadow = true;
    lamp.shadow.mapSize.setScalar(1024);
    lamp.shadow.bias = -0.0008;
    lamp.shadow.normalBias = 0.02;
    lamp.shadow.radius = 3;
    lamp.shadow.camera.near = 0.3;
  }
  scene.add(lamp, aim);
  let held = false;
  each((now: Moment, seconds) => {
    const [x, y] = light ? [0.5 * Math.sin(now.clock * 0.31), 0.22 * Math.sin(now.clock * 0.43 + 1)] : now.pointer;
    want.set(x + 0.012 * Math.sin(now.clock * 1.9), y + 0.016 * Math.sin(now.clock * 1.4 + 1), 0.5).unproject(camera).sub(camera.position).normalize();
    way.lerp(want, held ? 1 - Math.exp(-seconds * lag) : 1);
    held = true;
    lamp.position.set(0.24, -0.2, 0.05).applyQuaternion(camera.quaternion).add(camera.position);
    aim.position.copy(camera.position).addScaledVector(way, 12);
    aim.updateMatrixWorld();
  });
  return lamp;
}
