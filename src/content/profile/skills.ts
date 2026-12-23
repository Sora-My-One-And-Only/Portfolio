import type { LocalizedText as Text } from '../interface-copy';

/* ------------------------------------------------------------------
 * スキル
 * ------------------------------------------------------------------ */

export interface DesignSkill {
  code: string;
  name: Text;
  desc: Text;
}

export const DESIGN_SKILLS: DesignSkill[] = [
  {
    code: 'BATTLE',
    name: { ja: 'バトルデザイン', zh: '战斗设计', en: 'Combat design' },
    desc: {
      ja: '技や敵の行動、リソースの消費量を設計し、攻めと守りの駆け引きを作ります。',
      zh: '设计招式、敌人行为和资源消耗，让进攻和防守之间有取舍。',
      en: 'Design attacks, enemy behaviour and resource costs so players weigh offence against defence.',
    },
  },
  {
    code: 'LEVEL',
    name: { ja: 'レベルデザイン', zh: '关卡设计', en: 'Level design' },
    desc: {
      ja: 'まず仮のステージを組み、実際に遊びながらジャンプの距離や視線の誘導を確認します。',
      zh: '先搭白盒，再实际试玩，检查跳跃距离和视线引导。',
      en: 'Block out a level first, then playtest it to check jump distances and sightlines.',
    },
  },
  {
    code: 'PROTOTYPE',
    name: { ja: '試作品とツール作り', zh: '做原型和工具', en: 'Prototypes & tools' },
    desc: {
      ja: '思いついたら、まず遊べる形にします。必要なツールも自分で作ります。',
      zh: '有想法就先做出能玩的原型，需要的工具也会自己写。',
      en: 'Turn ideas into playable prototypes early, and build the tools I need.',
    },
  },
  {
    code: 'GAME FEEL',
    name: { ja: 'カメラと手触り', zh: '镜头和手感', en: 'Camera & game feel' },
    desc: {
      ja: '操作の反応やカメラ、エフェクトを調整し、気持ちよく動かせるようにします。',
      zh: '调整操作响应、镜头和特效，让操作更顺手。',
      en: 'Tune input response, camera and effects until the controls feel good.',
    },
  },
  {
    code: 'BALANCE',
    name: { ja: '数値と難しさの調整', zh: '数值和难度', en: 'Numbers & difficulty' },
    desc: {
      ja: 'リソースの消費量や敵の攻撃間隔を表にまとめ、それをもとに難易度を調整します。',
      zh: '用表格整理资源消耗和敌人的攻击间隔，再据此调整难度。',
      en: 'Keep resource costs and enemy attack timing in a spreadsheet and balance difficulty from it.',
    },
  },
  {
    code: 'UI / UX',
    name: { ja: '画面と案内', zh: '界面和引导', en: 'UI & guiding players' },
    desc: {
      ja: '情報の優先順位を整理し、次に何をすればいいか一目で分かる画面にします。',
      zh: '安排好信息的主次，让玩家一眼看出下一步该做什么。',
      en: 'Prioritise information so players can see at a glance what to do next.',
    },
  },
  {
    code: 'SPEC',
    name: { ja: '仕様書とチームでの相談', zh: '设计文档和团队沟通', en: 'Specs & teamwork' },
    desc: {
      ja: '図や試作品で意図を伝え、プログラマーやデザイナーと細部を詰めます。',
      zh: '用示意图和原型说明设计意图，和程序、美术确认细节。',
      en: 'Explain design intent with diagrams and prototypes, and settle details with programmers and artists.',
    },
  },
  {
    code: 'ANALYSIS',
    name: { ja: 'ゲーム分析', zh: '游戏分析', en: 'Game analysis' },
    desc: {
      ja: '遊んだゲームの面白い点や気になる点を、記事にまとめています。',
      zh: '把玩过的游戏写成分析文章，整理好在哪里、问题在哪里。',
      en: 'Write articles on the strengths and weaknesses of games I have played.',
    },
  },
];

/*
 * 普段使っているツール・開発環境
 */
export interface ToolItem {
  name: string;
  note?: Text;
}

export interface ToolGroup {
  code: string;
  name: Text;
  items: ToolItem[];
}

