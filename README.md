# Sora Portfolio

ゲーム企画の作品集です。ゲームと制作ツールを題材に、企画の狙い、仕組み、制作で担当した内容を紹介しています。

**[ポートフォリオサイトを開く](https://sora-my-one-and-only.github.io/Portfolio/)**

## 掲載作品

| 作品 | サイトで紹介する内容 |
| --- | --- |
| **ARCANE CHRONICLE — ルミアの冒険譚** | 剣で魔力を奪い、敵の動きを見て詠唱の長さを決める戦闘設計（企画書・チーム制作） |
| **Level Builder** | 視界とジャンプ軌道を確認しながら、ブラウザでグレーボックスの動線を試すツール |
| **GSParticleStudio** | 複数のレイヤーを重ねて魔法エフェクトを組み立てるパーティクルエディタ |

## サイトの見方

表紙はゲームの設定資料集をイメージしています。表紙の次はプロフィールで、自己紹介・一問一答・プレイ履歴（プレイ時間とトロフィー）・スキルのカードから、それぞれの詳しいページを開けます。作品一覧では企画意図・主な仕組み・担当を紹介し、ブラウザ版がある作品は作品ページからそのまま遊べます。最後にゲーム分析・研究として、ゲームやゲームに関わるものについての感想と分析を載せています。日本語を初期表示とし、中国語と英語に切り替えられます。

## ファイル構成

| 編集したい内容 | ファイル |
| --- | --- |
| 作品名、概要、担当、ブラウザ版のリンク（playUrl） | [src/content/works/](src/content/works/) に作品ごとに 1 ファイル。掲載順は [works.ts](src/content/works.ts) |
| 未掲載の設計メモ | [docs/work-design-notes.md](docs/work-design-notes.md) |
| 表紙、ナビゲーション、プロフィール見出しの文言 | [src/content/site-copy.ts](src/content/site-copy.ts) |
| 自己紹介、一問一答、プレイ履歴（プレイ時間・トロフィー）、スキル | [src/content/profile/](src/content/profile/)。見出しとタブの順番は [profile.ts](src/content/profile.ts) |
| 履歴の一覧条件と並び順 | [play-exclusions.json](src/content/play-exclusions.json) と [rules.mjs](src/lib/playlog/rules.mjs) を画面と同期処理で共有。集計は [statistics.ts](src/lib/playlog/statistics.ts) |
| ゲーム分析・研究（感想と分析） | [src/content/game-analysis.ts](src/content/game-analysis.ts) |
| 巻末の挨拶 | [src/content/section-copy.ts](src/content/section-copy.ts) |
| 個人情報（氏名・学校・連絡先・GitHub） | [src/content/personal.ts](src/content/personal.ts) |
| ページの組み合わせ | [App.tsx](src/App.tsx) |
| ページ遷移とスクロール | [useNavigation.ts](src/hooks/useNavigation.ts) ・ [useSectionScroll.ts](src/hooks/useSectionScroll.ts) 。章の順序と URL は [navigation.ts](src/lib/navigation.ts) |
| 管理画面の項目名 | [reader-titles.ts](src/content/reader-titles.ts) から本番ビルド時に ID と見出しだけを自動抽出 |
| 画面の部品 | [src/components/](src/components/)（下の表） |
| 配色テーマ | [scripts/gen-palettes.mjs](scripts/gen-palettes.mjs) を直して `npm run gen:palettes`（[src/styles/palettes.css](src/styles/palettes.css) は生成物なので手で直さない） |
| そのほかのスタイル | [src/styles/](src/styles/)（入口は [src/index.css](src/index.css)） |
| 共通の処理（動きの曲線・スクロール・効果音・画像の URL） | [src/lib/](src/lib/) |
| 作品カードのイメージ図 | [src/assets/illustrations/](src/assets/illustrations/) |
| BGM | [public/audio/](public/audio/) に MP3 を置き、[music.ts](src/content/music.ts) に拡張子を除くファイル名、3 言語の曲名、音量補正を再生順に登録 |
| BGM の再生と効果音 | [music-player.ts](src/lib/audio/music-player.ts) ・ [paper-sounds.ts](src/lib/audio/paper-sounds.ts)。設定の保存は [sound.ts](src/lib/sound.ts) |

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
| `admin/` | 管理画面・ログイン・閲覧レポート |
| `common/` | 複数の場所で使う部品（専用ページの枠、ページ送り、基本情報の表、ロゴマーク） |

## 使用技術

React・TypeScriptで画面を作り、Viteで静的サイトとしてビルドしてGitHub Pagesに公開します。ローカルでは `npm ci` の後に `npm run dev` で確認できます。

サーバーなしで試す場合は `npm run preview:local` を実行し、`build/reader/index.html` をブラウザで開きます。読書位置・いいねの状態はブラウザに保存されます。集計の仕組みと任意の外部連携については[設定ガイド](docs/reader-setup.md)を参照してください。

表版のうさぎが話す天気は、IP アドレスから調べたおおよその場所（[GeoJS](https://www.geojs.io/)）と、[Open-Meteo](https://open-meteo.com/) の気象データ（CC BY 4.0）を使います。場所は記録しません。Do Not Track を有効にしている人と、サーバーなしの版では調べません。

## 変更時の確認

- `npm run lint` で TypeScript の型・未使用変数・引数を確認します。
- `npm test` で履歴の絞り込みと並び順、詳細ページの URL、閲覧機能、管理画面とビルドを確認します。実際の認証や履歴同期は実行しません。
- `npm run build` で公開版、`npm run preview:local` でオフライン版を生成します。
- 画面を変更した場合は、デスクトップとスマートフォンの幅で明暗両方を確認します。作品一覧・記事一覧への戻り先、企画書のページ復元、履歴の並び替えも確認します。
