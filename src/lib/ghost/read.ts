import { read } from '../reader-storage';

/** 読み始めた記事か。名札と目次で、名前を筆で消すのに使う（記録するのは、記事のページのほう） */
export const hasRead = (id: string) => Number(read(`position:${id}`)) > 0.02;
