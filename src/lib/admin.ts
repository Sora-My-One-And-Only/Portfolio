import { apiKey, url } from './reader-config';
import type { Item } from './engagement';

export type Day = { day: string; visits: number; views: number; likes: number };
export type Row = { item: Item; views: number; finished: number; likes: number };
export type Report = {
  updated: string; first_visit: string | null; traffic: string | null;
  daily: Day[]; items: Row[]; sources: Record<string, number>; regions: Record<string, number>;
};
/** うさぎに名乗った訪問者（supabase/guests.sql） */
export type Guest = { id: string; name: string; origin: string; country: string; at: string };
export type Session = { token: string; expires: number };

const pending = 'portfolio-pkce:' + url;
const encode = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes))
  .replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');

async function post(path: string, body: object, token?: string) {
  const headers = new Headers({ apikey: apiKey, 'Content-Type': 'application/json' });
  if (token) headers.set('Authorization', 'Bearer ' + token);
  const response = await fetch(url + path, {
    method: 'POST', headers, body: JSON.stringify(body), referrerPolicy: 'no-referrer',
    cache: 'no-store', redirect: 'error', credentials: 'omit', signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error(String(response.status));
  return response;
}

export async function sendLink(email: string, captchaToken: string) {
  if (!captchaToken) throw new Error('captcha');
  const verifier = encode(crypto.getRandomValues(new Uint8Array(32)));
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  const redirect = new URL(location.pathname, location.origin).href;
  const previous = localStorage.getItem(pending);
  const next = JSON.stringify({ verifier, until: Date.now() + 3600000 });
  localStorage.setItem(pending, next);
  try {
    await post('/auth/v1/otp?redirect_to=' + encodeURIComponent(redirect), {
      email, create_user: false, gotrue_meta_security: { captcha_token: captchaToken },
      code_challenge: encode(new Uint8Array(digest)), code_challenge_method: 's256',
    });
  } catch (error) {
    if (localStorage.getItem(pending) === next) localStorage.setItem(pending, previous ?? '');
    throw error;
  }
}

// メールから別タブで戻るため、検証用の乱数だけを一時保存する。
export async function exchange(code: string): Promise<Session> {
  const saved = localStorage.getItem(pending);
  const { verifier, until } = JSON.parse(saved || '{}');
  if (!verifier || !(until > Date.now())) {
    localStorage.removeItem(pending);
    throw new Error('expired');
  }
  const response = await post('/auth/v1/token?grant_type=pkce', { auth_code: code, code_verifier: verifier });
  const { access_token, expires_in } = await response.json();
  if (!access_token || !(expires_in > 0)) throw new Error('invalid');
  if (localStorage.getItem(pending) === saved) localStorage.removeItem(pending);
  return { token: access_token, expires: Date.now() + expires_in * 1000 };
}

export async function getReport(session: Session, days: number): Promise<Report> {
  const response = await post('/rest/v1/rpc/portfolio_dashboard', { p_days: days }, session.token);
  return response.json();
}

export async function getGuests(session: Session, days: number): Promise<Guest[]> {
  const response = await post('/rest/v1/rpc/portfolio_guests', { p_days: days }, session.token);
  return response.json();
}

export function logout(session: Session) {
  void post('/auth/v1/logout?scope=local', {}, session.token).catch(() => {});
}
