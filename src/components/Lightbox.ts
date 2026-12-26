import type { PhotoPlate } from '../types/index.ts';
import { el, toRoman } from '../utils/dom.ts';
import { buildSemanticAltText, updatePlateUrlAndMeta } from '../services/seo.ts';

export class LightboxController {
  private overlay: HTMLElement | null = null;
  private plates: PhotoPlate[] = [];
  private currentIndex = 0;
  private siteTitle = 'Peter Lewis';
  private zoomed = false;
  private showExif = true;

  public open(plates: PhotoPlate[], index: number, siteTitle: string): void {
    this.plates = plates;
    this.currentIndex = Math.max(0, Math.min(plates.length - 1, index));
    this.siteTitle = siteTitle;
    this.zoomed = false;

    const plate = this.plates[this.currentIndex];
    if (!plate) return;

    updatePlateUrlAndMeta(plate, this.siteTitle);
    this.render();
    document.addEventListener('keydown', this.handleKeyDown);
  }

  public close(): void {
    updatePlateUrlAndMeta(null, this.siteTitle);
    document.removeEventListener('keydown', this.handleKeyDown);
    if (this.overlay) {
      this.overlay.remove();
      this.overlay = null;
    }
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape') {
      this.close();
    } else if (e.key === 'ArrowRight') {
      this.step(1);
    } else if (e.key === 'ArrowLeft') {
      this.step(-1);
    }
  };

  private step(delta: number): void {
    if (this.plates.length === 0) return;
    this.currentIndex = (this.currentIndex + delta + this.plates.length) % this.plates.length;
    this.zoomed = false;
    const plate = this.plates[this.currentIndex];
    updatePlateUrlAndMeta(plate, this.siteTitle);
    this.render();
  }

  private render(): void {
    const plate = this.plates[this.currentIndex];
    if (!plate) return;

    if (this.overlay) this.overlay.remove();

    const img = el('img', {
      className: `lightbox-img${this.zoomed ? ' zoomed' : ''}`,
      attrs: {
        src: plate.srcLg,
        alt: buildSemanticAltText(plate, this.siteTitle),
        draggable: 'false',
      },
      onClick: () => {
        this.zoomed = !this.zoomed;
        img.classList.toggle('zoomed', this.zoomed);
      },
    });
    img.addEventListener('contextmenu', (e) => e.preventDefault());

    const exifText = [
      plate.exif.camera,
      plate.exif.lens,
      plate.exif.focalLength,
      plate.exif.aperture,
      plate.exif.shutterSpeed,
      plate.exif.iso ? `ISO ${plate.exif.iso}` : '',
    ]
      .filter(Boolean)
      .join(' · ');

    const copyBtn = el('button', {
      className: 'lightbox-btn',
      text: 'Copy Link',
      attrs: { type: 'button' },
      onClick: async () => {
        try {
          await navigator.clipboard.writeText(window.location.href);
          copyBtn.textContent = 'Copied';
          setTimeout(() => (copyBtn.textContent = 'Copy Link'), 1500);
        } catch {
          // ignore
        }
      },
    });

    this.overlay = el('div', {
      className: 'lightbox-backdrop',
      attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-label': `Plate ${toRoman(plate.plateNumber)}` },
      children: [
        el('div', {
          className: 'lightbox-topbar',
          children: [
            el('span', {
              className: 'plate-numeral',
              text: `Plate ${toRoman(plate.plateNumber)} of ${toRoman(this.plates.length)}`,
              attrs: { style: 'color: #a7a39a;' },
            }),
            el('div', {
              className: 'lightbox-controls',
              children: [
                el('button', {
                  className: 'lightbox-btn',
                  text: '← Prev',
                  attrs: { type: 'button' },
                  onClick: () => this.step(-1),
                }),
                el('button', {
                  className: 'lightbox-btn',
                  text: 'Next →',
                  attrs: { type: 'button' },
                  onClick: () => this.step(1),
                }),
                el('button', {
                  className: 'lightbox-btn',
                  text: this.zoomed ? '1× Fit' : '2.15× Loupe',
                  attrs: { type: 'button' },
                  onClick: () => {
                    this.zoomed = !this.zoomed;
                    this.render();
                  },
                }),
                copyBtn,
                el('button', {
                  className: 'lightbox-btn',
                  text: 'Close ✕',
                  attrs: { type: 'button' },
                  onClick: () => this.close(),
                }),
              ],
            }),
          ],
        }),
        el('div', {
          className: 'lightbox-stage',
          children: [img],
        }),
        el('div', {
          className: 'lightbox-footer',
          children: [
            el('div', {
              children: [
                el('h2', { className: 'lightbox-caption-title', text: plate.title }),
                el('p', {
                  className: 'lightbox-caption-sub',
                  text: [plate.caption, this.showExif && exifText ? exifText : ''].filter(Boolean).join(' — '),
                }),
              ],
            }),
            el('div', {
              className: 'lightbox-controls',
              children: [
                el('button', {
                  className: 'lightbox-btn',
                  text: this.showExif ? 'Hide EXIF' : 'Show EXIF',
                  attrs: { type: 'button' },
                  onClick: () => {
                    this.showExif = !this.showExif;
                    this.render();
                  },
                }),
              ],
            }),
          ],
        }),
      ],
    });

    document.body.appendChild(this.overlay);
  }
}
