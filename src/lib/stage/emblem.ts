import { CanvasTexture } from 'three';
import { BOW, EAR, EYE_RADIUS, EYES, GAP_LINE, HEAD, KNOT, MARK, STITCH, THIN_LINE } from '../mark-shape';

/** 標志のうさぎ（枠なし）を、白 1 色で描いた絵。場面の中の、旗・映像・彫り物などに使う */
export function emblem(size = 512) {
  const canvas = Object.assign(document.createElement('canvas'), { width: size, height: size }), pen = canvas.getContext('2d')!, k = size / MARK, ear = new Path2D(EAR), head = new Path2D(), eyes = new Path2D(), stitches = new Path2D(), bow = new Path2D();
  head.ellipse(HEAD.x, HEAD.y, HEAD.rx, HEAD.ry, 0, 0, Math.PI * 2);
  for (const { x, y } of EYES) { eyes.moveTo(x + EYE_RADIUS, y); eyes.arc(x, y, EYE_RADIUS, 0, Math.PI * 2); for (const s of [-1, 1]) { stitches.moveTo(x - STITCH, y - STITCH * s); stitches.lineTo(x + STITCH, y + STITCH * s); } }
  for (const loop of BOW) { loop.forEach(([x, y], i) => (i ? bow.lineTo(x, y) : bow.moveTo(x, y))); bow.closePath(); }
  pen.scale(k, k); pen.fillStyle = pen.strokeStyle = '#fff'; pen.lineCap = pen.lineJoin = 'round';
  pen.fill(ear); pen.save(); pen.translate(MARK, 0); pen.scale(-1, 1); pen.fill(ear); pen.restore();
  pen.globalCompositeOperation = 'destination-out'; pen.lineWidth = GAP_LINE * 2; pen.stroke(head); pen.fill(head);
  pen.globalCompositeOperation = 'source-over'; pen.fill(head); pen.fill(bow); pen.beginPath(); pen.arc(KNOT.x, KNOT.y, KNOT.r, 0, Math.PI * 2); pen.fill();
  pen.globalCompositeOperation = 'destination-out'; pen.lineWidth = THIN_LINE; pen.stroke(eyes); pen.stroke(stitches);
  return new CanvasTexture(canvas);
}
