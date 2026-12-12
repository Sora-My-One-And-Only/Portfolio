import { useState } from 'react';
import { ArrowUpRight, BookOpenCheck, Eye, Heart, MousePointer2 } from 'lucide-react';
import { GAME_ANALYSES } from '../content/game-analysis';
import { PROJECTS_DATA } from '../content/works';
import { IDEAS_NEWEST_FIRST } from '../content/idea-book';
import { INTEREST_DETAILS } from '../content/interest-details';
import type { Item } from '../lib/engagement';
import type { Report, Row } from '../lib/admin';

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
const groups = { all: '全部', work: '作品', deck: '企划书', analysis: '游戏分析', idea: '灵感', photo: '照片' };
const sources: Record<string, string> = { direct: '直接访问或来源未知', github: 'GitHub', search: '搜索引擎', social: '社交平台', qr: '二维码', other: '其他网站' };
const names = new Intl.DisplayNames('zh-CN', { type: 'region' });
const date = (iso: string) => new Date(iso).toLocaleDateString('zh-CN', { timeZone: 'Asia/Tokyo' });
const rate = (count: number, total: number) => total ? Math.round(100 * count / total) + '%' : '—';

export function Ranking({ rows }: { rows: Row[] }) {
  const [group, setGroup] = useState('all');
  const [order, setOrder] = useState<'views' | 'likes' | 'finished'>('views');
  const filtered = rows.filter(r => group === 'all' || r.item.startsWith(group + ':'))
    .sort((a, b) => b[order] - a[order] || b.likes - a.likes || b.views - a.views);
  return <section className="report-box">
    <div className="report-head">
      <h2>内容排行</h2>
      <select aria-label="排序方式" value={order} onChange={e => setOrder(e.target.value as typeof order)}>
        <option value="views">浏览最多</option><option value="likes">点赞最多</option><option value="finished">到达末尾最多</option>
      </select>
    </div>
    <div className="report-switch">{Object.entries(groups).map(([key, label]) =>
      <button key={key} aria-pressed={key === group} onClick={() => setGroup(key)}>{label}</button>)}</div>
    <div className="report-table">
      <table><thead><tr><th>内容</th><th>浏览</th><th>到达末尾</th><th>点赞</th></tr></thead>
        <tbody>{filtered.map(r => <tr key={r.item}>
          <td><small>{groups[r.item.split(':')[0] as keyof typeof groups]}</small>{titles.get(r.item) ?? r.item}</td>
          <td>{/^(photo|idea):/.test(r.item) ? '—' : r.views}</td>
          <td>{r.views && /^(analysis|deck):/.test(r.item) ? r.finished + ' · ' + rate(r.finished, r.views) : '—'}</td>
          <td>{r.item.startsWith('deck:') ? '—' : r.likes}</td>
        </tr>)}</tbody>
      </table>
    </div>
    {!filtered.length && <p className="report-empty">暂无符合条件的记录</p>}
    <p>文章滚动到底部或企划书显示最后一页时，计为到达末尾。灵感与照片只统计点赞。</p>
  </section>;
}

function Distribution({ heading, values, label }: {
  heading: string; values: Record<string, number>; label: (key: string) => string;
}) {
  const entries = Object.entries(values).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((sum, [, n]) => sum + n, 0);
  return <section className="report-box"><h2>{heading}</h2>
    {!entries.length && <p className="report-empty">暂无访问记录</p>}
    {entries.map(([key, n]) => <div key={key} className="distribution">
      <span>{label(key)}</span><b>{n} · {rate(n, total)}</b><i style={{ width: rate(n, total) }} />
    </div>)}
  </section>;
}

const metrics = { visits: '访问次数', views: '内容浏览', likes: '点赞' };
export function Overview({ report }: { report: Report }) {
  const [metric, setMetric] = useState<keyof typeof metrics>('visits');
  const [focus, setFocus] = useState<number>();
  const { daily, items } = report;
  const sum = (key: keyof typeof metrics) => daily.reduce((s, d) => s + d[key], 0);
  const decks = items.filter(r => r.item.startsWith('deck:'));
  const finished = decks.reduce((s, d) => s + d.finished, 0);
  const opened = decks.reduce((s, d) => s + d.views, 0);
  const max = Math.max(1, ...daily.map(d => d[metric]));
  const point = daily[focus ?? daily.length - 1] ?? daily.at(-1);
  const summary = [
    { title: '访问次数', value: sum('visits'), Icon: MousePointer2 },
    { title: '内容浏览', value: sum('views'), Icon: Eye },
    { title: '点赞', value: sum('likes'), Icon: Heart },
    { title: '企划书末页到达率', value: rate(finished, opened), Icon: BookOpenCheck },
  ];
  return <>
    <div className="report-head">
      <p>东京时间 · 更新于 {new Date(report.updated).toLocaleString('zh-CN', { timeZone: 'Asia/Tokyo' })}</p>
      {report.traffic?.startsWith('https://dash.cloudflare.com/') &&
        <a href={report.traffic} target="_blank" rel="noreferrer">Cloudflare 详细流量 <ArrowUpRight size={14} /></a>}
    </div>
    <div className="report-stats">{summary.map(({ title, value, Icon }) =>
      <div key={title}><span><Icon size={16} />{title}</span><strong>{value.toLocaleString()}</strong></div>)}</div>
    <section className="report-box">
      <div className="report-head"><h2>每日趋势</h2><div className="report-switch">
        {(Object.keys(metrics) as (keyof typeof metrics)[]).map(k =>
          <button key={k} aria-pressed={metric === k} onClick={() => setMetric(k)}>{metrics[k]}</button>)}
      </div></div>
      {point && <p>{point.day}　{metrics[metric]}　<b>{point[metric]}</b></p>}
      <div className="trend" onMouseLeave={() => setFocus(undefined)} onBlur={() => setFocus(undefined)}>
        {daily.map((d, i) => <button key={d.day} aria-label={d.day + ' ' + metrics[metric] + ' ' + d[metric]}
          onMouseEnter={() => setFocus(i)} onFocus={() => setFocus(i)} onClick={() => setFocus(i)}>
          <i style={{ height: (100 * d[metric] / max) + '%' }} />
        </button>)}
      </div>
      <div className="report-head"><small>{daily[0]?.day}</small><small>{daily.at(-1)?.day}</small></div>
      <p>每个标签页会话计一次访问，每篇内容在同一会话中计一次浏览。点赞仅统计所选期间内新增且尚未撤销的记录。</p>
      <p>{report.first_visit ? '全站访问统计始于 ' + date(report.first_visit) + '，此前仅有内容互动记录。' : '尚未记录到全站访问。'} 无地区信息的访问归入未知。</p>
    </section>
    <div className="report-pair">
      <Distribution heading="访问来源" values={report.sources} label={k => sources[k] ?? k} />
      <Distribution heading="国家与地区" values={report.regions} label={k => k === 'XX' ? '未知' : names.of(k) ?? k} />
    </div>
  </>;
}
