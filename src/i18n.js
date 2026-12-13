import { content } from '../content.js';

const STORAGE_KEY = 'aw-lang';

export function readStoredLang() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'en' || value === 'zh' ? value : null;
  } catch {
    return null;
  }
}

export function persistLang(lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* private mode / file:// — degrade to in-memory only */
  }
}

export function detectLang() {
  const stored = readStoredLang();
  if (stored) return stored;
  const nav = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
  return nav.startsWith('zh') ? 'zh' : 'en';
}

export function dict(lang) {
  return content[lang];
}

export function byPath(obj, path) {
  return path.split('.').reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
}
