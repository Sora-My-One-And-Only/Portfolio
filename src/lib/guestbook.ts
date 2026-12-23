import type { Visitor } from './omote-visitor';
import { apiKey, connected, url } from './reader-config';
import { read, write } from './reader-storage';

const TOKEN = 'guest-token';

/** 名乗ってもらった内容が、サイトの作者に届くか（開発中と手元用の版では、どこにも送らない） */
export const guestbookOpen = connected;

/**
 * うさぎに名乗った名前と会社名を、管理画面で見られるように記録する（supabase/guests.sql）。
 * 名前のあとに会社名も教えてもらうと、同じ記録に書き足す。誰も名乗っていない状態を渡すと、次からは別の人として記録する。
 */
export async function signGuestbook({ name, from }: Visitor) {
  if (!connected) return false;
  if (!name && !from) {
    write(TOKEN, '');
    return false;
  }
  const token = read(TOKEN) || crypto.randomUUID();
  write(TOKEN, token);
  try {
    const response = await fetch(url + '/rest/v1/rpc/portfolio_guest', {
      method: 'POST', headers: { apikey: apiKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_token: token, p_name: name, p_origin: from }),
      referrerPolicy: 'no-referrer', keepalive: true, signal: AbortSignal.timeout(5500),
    });
    return response.ok;
  } catch {
    // 届かなくても、うさぎとの話は続ける。
    return false;
  }
}
