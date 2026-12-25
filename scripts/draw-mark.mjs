// 標志のうさぎ（src/lib/mark-shape.ts）を、白黒の絵にする。Blender で、帆や封蝋や技の絵の模様に使う（scripts/scenes/ の sky_ship.py・sky_props.py・rift_props.py）。
// 使い方: node scripts/draw-mark.mjs
import { mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { BOW, EAR, EYES, EYE_RADIUS, GAP_LINE, HEAD, KNOT, STITCH, THIN_LINE } from '../src/lib/mark-shape.ts';

const out = fileURLToPath(new URL('../node_modules/.cache/scenes/sky/mark.png', import.meta.url));
const eyes = EYES.map(({ x, y }) => `<circle cx="${x}" cy="${y}" r="${EYE_RADIUS}"/><path d="M${x - STITCH} ${y - STITCH} L${x + STITCH} ${y + STITCH} M${x + STITCH} ${y - STITCH} L${x - STITCH} ${y + STITCH}"/>`).join('');
const bow = BOW.map(line => `<path d="M${line.map(p => p.join(' ')).join(' L')} Z"/>`).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="14 20 92 80" width="920" height="800">
<rect width="120" height="120" fill="black"/>
<path d="${EAR}" fill="white"/><path d="${EAR}" fill="white" transform="translate(120 0) scale(-1 1)"/>
<ellipse cx="${HEAD.x}" cy="${HEAD.y}" rx="${HEAD.rx}" ry="${HEAD.ry}" fill="white" stroke="black" stroke-width="${GAP_LINE}"/>
<g fill="none" stroke="black" stroke-width="${THIN_LINE}" stroke-linecap="round">${eyes}</g>
<g fill="black" stroke="white" stroke-width="${THIN_LINE}" stroke-linejoin="round">${bow}</g>
<circle cx="${KNOT.x}" cy="${KNOT.y}" r="${KNOT.r}" fill="white"/>
</svg>`;
await mkdir(dirname(out), { recursive: true });
await sharp(Buffer.from(svg)).png().toFile(out);
