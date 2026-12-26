import type { GalleryManifest } from '../types/index.ts';

/**
 * Generates an inline fine-art SVG data URI placeholder so the local preview
 * works immediately out of the box with zero external dependencies, while
 * demonstrating realistic aspect ratios, tonal studies, and EXIF metadata.
 */
function makeStudySvg(
  bg1: string,
  bg2: string,
  accent: string,
  motif: 'monolith' | 'horizon' | 'arch' | 'waves' | 'stair' | 'mist',
  w: number,
  h: number
): string {
  let shapes = '';
  if (motif === 'monolith') {
    shapes = `
      <rect x="${w * 0.36}" y="${h * 0.18}" width="${w * 0.28}" height="${h * 0.64}" fill="${accent}" opacity="0.88"/>
      <rect x="${w * 0.36}" y="${h * 0.18}" width="${w * 0.08}" height="${h * 0.64}" fill="#ffffff" opacity="0.12"/>
      <line x1="0" y1="${h * 0.82}" x2="${w}" y2="${h * 0.82}" stroke="${accent}" stroke-width="1.5" opacity="0.45"/>
    `;
  } else if (motif === 'horizon') {
    shapes = `
      <rect x="0" y="${h * 0.62}" width="${w}" height="${h * 0.38}" fill="${accent}" opacity="0.72"/>
      <circle cx="${w * 0.72}" cy="${h * 0.36}" r="${Math.min(w, h) * 0.09}" fill="#ffffff" opacity="0.55"/>
      <line x1="0" y1="${h * 0.62}" x2="${w}" y2="${h * 0.62}" stroke="#ffffff" stroke-width="1" opacity="0.25"/>
    `;
  } else if (motif === 'arch') {
    shapes = `
      <path d="M ${w * 0.22} ${h * 0.9} L ${w * 0.22} ${h * 0.42} A ${w * 0.28} ${w * 0.28} 0 0 1 ${w * 0.78} ${h * 0.42} L ${w * 0.78} ${h * 0.9} Z" fill="${accent}" opacity="0.75"/>
      <path d="M ${w * 0.32} ${h * 0.9} L ${w * 0.32} ${h * 0.45} A ${w * 0.18} ${w * 0.18} 0 0 1 ${w * 0.68} ${h * 0.45} L ${w * 0.68} ${h * 0.9} Z" fill="${bg1}" opacity="0.85"/>
    `;
  } else if (motif === 'waves') {
    shapes = `
      <path d="M0 ${h * 0.55} Q ${w * 0.25} ${h * 0.47} ${w * 0.5} ${h * 0.55} T ${w} ${h * 0.55} L ${w} ${h} L 0 ${h} Z" fill="${accent}" opacity="0.5"/>
      <path d="M0 ${h * 0.68} Q ${w * 0.3} ${h * 0.62} ${w * 0.65} ${h * 0.68} T ${w} ${h * 0.66} L ${w} ${h} L 0 ${h} Z" fill="${accent}" opacity="0.82"/>
    `;
  } else if (motif === 'stair') {
    shapes = `
      <polygon points="${w * 0.15},${h * 0.85} ${w * 0.45},${h * 0.2} ${w * 0.85},${h * 0.2} ${w * 0.55},${h * 0.85}" fill="${accent}" opacity="0.7"/>
      <line x1="${w * 0.25}" y1="${h * 0.68}" x2="${w * 0.65}" y2="${h * 0.68}" stroke="#ffffff" stroke-width="2" opacity="0.22"/>
      <line x1="${w * 0.32}" y1="${h * 0.52}" x2="${w * 0.72}" y2="${h * 0.52}" stroke="#ffffff" stroke-width="2" opacity="0.22"/>
      <line x1="${w * 0.39}" y1="${h * 0.36}" x2="${w * 0.79}" y2="${h * 0.36}" stroke="#ffffff" stroke-width="2" opacity="0.22"/>
    `;
  } else {
    shapes = `
      <ellipse cx="${w * 0.5}" cy="${h * 0.52}" rx="${w * 0.42}" ry="${h * 0.16}" fill="#ffffff" opacity="0.16"/>
      <ellipse cx="${w * 0.44}" cy="${h * 0.64}" rx="${w * 0.35}" ry="${h * 0.11}" fill="${accent}" opacity="0.62"/>
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0.8" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#g)"/>
    ${shapes}
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const FALLBACK_MANIFEST: GalleryManifest = {
  siteTitle: 'Peter Lewis',
  subtitle: 'Selected Works',
  artistStatement:
    'Selected Works brings together quiet studies of architectural geometry, coastal stillness, and atmospheric light. Each plate is composed in-camera with minimal intervention, printed on museum-grade cotton rag paper to preserve subtle tonal transitions between shadow and paper white.',
  defaultTheme: 'nocturne',
  lightroomShareUrl: '',
  isClosed: false,
  closedTitle: 'Exhibition Currently Closed',
  closedMessage:
    'Selected Works is currently open for private viewing by invitation only. Please sign in with your invited Google account to enter the gallery.',
  plateCount: 6,
  plates: [
    {
      id: 'plate-01',
      title: 'Silent Monolith, Zurich',
      caption: 'Early morning concrete study along the Limmat.',
      plateNumber: 1,
      order: 0,
      visible: true,
      width: 1600,
      height: 1120,
      aspectRatio: 1600 / 1120,
      srcSm: makeStudySvg('#D9D6CE', '#7C7A72', '#21201D', 'monolith', 800, 560),
      srcMd: makeStudySvg('#D9D6CE', '#7C7A72', '#21201D', 'monolith', 1280, 896),
      srcLg: makeStudySvg('#D9D6CE', '#7C7A72', '#21201D', 'monolith', 1600, 1120),
      series: 'Architectural Stillness',
      layout: 'solo',
      exif: {
        camera: 'Leica M11',
        lens: 'Summilux-M 35mm f/1.4',
        focalLength: '35mm',
        aperture: 'f/8',
        shutterSpeed: '1/250s',
        iso: '64',
        capturedAt: '2026-04-12',
      },
    },
    {
      id: 'plate-02',
      title: 'Low Tide Horizon',
      caption: 'Long exposure at dusk across wet sandbars.',
      plateNumber: 2,
      order: 1,
      visible: true,
      width: 1200,
      height: 1500,
      aspectRatio: 1200 / 1500,
      srcSm: makeStudySvg('#CFCBC3', '#8B8E92', '#2E3136', 'horizon', 640, 800),
      srcMd: makeStudySvg('#CFCBC3', '#8B8E92', '#2E3136', 'horizon', 960, 1200),
      srcLg: makeStudySvg('#CFCBC3', '#8B8E92', '#2E3136', 'horizon', 1200, 1500),
      series: 'Littoral Studies',
      layout: 'diptych',
      exif: {
        camera: 'Hasselblad X2D 100C',
        lens: 'XCD 55mm f/2.5V',
        focalLength: '55mm',
        aperture: 'f/11',
        shutterSpeed: '4s',
        iso: '64',
        capturedAt: '2026-05-03',
      },
    },
    {
      id: 'plate-03',
      title: 'Colonnade Shadow IV',
      caption: 'Midday geometric shadow beneath limestone arches.',
      plateNumber: 3,
      order: 2,
      visible: true,
      width: 1200,
      height: 1500,
      aspectRatio: 1200 / 1500,
      srcSm: makeStudySvg('#E3DFD7', '#A59F95', '#1C1A17', 'arch', 640, 800),
      srcMd: makeStudySvg('#E3DFD7', '#A59F95', '#1C1A17', 'arch', 960, 1200),
      srcLg: makeStudySvg('#E3DFD7', '#A59F95', '#1C1A17', 'arch', 1200, 1500),
      series: 'Architectural Stillness',
      layout: 'diptych',
      exif: {
        camera: 'Leica M11',
        lens: 'APO-Summicron 50mm f/2',
        focalLength: '50mm',
        aperture: 'f/5.6',
        shutterSpeed: '1/1000s',
        iso: '64',
        capturedAt: '2026-06-18',
      },
    },
    {
      id: 'plate-04',
      title: 'Nocturne Swell',
      caption: 'Silver-black Atlantic rollers under overcast moonlight.',
      plateNumber: 4,
      order: 3,
      visible: true,
      width: 1680,
      height: 1120,
      aspectRatio: 1680 / 1120,
      srcSm: makeStudySvg('#2E3033', '#151618', '#0A0A0B', 'waves', 840, 560),
      srcMd: makeStudySvg('#2E3033', '#151618', '#0A0A0B', 'waves', 1280, 853),
      srcLg: makeStudySvg('#2E3033', '#151618', '#0A0A0B', 'waves', 1680, 1120),
      series: 'Littoral Studies',
      layout: 'solo',
      exif: {
        camera: 'Hasselblad X2D 100C',
        lens: 'XCD 90mm f/2.5V',
        focalLength: '90mm',
        aperture: 'f/4',
        shutterSpeed: '1/15s',
        iso: '400',
        capturedAt: '2026-07-22',
      },
    },
    {
      id: 'plate-05',
      title: 'Ascent in Concrete',
      caption: 'Diagonal stairwell study in raw brutalist plaster.',
      plateNumber: 5,
      order: 4,
      visible: true,
      width: 1200,
      height: 1500,
      aspectRatio: 1200 / 1500,
      srcSm: makeStudySvg('#4A4844', '#262523', '#141413', 'stair', 640, 800),
      srcMd: makeStudySvg('#4A4844', '#262523', '#141413', 'stair', 960, 1200),
      srcLg: makeStudySvg('#4A4844', '#262523', '#141413', 'stair', 1200, 1500),
      series: 'Architectural Stillness',
      layout: 'solo',
      exif: {
        camera: 'Leica Q3',
        lens: 'Summilux 28mm f/1.7',
        focalLength: '28mm',
        aperture: 'f/8',
        shutterSpeed: '1/125s',
        iso: '100',
        capturedAt: '2026-08-09',
      },
    },
    {
      id: 'plate-06',
      title: 'Alpine Mist, Engadin',
      caption: 'Closing meditation on stillness and dissolving mountain light.',
      plateNumber: 6,
      order: 5,
      visible: true,
      width: 1680,
      height: 1120,
      aspectRatio: 1680 / 1120,
      srcSm: makeStudySvg('#EAE7E0', '#BDBAB2', '#52514C', 'mist', 840, 560),
      srcMd: makeStudySvg('#EAE7E0', '#BDBAB2', '#52514C', 'mist', 1280, 853),
      srcLg: makeStudySvg('#EAE7E0', '#BDBAB2', '#52514C', 'mist', 1680, 1120),
      series: 'Littoral Studies',
      layout: 'solo',
      exif: {
        camera: 'Hasselblad X2D 100C',
        lens: 'XCD 55mm f/2.5V',
        focalLength: '55mm',
        aperture: 'f/11',
        shutterSpeed: '1/60s',
        iso: '64',
        capturedAt: '2026-09-14',
      },
    },
  ],
};
