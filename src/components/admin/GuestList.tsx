import type { Guest } from '../../lib/admin';

const names = new Intl.DisplayNames('zh-CN', { type: 'region' });
const time = (iso: string) => new Date(iso).toLocaleString('zh-CN', { timeZone: 'Asia/Tokyo', dateStyle: 'medium', timeStyle: 'short' });

/** うさぎに名乗った人の一覧。guests が無いのは、読み込めなかったとき */
export function GuestList({ guests }: { guests?: Guest[] }) {
  return <section className="report-box">
    <div className="report-head"><h2>来访者</h2>{guests && <span>{guests.length} 人</span>}</div>
    {!guests && <p role="alert">读取不到来访记录。请确认已在 Supabase 的 SQL Editor 中执行过 guests.sql，再点击刷新。</p>}
    {guests && !guests.length && <p className="report-empty">这段时间还没有人留下名字</p>}
    {guests && guests.length > 0 && <div className="report-table">
      <table><thead><tr><th>名字</th><th>公司或学校</th><th>地区</th><th>时间</th></tr></thead>
        <tbody>{guests.map(g => <tr key={g.id}>
          <td>{g.name || '（没有说）'}</td>
          <td>{g.origin || '（没有说）'}</td>
          <td>{g.country === 'XX' ? '未知' : names.of(g.country) ?? g.country}</td>
          <td>{time(g.at)}</td>
        </tr>)}</tbody>
      </table>
    </div>}
    <p>名字和公司由访客自己填写，无法核实真假。只显示愿意留下信息的人，记录保存一年后自动删除。</p>
  </section>;
}
