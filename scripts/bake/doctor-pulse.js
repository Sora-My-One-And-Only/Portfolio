// 節奏医生の世界の、小さな心電の絵を 2 枚作るスクリプト。題名の下とヘッダーの下に置く 1 拍（spike）と、カルテの下の記録紙（ecg）。
// ブラウザの中で 1 回だけ描いて、src/assets/scenes/doctor/ に書き出す（動かし方：node tools/try.cjs scripts/bake/doctor-pulse.js）
const { tone } = await imp('/src/lib/stage/doctor/plate.ts'), { spike } = await imp('/src/lib/stage/doctor/pulse.ts');
const sheet = (w, h) => { const one = document.createElement('canvas'); one.width = w; one.height = h; return one; };
/** 1 列ずつ、前の高さとつなげて描く（線が途切れないように） */
function trace(g, w, base, tall, squeeze, ink) { let last = 0; for (let x = 0; x < w; x++) { const v = Math.round(spike((x - (w - 1) / 2) * squeeze) * tall); g.fillStyle = ink; g.fillRect(x, base + Math.min(v, last), 1, Math.abs(v - last) + 1); last = v; } }
const beat = sheet(31, 17); trace(beat.getContext('2d'), 31, 11, 11, 0.72, tone('leaf', 6.2));
const paper = sheet(62, 20), g = paper.getContext('2d'); g.fillStyle = '#ffe3ea'; g.fillRect(0, 0, 62, 20); g.fillStyle = '#ffc3d0'; for (let x = 0; x < 62; x += 31 / 6) g.fillRect(Math.round(x), 0, 1, 20); for (let y = 4; y < 20; y += 5) g.fillRect(0, y, 62, 1);
trace(g, 62, 13, 11, 0.66, '#3a1140');
const pen = put(500, 320); pen.imageSmoothingEnabled = false; pen.fillStyle = '#0b0923'; pen.fillRect(0, 0, 500, 320); pen.drawImage(beat, 8, 8, 31 * 8, 17 * 8); pen.drawImage(paper, 0, 160, 496, 160);
return { files: { 'assets/scenes/doctor/spike.webp': beat.toDataURL('image/webp', 1), 'assets/scenes/doctor/ecg.webp': paper.toDataURL('image/webp', 1) } };
