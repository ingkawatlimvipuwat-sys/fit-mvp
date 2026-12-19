import { readFile } from 'fs/promises';
import path from 'path';
import type { Category } from '@/lib/supabase/types';
import { TryOnError } from '@/lib/openart/parse';
import { tryOnPrompt } from './prompt';

export interface TryOnImage {
  bytes: Uint8Array;
  contentType: string;
  filename: string;
}

export interface TryOnStart {
  imageUrl?: string;
  historyId?: string;
}

const ENDPOINT_DEFAULT = 'ybxbvth2ut6j2z';
const JOB_ID = /^[A-Za-z0-9_-]{6,80}$/;
const PENDING = new Set(['IN_QUEUE', 'IN_PROGRESS']);

function readEnv(name: string): string {
  // Bracket access so Next does not bake a missing value in at build time.
  return (process.env[name] ?? '').trim();
}

function apiKey(): string {
  const key = readEnv('RUNPOD_API_KEY');
  if (!key) throw new TryOnError('unavailable');
  return key;
}

function endpointId(): string {
  const id = readEnv('RUNPOD_ENDPOINT_ID') || ENDPOINT_DEFAULT;
  if (!/^[a-zA-Z0-9_-]+$/.test(id)) throw new TryOnError('unavailable');
  return id;
}

function base64(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString('base64');
}

async function readJson(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try { return JSON.parse(text); } catch { return { message: text.slice(0, 300) }; }
}

async function call(route: string, payload?: unknown): Promise<Record<string, unknown>> {
  const res = await fetch(`https://api.runpod.ai/v2/${endpointId()}/${route}`, {
    method: payload ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${apiKey()}`,
      'Content-Type': 'application/json',
    },
    body: payload ? JSON.stringify(payload) : undefined,
    signal: AbortSignal.timeout(50_000),
  });
  const body = await readJson(res);
  if (res.status === 401 || res.status === 403) throw new TryOnError('unavailable');
  if (!res.ok || !body || typeof body !== 'object') throw new TryOnError('failed');
  return body as Record<string, unknown>;
}

function imageUrlFrom(body: Record<string, unknown>): string | null {
  const output = body.output;
  const raw = typeof output === 'string'
    ? output
    : output && typeof output === 'object' && typeof (output as { image?: unknown }).image === 'string'
      ? (output as { image: string }).image
      : null;
  if (!raw) return null;
  if (raw.startsWith('https://') || raw.startsWith('data:image/')) return raw;
  const b64 = raw.includes(',') ? raw.slice(raw.indexOf(',') + 1) : raw;
  if (!/^[A-Za-z0-9+/=\s]+$/.test(b64) || b64.length < 8) return null;
  return `data:image/png;base64,${b64.replace(/\s/g, '')}`;
}

function startFrom(body: Record<string, unknown>): TryOnStart {
  const status = typeof body.status === 'string' ? body.status : '';
  if (status === 'COMPLETED') {
    const imageUrl = imageUrlFrom(body);
    if (!imageUrl) throw new TryOnError('failed');
    return { imageUrl };
  }
  if (status && !PENDING.has(status) && status !== 'COMPLETED') throw new TryOnError('failed');
  const id = typeof body.id === 'string' ? body.id : '';
  if (!JOB_ID.test(id)) throw new TryOnError('failed');
  return { historyId: id };
}

/**
 * Sends the shopper photo and the garment photo to the RunPod hub endpoint.
 * Missing `RUNPOD_API_KEY` is `unavailable`. Returns the image when the job
 * has already finished, otherwise the RunPod job id for `pollTryOn`.
 */
export async function createTryOn(
  person: TryOnImage,
  garment: TryOnImage,
  category: Category,
): Promise<TryOnStart> {
  const body = await call('run', {
    input: {
      image_base64: base64(person.bytes),
      image_base64_2: base64(garment.bytes),
      prompt: tryOnPrompt(category),
      seed: 42,
    },
  });
  return startFrom(body);
}

function count(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function healthCounts(health: Record<string, unknown>) {
  const workers = health.workers && typeof health.workers === 'object'
    ? health.workers as Record<string, unknown>
    : {};
  const jobs = health.jobs && typeof health.jobs === 'object'
    ? health.jobs as Record<string, unknown>
    : {};
  return {
    idle: count(workers.idle),
    running: count(workers.running),
    ready: count(workers.ready),
    throttled: count(workers.throttled),
    inQueue: count(jobs.inQueue),
    inProgress: count(jobs.inProgress),
  };
}

/**
 * True only when a job is already queued or being processed.
 * Worker counts are not enough: `idle` and `ready` mean scaled down, and
 * `running` can stay set after the worker has already stopped.
 */
export function endpointIsWarm(health: Record<string, unknown>): boolean {
  const counts = healthCounts(health);
  return counts.inQueue > 0 || counts.inProgress > 0;
}

async function sampleImage(name: string): Promise<string> {
  const bytes = await readFile(path.join(process.cwd(), 'public/try-on', name));
  return bytes.toString('base64');
}

let lastWarmJobId: string | null = null;

export function resetWarmJob(): void {
  lastWarmJobId = null;
}

export async function cancelTryOn(jobId: string): Promise<void> {
  if (!JOB_ID.test(jobId)) return;
  try {
    await call(`cancel/${jobId}`, {});
    console.info('try-on warm cancelled', jobId);
  } catch {
    // The shopper request should still start if the warm-up job is already gone.
  }
  if (lastWarmJobId === jobId) lastWarmJobId = null;
}

export async function cancelWarmJob(jobId?: string): Promise<void> {
  const ids = new Set([jobId, lastWarmJobId].filter((id): id is string => typeof id === 'string' && JOB_ID.test(id)));
  for (const id of ids) await cancelTryOn(id);
}

/**
 * Starts a worker with the same kind of `/run` job as a real try-on.
 * The shopper request cancels this job so it does not occupy the worker.
 */
export async function warmWorker(): Promise<{ started: boolean; jobId?: string }> {
  try {
    const health = await call('health');
    const counts = healthCounts(health);
    if (endpointIsWarm(health)) {
      console.info('try-on warm skipped', counts);
      return lastWarmJobId ? { started: false, jobId: lastWarmJobId } : { started: false };
    }
    console.info('try-on warm health', counts);
  } catch (error) {
    if (error instanceof TryOnError && error.code === 'unavailable') throw error;
    // A failed health check must not block the job that actually starts the worker.
  }
  const started = await call('run', {
    input: {
      image_base64: await sampleImage('model.png'),
      image_base64_2: await sampleImage('shirt.png'),
      prompt: tryOnPrompt('top'),
      seed: 42,
    },
  });
  const jobId = typeof started.id === 'string' && JOB_ID.test(started.id) ? started.id : undefined;
  if (jobId) lastWarmJobId = jobId;
  console.info('try-on warm job', jobId ?? 'submitted');
  return jobId ? { started: true, jobId } : { started: true };
}

export async function pollTryOn(jobId: string): Promise<{ status: 'pending' | 'ready' | 'failed'; imageUrl?: string }> {
  if (!JOB_ID.test(jobId)) throw new TryOnError('failed');
  const body = await call(`status/${jobId}`);
  const status = typeof body.status === 'string' ? body.status : '';
  if (status === 'COMPLETED') {
    const imageUrl = imageUrlFrom(body);
    if (!imageUrl) return { status: 'failed' };
    return { status: 'ready', imageUrl };
  }
  if (PENDING.has(status)) return { status: 'pending' };
  return { status: 'failed' };
}
