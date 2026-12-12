# Sora Portfolio

ゲーム企画の作品集です。ゲームと制作ツールを題材に、企画の狙い、仕組み、制作で担当した内容を紹介しています。

**[ポートフォリオサイトを開く](https://sora-my-one-and-only.github.io/Portfolio/)**

## 掲載作品

| 作品 | サイトで紹介する内容 |
| --- | --- |
| **ARCANE CHRONICLE — ルミアの冒険譚** | 近接攻撃で詠唱の時間を作る戦闘設計と、足場が崩れる火竜戦のレベル設計 |
| **Level Builder** | 視界とジャンプ軌道を確認しながら、ブラウザでグレーボックスの動線を試すツール |
| **GSParticleStudio** | 複数のレイヤーを重ねて魔法エフェクトを組み立てるパーティクルエディタ |

## サイトの見方

表紙はゲームの設定資料集をイメージしています。表紙の次はプロフィールで、自己紹介・一問一答・プレイ履歴（プレイ時間とトロフィー）・スキルのカードから、それぞれの詳しいページを開けます。作品一覧では企画意図・主な仕組み・担当を紹介し、ブラウザ版がある作品は作品ページからそのまま遊べます。最後にゲーム分析・研究として、ゲームやゲームに関わるものについての感想と分析を載せています。日本語を初期表示とし、中国語と英語に切り替えられます。

## ファイル構成

| 編集したい内容 | ファイル |
| --- | --- |
| 作品名、概要、担当、設計事例、ブラウザ版のリンク（playUrl） | [src/content/works.ts](src/content/works.ts) |
| 表紙、ナビゲーション、プロフィール見出しの文言 | [src/content/site-copy.ts](src/content/site-copy.ts) |
| 自己紹介、一問一答、プレイ履歴（プレイ時間・トロフィー）、スキル | [src/content/profile.ts](src/content/profile.ts) |
| ゲーム分析・研究（感想と分析） | [src/content/game-analysis.ts](src/content/game-analysis.ts) |
| 巻末の挨拶 | [src/content/section-copy.ts](src/content/section-copy.ts) |
| 個人情報（氏名・学校・連絡先・GitHub） | [src/content/personal.ts](src/content/personal.ts) |
| 画面の切り替え・スクロールの制御 | [src/App.tsx](src/App.tsx) |
| 画面の部品 | [src/components/](src/components/)（下の表） |
| 配色テーマ | [scripts/gen-palettes.mjs](scripts/gen-palettes.mjs) を直して `npm run gen:palettes`（[src/styles/palettes.css](src/styles/palettes.css) は生成物なので手で直さない） |
| そのほかのスタイル | [src/styles/](src/styles/)（入口は [src/index.css](src/index.css)） |
| 共通の処理（動きの曲線・スクロール・効果音・画像の URL） | [src/lib/](src/lib/) |
| 作品カードのイメージ図とサイトのBGM | [src/assets/illustrations/](src/assets/illustrations/)、[public/audio/](public/audio/) |

### src/components/ の中身

| フォルダ | 内容 |
| --- | --- |
| `layout/` | 上端のヘッダー、設定メニュー、フッター、トップへ戻るボタン、専用ページの切り替えアニメーション |
| `home/` | トップページの各章（表紙・プロフィール・作品・連絡先・巻末） |
| `cover/` | 表紙の背景アニメーション（シーンごとに 1 ファイル） |
| `profile/` | プロフィールのカードと専用ページ（`panels/` にタブごとの中身、トロフィーや光る枠の部品） |
| `works/` | 作品一覧・作品詳細・企画書ビューア |
| `analysis/` | ゲーム分析・研究の章と専用ページ |
| `ideas/` | アイデア帳の専用ページと入口 |
| `common/` | 複数の場所で使う部品（専用ページの枠、ページ送り、基本情報の表、ロゴマーク） |

## 使用技術

React・TypeScriptで画面を作り、Viteで静的サイトとしてビルドしてGitHub Pagesに公開します。ローカルでは `npm ci` の後に `npm run dev` で確認できます。

サーバーなしで試す場合は `npm run preview:local` を実行し、`build/reader/index.html` をブラウザで開きます。ブックマーク・読書位置・評価はブラウザに保存されます。集計の仕組みと任意の外部連携については[設定ガイド](docs/reader-setup.md)を参照してください。