export const TOOL_GROUPS: ToolGroup[] = [
  {
    code: 'ENGINE',
    name: { ja: 'ゲームエンジン', zh: '游戏引擎', en: 'Game engines' },
    items: [
      {
        name: 'Unity',
        note: {
          ja: 'チーム制作と個人の試作',
          zh: '团队项目和个人原型',
          en: 'Team project and personal prototypes',
        },
      },
      {
        name: 'Unreal Engine',
        note: {
          ja: 'Blueprint と C++ を勉強中',
          zh: '正在学习 Blueprint 和 C++',
          en: 'Currently learning Blueprint and C++',
        },
      },
      {
        name: 'Godot',
        note: {
          ja: '小さな試作品',
          zh: '小型原型',
          en: 'Small prototypes',
        },
      },
    ],
  },
  {
    code: 'LANGUAGE',
    name: { ja: 'プログラミング言語', zh: '编程语言', en: 'Languages' },
    items: [
      { name: 'C#', note: { ja: 'Unity での開発', zh: 'Unity 开发', en: 'Unity development' } },
      { name: 'C++', note: { ja: 'Unreal での開発とプログラミングの基礎', zh: 'Unreal 开发和编程基础', en: 'Unreal development and programming basics' } },
    ],
  },
  {
    code: '3D / MEDIA',
    name: { ja: '3D・映像・画像', zh: '3D、视频和图片', en: '3D, video & images' },
    items: [
      { name: 'Three.js', note: { ja: 'ブラウザ上の 3D 表現', zh: '网页 3D', en: '3D in the browser' } },
      { name: 'Blender', note: { ja: 'モデリングと仮ステージの作成', zh: '建模和白盒关卡', en: 'Modelling and level blockouts' } },
      {
        name: 'DaVinci Resolve / Premiere Pro',
        note: { ja: 'プレイ動画や紹介映像の編集', zh: '剪辑实机录像和介绍视频', en: 'Editing gameplay and intro videos' },
      },
      {
        name: 'Photoshop / Lightroom',
        note: { ja: 'UI 素材の作成と写真の編集', zh: '制作 UI 素材、照片后期', en: 'UI assets and photo editing' },
      },
    ],
  },
  {
    code: 'DEV',
    name: { ja: '開発環境', zh: '开发环境', en: 'Dev environment' },
    items: [
      { name: 'Git / GitHub', note: { ja: 'バージョン管理と作品の公開', zh: '版本管理和作品发布', en: 'Version control and publishing' } },
      {
        name: 'JetBrains Rider',
        note: { ja: 'C# の開発', zh: 'C# 开发', en: 'C# development' },
      },
      {
        name: 'Codex / Claude Code / Gemini',
        note: { ja: 'AI を使った試作とツール制作（MCP も使用）', zh: '用 AI 辅助制作原型和工具，也用 MCP', en: 'AI-assisted prototypes and tools, including MCP' },
      },
    ],
  },
  {
    code: 'PLANNING',
    name: { ja: '企画・資料', zh: '企划和文档', en: 'Planning & documents' },
    items: [
      {
        name: 'Excel / Google Sheets',
        note: { ja: '数値表の作成', zh: '制作数值表', en: 'Balance and data sheets' },
      },
      {
        name: 'PowerPoint / Google Slides',
        note: { ja: '企画書と発表資料', zh: '企划书和演示文稿', en: 'Proposals and presentations' },
      },
      {
        name: 'Word / Google Docs',
        note: { ja: '仕様書の作成', zh: '撰写设计文档', en: 'Spec documents' },
      },
      {
        name: 'Figma',
        note: { ja: '画面のラフ作成', zh: '界面草图', en: 'UI wireframes' },
      },
    ],
  },
  {
    code: 'COLLAB',
    name: { ja: 'チーム', zh: '团队协作', en: 'Teamwork' },
    items: [
      {
        name: 'Backlog',
        note: { ja: 'タスクと進捗の管理（GitHub Projects も使用）', zh: '管理任务和进度，也用 GitHub Projects', en: 'Task and progress tracking, also with GitHub Projects' },
      },
      {
        name: 'Discord / Slack',
        note: { ja: 'チーム内の連絡', zh: '团队日常沟通', en: 'Team communication' },
      },
    ],
  },
];

/** トップページのスキルカードに表示する代表的な6タグ */
export const TOOL_SKILLS: string[] = [
  'Unity',
  'Unreal Engine',
  'C# / C++',
  'Blender',
  'Figma',
  'AI / MCP',
];
