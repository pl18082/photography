import type { ThemeMode } from '../types/index.ts';
import { el } from '../utils/dom.ts';

export function renderHeader(params: {
  siteTitle: string;
  subtitle: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onHome: () => void;
}): HTMLElement {
  const { siteTitle, subtitle, theme, onToggleTheme, onHome } = params;

  return el('header', {
    className: 'site-header',
    children: [
      el('div', {
        className: 'brand-wrap',
        children: [
          el('h1', {
            className: 'brand-title',
            text: siteTitle || 'Peter Lewis',
            onClick: onHome,
          }),
          el('p', {
            className: 'brand-subtitle',
            text: subtitle || 'Selected Works',
          }),
        ],
      }),
      el('nav', {
        className: 'header-actions',
        attrs: { 'aria-label': 'Gallery Navigation' },
        children: [
          el('button', {
            className: 'btn-ghost',
            text: theme === 'daylight' ? 'Darkroom' : 'Daylight',
            attrs: { type: 'button', 'aria-label': 'Toggle gallery lighting theme' },
            onClick: onToggleTheme,
          }),
        ],
      }),
    ],
  });
}
