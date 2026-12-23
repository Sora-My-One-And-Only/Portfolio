import { GAME_ANALYSES } from './game-analysis';
import { PROJECTS_DATA } from './works';
import { IDEAS_NEWEST_FIRST } from './idea-book';
import { INTEREST_DETAILS } from './interest-details';
import type { Item } from '../lib/engagement';

export const titles = new Map<Item, string>();
for (const p of PROJECTS_DATA) {
  titles.set(`work:${p.id}`, p.title.zh);
  if (p.proposalPdf) titles.set(`deck:${p.id}`, p.proposalPdf.title);
}
for (const a of GAME_ANALYSES) titles.set(`analysis:${a.id}`, a.title.zh);
for (const i of IDEAS_NEWEST_FIRST) titles.set(`idea:${i.id}`, i.text.zh);
for (const group of Object.values(INTEREST_DETAILS)) {
  for (const e of group.entries) if (e.image) titles.set(`photo:${e.image}`, e.title.zh);
}
