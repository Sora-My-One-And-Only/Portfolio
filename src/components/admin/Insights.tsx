import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, LockKeyhole, Mail, LogOut, RefreshCw } from 'lucide-react';
import { connected } from '../../lib/reader-config';
import { localStats } from '../../lib/engagement';
import { sendLink, exchange, getGuests, getReport, logout, type Guest, type Report, type Session } from '../../lib/admin';
import { titles } from '../../content/reader-titles';
import { Ranking, Overview } from './ReaderReport';
import { GuestList } from './GuestList';
import { LoginChallenge } from './LoginChallenge';
import { StudioMark } from '../common/StudioMark';

const home = location.protocol === 'file:' ? './index.html#lang=zh' : '?lang=zh';
const invalid = '链接已过期或无法验证。请用申请登录的浏览器打开最新邮件中的链接。';

function Login({ error, checking }: { error: string; checking: boolean }) {
  const [token, setToken] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [message, setMessage] = useState(error);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [cooldown, setCooldown] = useState(false);
  useEffect(() => {
    if (!cooldown) return;
    const timer = setTimeout(() => setCooldown(false), 60000);
    return () => clearTimeout(timer);
  }, [cooldown]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending || cooldown || !token) return;
    const email = String(new FormData(event.currentTarget).get('email')).trim();
    setSending(true);
    setMessage('');
    try {
      await sendLink(email, token);
      setSent(true);
      setCooldown(true);
    } catch (e) {
      setMessage(e instanceof Error && e.message === '429' ? '邮件发送次数已达上限，请稍后再试。' :
        '发送失败，请检查邮箱、网络和浏览器存储权限。');
    } finally {
      setToken('');
      setAttempt(n => n + 1);
      setSending(false);
    }
  }
  return <main className="studio login-page">
    <div className="login-cover" style={{ backgroundImage: 'linear-gradient(180deg,#0b262f55,transparent 45%,#071f2ba8),url(' + import.meta.env.BASE_URL + 'interests/mountain/fuji-sunrise.webp)' }}>
      <div className="studio-brand"><StudioMark className="size-11" /> Sora</div>
      <p className="studio-label">PORTFOLIO &nbsp; / &nbsp; READER INSIGHTS</p>
    </div>
    <section className="login-panel">
      <a href={home}><ArrowLeft size={16} /> 返回作品集</a>
      <div className="login-form">
        <span className="studio-label"><LockKeyhole size={14} /> PRIVATE ACCESS</span>
        <h1>作品集管理后台</h1>
        {checking ? <p role="status">正在验证登录链接…</p> : <>
          <p>仅限管理员查看访问量、阅读进度和点赞统计。</p>
          <form onSubmit={submit}>
            <label htmlFor="admin-email">管理员邮箱</label>
            <div className="email-field"><Mail size={18} /><input id="admin-email" type="email" name="email"
              autoComplete="email" required placeholder="name@example.com" onChange={() => setSent(false)} /></div>
            {import.meta.env.VITE_TURNSTILE_SITE_KEY
              ? !cooldown && <LoginChallenge key={attempt} onToken={setToken} />
              : <p role="alert">此版本未配置登录验证，请使用线上管理后台。</p>}
            <button disabled={sending || cooldown || !token} className="login-submit">
              {sending ? '正在发送…' : cooldown ? '请稍候再发送' : sent ? '重新发送' : '发送登录链接'}<ArrowRight size={18} />
            </button>
          </form>
          {message ? <p role="alert">{message}</p> : <p role="status">{sent ? '请查收邮件，在当前浏览器中打开最新的登录链接。' : '请在同一浏览器中打开邮件里的链接。刷新或关闭后台页面后需重新登录。'}</p>}
        </>}
      </div>
    </section>
  </main>;
}

type Props = { code?: string | null; failed?: boolean; offline?: boolean };

export default function Insights({ code, failed, offline = !connected }: Props) {
  const [session, setSession] = useState<Session>();
  const [report, setReport] = useState<Report>();
  const [guests, setGuests] = useState<Guest[]>();
  const [days, setDays] = useState(30);
  const [version, setVersion] = useState(0);
  const [error, setError] = useState(failed ? invalid : '');
  const [checking, setChecking] = useState(Boolean(code));
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!code || offline) return;
    void exchange(code).then(setSession).catch(() => setError(invalid)).finally(() => setChecking(false));
  }, [code, offline]);

  function lock(message: string) {
    setSession(undefined);
    setReport(undefined);
    setGuests(undefined);
    setError(message);
    setBusy(false);
  }
  useEffect(() => {
    if (!session) return;
    const expire = () => {
      if (Date.now() >= session.expires) lock('登录已过期，请重新登录。');
    };
    const timer = setTimeout(expire, Math.max(0, session.expires - Date.now()) + 50);
    document.addEventListener('visibilitychange', expire);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', expire);
    };
  }, [session]);
  useEffect(() => {
    if (!session) return;
    let current = true;
    setBusy(true);
    setError('');
    // 来訪者の表をまだ用意していなくても、ほかの集計は見られるようにする。
    void Promise.all([getReport(session, days), getGuests(session, days).catch(() => undefined)]).then(([result, list]) => {
      if (!current) return;
      setReport(result);
      setGuests(list);
    }).catch(e => {
      if (!current) return;
      if (e.message === '401' || e.message === '403') {
        logout(session);
        lock('当前账号无访问权限或登录已过期。');
      } else setError('无法读取统计，请检查网络后点击刷新。');
    }).finally(() => { if (current) setBusy(false); });
    return () => { current = false; };
  }, [session, days, version]);

  if (!offline && !session) return <Login key={error} error={error} checking={checking} />;
  return <main className="studio report-page">
    <div className="report-wrap">
      <header>
        <a className="studio-brand" href={home} aria-label="返回作品集"><StudioMark className="size-9" /> Sora</a>
        <button disabled={busy} onClick={() => setVersion(v => v + 1)}><RefreshCw size={15} />刷新</button>
        {session && <button onClick={() => { logout(session); lock(''); }}><LogOut size={15} />退出</button>}
      </header>
      <div className="report-head">
        <div><span className="studio-label">READER INSIGHTS</span><h1>{offline ? '本机预览统计' : '访问概览'}</h1></div>
        {!offline && <div className="report-switch">{[7, 30, 90].map(n =>
          <button key={n} aria-pressed={days === n} disabled={busy} onClick={() => { if (days !== n) { setReport(undefined); setDays(n); } }}>近 {n} 天</button>)}</div>}
      </div>
      {busy && <p role="status">正在更新统计…</p>}
      {error && <p role="alert">{error}</p>}
      {offline && <><p>仅显示当前浏览器的数据。</p>
        <Ranking rows={localStats([...titles.keys()]).map(r => ({ ...r, likes: r.like }))} /></>}
      {report && <><GuestList guests={guests} /><Overview report={report} /><Ranking rows={report.items} /></>}
    </div>
  </main>;
}
