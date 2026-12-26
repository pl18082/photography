#!/usr/bin/env node
/**
 * Automated Lightroom CC Shared Album Sync
 * Fetches a public lightroom.adobe.com/shares/... or adobe.ly/... album,
 * extracts 640/1280/2048 CDN renditions & EXIF, and writes public/synced-manifest.json
 * for zero-cost static GitHub Pages deployments.
 *
 * Usage: LIGHTROOM_SHARE_URL="https://lightroom.adobe.com/shares/..." node scripts/sync-lightroom.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ALLOWED_ADOBE_HOST_RE = /^([a-z0-9-]+\.)*(adobe\.com|adobe\.io|adobe\.ly|ftcdn\.net)$/i;
const ALLOWED_CDN_RE = /^https:\/\/([a-z0-9-]+\.)*(adobe\.com|adobe\.io|ftcdn\.net)\//i;

const shareUrl = (process.env.LIGHTROOM_SHARE_URL || process.argv[2] || '').trim();
if (!shareUrl) {
  console.log('ℹ️  LIGHTROOM_SHARE_URL not set; skipping automated Lightroom sync.');
  process.exit(0);
}

const onlyPicked = process.env.LIGHTROOM_ONLY_PICKED === 'true';

function assertSafeAdobeUrl(raw) {
  const u = new URL(raw);
  if (u.protocol !== 'https:' || !ALLOWED_ADOBE_HOST_RE.test(u.hostname)) {
    throw new Error(`Blocked non-Adobe URL: ${u.hostname}`);
  }
  return u.toString();
}

function stripXssi(text) {
  return text.replace(/^\s*while\s*\(\s*1\s*\)\s*\{\s*\}\s*/, '');
}

function formatRational(val, suffix = '') {
  if (Array.isArray(val) && val.length === 2 && typeof val[0] === 'number' && typeof val[1] === 'number' && val[1] !== 0) {
    const [n, d] = val;
    if (suffix === 's' && n < d) return `1/${Math.round(d / n)}s`;
    const r = n / d;
    return `${Number.isInteger(r) ? r : r.toFixed(1)}${suffix}`;
  }
  if (typeof val === 'number') return `${val}${suffix}`;
  if (typeof val === 'string') return val.trim().slice(0, 40);
  return '';
}

function resolveHref(base, href) {
  if (!href) return '';
  if (href.startsWith('https://')) return href;
  try {
    return new URL(href, base || 'https://lightroom.adobe.com/').toString();
  } catch {
    return '';
  }
}

