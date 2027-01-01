/** 記事が扱うゲームの、短い呼び名（札や扉に、1 行で収めるため）。何本もまとめた記事は、シリーズの名前だけに、長いシリーズの 1 本は、その題だけにする */
export const shortGame = (game: string) => { const all = game.split(/\s*\/\s*|・/), name = all.length > 2 ? all[0].replace(/\s*\d+$/, '') : all[0]; return name.replace(/^ゼルダの伝説 |^The Legend of Zelda: |^塞尔达传说：/, ''); };
