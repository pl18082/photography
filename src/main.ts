import './styles/main.css';
import type { GalleryManifest, ThemeMode } from './types/index.ts';
import { FALLBACK_MANIFEST } from './data/fallbackManifest.ts';
import { injectExhibitionJsonLd } from './services/seo.ts';
import { renderHeader } from './components/Header.ts';
import { renderGallery } from './components/Gallery.ts';
import { LightboxController } from './components/Lightbox.ts';

const THEME_KEY = 'fa_theme_mode_v1';

async function loadManifest(): Promise<GalleryManifest> {
  try {
    const res = await fetch('./synced-manifest.json', { cache: 'no-cache' });
    if (res.ok) {
      const data = (await res.json()) as GalleryManifest;
      if (data && Array.isArray(data.plates) && data.plates.length > 0) {
        return data;
      }
    }
  } catch {
    // fallback to embedded exhibition
  }
  return FALLBACK_MANIFEST;
}

class PortfolioApp {
  private root: HTMLElement;
  private theme: ThemeMode = 'nocturne';
  private lightbox = new LightboxController();
  private manifest: GalleryManifest | null = null;
  private deepLinkHandled = false;

  constructor(root: HTMLElement) {
    this.root = root;
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme === 'nocturne' || savedTheme === 'daylight') {
      this.theme = savedTheme;
    }
    this.applyTheme(this.theme);
    void this.init();
  }

  private async init(): Promise<void> {
    this.manifest = await loadManifest();
    this.render();
  }

  private applyTheme(theme: ThemeMode): void {
    this.theme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }

  private toggleTheme = (): void => {
    this.applyTheme(this.theme === 'daylight' ? 'nocturne' : 'daylight');
    this.render();
  };

  public render(): void {
    if (!this.manifest) return;
    this.root.replaceChildren();

    this.root.appendChild(
      renderHeader({
        siteTitle: this.manifest.siteTitle,
        subtitle: this.manifest.subtitle,
        theme: this.theme,
        onToggleTheme: this.toggleTheme,
        onHome: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
      })
    );

    injectExhibitionJsonLd(this.manifest);

    const galleryEl = renderGallery(this.manifest, (idx) => {
      if (this.manifest) {
        this.lightbox.open(this.manifest.plates, idx, this.manifest.siteTitle);
      }
    });
    this.root.appendChild(galleryEl);

    if (!this.deepLinkHandled) {
      this.deepLinkHandled = true;
      const plateParam = new URLSearchParams(window.location.search).get('plate') || '';
      if (/^[a-zA-Z0-9_-]{1,64}$/.test(plateParam)) {
        const idx = this.manifest.plates.findIndex(
          (p) => String(p.plateNumber) === plateParam || p.id === plateParam
        );
        if (idx >= 0) {
          this.lightbox.open(this.manifest.plates, idx, this.manifest.siteTitle);
        }
      }
    }
  }
}

const appRoot = document.getElementById('app');
if (appRoot) {
  new PortfolioApp(appRoot);
}
