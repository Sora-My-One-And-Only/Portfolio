import { useEffect, useRef, useState } from 'react';

type Turnstile = {
  render: (node: HTMLElement, options: {
    sitekey: string; theme: 'light'; size: 'flexible'; action: string;
    callback: (token: string) => void;
    'expired-callback': () => void;
    'error-callback': () => void;
  }) => string;
  remove: (id: string) => void;
};
let pending: Promise<Turnstile> | undefined;

function loadWidget() {
  if (!pending) {
    pending = new Promise<Turnstile>((resolve, reject) => {
      const script = document.createElement('script');
      const timeout = setTimeout(() => reject(new Error('timeout')), 15000);
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.onload = () => {
        clearTimeout(timeout);
        const api = (window as Window & { turnstile?: Turnstile }).turnstile;
        if (api) resolve(api);
        else reject(new Error('missing'));
      };
      script.onerror = () => { clearTimeout(timeout); reject(new Error('offline')); };
      document.head.appendChild(script);
    });
  }
  return pending;
}

export function LoginChallenge({ onToken }: { onToken: (token: string) => void }) {
  const node = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let active = true;
    let remove: (() => void) | undefined;
    const fail = () => {
      if (active) { onToken(''); setError(true); }
    };
    void loadWidget().then(api => {
      if (!active || !node.current) return;
      const id = api.render(node.current, {
        sitekey: import.meta.env.VITE_TURNSTILE_SITE_KEY, theme: 'light', size: 'flexible', action: 'portfolio_login',
        callback: token => { if (active) { onToken(token); setError(false); } },
        'expired-callback': () => { if (active) onToken(''); },
        'error-callback': fail,
      });
      remove = () => api.remove(id);
    }).catch(fail);
    return () => { active = false; remove?.(); };
  }, [onToken]);
  return <div className="mb-4">
    <div ref={node} className="min-h-[65px]" />
    {error && <p role="alert">验证服务加载失败，请检查网络或拦截设置后刷新页面。</p>}
  </div>;
}
