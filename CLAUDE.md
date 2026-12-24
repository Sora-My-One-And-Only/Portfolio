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
│  ├─ omote/        表版の文言（うさぎとの会話・ひとこと・警告・画面の文言）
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
   ├─ omote/      表版（薄暗い画面に伏せ字と故障が混ざるサイト）。最後の問いかけに答えると、同じページのまま文字探しが始まり、表紙で名前を呼ぶと里版が開く
   ├─ cover/      表紙の背景アニメーション（シーンは 1 シーン 1 ファイル、共通処理は kit.ts）
   └─ common/     2 か所以上で使う部品（SubPageFrame・Pager・PersonalInfoList・StudioMark など）
public/           そのまま公開するファイル（play-covers/ analysis/ proposals/ audio/ など）
scripts/          データ取得・生成のスクリプト（npm run の各コマンド）
```

### 新しく何かを足すとき

- **トップページに章を足す** → `components/home/XxxSection.tsx` を作り、App.tsx の `<motion.main>` に並べる。ヘッダーの章リンクは `layout/SiteHeader.tsx` の `navItems`、スクロール中の章の判定は App.tsx の `NAV_SECTION_IDS` に足す
- **専用ページを足す** → そのページの機能フォルダ（なければ新しく作る）に置き、枠は `common/SubPageFrame` を使う。App.tsx では `ActivePageView` に種類を足し、`<SubPageTransition key="...">` で包む
- **プロフィールにタブを足す** → `profile/panels/XxxPanel.tsx` を作り、`ProfileDetailPage.tsx` の `PANELS` に登録
- **表版の異常（隠れた文字）** → 場所と文字の組は `lib/omote.ts` の `SIGNS`、それぞれ別のものに化けていて、見つけ方も違う。S は表紙のうさぎの左目で、ふるえた瞬間だけ（`RabbitEye`。本文を見て、表紙へ一度戻ったあとから）。O は、明かりが割れて暗くなると、自己紹介の 2 階層目の背景を漂う（`sheets/DriftingLetters`）。R は、記事の一覧の REPORT のうち、どの行も 2 つの R だけが、はじめから、ごくたまに一瞬だけ裏返り、暗くなったあとは、何度も鏡写し・逆さ・別の書体や太さや色になる（`omote/RestlessWord` と `styles/omote-restless.css`）。A は、暗くなったあと、連絡先の「メールを送る」を 3 回押すと、うさぎが「書いてあげる」と言い、笑い声のあと、もう 1 本のマウスが書く（筆の運びは `lib/pen.ts`、回数と間は `lib/ghostwriter.ts`、きっかけは `hooks/useOtherHand.ts`）。表版の画面には答えの名前を出さない（`scripts/test-omote.mjs` が確かめる）
- **表版の謎の手がかり** → 「知りたい」と答えると表紙へ戻り、うさぎが `content/omote/fragments.ts` の世間話を繰り返す。ふつうにおしゃべりしているだけに聞こえて、中に手がかりが隠れているようにする（なぞなぞの口調にしない）。はじめは場所（`place`）だけを、それも何をする所かで遠回しに言う。名前を一度呼び間違えると（`lib/omote.ts` の `readMissed`）、そこで見たこと（`how`）も間に入る。【】の中は、話の途中で色が変わる。ページの名前、探すものが文字であること、どうすれば暗くなるかは言わない（繰り返す仕組みは `hooks/useRabbitTalk.ts`、Beat の `loops`）。1 周の終わりの「まちがえても、いいよ」は、言いかけたまま切れて、続きが黒塗りで出て、一度だけ開いて、別のものの短い言葉が見える（すぐ閉じて、うさぎは何もなかったように話し直す。見た目は、ほかの黒塗りと同じ `omote-ink`。言葉は `fragments.ts` の `spills`、進め方は `lib/spill.ts` と `hooks/useSpill.ts`。1 周ごとに次の言葉になる。このとき、うさぎの絵は変えない）
- **名前を続けて呼び間違えたとき** → 段階ごとの汚れ・静けさ・音は `lib/miscall.ts`、数え方は `hooks/useMiscalls.ts`、返事は `content/omote/rabbit.ts` の `wrong`（段階の数だけ書く）。間違った名前に別のものが返事をして、近づいてくる。1〜2 回目は、ふつうの間違いのままにする。最後まで来ると、うさぎが別のものになって後ろで声がし、まばたきのあと、何も覚えていない（`forgot`）
- **表版の入口** → はじめに白い注意書きを見せ（`omote/OmoteWarning`、言葉は `content/omote/warning.ts`。サイトを開くたびに 1 回で、読み込み直しでは出さない。言語もここで選べる）、入ると真っ暗な中で目を開けるように表紙が見えてくる（`omote/OmoteEntrance`）
- **開いたばかりの表版は、ふつうのサイトに見せる** → 開いてから、本文を見て表紙へ一度戻るまで（`OmoteSite` の `fresh`、CSS では `data-fresh`）は、走査線・砂嵐・色のにじみ・うさぎの故障・題名の入れ替わりを出さない。戻ったあと、膜はゆっくり浮かび、うさぎはすぐに 1 回故障する。四隅の暗がりは膜に持たせず、下へ行くほど濃くなる `Dusk` だけにする（割れたあとを除く）
- **表版の明かり** → 表版に昼夜の切り替えは置かず、明かりが決める。`lit`（ふだん。まれに明滅するだけで、作品を見に来た人が落ち着いて読める）→ `uneasy`（最後の問いに「知りたい」と答えたあと。明滅が増える）→ `out`（自己紹介の 2 階層目に合計 12 秒いると電球が割れ、読み込み直すまで暗いまま）。明滅の時刻と間隔は `lib/lamp.ts`、流れは `hooks/useLamp.ts`、見た目は `omote/Lamp` と `styles/omote-lamp.css`。明かりがある間も残すのは、黒塗りと、見ていない所の並びの乱れと、見出しなど一部の文字が一瞬だけ替わること。2 階層目はふつうのままにする。**ほかの新しい異常は、訪問者がきっかけを作るもの以外、`out` になってから起こす**（`omote.lampOut` か `LampContext` を見る）。明滅は、電球の音が途切れた所で画面を薄暗くし、また鳴ったら戻す（真っ黒にしない。大きく変えるのは 1.2 秒に 1 回まで、間の短い点灯はかすかな揺れだけ。光に敏感な人の発作を防ぐため）。割れた瞬間だけは真っ暗にし、目を開けて暗さに慣れるように、ゆっくり見えてくる
- **画面全体にかぶせる暗がりや膜** → 大きさは `styles/omote-veil.css` にまとめて書く（スマホでアドレスバーが引っこむと、`inset: 0` では下の端に、何もかぶっていない明るい帯が出るため、上下に余らせる）。中のグラデーションは `lvh` と `--bleed` で位置を決める
- **ひとりでに起きる異変の間合い（演出係）** → `lib/director.ts`。どの異変も、起こす前に `director.claim(強さ)` を通し、断られたら少し待ってやり直す。訪問者が自分で起こしたことは `director.note(強さ)` で記録だけする。1 つ起きるごとに静けさを取り、積み重なって山を越えたら 45 秒休ませる。**異変の種類を増やしても、起きる回数は増やさない**。見せ場の前後や、うさぎが話している間は `director.hush` で黙らせる。画面の外で起きる変化（並びの乱れなど）と、文字探しの S・O・R・A は通さない
- **うさぎの予告** → 「明かりが三回鳴ったら」と言っておき、あとで二回だけ鳴らす。三回目は鳴らさず、うさぎも二度と触れない（`lib/forewarning.ts`・`hooks/useForewarning.ts`、言葉は `content/omote/forewarning.ts`。ページを開いている間に 1 回だけ）
- **遠くに立っているだれか** → 名前を探し始めると、作品の章の終わりに、淡い影が立つ。見ている間は動かず、音もなく、章を離れて戻るたびに近づき、最後にいなくなる（`lib/far-figure.ts`・`omote/FarFigure`・`styles/omote-far.css`）。うさぎは、このことを決して話さない
- **次に来たときの傷あと** → 鍵のかかった項目に触れた人だけ、次に開いたとき、その題名の文字が抜けている（`lib/scars.ts`。並びが動かないよう、同じ文字数の空白に替える。開いている間は変えない）
- **なぞった文字** → 選んでいる間だけ、続きに書いた覚えのない一文が見える（`hooks/useSelectionGhost.ts`、言葉は `content/omote/selected.ts`。写しても入らない）
- **うさぎを押したとき** → 形は `lib/pokes.ts` の `SHAPES`（はじめはぬいぐるみらしく、押し続けるほどおかしくなる）、返事は `content/omote/pokes.ts`、動かし方は `hooks/useRabbitPoke.ts`。形は外側の `omote-rabbit-pose` だけを動かし、左目の S には触れない。手がかりを話している間は、返事をせず形だけ変える
- **うさぎが覚えていること** → `lib/rabbit-memory.ts`（押した回数・長く見たページ・呼んだ名前・帰った所など。この端末の中だけに残し、どこにも送らない。答えに近い名前は覚えない）、話す言葉は `content/omote/recollections.ts`、覚えさせる所は `hooks/useMemoryKeeper.ts`。窓を動かした・別のタブでも開いている・手が止まっているなど、いまの様子は `hooks/useWindowTraces.ts`
- **会話の枠の中の切り替わり** → いつもの話と、割り込んだ声は、`omote/TalkLines` の中に重ねて置き、どちらを見せるかだけを切り替える（作り直すと、黒塗りが塗り直され、打ち直しになるため）。声の間、話は書きかけのまま止まる。枠の高さは、いちばん長い台詞の分を先に取る
- **ほかのタブへ行ったとき** → 止めるのは曲と低い音だけで、奥の物音・心臓・叩く音は続ける。長く戻らないと扉を叩く音がし、回ごとに数が増え、速く、強くなる。戻ると止まり、数え直しになる（`lib/away-knocks.ts`・`hooks/useAwayKnocks.ts`。スマホでは鳴らさない）
- **異変で曲を止めない** → 触れて起きた異変の静けさ（`lib/dread.ts` の `holdBreath`）で止まるのは、低い音・物音・心臓だけにする
- **うさぎのほうから話しかける間合い** → `lib/voice-pace.ts`（パソコンでも 40 秒は空け、スマホではさらに空ける）。指でふつうに読んでいて起きる行動には、スマホでは返事をしない（`hooks/useVisitorHabits.ts` の `MOUSE_ONLY`）
- **ヘッダー** → 広い画面では章の名前を文字で、`lg` より狭い画面では `layout/IconNav` のアイコンで出す。言語の切り替えは `layout/LocaleSwitch`（スマホでは、いまの言語だけを出し、押すたびに次の言語へ替わる。端末の選択リストは使わない）。画面に固定したものの中では `layoutId` を避けるか、外側に `layoutRoot` を付ける（付けないと、ページを切り替えて先頭へ戻ったときに、スクロールした分だけ下から飛んでくる）
- **明かりがある間の、暗さと曲** → ページの下へ行くほど、画面が端から暗くなり（`omote/Dusk`）、静かな曲がおかしくなる（`lib/audio/day-music.ts`、流す所は `hooks/useDayMusic.ts`）。どちらも深さは `lib/lamp.ts` の `gloomAt` で決める。ふだんは表紙では明るくふつうの曲のまま、名前を探し始めると、はじめから少し暗く、おかしい。電球が割れると曲は途切れ、しばらくの静けさのあと、暗い間だけの曲（`lib/audio/day-tracks.ts` の `DARK_TRACK`）になり、そのまま戻らない（`useDarkMusic`、Gloom の `dark`）。最後の問いが出たときは、低い音と一緒に断ち切って、表紙へ戻るまで鳴らさない。おかしい曲が実際に聞こえていた時間が合わせて `HEALS_AFTER_MS` に達すると、ふつうの曲へ戻り、読み込み直すまでそのまま（`hooks/useDayMusic.ts`）。低い音（`lib/audio/omote-hum.ts`）は、ゆっくり、控えめに大きくする。曲は訪問者の時計で選ぶ 4 本（`lib/audio/day-tracks.ts`。朝・昼・夕方・夜。Gemini の Lyria で作り、AI Music の `studio.ps1` で継ぎ目のない繰り返しにした）で、変化はその場で付ける（ステレオのまま）
- **表版の 1 階層目の文言** → `hooks/useSurfaceWords.ts` から取る。明かりがある間は里版と同じふつうの文言、割れたあとは `content/omote/` の「いなくなった人を捜す側」の文言になる。新しい文言を足すときも、両方をそろえる
- **表版の 2 階層目** → `omote/sheets/` に置き、種類を `hooks/useOmoteSheet.ts` の `OmoteView` に足す。何を公開し何を黒塗りにするかは `lib/omote-sealed.ts`
- **割れたあとの、表版の章の前置き** → `content/omote/leads.ts`（最後の一文は、離れて戻るたびに `omote/ShiftingLead` が次へ書き換える）
- **怖さの積み重ね** → 明かりがある間の鍵のかかった項目は、触れるまで、ふつうに読める「非公開」のままにする（はじめから塗ったり、勝手に変えたりしない）。触れると、鍵の音のほかは何も起きず、少し遅れて低い音や物音が止み（曲は止めない）、題名が塗られていき、中から 1 回だけ返事がある。塗られた所（`data-stained`）は、ページを開いている間は戻らない。そのあと、見ていない所の、触れていない項目にも 1 つうつる（きっかけは `hooks/useStains.ts`、長さは `lib/stains.ts`、塗る見た目は `omote/Mosaic` の `SpilledText`）。触れるごとに `lib/dread.ts` の数が増え、画面の暗さと曲のおかしさに足され、押し続けたときに中のものが早く起きる。**新しい変化も、大きな音や急な絵ではなく、遅れてくる返事・急な静けさ・真似・見ていない間の変化で怖がらせ、この数を増やして少しずつ重ねる**
- **使ったあとの変化** → 公開しているもの（自己紹介のカード・記事の行）も、中を見て戻ると、少しして題名が裂け、別の言葉に変わる（`hooks/useTurned.ts`、長さは `lib/turned.ts`、見た目は `omote/TurnedText` と `styles/omote-turned.css`）。変わったあとも、ふつうに開ける。連絡先のボタンは、押したあとに言葉だけが変わる（`content/omote/contact-words.ts`）。**作品は変えない**。記事を増やしたら `content/omote/otherside/articles.ts` に題名も書く
- **うさぎがいなくなる表紙** → 何度目かに表紙へ戻ると、1 回だけ、うさぎも会話も音もない。もう一度下へ行って戻ると、何もなかったように続きを話す（いつ起きるかは `lib/vacancy.ts`）。名前を探し始めて戻るときと、溶けたあとは起こさない
- **1 回だけ起きる異変** → 種類は `lib/omens.ts`（起こす前に `claimOmen` を通す。間隔は演出係が決める）、言葉は `content/omote/omens.ts`、見た目は `styles/omote-omens.css`。連絡先やアドレスには手を加えない
- **見まちがいかと思わせる変化** → 種類は `lib/illusions.ts`（似た言葉に替わっていて、見直すと元どおり・気づかないほどゆっくり傾くカード・目の端を通る影）、間隔と戻すきっかけは `hooks/useIllusions.ts`、似た言葉の組は `content/omote/misreadings.ts`、影の見た目は `styles/omote-illusions.css`。**故障の動きも音も付けない**。明かりがある間は、鍵のかかった項目に触れた人か、名前を探している人にだけ起こす
- **窓の外の天気の話** → おおよその場所と天気の調べ方は `lib/visitor-weather.ts`（IP から GeoJS、天気は Open-Meteo。鍵は要らない。追跡しない設定の人は調べない）、言葉は `content/omote/weather.ts`、話すのは `hooks/useRabbitSenses.ts`。場所の名前は、画面にも記録にも出さない
- **うさぎは、異変を認めない** → 画面に起きた変化について、うさぎは「何も変わっていない」「最初からこうだった」と言う。異変のあとに言わせるときは `content/omote/omens.ts` の `DENIALS` と `hooks/useDenials.ts` を使う
- **台詞のこわれ方** → 台詞の中に印で書く（`lib/broken-line.ts`）。`言いかけ=>本文` は書いて消して書き直し、`[いつもの言葉|本音]` は書き終えたあと一瞬だけ本音に化け、`█` は塗られた文字（別の字に化けてから、一度だけ塗りつぶされる。本文の文章では `omote/Redacted` を使い、はじめて見えたときに起こす。使うのは、明かりが割れたあとの文だけ）。積み重ね（`lib/dread.ts`）が増えると、ほかの台詞も自動で少し塗られる。手がかりと、答え直し方の話は、こわさない
- **鍵のかかった項目に、ときどき起きる変化** → 種類は `lib/haunts.ts` の `HAUNTS`、間隔は `hooks/useHaunting.ts`、見える言葉は `content/omote/haunts.ts`。項目には `data-shut`（項目ごとに違う名前）、黒塗りには `omote-ink`、鍵の札には `omote-lock` を付ける。明かりがある間は、触れて塗られた黒塗りを二度と動かさない（塗るのは 1 回だけ。`darkOnly` と `Mosaic` の `data-dry`）
- **鍵のかかった項目を押し続けたとき** → 明かりがある間は、触れて変わったあとの項目だけが反応する。最後まで押すと、中のものが起きて、項目ごと消える（`data-vanished`。場所は空いたまま、読み込み直すまで戻らない）。途中でやめると、しばらくして、訪問者が押したのと同じ調子で叩き返される（`lib/knocks.ts` の `echoOf`。項目ごとに 1 回だけ）。順番と見た目は `lib/prodding.ts` と `styles/omote-prod.css`、きっかけは `hooks/useProdding.ts`、言葉は `content/omote/haunts.ts` の `awake`
- **カードが内側から叩かれる** → 調子と跳ね方は `lib/knocks.ts`（いつも 3 回。1 度だけ 2 回で止まり、残りの 1 回は、ずっとあとで別のカードからする）、選び方と間隔は `hooks/useCardKnocks.ts`（いま見ている章か 2 階層目の、画面に見えているカードだけ）、音は `lib/audio/door-sounds.ts` の `knockInside`。`card-3d-console` と `data-shut` は自動で対象になり、それ以外の行などには `data-knocks` を付ける
- **見ていない所の並びの乱れ** → 乱れ方は `lib/disarray.ts`、起こす所と戻すきっかけは `hooks/useDisarray.ts`。各章の「前置き」と「本文の並び」（`#章 > div > *`）が対象
- **最後の問いを断るたびの、ボタンのいたずら** → 鍵がかかる・消える・隣と入れ替わる順番は `lib/button-tricks.ts` の `TRICKS`（断った回数ごとに 1 つ）、進め方と連打の見分けは `hooks/useButtonTricks.ts`、ボタンは `omote/EndingChoices`、見た目は `styles/omote-plea.css`。動いている間のクリックと、連打の途中で隣（すなおな答え）を押したクリックは、答えにしない
- **断るたびの、箱を叩く音と泣き声** → 断った回数ごとの中身は `lib/pounding.ts` の `POUNDINGS`（数は `PLEA_LIMIT` と同じ）、鳴らすのは `hooks/usePounding.ts`。はじめは間を空けて叩き、だんだん休まなくなり、途中から泣き声が混ざり、最後は叩く音だけが止む
- **心臓と息の録音** → `lib/audio/body-sounds.ts`。どちらも明かりが割れたあとだけ、ページを開いている間に 1 回ずつ：押し続けた項目の中のものと目が合った瞬間に、心臓が 1 拍（`hooks/useProdding.ts`）／足音がついてきて、止まると、最後の 1 歩の代わりに、すぐ後ろで息をする（`hooks/useFollowingSteps.ts`。動き出すと消える）。鳴る前に `holdBreath` でまわりの音を引かせる（鳴り続けている心臓も、物音も止まる）。くり返す心拍や荒い息は、録音では流さない
- **連絡先と最後の問いの間** → 3 画面分の何もない余白を置く（`OmotePage` の `blank`。**1 回だけ**：最後の問いを見て表紙へ戻ったら外し、次に来たときも置かない）。ここには何も足さない。下りるほど画面は真っ暗になり（`lib/abyss.ts`）、明かりは息をするように弱まっては戻り、電球も続けて調子を崩し（`rhythmOf` の `sinking`）、最後の問いが出た瞬間、音が切れて、箱のまわりだけが明るくなる（光の筋は描かず、外側も真っ黒にはしない）（`omote/Abyss` と `styles/omote-abyss.css`）。名前を探している間・電球が割れたあと・断りきったあとは暗くしない
- **断りきった人だけが見る悪夢** → お礼を言われたあと、上へ戻るほど画面が赤くなり（`omote/Crimson`）、曲が近づき（`lib/audio/nightmare-music.ts`、`nightmare.mp3` は Gemini の Lyria で作った）、表紙のうさぎが別のものになる（`omote/NightmareRabbit`、絵は GPT で描いた 2 枚で、いつものマークと同じ黒 1 色の切り抜きにする。見た目は `styles/omote-nightmare.css`）。台詞は `content/omote/nightmare.ts`（礼や甘えは言わない）。抜け出すボタンは「目を閉じる」で、押すと、まばたきのあと、少し近づいている（`data-near`）。出だし・そのあとの話・とばしたときの返事は、抜け出そうとした回数ごとに 1 組ずつ書き、同じ台詞を二度使わない。表紙へ戻ったら、もう下へは行けない（`hooks/useCoverHold.ts`）。読み込み直しても、このボタンを押しても続き、合わせて `ENDURES` 回目で、何もなかったように終わる（`lib/nightmare.ts`。端末に覚えておき、二度と起こさない）。赤は彩度を落とし、点滅させない
- **悪夢が済んだあとの、最後の問い** → 問い詰めずに 1 回だけ尋ね、断られたらお礼を言って終わる。溶けない。連絡先のあとの長い余白も置かない（`OmoteEnding` の `settled` と `OmotePage` の `blank`）
- **最後の問いを断りきったあと** → 画面が一度こわれ、真っ暗な間にふつうの画面へ戻す（`OmoteEnding` の `onSnap`）。しばらくして、訪問者から見えないページのいちばん上から順に溶け、見ている画面とヘッダーは最後に溶ける（始まる時刻は `lib/melt.ts` の `meltFrom`、進め方は `hooks/useMelting.ts`）。その間、画面にはしずくが落ちて張り付き、だんだん増えて黒くなる（動きは `lib/drips.ts`、描き方は `lib/drip-shader.ts`、音は `lib/audio/drip-sounds.ts`）。溶かす範囲には `data-melts` を付ける。溶けている間は、うさぎの飛び出す声と「トップへ戻る」も出さない。悪夢から抜け出すボタンは、表紙のうさぎの所に出す
- **表版のもう 1 本のマウス** → `omote/SecondCursor`（ふだんはなめらかで、ときどき、つまずいて止まる）、見た目は `styles/omote-cursor.css`。タブの題名とアイコンの変化は `hooks/useTabWatch.ts`
- **2 階層目の文章の入れ替わり** → いつもの文章（里版と同じ）と「もうひとつの文章」が、明かりが割れたあとだけ、長い間隔で入れ替わる（長さは `sheets/TwoSides` の `Stays`）。言葉は `content/omote/otherside/`、間隔は `hooks/useOtherSide.ts`、見た目は `styles/omote-sides.css`。画面の部品では文章を `common/Say` で出し、同じ id の言葉を otherside に足す（氏名・学校・担当・連絡先などの値は入れ替えない）。公開する作品や記事を増やしたら、その分も書く
- **尋ね人の写真** → `omote/sheets/NoticePhoto` と `styles/omote-photo.css`（2 枚を重ね、文章と一緒に入れ替わる）
- **表版の録音の音** → `public/audio/omote/` にモノラルの mp3 で置き、`lib/audio/samples.ts` の `playSample` で向きを付けて鳴らす。向きの計算は `lib/audio/space.ts`。ボタンを押したときの笑い声と遠くの声は `lib/audio/ghost-girl.ts`、床・よその部屋の電球などの物音は `lib/audio/oddities.ts`、起きる間隔は `hooks/useOmoteEvents.ts`（1 本の順番から 1 つずつ。重ねない。明かりがある間も、割れたあとよりずっと間を空けて、まれに鳴らす）。効果音全体の大きさは `lib/audio/levels.ts`。**表紙では、静かな曲・低い音・台詞を打つ音・ボタンを押した音のほかは鳴らさない**（`lib/omote.ts` の `atCover`）
- **女の子の声（短い言葉）** → 言葉と、向き・こもり方・次に言うまでの間は `lib/audio/girl-voice.ts`、話させるのは `hooks/useGirlVoice.ts`（表紙では話さない。多くはページを開いている間に 1 回だけ。訪問者が起こしたことへの返事だけは `sure` を付けて、いつでも話す）。名前を尋ねられて教えると、「ありがとう」→ 笑い声 → 後ろで「みつけた」（`lib/audio/welcome.ts`。前の音が消えてから次を鳴らす。教えてくれた 1 回だけで、断ったときは鳴らさない）／「知りたい」と答えた瞬間に「みつけた」／呼び間違え続けると、表紙で「うしろにいるよ」／もう 1 本のマウスが現れると「もういいかい」、追いつくと「みつけた」／叩き返したあと「ここから出して」／項目が消えたあと後ろで「うしろにいるよ」／ほかのタブへ行くと「行かないで」／代わりに書くとき「書いてあげる」／暗い間に、尋ね人の写真が変わると「こっちを見て」、手が止まった人と、消していた音を戻した人に「聞こえてる？」。**ひとりでに鳴らさない**：どの言葉も、訪問者が何かしたときだけにし、`useOmoteEvents` のような時間で鳴る物音には混ぜない。音は ElevenLabs の Sumomo（voice id `1SC3s5PLmDl2QCUJCTMN`、Eleven v4）で、**3 言語とも同じ声**にする。台詞を足すときも、この声で作り、高さや声の質は加工しない（音の大きさだけをそろえ、モノラルの mp3 にする）。できた音は、笑い声（`ghost-girl-*`）と同じ子に聞こえるか、台詞が聞き取れるかを、GPT 6.3 Astra に聞かせて確かめる。元の音は AI Music の `输出成品/SE/小女孩台词/Sumomo`
- **送ったリンクの題名・説明・画像** → `index.html` の meta と、本文の先頭の説明（画面には出ない。本文を拾うアプリに、うさぎの台詞や伏せ字を渡さないため）。画像は `public/brand/share.jpg`。名前（答え）は書かない
- **表紙の会話の打つ音** → 音は `lib/audio/key-sounds.ts`、鳴らすきっかけは `hooks/useTypingSound.ts`（1 文字に 1 音。打つ速さは `lib/typing.ts`）
- **表版の自己紹介の呼び名** → 項目名・カードの題名は `content/omote/profile-words.ts`、「尋ね人」の本文は `content/omote/missing.ts`。氏名・学校・志望職種・連絡先の値は里版と同じものを出す
- **表版のうさぎの話** → 最初の会話は `content/omote/talk.ts`、何度も来る人・読み込み直した人への話は `content/omote/regulars.ts`（来るたびに次の台詞になる。名前・どこから来たか・何をしに来たか・本人かどうかは、答えてもらったら二度と尋ねない。断った人には、次に来たとき「今日なら教えてくれる？」と言い方を変えて 1 つだけ聞く。何をどう尋ねるかは `lib/omote-visitor.ts` の `planAsking`）、章や 2 階層目で飛び出してくる話は `content/omote/whispers.ts`（場所ごとに何組でも足せる）、どこまで見たかで変わる話は `content/omote/checkpoints.ts`（何度も戻ってくる人には、続けて戻った回数 `stale` の順に、ひと回りするまで違う話をする）、変わった行動（コピー・右クリック・連打など）への返事は `content/omote/habits.ts`（見分け方は `lib/visitor-habits.ts`）、訪問者の時計・電池・滞在時間などに気づく話は `content/omote/meta.ts`。向こうから話しかける声（`hooks/useRabbitVoice.ts`）は、本文では下に飛び出し、表紙では会話の枠の言葉と一時的に入れ替わる。記録する所は `lib/omote.ts` の `CHECKPOINTS`
- **文言・データ** → `content/` に置く。日本語・中国語・英語の 3 言語（`Record<Locale, string>`）をそろえる。コンポーネントに直接書くのは、ボタン 1 つ分程度の短い文言だけ
- **CSS** → Tailwind のクラスで書けるものはクラスで書く。キーフレームや疑似要素など、クラスで書けないものだけ `styles/` に用途ごとのファイルを作り、`index.css` に `@import` を足す
- **書体** → `lib/fonts.ts` で読み込む（`index.html` に `<link>` で書くと、一覧を読み終わるまで画面が真っ白になる）。本体の JS の先読みは `scripts/preload-app.ts`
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
