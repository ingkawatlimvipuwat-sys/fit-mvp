import {
  OPENART_API_BASE_DEFAULT, OPENART_MODEL_DEFAULT, TRYON_PROMPT, TryOnError,
  accountHasNoCredits, generateRequestBody, generationPhase, historyIdFrom,
  projectIdFrom, responseSaysNoCredits, resultImageUrl, signedUpload,
} from './parse';

export interface TryOnImage {
  bytes: Uint8Array;
  contentType: string;
  filename: string;
}

export interface TryOnStart {
  imageUrl?: string;
  historyId?: string;
}

interface TokenCache { token: string; expiresAt: number }

let tokenCache: TokenCache | null = null;

/** Tests call this so one case's refreshed token cannot leak into the next. */
export function resetOpenArtAuthCache(): void {
  tokenCache = null;
}

function readEnv(name: string): string {
  // Bracket access so Next does not bake a missing value in at build time.
  // Vercel can then supply the token at runtime after it is added.
  return (process.env[name] ?? '').trim();
}

function apiBase(): string {
  return (readEnv('OPENART_API_BASE') || OPENART_API_BASE_DEFAULT).replace(/\/$/, '');
}

function modelId(): string {
  return readEnv('OPENART_MODEL') || OPENART_MODEL_DEFAULT;
}

async function readJson(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try { return JSON.parse(text); } catch { return { message: text.slice(0, 300) }; }
}

async function refreshAccessToken(): Promise<string | null> {
  const refresh = readEnv('OPENART_REFRESH_TOKEN');
  const clientId = readEnv('OPENART_CLIENT_ID');
  if (!refresh || !clientId) return null;
  if (tokenCache && tokenCache.expiresAt > Date.now() + 30_000) return tokenCache.token;

  const res = await fetch(`${apiBase()}/api/auth/oauth/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refresh,
      client_id: clientId,
    }),
    signal: AbortSignal.timeout(20_000),
  });
  const body = await readJson(res);
  const token = body && typeof body === 'object' && typeof (body as { access_token?: unknown }).access_token === 'string'
    ? (body as { access_token: string }).access_token
    : null;
  if (!res.ok || !token) return null;
  const expiresIn = body && typeof body === 'object' && typeof (body as { expires_in?: unknown }).expires_in === 'number'
    ? (body as { expires_in: number }).expires_in
    : 3600;
  tokenCache = { token, expiresAt: Date.now() + expiresIn * 1000 };
  return token;
}

async function bearerToken(): Promise<string> {
  const refreshed = await refreshAccessToken().catch(() => null);
  if (refreshed) return refreshed;
  const token = readEnv('OPENART_TOKEN');
  if (token) return token;
  throw new TryOnError('unavailable');
}

async function api(path: string, token: string, init: RequestInit = {}): Promise<{ status: number; body: unknown }> {
  const res = await fetch(`${apiBase()}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
      'x-openart-cli-version': '0.1.1',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
    signal: AbortSignal.timeout(25_000),
  });
  const body = await readJson(res);
  if (res.status === 401 || res.status === 403) throw new TryOnError('unavailable');
  if (res.status >= 400 && (responseSaysNoCredits(res.status, body) || accountHasNoCredits(body))) {
    throw new TryOnError('unavailable');
  }
  return { status: res.status, body };
}

async function uploadAsset(file: TryOnImage, token: string, projectId: string): Promise<string> {
  const signed = await api('/api/upload/sign', token, {
    method: 'POST',
    body: JSON.stringify({
      filename: file.filename,
      size: file.bytes.byteLength,
      contentType: file.contentType,
      resourceType: 'image',
      businessType: 'create-image',
      needThumbnail: false,
      projectId,
    }),
  });
  const target = signedUpload(signed.body);
  if (signed.status >= 400 || !target) throw new TryOnError('failed');

  const put = await fetch(target.putUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.contentType },
    body: new Blob([file.bytes.slice()]),
    signal: AbortSignal.timeout(25_000),
  });
  if (!put.ok) throw new TryOnError('failed');
  return target.assetUrl;
}

/**
 * Uploads the shopper photo and the garment photo, then starts a generation.
 * Throws `TryOnError('unavailable')` when the OpenArt account cannot generate
 * (no token, or no credits). Returns a finished image URL when OpenArt already
 * has one, otherwise a history id for `pollTryOn`.
 */
export async function createTryOn(person: TryOnImage, garment: TryOnImage): Promise<TryOnStart> {
  const token = await bearerToken();
  const account = await api('/api/cli/v1/account', token);
  if (account.status === 401 || account.status === 403) throw new TryOnError('unavailable');
  if (account.status < 400 && accountHasNoCredits(account.body)) throw new TryOnError('unavailable');

  let projectId = '';
  const project = await api('/api/projects/default', token).catch(() => null);
  if (project && project.status < 400) projectId = projectIdFrom(project.body) ?? '';

  const personUrl = await uploadAsset(person, token, projectId);
  const garmentUrl = await uploadAsset(garment, token, projectId);
  const generated = await api('/api/cli/v1/generate', token, {
    method: 'POST',
    body: JSON.stringify(generateRequestBody({
      model: modelId(),
      prompt: TRYON_PROMPT,
      projectId: projectId || undefined,
      references: [
        { label: person.filename, url: personUrl },
        { label: garment.filename, url: garmentUrl },
      ],
    })),
  });
  if (generated.status >= 400) throw new TryOnError('failed');

  const imageUrl = resultImageUrl(generated.body);
  if (imageUrl) return { imageUrl };
  const historyId = historyIdFrom(generated.body);
  if (!historyId) throw new TryOnError('failed');
  return { historyId };
}

export async function pollTryOn(historyId: string): Promise<{ status: 'pending' | 'ready' | 'failed'; imageUrl?: string }> {
  if (!/^[A-Za-z0-9_-]{6,80}$/.test(historyId)) throw new TryOnError('failed');
  const token = await bearerToken();
  const polled = await api(`/api/history/${encodeURIComponent(historyId)}`, token);
  if (polled.status === 401 || polled.status === 403) throw new TryOnError('unavailable');
  if (polled.status === 404) return { status: 'failed' };
  if (polled.status >= 400) throw new TryOnError('failed');

  const imageUrl = resultImageUrl(polled.body);
  const phase = generationPhase(polled.body);
  if (imageUrl && phase !== 'failed') return { status: 'ready', imageUrl };
  if (phase === 'failed') return { status: 'failed' };
  return { status: 'pending' };
}
