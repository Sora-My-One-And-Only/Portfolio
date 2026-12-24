"""GPT が描いた絵を、ゲームの世界のページ（src/components/worlds/）の背景で使う大きさにする。

使い方: python scripts/make-world-art.py 岩.png 看板.png（Pillow が要る）
  絵は、粒やざらつきがなく、色がなめらかにつながるものだけを使う（描いてもらうときに、そう書く）
  岩: 正方形。上下左右がつながる、真上から見た岩肌（DEATH STRANDING）。苔はシェーダーで足す
  看板: 横 3 枚 × 縦 2 枚に並んだ、架空の広告（2077）。実在の商標やゲームの標志は入れない
"""
import sys
from pathlib import Path

from PIL import Image

OUT = Path(__file__).resolve().parent.parent / 'src/assets/textures'
rock, ads = (Image.open(name).convert('RGB') for name in sys.argv[1:3])
rock.resize((1024, 1024), Image.LANCZOS).save(OUT / 'strand-rock.webp', quality=90, method=6)
ads.resize((1536, 1024), Image.LANCZOS).save(OUT / 'cyber-ads.webp', quality=90, method=6)
