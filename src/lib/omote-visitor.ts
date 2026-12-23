import { LOST_NAME, isRabbitName } from './omote';
import { read, write } from './reader-storage';

/** うさぎに名乗った訪問者。名乗らなかったところは空のまま */
export interface Visitor {
  name: string;
  /** どこから来たか（会社や学校の名前） */
  from: string;
}
export type VisitorField = keyof Visitor;

export const NOBODY: Visitor = { name: '', from: '' };
export const VISITOR_LIMIT: Record<VisitorField, number> = { name: 20, from: 30 };

// 次に来たときに思い出すための控え。サイトの作者に届ける記録は lib/guestbook.ts。
const KEY = 'omote-visitor';

/** 入力をそろえる。うさぎの名前（答え）を名乗られても、表版の画面には出さずに伏せ字にする */
export function cleanField(field: VisitorField, input: string) {
  const text = [...input.replace(/\s+/g, ' ').trim()].slice(0, VISITOR_LIMIT[field]).join('').trim();
  return isRabbitName(text) ? LOST_NAME : text;
}

export function readVisitor(): Visitor {
  try {
    const stored = JSON.parse(read(KEY) || '{}') as Partial<Visitor>;
    return { name: cleanField('name', String(stored.name ?? '')), from: cleanField('from', String(stored.from ?? '')) };
  } catch {
    return NOBODY;
  }
}
export const saveVisitor = (visitor: Visitor) => write(KEY, visitor.name || visitor.from ? JSON.stringify(visitor) : '');
