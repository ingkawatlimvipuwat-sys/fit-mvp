/** Shopper-facing failure. `unavailable` is the out-of-credits (and not-configured) case. */
export class TryOnError extends Error {
  constructor(readonly code: 'unavailable' | 'failed') {
    super(code);
    this.name = 'TryOnError';
  }
}

export const OPENART_API_BASE_DEFAULT = 'https://openart.ai/suite';
export const OPENART_MODEL_DEFAULT = 'nano-banana-2';

export const TRYON_PROMPT =
  'The first image is a person. The second image is a garment. Show that person wearing the garment. Keep the person\'s face, body, and pose. Keep the garment\'s colour, pattern, and design. Photorealistic.';

const CREDIT_TEXT = /\bcredits?\b|quota|payment required|insufficient[_\s-]*fund/i;
const ID_TEXT = /^[A-Za-z0-9_-]{6,80}$/;
const PENDING = new Set(['queued', 'pending', 'processing', 'running', 'generating', 'submitted', 'in_progress']);
const FAILED = new Set(['failed', 'error', 'cancelled', 'canceled']);
const READY = new Set(['completed', 'succeeded', 'success', 'done']);

type Json = Record<string, unknown>;

function isObj(value: unknown): value is Json {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function walk(value: unknown, visit: (key: string, val: unknown, parent: Json) => void, depth = 0): void {
  if (depth > 8 || value == null || typeof value !== 'object') return;
  if (Array.isArray(value)) {
    for (const item of value) walk(item, visit, depth + 1);
    return;
  }
  const obj = value as Json;
  for (const [key, val] of Object.entries(obj)) {
    visit(key, val, obj);
    walk(val, visit, depth + 1);
  }
}

function asNumber(val: unknown): number | null {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string' && val.trim() !== '' && Number.isFinite(Number(val))) return Number(val);
  return null;
}

/** True when an account payload says this workspace cannot generate. */
export function accountHasNoCredits(body: unknown): boolean {
  let canGenerateFalse = false;
  let credits: number | null = null;
  let total: number | null = null;
  walk(body, (key, val) => {
    if (key === 'canGenerate' && val === false) canGenerateFalse = true;
    if (key === 'credits') credits = asNumber(val);
    if (key === 'totalCredits') total = asNumber(val);
  });
  if (canGenerateFalse) return true;
  // `credits` is the remaining balance. `totalCredits` is only a fallback.
  if (credits !== null) return credits <= 0;
  if (total !== null) return total <= 0;
  return false;
}

/** True when a generation or account error is the workspace being out of credits. */
export function responseSaysNoCredits(status: number, body: unknown): boolean {
  if (status === 402) return true;
  const bits: string[] = [];
  walk(body, (key, val) => {
    if (key === 'canGenerate' && val === false) bits.push('no credits');
    if (typeof val === 'string' && /message|error|reason|code|status/i.test(key)) bits.push(val);
  });
  const text = bits.join(' ');
  if (/token_invalid|malformed token|unauthorized/i.test(text)) return false;
  return CREDIT_TEXT.test(text);
}

export function historyIdFrom(body: unknown): string | null {
  const preferred: string[] = [];
  const fallback: string[] = [];
  walk(body, (key, val, parent) => {
    if (typeof val !== 'string' || !ID_TEXT.test(val)) return;
    if (key === 'historyId' || key === 'history_id') preferred.push(val);
    if (key === 'id' && typeof parent.status === 'string') fallback.push(val);
  });
  return preferred[0] ?? fallback[0] ?? null;
}

function referenceUrls(body: unknown): Set<string> {
  const urls = new Set<string>();
  walk(body, (key, val) => {
    if (key !== 'visualReferences' || !Array.isArray(val)) return;
    for (const item of val) {
      if (isObj(item) && typeof item.url === 'string') urls.add(item.url);
    }
  });
  return urls;
}

/** The generated image URL, ignoring the reference photos and the upload PUT URL. */
export function resultImageUrl(body: unknown): string | null {
  const skip = referenceUrls(body);
  const found: string[] = [];
  walk(body, (key, val) => {
    if (typeof val !== 'string' || !val.startsWith('https://')) return;
    if (key === 'signURL' || key === 'signUrl' || key === 'uploadUrl') return;
    if (key !== 'url' && key !== 'accessURL' && key !== 'accessUrl' && key !== 'imageUrl' && key !== 'thumbnailUrl') return;
    if (skip.has(val)) return;
    found.push(val);
  });
  return found.find(url => url.includes('cdn.openart.ai')) ?? found[0] ?? null;
}

export function generationPhase(body: unknown): 'pending' | 'ready' | 'failed' | 'unknown' {
  const statuses: string[] = [];
  walk(body, (key, val) => {
    if (key === 'status' && typeof val === 'string') statuses.push(val.toLowerCase());
  });
  if (statuses.some(status => FAILED.has(status))) return 'failed';
  if (statuses.some(status => READY.has(status))) return 'ready';
  if (statuses.some(status => PENDING.has(status))) return 'pending';
  return 'unknown';
}

export function signedUpload(body: unknown): { putUrl: string; assetUrl: string } | null {
  let putUrl = '';
  let assetUrl = '';
  walk(body, (key, val) => {
    if (typeof val !== 'string' || !/^https?:\/\//.test(val)) return;
    if (key === 'signURL' || key === 'signUrl' || key === 'uploadUrl') putUrl = val;
    if ((key === 'accessURL' || key === 'accessUrl' || key === 'url') && (!assetUrl || val.includes('cdn.openart.ai'))) {
      assetUrl = val;
    }
  });
  if (!putUrl || !assetUrl || putUrl === assetUrl) return null;
  return { putUrl, assetUrl };
}

export function projectIdFrom(body: unknown): string | null {
  let found: string | null = null;
  walk(body, (key, val) => {
    if (found) return;
    if (key === 'id' && typeof val === 'string' && ID_TEXT.test(val)) found = val;
    if (key === 'projectId' && typeof val === 'string' && ID_TEXT.test(val)) found = val;
  });
  return found;
}

export function generateRequestBody(opts: {
  model: string;
  prompt: string;
  references: { label: string; url: string }[];
  projectId?: string;
}): Json {
  const body: Json = {
    model: opts.model,
    media: 'image',
    mode: 'image2image',
    params: {
      prompt: opts.prompt,
      visualReferences: opts.references.map(ref => ({
        label: ref.label,
        type: 'image',
        url: ref.url,
      })),
    },
  };
  if (opts.projectId) body.projectId = opts.projectId;
  return body;
}

export function isFetchablePhotoUrl(url: string): boolean {
  let parsed: URL;
  try { parsed = new URL(url); } catch { return false; }
  const host = parsed.hostname.toLowerCase();
  if (host === '169.254.169.254' || host === 'metadata.google.internal') return false;
  if (parsed.protocol === 'http:' && (host === '127.0.0.1' || host === 'localhost')) return true;
  return parsed.protocol === 'https:';
}

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']);

export function sniffImageType(bytes: Uint8Array): string | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return 'image/png';
  if (bytes.length >= 12 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46
    && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return 'image/webp';
  return null;
}

export function imageContentType(declared: string, bytes: Uint8Array): string | null {
  const clean = declared.toLowerCase().split(';')[0].trim();
  if (ALLOWED_TYPES.has(clean)) return clean;
  return sniffImageType(bytes);
}
