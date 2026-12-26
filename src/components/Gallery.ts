import type { GalleryManifest, PhotoPlate } from '../types/index.ts';
import { el, toRoman } from '../utils/dom.ts';
import { buildSemanticAltText } from '../services/seo.ts';

function renderPlateFigure(
  plate: PhotoPlate,
  index: number,
  siteTitle: string,
  onOpenLightbox: (idx: number) => void
): HTMLElement {
  const isHero = index === 0;
  const img = el('img', {
    className: 'plate-img',
    attrs: {
      src: plate.srcMd,
      srcset: `${plate.srcSm} 640w, ${plate.srcMd} 1280w, ${plate.srcLg} 2048w`,
      sizes: plate.layout === 'diptych' ? '(max-width: 780px) 100vw, 45vw' : '(max-width: 960px) 100vw, 920px',
      alt: buildSemanticAltText(plate, siteTitle),
      loading: isHero ? 'eager' : 'lazy',
      decoding: isHero ? 'sync' : 'async',
      draggable: 'false',
      ...(isHero ? { fetchpriority: 'high' } : {}),
    },
  });

  const aspectBox = el('div', {
    className: 'plate-aspect-box',
    children: [img],
  });

  const frame = el('div', {
    className: 'plate-frame',
    onClick: () => onOpenLightbox(index),
    children: [aspectBox],
  });
  frame.addEventListener('contextmenu', (e) => e.preventDefault());

  const exifSummary = [plate.exif.camera, plate.exif.focalLength, plate.exif.aperture]
    .filter(Boolean)
    .join(' · ');

  return el('figure', {
    className: 'plate-figure',
    attrs: {
      'data-photo-id': plate.id,
      'data-plate-number': String(plate.plateNumber),
    },
    children: [
      frame,
      el('figcaption', {
        className: 'plate-meta',
        children: [
          el('div', {
            className: 'plate-title-group',
            children: [
              el('span', { className: 'plate-numeral', text: `Plate ${toRoman(plate.plateNumber)}` }),
              el('span', { className: 'plate-title', text: plate.title || 'Untitled' }),
            ],
          }),
          exifSummary ? el('span', { className: 'plate-exif-inline', text: exifSummary }) : null,
        ],
      }),
    ],
  });
}

export function renderGallery(
  manifest: GalleryManifest,
  onOpenLightbox: (index: number) => void
): HTMLElement {
  const grid = el('div', { className: 'exhibition-grid' });
  const plates = manifest.plates;

  let i = 0;
  while (i < plates.length) {
    const current = plates[i];
    const next = plates[i + 1];

    if (current.layout === 'diptych' && next && next.layout === 'diptych') {
      grid.appendChild(
        el('div', {
          className: 'diptych-row',
          children: [
            renderPlateFigure(current, i, manifest.siteTitle, onOpenLightbox),
            renderPlateFigure(next, i + 1, manifest.siteTitle, onOpenLightbox),
          ],
        })
      );
      i += 2;
    } else {
      grid.appendChild(renderPlateFigure(current, i, manifest.siteTitle, onOpenLightbox));
      i += 1;
    }
  }

  const colophon = el('section', {
    className: 'colophon-section',
    attrs: { 'aria-label': 'Exhibition Notes & Colophon' },
    children: [
      el('div', { className: 'colophon-heading', text: 'Exhibition Colophon' }),
      el('p', { className: 'colophon-statement', text: manifest.artistStatement }),
    ],
  });

  return el('main', {
    className: 'exhibition-main',
    children: [grid, colophon],
  });
}
