import { IMAGE_CONFIG } from '../config/config.js';

/**
 * Generate a lightweight unique ID without external libraries.
 */
export function generateId(prefix = 'item') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Deterministic order-independent key for a pair of items.
 */
export function getPairKey(idA, idB) {
  return [String(idA), String(idB)].sort().join('__');
}

/**
 * Escape HTML-sensitive characters for safe text formatting (never use dangerouslySetInnerHTML).
 */
export function escapeText(value) {
  if (value == null) return '';
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Compute Levenshtein edit distance between two strings.
 */
export function levenshtein(a, b) {
  const s = String(a || '');
  const t = String(b || '');
  if (s === t) return 0;
  if (!s.length) return t.length;
  if (!t.length) return s.length;

  const prev = new Array(t.length + 1);
  const curr = new Array(t.length + 1);

  for (let j = 0; j <= t.length; j += 1) prev[j] = j;

  for (let i = 1; i <= s.length; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= t.length; j += 1) {
      const cost = s[i - 1] === t[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= t.length; j += 1) prev[j] = curr[j];
  }
  return prev[t.length];
}

/**
 * Normalized Levenshtein similarity in [0, 1].
 */
export function stringSimilarity(a, b) {
  const s = String(a || '').trim();
  const t = String(b || '').trim();
  if (!s && !t) return 1;
  if (!s || !t) return 0;
  const maxLen = Math.max(s.length, t.length);
  return 1 - levenshtein(s, t) / maxLen;
}

/**
 * Today's date as YYYY-MM-DD in local time.
 */
export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Date offset from today by `deltaDays` (negative = past) as YYYY-MM-DD.
 */
export function getRelativeDateISO(deltaDays) {
  const d = new Date();
  d.setDate(d.getDate() + deltaDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Parse a YYYY-MM-DD string into a UTC midnight timestamp (ms) to avoid DST drift.
 */
export function parseISODate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return NaN;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return NaN;
  return Date.UTC(parts[0], parts[1] - 1, parts[2]);
}

/**
 * Whole days from startISO to endISO (positive if end > start).
 */
export function daysBetween(startISO, endISO) {
  const a = parseISODate(startISO);
  const b = parseISODate(endISO);
  if (Number.isNaN(a) || Number.isNaN(b)) return NaN;
  return Math.round((b - a) / 86_400_000);
}

/**
 * Format YYYY-MM-DD into a human-friendly short date (e.g. "12 Dec 2026").
 */
export function formatDate(dateStr) {
  const ms = parseISODate(dateStr);
  if (Number.isNaN(ms)) return dateStr || '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(ms));
}

/**
 * Validate whether a string is a valid phone number (7 to 15 digits).
 */
export function isValidContact(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return false;
  const phoneDigits = trimmed.replace(/[^\d]/g, '');
  const phoneRegex = /^[+]?[\d\s\-()]{7,20}$/;
  return phoneRegex.test(trimmed) && phoneDigits.length >= 7 && phoneDigits.length <= 15;
}

/**
 * Determine contact href (mailto: or tel:) if valid.
 */
export function getContactHref(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return null;
  if (trimmed.includes('@')) return `mailto:${trimmed}`;
  const digits = trimmed.replace(/[^\d+]/g, '');
  if (digits.length >= 7) return `tel:${digits}`;
  return null;
}

/**
 * Validate an uploaded image file for type and max size before compression.
 */
export function validateImageFile(file) {
  if (!file) return { valid: true, error: '' };
  if (!IMAGE_CONFIG.acceptedTypes.includes(file.type)) {
    return { valid: false, error: 'Please upload a JPEG, PNG, WebP, or GIF image.' };
  }
  if (file.size > IMAGE_CONFIG.maxUploadBytes) {
    const mb = (IMAGE_CONFIG.maxUploadBytes / (1024 * 1024)).toFixed(0);
    return { valid: false, error: `Image must be smaller than ${mb} MB.` };
  }
  return { valid: true, error: '' };
}

/**
 * Resize and compress an image File to JPEG base64 using Canvas.
 * Max width and JPEG quality come from IMAGE_CONFIG.
 */
export function compressImage(file) {
  return new Promise((resolve, reject) => {
    const validation = validateImageFile(file);
    if (!validation.valid) {
      reject(new Error(validation.error));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode the selected image.'));
      img.onload = () => {
        try {
          const scale = img.width > IMAGE_CONFIG.maxWidth ? IMAGE_CONFIG.maxWidth / img.width : 1;
          const width = Math.max(1, Math.round(img.width * scale));
          const height = Math.max(1, Math.round(img.height * scale));

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Canvas compression is unavailable in this browser.'));
            return;
          }

          // White background so transparent PNGs convert cleanly to JPEG
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          const dataUrl = canvas.toDataURL('image/jpeg', IMAGE_CONFIG.jpegQuality);
          resolve(dataUrl);
        } catch (err) {
          reject(err);
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Create a clean minimal SVG placeholder (no emojis) when an item has no photo.
 */
export function createSvgPlaceholder(category, accent = '#F5B301', bg = '#F3F3EE', label = '') {
  const safeLabel = escapeText(label || category || 'No photo');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 480 320">
    <rect width="480" height="320" fill="${bg}"/>
    <rect x="196" y="108" width="88" height="68" rx="8" fill="none" stroke="${accent}" stroke-width="3"/>
    <circle cx="222" cy="132" r="7" fill="${accent}"/>
    <path d="M204 166l24-22 18 16 14-12 16 18" fill="none" stroke="${accent}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="240" y="214" font-family="system-ui, -apple-system, sans-serif" font-size="16" font-weight="600" fill="#5F5F6A" text-anchor="middle">${safeLabel}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
