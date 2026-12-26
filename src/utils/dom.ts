/**
 * Safe DOM creation & sanitization utilities.
 * Enforces the security_plan.md mandate: NEVER use innerHTML with untrusted data.
 */

const CONTROL_CHARS_RE = /[\x00-\x08\x0B\x0C\x0E-\x1F]/g;

export function sanitizeString(input: unknown, maxLength = 2000): string {
  if (typeof input !== 'string') return '';
  return input.replace(CONTROL_CHARS_RE, '').trim().slice(0, maxLength);
}

export function isValidVipTag(tag: string): boolean {
  return /^[a-zA-Z0-9_-]{1,64}$/.test(tag);
}

export function isValidEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  return (
    normalized.length >= 5 &&
    normalized.length <= 254 &&
    /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(normalized)
  );
}

export function isAllowedImageUrl(url: string): boolean {
  if (!url || typeof url !== 'string' || url.length > 1000) return false;
  if (/^\/assets\/[a-zA-Z0-9._/-]+$/.test(url)) return true;
  if (url.startsWith('data:image/svg+xml;utf8,')) return true;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return false;
    return /^([a-z0-9-]+\.)*(adobe\.com|adobe\.io|ftcdn\.net|myportfolio\.com)$/i.test(parsed.hostname);
  } catch {
    return false;
  }
}

export function toRoman(num: number): string {
  if (num <= 0 || num >= 4000) return String(num);
  const lookup: Array<[string, number]> = [
    ['M', 1000],
    ['CM', 900],
    ['D', 500],
    ['CD', 400],
    ['C', 100],
    ['XC', 90],
    ['L', 50],
    ['XL', 40],
    ['X', 10],
    ['IX', 9],
    ['V', 5],
    ['IV', 4],
    ['I', 1],
  ];
  let result = '';
  let remaining = Math.floor(num);
  for (const [roman, value] of lookup) {
    while (remaining >= value) {
      result += roman;
      remaining -= value;
    }
  }
  return result;
}

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  options?: {
    className?: string;
    text?: string;
    attrs?: Record<string, string>;
    children?: Array<Node | null | undefined>;
    onClick?: (e: MouseEvent) => void;
  }
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (options?.className) node.className = options.className;
  if (options?.text !== undefined) node.textContent = options.text;
  if (options?.attrs) {
    for (const [k, v] of Object.entries(options.attrs)) {
      node.setAttribute(k, v);
    }
  }
  if (options?.onClick) {
    const handler = options.onClick;
    node.addEventListener('click', (e) => handler(e as MouseEvent));
  }
  if (options?.children) {
    for (const child of options.children) {
      if (child) node.appendChild(child);
    }
  }
  return node;
}

export function randomId(prefix: string, length = 24): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let out = `${prefix}_`;
  for (let i = 0; i < length; i++) {
    out += chars[bytes[i] % chars.length];
  }
  return out;
}

export function formatDuration(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`;
  const seconds = ms / 1000;
  if (seconds < 60) return `${seconds.toFixed(1)}s`;
  const mins = Math.floor(seconds / 60);
  const remSec = Math.round(seconds % 60);
  return `${mins}m ${remSec}s`;
}
