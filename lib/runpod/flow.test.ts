import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cancelTryOn, createTryOn, endpointIsWarm, pollTryOn, resetWarmJob, warmWorker } from './flow';
import { tryOnPrompt } from './prompt';

const person = { bytes: new Uint8Array([1, 2, 3]), contentType: 'image/jpeg', filename: 'person.jpg' };
const garment = { bytes: new Uint8Array([4, 5, 6]), contentType: 'image/png', filename: 'garment.png' };

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

beforeEach(() => {
  vi.stubEnv('RUNPOD_API_KEY', '');
  vi.stubEnv('RUNPOD_ENDPOINT_ID', '');
  resetWarmJob();
});

describe('createTryOn', () => {
  it('is unavailable when no API key is configured', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    await expect(createTryOn(person, garment, 'top')).rejects.toMatchObject({ code: 'unavailable' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('submits the hub payload with the category prompt', async () => {
    vi.stubEnv('RUNPOD_API_KEY', 'secret');
    const fetchMock = vi.fn(async () => json({ id: 'job-123456', status: 'IN_QUEUE' }));
    vi.stubGlobal('fetch', fetchMock);

    await expect(createTryOn(person, garment, 'bottom')).resolves.toEqual({ historyId: 'job-123456' });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.runpod.ai/v2/ybxbvth2ut6j2z/run');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer secret');
    expect(JSON.parse(String(init.body))).toEqual({
      input: {
        image_base64: Buffer.from(person.bytes).toString('base64'),
        image_base64_2: Buffer.from(garment.bytes).toString('base64'),
        prompt: tryOnPrompt('bottom'),
        seed: 42,
      },
    });
  });

  it('returns the image when the job is already complete', async () => {
    vi.stubEnv('RUNPOD_API_KEY', 'secret');
    vi.stubEnv('RUNPOD_ENDPOINT_ID', 'otherendpoint');
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      expect(url).toBe('https://api.runpod.ai/v2/otherendpoint/run');
      return json({ id: 'job-123456', status: 'COMPLETED', output: { image: 'abcdEFGH' } });
    }));
    await expect(createTryOn(person, garment, 'dress')).resolves.toEqual({
      imageUrl: 'data:image/png;base64,abcdEFGH',
    });
  });
});

