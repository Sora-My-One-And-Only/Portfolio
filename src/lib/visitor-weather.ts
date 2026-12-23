/** 訪問者のいるあたりの、いまの天気。場所の名前は持たず、画面にも出さない */
export type Sky = 'clear' | 'starry' | 'cloud' | 'fog' | 'rain' | 'snow' | 'thunder' | 'wind';
export interface Weather { sky: Sky; degrees: number }

/** 返事が遅ければ、天気の話をしないだけにする */
const TIMEOUT_MS = 6000;
/** これより強い風は、窓の外の音でわかる（時速 km） */
const STRONG_WIND = 36;

/** 気象の番号（WMO の weather code）から、話に使う天気へ */
export function skyOf(code: number, wind: number, day: boolean): Sky {
  if (code >= 95) return 'thunder';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'snow';
  if (code >= 51) return 'rain';
  if (code >= 45) return 'fog';
  if (wind >= STRONG_WIND) return 'wind';
  if (code >= 2) return 'cloud';
  return day ? 'clear' : 'starry';
}

async function ask(url: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (!response.ok) throw Error(String(response.status));
  return response.json();
}

async function look(): Promise<Weather | null> {
  // 追跡しないでほしいと伝えている人の IP は、ほかのサービスに渡さない。手元で開く版も、外とは通信しない。
  if (navigator.doNotTrack === '1' || import.meta.env.MODE === 'offline') return null;
  try {
    // おおよその場所だけで足りるので、緯度と経度は 0.1 度（10 km ほど）に丸めてから使い、どこにも残さない。
    const place = await ask('https://get.geojs.io/v1/ip/geo.json');
    const [latitude, longitude] = [place.latitude, place.longitude].map(value => Number.parseFloat(value));
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
    const { current } = await ask(`https://api.open-meteo.com/v1/forecast?latitude=${latitude.toFixed(1)}&longitude=${longitude.toFixed(1)}&current=temperature_2m,weather_code,wind_speed_10m,is_day`);
    if (![current?.temperature_2m, current?.weather_code, current?.wind_speed_10m].every(Number.isFinite)) return null;
    return { sky: skyOf(current.weather_code, current.wind_speed_10m, current.is_day === 1), degrees: Math.round(current.temperature_2m) };
  } catch {
    return null;
  }
}

let found: Promise<Weather | null> | undefined;
/** ページを開いている間に、1 回だけ調べる */
export const visitorWeather = () => found ??= look();
