# このリポジトリでの作業ルール

ゲームデザインのポートフォリオサイト（Vite + React 19 + TypeScript + Tailwind v4、GitHub Pages で公開）。
新しい機能や修正は、以下のフォルダ構成と分け方に必ず合わせる。

## フォルダ構成と置き場所

```
src/
├─ App.tsx        ページの切り替え・言語/昼夜/サウンドの状態・スクロール制御だけ（画面の中身は書かない）
├─ main.tsx       入口
├─ index.css      @import だけ（スタイルは書かない）
├─ styles/        CSS を用途ごとに 1 ファイル
├─ lib/           画面を持たない共通処理（動きの曲線・スクロール・効果音・URL など）
├─ content/       文言とデータ。画面の部品は置かない
│  ├─ analysis/     ゲーム分析は 1 本 1 ファイル
│  ├─ ideas/        アイデア帳の中身
│  ├─ interests/    趣味の詳細ページの中身は 1 趣味 1 ファイル
│  └─ generated/    スクリプトの生成物（手で直さない）
├─ assets/        ビルドに含める画像（illustrations/ textures/）
└─ components/
   ├─ layout/     全ページ共通の枠（ヘッダー・フッター・設定メニュー・ページ切り替え）
   ├─ home/       トップページの章（1 章 1 ファイル。章の中の大きな部品も 1 ファイルずつ）
   ├─ profile/    プロフィールのカードと専用ページ。タブの中身は panels/ に 1 タブ 1 ファイル、趣味の詳細ページは interests/
   ├─ works/      作品一覧・作品詳細・企画書ビューア
   ├─ analysis/   ゲーム分析の章と専用ページ
   ├─ ideas/      アイデア帳の専用ページと入口
   ├─ cover/      表紙の背景アニメーション（シーンは 1 シーン 1 ファイル、共通処理は kit.ts）
   └─ common/     2 か所以上で使う部品（SubPageFrame・Pager・PersonalInfoList・StudioMark など）
public/           そのまま公開するファイル（play-covers/ analysis/ proposals/ audio/ など）
scripts/          データ取得・生成のスクリプト（npm run の各コマンド）
```

### 新しく何かを足すとき

- **トップページに章を足す** → `components/home/XxxSection.tsx` を作り、App.tsx の `<motion.main>` に並べる。ヘッダーの章リンクは `layout/SiteHeader.tsx` の `navItems`、スクロール中の章の判定は App.tsx の `NAV_SECTION_IDS` に足す
- **専用ページを足す** → そのページの機能フォルダ（なければ新しく作る）に置き、枠は `common/SubPageFrame` を使う。App.tsx では `ActivePageView` に種類を足し、`<SubPageTransition key="...">` で包む
- **プロフィールにタブを足す** → `profile/panels/XxxPanel.tsx` を作り、`ProfileDetailPage.tsx` の `PANELS` に登録
- **文言・データ** → `content/` に置く。日本語・中国語・英語の 3 言語（`Record<Locale, string>`）をそろえる。コンポーネントに直接書くのは、ボタン 1 つ分程度の短い文言だけ
- **CSS** → Tailwind のクラスで書けるものはクラスで書く。キーフレームや疑似要素など、クラスで書けないものだけ `styles/` に用途ごとのファイルを作り、`index.css` に `@import` を足す
- **配色テーマ** → `scripts/gen-palettes.mjs` を直して `npm run gen:palettes`。`styles/palettes.css` と `content/themes.ts` は生成物なので手で直さない

## 書き方の決まり

- 1 ファイル 1 つの役割。**400 行を超えそうなら分ける**（cover/ のシーンのような描画処理は例外）
- 同じ処理を 2 か所に書かない。動きの曲線は `lib/motion.ts` の `EASE_OUT_EXPO`、public/ のファイルの URL は `lib/asset-url.ts` の `assetUrl()`、効果音は `lib/sound.ts` の `soundFX` を使う
- import は相対パス。`components/` から `content/` や `lib/` へは `../../content/...` のように書く
- 色は `var(--c-*)`（配色の変数）を使い、色の値を直接書かない（トロフィーの金属色など、テーマで変わらない色は例外）
- コメントは日本語で、「なぜそうしたか」を書く

## 確認

変更したら次の 2 つが通ることを確かめてからコミットする。

```
npm run lint     # tsc --noEmit --noUnusedLocals（使っていない import や変数もエラーにする）
npm run build
```

画面が変わる変更は、`npm run dev`（ポート 3000）でブラウザを開き、昼／夜の両方で見た目を確認する。

## ブランチと公開

- `main` に push されると GitHub Actions（`.github/workflows/deploy.yml`）が GitHub Pages へ公開する。毎日 3:00（JST）にもプレイ履歴を取り直して再公開する
- 作業は `main` から新しいブランチを切り、PR を作ってマージする（merge commit）。マージ済みのブランチは使い回さない