describe('warmWorker', () => {
  it('treats a queued or in-progress job as already warming', () => {
    expect(endpointIsWarm({ workers: { idle: 0, running: 0, ready: 0, throttled: 1 }, jobs: { inQueue: 0, inProgress: 0 } })).toBe(false);
    expect(endpointIsWarm({ workers: { idle: 1, running: 0, ready: 1 }, jobs: { inQueue: 0, inProgress: 0 } })).toBe(false);
    expect(endpointIsWarm({ workers: { idle: 0, running: 1 }, jobs: { inQueue: 0, inProgress: 0 } })).toBe(false);
    expect(endpointIsWarm({ workers: { idle: 0, running: 0 }, jobs: { inQueue: 1, inProgress: 0 } })).toBe(true);
    expect(endpointIsWarm({ workers: { idle: 0, running: 1 }, jobs: { inQueue: 0, inProgress: 1 } })).toBe(true);
  });

  it('does not submit a job when one is already in progress', async () => {
    vi.stubEnv('RUNPOD_API_KEY', 'secret');
    const fetchMock = vi.fn(async () => json({
      workers: { idle: 0, running: 1 },
      jobs: { inQueue: 0, inProgress: 1 },
    }));
    vi.stubGlobal('fetch', fetchMock);
    await expect(warmWorker()).resolves.toEqual({ started: false });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0][0])).toBe('https://api.runpod.ai/v2/ybxbvth2ut6j2z/health');
  });

  it('submits a throwaway job when the endpoint is cold', async () => {
    vi.stubEnv('RUNPOD_API_KEY', 'secret');
    const fetchMock = vi.fn(async (url: string) => {
      if (String(url).endsWith('/health')) {
        return json({ workers: { idle: 0, running: 0 }, jobs: { inQueue: 0, inProgress: 0 } });
      }
      return json({ id: 'warm-123456', status: 'IN_QUEUE' });
    });
    vi.stubGlobal('fetch', fetchMock);
    await expect(warmWorker()).resolves.toEqual({ started: true, jobId: 'warm-123456' });
    expect(String(fetchMock.mock.calls[1][0])).toBe('https://api.runpod.ai/v2/ybxbvth2ut6j2z/run');
    const payload = JSON.parse(String(fetchMock.mock.calls[1][1]?.body));
    expect(payload.input.image_base64.length).toBeGreaterThan(1000);
    expect(payload.input.image_base64_2.length).toBeGreaterThan(1000);
    expect(payload.input.prompt).toBe(tryOnPrompt('top'));
  });

  it('still submits a job when the only worker is throttled', async () => {
    vi.stubEnv('RUNPOD_API_KEY', 'secret');
    const fetchMock = vi.fn(async (url: string) => {
      if (String(url).endsWith('/health')) {
        return json({
          workers: { idle: 0, running: 0, ready: 0, throttled: 1 },
          jobs: { inQueue: 0, inProgress: 0 },
        });
      }
      return json({ id: 'warm-123456', status: 'IN_QUEUE' });
    });
    vi.stubGlobal('fetch', fetchMock);
    await expect(warmWorker()).resolves.toEqual({ started: true, jobId: 'warm-123456' });
    expect(String(fetchMock.mock.calls[1][0])).toBe('https://api.runpod.ai/v2/ybxbvth2ut6j2z/run');
  });

  it('still submits a job when health reports a running worker and no job', async () => {
    vi.stubEnv('RUNPOD_API_KEY', 'secret');
    const fetchMock = vi.fn(async (url: string) => {
      if (String(url).endsWith('/health')) {
        return json({
          workers: { idle: 0, running: 1, ready: 0, throttled: 0 },
          jobs: { inQueue: 0, inProgress: 0 },
        });
      }
      return json({ id: 'warm-123456', status: 'IN_QUEUE' });
    });
    vi.stubGlobal('fetch', fetchMock);
    await expect(warmWorker()).resolves.toEqual({ started: true, jobId: 'warm-123456' });
    expect(String(fetchMock.mock.calls[1][0])).toBe('https://api.runpod.ai/v2/ybxbvth2ut6j2z/run');
  });

  it('still submits a job when health reports idle and ready', async () => {
    vi.stubEnv('RUNPOD_API_KEY', 'secret');
    const fetchMock = vi.fn(async (url: string) => {
      if (String(url).endsWith('/health')) {
        return json({
          workers: { idle: 1, running: 0, ready: 1, throttled: 0 },
          jobs: { inQueue: 0, inProgress: 0 },
        });
      }
      return json({ id: 'warm-123456', status: 'IN_QUEUE' });
    });
    vi.stubGlobal('fetch', fetchMock);
    await expect(warmWorker()).resolves.toEqual({ started: true, jobId: 'warm-123456' });
    expect(String(fetchMock.mock.calls[1][0])).toBe('https://api.runpod.ai/v2/ybxbvth2ut6j2z/run');
  });

  it('still submits a job when the health check fails', async () => {
    vi.stubEnv('RUNPOD_API_KEY', 'secret');
    const fetchMock = vi.fn(async (url: string) => {
      if (String(url).endsWith('/health')) return json({ message: 'down' }, 500);
      return json({ id: 'warm-123456', status: 'IN_QUEUE' });
    });
    vi.stubGlobal('fetch', fetchMock);
    await expect(warmWorker()).resolves.toEqual({ started: true, jobId: 'warm-123456' });
    expect(String(fetchMock.mock.calls[1][0])).toBe('https://api.runpod.ai/v2/ybxbvth2ut6j2z/run');
  });

  it('cancels a warm-up job', async () => {
    vi.stubEnv('RUNPOD_API_KEY', 'secret');
    const fetchMock = vi.fn(async () => json({ id: 'warm-123456', status: 'CANCELLED' }));
    vi.stubGlobal('fetch', fetchMock);
    await cancelTryOn('warm-123456');
    expect(String(fetchMock.mock.calls[0][0])).toBe('https://api.runpod.ai/v2/ybxbvth2ut6j2z/cancel/warm-123456');
  });
});

describe('pollTryOn', () => {
  it('stays pending while the job is queued or running', async () => {
    vi.stubEnv('RUNPOD_API_KEY', 'secret');
    vi.stubGlobal('fetch', vi.fn(async () => json({ id: 'job-123456', status: 'IN_PROGRESS' })));
    await expect(pollTryOn('job-123456')).resolves.toEqual({ status: 'pending' });
  });

  it('returns the image once the job completes', async () => {
    vi.stubEnv('RUNPOD_API_KEY', 'secret');
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      expect(url).toBe('https://api.runpod.ai/v2/ybxbvth2ut6j2z/status/job-123456');
      return json({ status: 'COMPLETED', output: { image: 'data:image/png;base64,abcdEFGH' } });
    }));
    await expect(pollTryOn('job-123456')).resolves.toEqual({
      status: 'ready',
      imageUrl: 'data:image/png;base64,abcdEFGH',
    });
  });
});
