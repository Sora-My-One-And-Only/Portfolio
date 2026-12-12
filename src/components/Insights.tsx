import { useState, type FormEvent } from 'react';
import { GAME_ANALYSES } from '../content/game-analysis';
import { PROJECTS_DATA } from '../content/works';
import { IDEAS_NEWEST_FIRST } from '../content/idea-book';
import { INTEREST_DETAILS } from '../content/interest-details';
import { apiKey, connected, localStats, url, type Item, type Stats } from '../lib/engagement';

const titles = new Map<Item, string>();
for (const p of PROJECTS_DATA) {
  titles.set(`work:${p.id}`, p.title.zh);
  if (p.proposalPdf) titles.set(`deck:${p.id}`, p.proposalPdf.title);
}
for (const a of GAME_ANALYSES) titles.set(`analysis:${a.id}`, a.title.zh);
for (const i of IDEAS_NEWEST_FIRST) titles.set(`idea:${i.id}`, i.text.zh);
for (const group of Object.values(INTEREST_DETAILS)) {
  for (const e of group.entries) if (e.image) titles.set(`photo:${e.image}`, e.title.zh);
}
const groups = { all: '全部', work: '作品', deck: '企划书', analysis: '游戏分析', idea: '创意', photo: '照片' };

// 開発用のリンクのみ。ダッシュボード側でログインと権限確認を行う。
const dashboards = import.meta.env.DEV ? [
  ['Supabase · 阅读与互动统计', import.meta.env.VITE_READER_REPORT_URL, 'https://supabase.com/dashboard/'],
  ['Cloudflare · 访问量与来源', import.meta.env.VITE_READER_TRAFFIC_URL, 'https://dash.cloudflare.com/'],
].filter(([, href, origin]) => href?.startsWith(origin)) : [];

// ローカル開発時のみ。所有者の認証情報は永続化せず、集計結果だけを取得する。
async function requestStats(data: FormData): Promise<Stats[]> {
  const headers = { apikey: apiKey, 'Content-Type': 'application/json' };
  const login = await fetch(url + '/auth/v1/token?grant_type=password', {
    method: 'POST', headers, body: JSON.stringify(Object.fromEntries(data)), signal: AbortSignal.timeout(10000),
  });
  if (!login.ok) throw new Error();
  const { access_token } = await login.json();
  const auth = { ...headers, Authorization: 'Bearer ' + access_token };
  try {
    const response = await fetch(url + '/rest/v1/rpc/portfolio_stats', {
      method: 'POST', headers: auth, body: '{}', signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error();
    return await response.json();
  } finally {
    void fetch(url + '/auth/v1/logout?scope=local', { method: 'POST', headers: auth }).catch(() => {});
  }
}

export default function Insights() {
  const [rows, setRows] = useState<Stats[] | null>(() => connected ? null : localStats([...titles.keys()]));
  const [group, setGroup] = useState('all');
  const [status, setStatus] = useState<'busy' | 'error'>();
  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    form.reset();
    setStatus('busy');
    try {
      setRows(await requestStats(data));
      setStatus(undefined);
    } catch { setStatus('error'); }
  }
  const filtered = (rows ?? []).filter(r => group === 'all' || r.item.startsWith(group + ':'));
  return (
    <main lang="zh-CN" className="relative mx-auto max-w-6xl px-5 py-16">
      <a className="text-sm underline" href={location.protocol === 'file:' ? './index.html#lang=zh' : '?lang=zh'}>返回作品集</a>
      <p className="mt-12 mb-2 font-mono text-xs tracking-widest text-[var(--c-accent)]">SORA / READER INSIGHTS</p>
      <h1 className="font-editorial text-3xl font-semibold mb-4">{connected ? '全站阅读与反馈' : '本机互动预览'}</h1>
      {dashboards.length > 0 && (
        <div className="flex flex-wrap gap-3 mb-6">
          {dashboards.map(([label, href]) => (
            <a key={label} className="btn-3d-secondary p-3 text-sm" href={href} target="_blank" rel="noreferrer">{label} ↗</a>
          ))}
        </div>
      )}
      {!rows ? (
        <form onSubmit={login} className="grid gap-4 max-w-sm mt-8">
          <p className="text-sm">站内报表需要单独开通项目管理员账号。请勿输入 Supabase 控制台或数据库密码。</p>
          <label>管理员邮箱<input className="block border p-2 w-full mt-1" type="email" name="email" autoComplete="username" required /></label>
          <label>密码<input className="block border p-2 w-full mt-1" type="password" name="password" autoComplete="current-password" required /></label>
          <button disabled={status === 'busy'} className="btn-3d-primary p-3">{status === 'busy' ? '正在验证…' : '查看统计'}</button>
          {status === 'error' && <p role="alert">无法读取统计，请检查登录信息、管理员权限和数据库连接。</p>}
        </form>
      ) : <>
        {!connected && <p className="text-sm">仅显示此浏览器的开发测试记录，未连接全站数据库。</p>}
        <div className="flex flex-wrap gap-2 my-6">
          {Object.entries(groups).map(([id, title]) => <button key={id} aria-pressed={id === group}
            onClick={() => setGroup(id)} className={`px-3 py-2 text-sm cursor-pointer ${group === id ? 'btn-3d-primary' : 'btn-3d-secondary'}`}>{title}</button>)}
          <button type="button" className="ml-auto text-sm underline" onClick={() => location.reload()}>{connected ? '关闭数据' : '刷新'}</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-sm text-right tabular-nums [&_td]:p-3 [&_th]:p-3">
            <thead className="bg-[var(--c-inset)]"><tr>
              <th className="text-left">内容</th><th>浏览</th><th>到达末尾</th><th>点赞</th><th>有参考价值</th><th>想玩</th><th>想了解更多</th>
            </tr></thead>
            <tbody>{filtered.map(row => <tr key={row.item} className="border-b border-[var(--c-rule)]">
              <td className="text-left max-w-xs"><span className="text-xs block text-[var(--c-accent)]">{groups[row.item.split(':')[0] as keyof typeof groups]}</span>
                {titles.get(row.item) ?? row.item}</td>
              <td>{/^(photo|idea):/.test(row.item) ? '—' : row.views}</td>
              <td>{row.views && /^(analysis|deck):/.test(row.item) ? row.finished + ' · ' + Math.round(100 * row.finished / row.views) + '%' : '—'}</td>
              <td>{row.like}</td><td>{row.helpful}</td><td>{row.play}</td><td>{row.curious}</td>
            </tr>)}</tbody>
          </table>
        </div>
        {!filtered.length && <p className="py-8">暂无记录</p>}
        <p className="mt-6 text-xs leading-relaxed">同一标签页内重复打开只计一次。到达末尾指浏览到文章底部或企划书最后一页，无法判断是否读完全部内容。</p>
      </>}
    </main>
  );
}
