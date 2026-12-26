import type { GalleryManifest, PhotoPlate } from '../types/index.ts';
import { sanitizeString, toRoman } from '../utils/dom.ts';

/**
 * Escapes `<`, `>`, and `&` to prevent `</script>` breakout XSS inside
 * `<script type="application/ld+json">` blocks.
 */
function serializeSafeJsonLd(obj: unknown): string {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}

export function buildSemanticAltText(plate: PhotoPlate, artistName: string): string {
  const roman = toRoman(plate.plateNumber);
  const title = sanitizeString(plate.title, 200) || `Untitled ${roman}`;
  const parts = [`Plate ${roman} — "${title}", fine art photograph by ${sanitizeString(artistName, 120)}`];
  const gear = [plate.exif.camera, plate.exif.lens].filter(Boolean).join(', ');
  if (gear) parts.push(`captured with ${gear}`);
  if (plate.exif.capturedAt) parts.push(`(${plate.exif.capturedAt.slice(0, 4)})`);
  return `${parts.join(' ')}.`;
}

export function injectExhibitionJsonLd(manifest: GalleryManifest): void {
  const existing = document.getElementById('fa-jsonld');
  if (existing) existing.remove();

  const origin = window.location.origin;
  const artistName = sanitizeString(manifest.siteTitle, 120) || 'Peter Lewis';

  const works = manifest.plates.map((plate) => ({
    '@type': 'VisualArtwork',
    name: sanitizeString(plate.title, 200) || `Plate ${toRoman(plate.plateNumber)}`,
    description: sanitizeString(plate.caption, 500) || buildSemanticAltText(plate, artistName),
    artform: 'Photograph',
    artMedium: 'Archival Pigment Print',
    url: `${origin}/?plate=${plate.plateNumber}`,
    creator: {
      '@type': 'Person',
      name: artistName,
    },
    image: {
      '@type': 'ImageObject',
      contentUrl: plate.srcLg,
      thumbnailUrl: plate.srcSm,
      width: plate.width,
      height: plate.height,
      creditText: artistName,
      copyrightNotice: `© ${new Date().getFullYear()} ${artistName}. All rights reserved.`,
      license: `${origin}/#inquire`,
      acquireLicensePage: `${origin}/?plate=${plate.plateNumber}#inquire`,
    },
  }));

  const graph = {
    '@context': 'https://schema.org',
    '@type': 'ImageGallery',
    name: `${artistName} — ${sanitizeString(manifest.subtitle, 120)}`,
    description: sanitizeString(manifest.artistStatement, 500),
    url: origin,
    author: {
      '@type': 'Person',
      name: artistName,
    },
    hasPart: works,
  };

  const script = document.createElement('script');
  script.id = 'fa-jsonld';
  script.type = 'application/ld+json';
  script.textContent = serializeSafeJsonLd(graph);
  document.head.appendChild(script);
}

export function updatePlateUrlAndMeta(plate: PhotoPlate | null, siteTitle: string): void {
  const url = new URL(window.location.href);
  if (plate) {
    url.searchParams.set('plate', String(plate.plateNumber));
    document.title = `Plate ${toRoman(plate.plateNumber)} — ${plate.title || 'Untitled'} | ${siteTitle}`;
  } else {
    url.searchParams.delete('plate');
    document.title = `${siteTitle} — Selected Works`;
  }
  window.history.replaceState(null, '', url.pathname + url.search + url.hash);
}
