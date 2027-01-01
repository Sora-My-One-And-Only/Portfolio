// P.T. の世界の表紙で、立体の標志から、戸と段と文字だけを残す型紙（src/assets/worlds/pt/mark-mask.webp）を作るスクリプト。まわりの壁と床は、ページの廊下（3D）のほうを見せる。
// 標志の、明るい地のための描き方は、まわりの壁を持たないので、その濃さを、そのまま使う（動かし方：node tools/try.cjs scripts/bake/pt-mark.js pt-mark --size 1500x800 --ground "#445" --wait 300）。標志を直したら、もう一度動かす
const { worlds } = await imp('/src/lib/ident/catalog.js'), { load } = await imp('/src/lib/ident/editions.js'), { projector, restOf } = await imp('/src/lib/ident/studio.js');
const index = worlds.findIndex(w => w.key === 'pt'); await load(); const rest = restOf(index), N = 720, pad = document.createElement('canvas'); pad.width = pad.height = 960; const project = projector(pad); project.prepare([index]);
for (let i = 0; i < 400 && !project.ready(index); i++) await new Promise(r => setTimeout(r, 25));
project(index, rest, 0, true, 0.1); await new Promise(r => setTimeout(r, 60)); project(index, rest, 0, true, 0.1);
const own = document.createElement('canvas'); own.width = own.height = N; const x = own.getContext('2d', { willReadFrequently: true }); x.drawImage(pad, 0, 0, N, N); const sharp = x.getImageData(0, 0, N, N).data;
// 文字のまわりは、少しだけ、にじませて残す（床の上でも、読みやすいように）。戸のまわりも、壁に落ちた影の分だけ残す
x.clearRect(0, 0, N, N); x.filter = 'blur(5px)'; x.drawImage(pad, 0, 0, N, N); x.filter = 'none'; const soft = x.getImageData(0, 0, N, N), d = soft.data;
for (let i = 0; i < d.length; i += 4) { const y = Math.floor(i / 4 / N) / N, low = Math.min(1, Math.max(0, (y - 0.625) / 0.05)); d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = Math.max(sharp[i + 3], low * Math.min(150, d[i + 3] * 1.3), (1 - low) * Math.min(170, d[i + 3] * 1.5) * Math.min(1, Math.max(0, (0.57 - y) / 0.04))); }
x.putImageData(soft, 0, 0); const c = put(N, N); c.fillStyle = '#333'; c.fillRect(0, 0, N, N); c.drawImage(own, 0, 0); const e = put(N, N); e.fillStyle = '#88a'; e.fillRect(0, 0, N, N); e.drawImage(pad, 0, 0, N, N);
return { files: { 'assets/worlds/pt/mark-mask.webp': own.toDataURL('image/webp', 0.86) } };
