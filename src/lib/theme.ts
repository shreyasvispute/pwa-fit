/**
 * Theme registry — adding a new theme = (1) define CSS vars under
 * `:root[data-theme='your-id']` in src/index.css, (2) add an entry here.
 */

export type ThemeId = 'default' | 'comic';

export type ThemeMeta = {
  id: ThemeId;
  label: string;
  emoji: string;
  /** Color used for the iOS PWA status-bar / theme-color meta. */
  themeColor: string;
};

export const THEMES: ThemeMeta[] = [
  { id: 'default', label: 'Classic', emoji: '🟢', themeColor: '#ffffff' },
  { id: 'comic', label: 'Comic', emoji: '💥', themeColor: '#fff4d6' }
];

const KEY = 'ppl-fit:theme';

export function getStoredTheme(): ThemeId {
  try {
    const v = localStorage.getItem(KEY);
    if (v === 'comic' || v === 'default') return v;
  } catch {
    /* ignore */
  }
  return 'default';
}

export function applyTheme(id: ThemeId): void {
  document.documentElement.setAttribute('data-theme', id);
  const meta = THEMES.find((t) => t.id === id);
  if (meta) {
    const tag = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (tag) tag.setAttribute('content', meta.themeColor);
  }
  try {
    localStorage.setItem(KEY, id);
  } catch {
    /* ignore */
  }
}

export function nextTheme(current: ThemeId): ThemeId {
  const idx = THEMES.findIndex((t) => t.id === current);
  return THEMES[(idx + 1) % THEMES.length].id;
}