async function run() {
  const safeShareUrl = assertSafeAdobeUrl(shareUrl);
  console.log(`🔄 Fetching Lightroom CC shared album: ${safeShareUrl}`);

  const pageRes = await fetch(safeShareUrl, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
      Accept: 'text/html,application/json,*/*',
    },
    redirect: 'follow',
  });
  assertSafeAdobeUrl(pageRes.url);
  const pageText = await pageRes.text();

  let payloadObj = null;
  const apiMatch = pageText.match(/https:\/\/lightroom\.adobe\.com\/v2\/spaces\/[a-zA-Z0-9_-]+\/albums\/[a-zA-Z0-9_-]+/);
  if (apiMatch) {
    const assetsUrl = `${apiMatch[0]}/assets?embed=asset;user&order_after=-&limit=500`;
    const assetsRes = await fetch(assertSafeAdobeUrl(assetsUrl), {
      headers: { Accept: 'application/json' },
    });
    if (!assetsRes.ok) {
      throw new Error(`Lightroom Spacecat API returned HTTP ${assetsRes.status}`);
    }
    payloadObj = JSON.parse(stripXssi(await assetsRes.text()));
  } else {
    const attrMatch =
      pageText.match(/window\.AlbumAttributes\s*=\s*(\{[\s\S]*?\});/) ||
      pageText.match(/__INITIAL_STATE__\s*=\s*(\{[\s\S]*?\});/);
    if (!attrMatch) {
      throw new Error('Could not locate Lightroom album payload in shared page.');
    }
    payloadObj = JSON.parse(stripXssi(attrMatch[1]));
  }

  const baseUrl = typeof payloadObj.base === 'string' ? payloadObj.base : 'https://lightroom.adobe.com/';
  const resources = Array.isArray(payloadObj.resources)
    ? payloadObj.resources
    : Array.isArray(payloadObj.assets)
      ? payloadObj.assets
      : [];

  const plates = [];
  for (let i = 0; i < resources.length; i++) {
    const item = resources[i];
    const asset = item.asset || item;
    const payload = asset.payload || {};
    const reviewFlag = item.payload?.flag || payload.flag || payload.review?.flag;
    if (reviewFlag === 'reject') continue;
    if (onlyPicked && reviewFlag !== 'pick') continue;

    const links = asset.links || {};
    const develop = payload.develop || {};
    const xmp = payload.xmp || {};
    const dc = xmp.dc || {};
    const exifRaw = xmp.exif || {};

    const src2048 = resolveHref(baseUrl, links['/rels/rendition_type/2048']?.href);
    const src1280 = resolveHref(baseUrl, links['/rels/rendition_type/1280']?.href) || src2048;
    const src640 = resolveHref(baseUrl, links['/rels/rendition_type/640']?.href) || src1280;

    if (!ALLOWED_CDN_RE.test(src1280) || !ALLOWED_CDN_RE.test(src2048)) continue;

    const width = Number(develop.croppedWidth) || 1600;
    const height = Number(develop.croppedHeight) || 1200;
    const make = String(exifRaw.Make || '').trim().slice(0, 40);
    const model = String(exifRaw.Model || '').trim().slice(0, 60);
    const camera = model.toLowerCase().startsWith(make.toLowerCase()) ? model : [make, model].filter(Boolean).join(' ');

    plates.push({
      id: String(asset.id || `lr-${i + 1}`).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64),
      title: String(dc.title?.['x-default'] || dc.title || `Plate ${plates.length + 1}`).slice(0, 200),
      caption: String(dc.description?.['x-default'] || dc.description || '').slice(0, 2000),
      plateNumber: plates.length + 1,
      order: plates.length,
      visible: true,
      width,
      height,
      aspectRatio: Number((width / height).toFixed(4)),
      srcSm: src640,
      srcMd: src1280,
      srcLg: src2048,
      layout: 'solo',
      exif: {
        ...(camera ? { camera } : {}),
        ...(exifRaw.LensModel || exifRaw.Lens ? { lens: String(exifRaw.LensModel || exifRaw.Lens).slice(0, 100) } : {}),
        ...(formatRational(exifRaw.FocalLength, 'mm') ? { focalLength: formatRational(exifRaw.FocalLength, 'mm') } : {}),
        ...(formatRational(exifRaw.FNumber) ? { aperture: `f/${formatRational(exifRaw.FNumber).replace(/^f\//, '')}` } : {}),
        ...(formatRational(exifRaw.ExposureTime, 's') ? { shutterSpeed: formatRational(exifRaw.ExposureTime, 's') } : {}),
        ...(exifRaw.ISOSpeedRatings ? { iso: String(Array.isArray(exifRaw.ISOSpeedRatings) ? exifRaw.ISOSpeedRatings[0] : exifRaw.ISOSpeedRatings) } : {}),
        ...(exifRaw.DateTimeOriginal ? { capturedAt: String(exifRaw.DateTimeOriginal).slice(0, 32) } : {}),
      },
    });
  }

  if (plates.length === 0) {
    throw new Error('No valid Lightroom plates found after filtering.');
  }

  const outDir = resolve(process.cwd(), 'public');
  mkdirSync(outDir, { recursive: true });
  const manifest = {
    siteTitle: process.env.SITE_TITLE || 'Peter Lewis',
    subtitle: process.env.SITE_SUBTITLE || 'Selected Works',
    artistStatement:
      process.env.ARTIST_STATEMENT ||
      'Selected Works brings together quiet studies of architectural geometry, coastal stillness, and atmospheric light. Each plate is composed in-camera with minimal intervention, printed on museum-grade cotton rag paper to preserve subtle tonal transitions between shadow and paper white.',
    defaultTheme: 'nocturne',
    lightroomShareUrl: safeShareUrl,
    isClosed: false,
    plates,
    plateCount: plates.length,
    updatedAt: new Date().toISOString(),
  };

  writeFileSync(resolve(outDir, 'synced-manifest.json'), JSON.stringify(manifest, null, 2));
  console.log(`✅ Synced ${plates.length} plates to public/synced-manifest.json`);
}

run().catch((err) => {
  console.error('❌ Lightroom sync failed:', err.message);
  process.exit(1);
});
