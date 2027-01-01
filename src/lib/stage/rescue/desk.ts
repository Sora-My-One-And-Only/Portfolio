import { BufferAttribute, Mesh, MeshStandardMaterial, PlaneGeometry, PointLight } from 'three';
import bottles from '../../../assets/models/rescue/bottles.pack?url';
import candle from '../../../assets/models/rescue/candle.pack?url';
import lamp from '../../../assets/models/rescue/lamp.pack?url';
import medkit from '../../../assets/models/rescue/medkit.pack?url';
import typewriter from '../../../assets/models/rescue/typewriter.pack?url';
import { flame } from '../flame';
import { ground, surface } from '../ground';
import { wind } from '../leaves';
import { model } from '../load';
import { put } from '../put';
import type { Room } from '../room';
import { PLATE } from './keyboard';
import { slid, typist } from './typist';

/** 紙：ローラーから立ち上がり、うしろの板にもたれる */
const PAPER = { left: -0.118, right: 0.118, foot: [0.196, 0.062], head: [0.505, -0.03] };

/** 記録を残す部屋：タイプライターと、ろうそくの明かり。キーボードで打つと、ほんとうに打てる（typist.ts） */
export const DESK: Room = {
  // 紙は、打つたびに、少しずつずれる
  sheets: { page: () => [[PAPER.left + slid(), PAPER.head[0], PAPER.head[1]], [PAPER.right + slid(), PAPER.head[0], PAPER.head[1]], [PAPER.left + slid(), PAPER.foot[0], PAPER.foot[1]]], keys: PLATE },
  async build(stage) {
    const { scene, each } = stage;
    const [[machine, stick, oil, wine, box], wood, wall] = await Promise.all([
      Promise.all([model(typewriter), model(candle), model(lamp), stage.prop(bottles), stage.prop(medkit)]), surface('wood_table_worn', { tint: '#a08a72' }), surface('brown_planks_09', { tint: '#6f6458' })]);
    scene.add(ground(wood, { at: [0, 0, 0], size: [3.4, 1.7], cells: 1, tile: 1.1 }));
    const back = ground(wall, { size: [6, 3.4], cells: 1, tile: 1.6 });
    back.rotation.x = Math.PI / 2;
    back.position.set(0, 0.9, -0.85);
    scene.add(back);
    // 救急箱は、立てて壁ぎわに置く
    const kit = put(box, [0.84, 0.085, -0.2], -0.35, 1.1);
    kit.children[0].rotation.x = Math.PI / 2;
    const sheet = new PlaneGeometry(PAPER.right - PAPER.left, 1, 1, 24);
    const spots = sheet.getAttribute('position') as BufferAttribute;
    for (let i = 0; i < spots.count; i++) {
      const t = spots.getY(i) + 0.5;
      spots.setY(i, PAPER.foot[0] + (PAPER.head[0] - PAPER.foot[0]) * t);
      spots.setZ(i, PAPER.foot[1] + (PAPER.head[1] - PAPER.foot[1]) * t);
    }
    sheet.computeVertexNormals();
    const paper = new Mesh(sheet, new MeshStandardMaterial({ color: '#efe4c8', emissive: '#6b5a40', emissiveIntensity: 1.2, roughness: 0.95, side: 2 }));
    paper.castShadow = true;
    typist(stage, machine, paper);
    scene.add(paper, kit, put(stick, [-0.42, 0, 0.12], 2.6, 1.15), put(oil, [0.52, 0, -0.18]), put(wine, [-0.86, 0, -0.42], 0.1));
    const near = flame({ at: [-0.42, 0.262, 0.12], size: [0.012, 0.045], core: '#ffe6b8', edge: '#ff8f36', power: 1.15, reach: 5, shadow: true });
    const far = flame({ at: [0.52, 0.236, -0.18], size: [0.01, 0.04], core: '#ffe6b8', edge: '#ff8f36', power: 0.95, reach: 5, shadow: true });
    const moon = new PointLight('#7ea2cf', 0.35, 6, 1.4);
    moon.position.set(1.6, 1.4, 0.9);
    scene.add(near.fire, far.fire, moon);
    each(now => {
      wind.value = now.clock;
      near.flicker(now.clock);
      far.flicker(now.clock * 0.9 + 3);
      // 専用ページでは、この紙が見出しの紙になるので、機械からは抜いておく（白い紙がうしろにあると、本文も読みにくい）
      paper.visible = now.aside < 0.5;
    });
  },
};
