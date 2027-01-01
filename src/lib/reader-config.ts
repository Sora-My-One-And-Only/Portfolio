import { previewEntry } from './preview-entry';

export const localPreview = import.meta.env.MODE === 'offline' ||
  (import.meta.env.DEV && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname));

export const url = import.meta.env.VITE_SUPABASE_URL?.replace(/\/$/, '');
export const apiKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const connected = !previewEntry && import.meta.env.MODE !== 'development' && Boolean(/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url) && apiKey?.startsWith('sb_publishable_'));
