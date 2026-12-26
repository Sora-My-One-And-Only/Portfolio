/** 縦書きの中の「’」は、日本語の書体だと、まん中の点に見える。英語の名前では、まっすぐな印に替える */
export const upright = (text: string) => text.replace(/[‘’]/g, "'");
