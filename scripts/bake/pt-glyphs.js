// P.T. の世界の章の題名（刷毛で書いた文字）の、下書きになる字の形を、1 文字ずつ並べた絵にするスクリプト。無料の書体（Zen Kurenaido・LXGW WenKai TC・Noto Sans SC。どれも SIL OFL）の、骨組みだけを使う。
// 動かし方：node tools/try.cjs scripts/bake/pt-glyphs.js pt-glyphs --size 1500x700 --font "Zen+Kurenaido&family=LXGW+WenKai+TC:wght@300&family=Noto+Sans+SC:wght@100" --wait 300
// できた src/assets/_pt-glyphs.webp を、scripts/make-pt-titles.py に渡すと、刷毛の跡と垂れを付けた題名（title-*.webp）になる。使い終わったら消す
const rows = [
  ["400 460px 'Zen Kurenaido'", 'プロフィール作品一覧ゲーム分析・研究連絡先'],
  ["300 460px 'LXGW WenKai TC'", '个人档案精选作品游戏分析研究联系方式'],
  ["100 460px 'Noto Sans SC'", '个人档案精选作品游戏分析研究联系方式'],
  ["400 460px 'Zen Kurenaido'", 'ACDEFGIKLMNOPRSTWY'],
  ["100 460px 'Noto Sans SC'", 'ACDEFGIKLMNOPRSTWY'],
]
for (const [f, t] of rows) await document.fonts.load(f, t)
await document.fonts.ready
const many = 21, g = put(many * 512, rows.length * 512); g.canvas.style.width = '1500px'; g.fillStyle = '#000'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'
rows.forEach(([f, t], j) => { g.font = f; [...t].forEach((c, i) => { const w = g.measureText(c).width; g.fillText(c, i * 512 + 256 - w / 2, j * 512 + 410) }) })
return { files: { 'assets/_pt-glyphs.webp': g.canvas.toDataURL('image/webp', 1) } }
