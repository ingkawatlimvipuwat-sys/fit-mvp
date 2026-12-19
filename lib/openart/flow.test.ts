import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TryOnError, TRYON_PROMPT } from './parse';
import { createTryOn, pollTryOn, resetOpenArtAuthCache } from './flow';

const person = { bytes: new Uint8Array([1, 2, 3]), contentType: 'image/jpeg', filename: 'person.jpg' };
const garment = { bytes: new Uint8Array([4, 5, 6]), contentType: 'image/png', filename: 'garment.png' };

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  resetOpenArtAuthCache();
});

beforeEach(() => {
  vi.stubEnv('OPENART_TOKEN', '');
  vi.stubEnv('OPENART_REFRESH_TOKEN', '');
  vi.stubEnv('OPENART_CLIENT_ID', '');
  vi.stubEnv('OPENART_MODEL', '');
  vi.stubEnv('OPENART_API_BASE', '');
});

describe('createTryOn', () => {
  it('stops before uploading when the account has no credits', async () => {
    vi.stubEnv('OPENART_TOKEN', 'token');
    const fetchMock = vi.fn(async (url: string) => {
      expect(url).toContain('/api/cli/v1/account');
      return json({ plan: 'free', email: 'a@b.c', credits: 0 });
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(createTryOn(person, garment)).rejects.toMatchObject({ code: 'unavailable' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('stops before uploading when OpenArt says the workspace cannot generate', async () => {
    vi.stubEnv('OPENART_TOKEN', 'token');
    vi.stubGlobal('fetch', vi.fn(async () => json({ canGenerate: false, credits: 4 })));
    await expect(createTryOn(person, garment)).rejects.toBeInstanceOf(TryOnError);
  });

  it('is unavailable when no token is configured', async () => {
    vi.stubEnv('OPENART_TOKEN', '');
    vi.stubEnv('OPENART_REFRESH_TOKEN', '');
    vi.stubEnv('OPENART_CLIENT_ID', '');
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    await expect(createTryOn(person, garment)).rejects.toMatchObject({ code: 'unavailable' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('uploads both photos and submits the CLI generate body', async () => {
    vi.stubEnv('OPENART_TOKEN', 'token');
    vi.stubEnv('OPENART_MODEL', 'nano-banana-2');
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      const target = String(url);
      if (target.endsWith('/api/cli/v1/account')) return json({ credits: 15, plan: 'pro' });
      if (target.endsWith('/api/projects/default')) return json({ id: 'proj123456' });
      if (target.endsWith('/api/upload/sign')) {
        const body = JSON.parse(String(init?.body));
        return json({
          signURL: `https://upload.example/${body.filename}`,
          accessURL: `https://cdn.openart.ai/${body.filename}`,
        });
      }
      if (target.startsWith('https://upload.example/')) return new Response(null, { status: 200 });
      if (target.endsWith('/api/cli/v1/generate')) return json({ historyId: 'hist123456', status: 'queued' });
      return json({ message: 'unexpected' }, 500);
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(createTryOn(person, garment)).resolves.toEqual({ historyId: 'hist123456' });

    const generate = fetchMock.mock.calls.find(call => String(call[0]).endsWith('/api/cli/v1/generate'));
    expect(generate).toBeTruthy();
    const init = generate![1] as RequestInit;
    expect(JSON.parse(String(init.body))).toEqual({
      model: 'nano-banana-2',
      media: 'image',
      mode: 'image2image',
      projectId: 'proj123456',
      params: {
        prompt: TRYON_PROMPT,
        visualReferences: [
          { label: 'person.jpg', type: 'image', url: 'https://cdn.openart.ai/person.jpg' },
          { label: 'garment.png', type: 'image', url: 'https://cdn.openart.ai/garment.png' },
        ],
      },
    });
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer token');
  });

  it('treats an insufficient-credits generate error as unavailable', async () => {
    vi.stubEnv('OPENART_TOKEN', 'token');
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      const target = String(url);
      if (target.endsWith('/api/cli/v1/account')) return json({ credits: 3, plan: 'pro' });
      if (target.endsWith('/api/projects/default')) return json({ id: 'proj123456' });
      if (target.endsWith('/api/upload/sign')) {
        return json({ signURL: 'https://upload.example/a', accessURL: 'https://cdn.openart.ai/a.png' });
      }
      if (target.startsWith('https://upload.example/')) return new Response(null, { status: 200 });
      if (target.endsWith('/api/cli/v1/generate')) return json({ errorMessage: 'insufficient credits' }, 400);
      return json({ message: 'unexpected' }, 500);
    }));

    await expect(createTryOn(person, garment)).rejects.toMatchObject({ code: 'unavailable' });
  });
});

describe('pollTryOn', () => {
  it('returns the image once the history record is completed', async () => {
    vi.stubEnv('OPENART_TOKEN', 'token');
    vi.stubGlobal('fetch', vi.fn(async () => json({
      status: 'completed',
      resources: [{ url: 'https://cdn.openart.ai/out.png' }],
    })));
    await expect(pollTryOn('hist123456')).resolves.toEqual({
      status: 'ready',
      imageUrl: 'https://cdn.openart.ai/out.png',
    });
  });
});
