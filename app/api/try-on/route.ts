import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseAdminClient } from '@/lib/supabase/server';
import { clientIpFrom, createFixedWindowLimiter } from '@/lib/rate-limit';
import { cancelWarmJob, createTryOn, pollTryOn } from '@/lib/runpod/flow';
import { TryOnError, imageContentType, isFetchablePhotoUrl, sniffImageType } from '@/lib/openart/parse';
import type { Category } from '@/lib/supabase/types';

export const dynamic = 'force-dynamic';
// Sending both photos to RunPod can outlast the default 10s function limit.
export const maxDuration = 60;

const startLimiter = createFixedWindowLimiter({ limit: 8, windowMs: 10 * 60_000 });
const pollLimiter = createFixedWindowLimiter({ limit: 60, windowMs: 60_000 });

const MAX_PERSON_BYTES = 4_000_000;
const MAX_GARMENT_BYTES = 8_000_000;
const GarmentId = z.string().uuid();

function unavailable() {
  return NextResponse.json({ code: 'unavailable' }, { status: 503 });
}

function failed() {
  return NextResponse.json({ code: 'failed' }, { status: 502 });
}

function rateLimited(retryAfterSec: number) {
  return NextResponse.json(
    { code: 'rate_limited' },
    { status: 429, headers: { 'Retry-After': String(retryAfterSec) } },
  );
}

export async function GET(req: Request) {
  const limit = pollLimiter.hit(clientIpFrom(req.headers));
  if (!limit.allowed) return rateLimited(limit.retryAfterSec);

  const id = new URL(req.url).searchParams.get('id') ?? '';
  if (!/^[A-Za-z0-9_-]{6,80}$/.test(id)) {
    return NextResponse.json({ code: 'invalid' }, { status: 400 });
  }
  try {
    return NextResponse.json(await pollTryOn(id));
  } catch (error) {
    if (error instanceof TryOnError && error.code === 'unavailable') return unavailable();
    console.error('try-on poll failed');
    return failed();
  }
}

export async function POST(req: Request) {
  const limit = startLimiter.hit(clientIpFrom(req.headers));
  if (!limit.allowed) return rateLimited(limit.retryAfterSec);

  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ code: 'invalid' }, { status: 400 });

  const garmentId = GarmentId.safeParse(form.get('garment_id'));
  const photo = form.get('photo');
  if (!garmentId.success || !(photo instanceof File)) {
    return NextResponse.json({ code: 'invalid' }, { status: 400 });
  }
  if (photo.size <= 0 || photo.size > MAX_PERSON_BYTES) {
    return NextResponse.json({ code: 'too_large' }, { status: 413 });
  }

  const personBytes = new Uint8Array(await photo.arrayBuffer());
  const personType = imageContentType(photo.type, personBytes);
  if (!personType) return NextResponse.json({ code: 'invalid' }, { status: 400 });

  const supabase = createSupabaseAdminClient();
  const { data: garment, error: garmentError } = await supabase
    .from('garments')
    .select('photo_url, category')
    .eq('id', garmentId.data)
    .single();
  const category = garment?.category;
  if (garmentError || !garment?.photo_url || !isFetchablePhotoUrl(garment.photo_url)
    || (category !== 'top' && category !== 'bottom' && category !== 'dress')) {
    return NextResponse.json({ code: 'not_found' }, { status: 404 });
  }

  let garmentBytes: Uint8Array;
  let garmentType: string | null;
  try {
    const image = await fetch(garment.photo_url, { signal: AbortSignal.timeout(20_000) });
    if (!image.ok) return NextResponse.json({ code: 'not_found' }, { status: 404 });
    garmentBytes = new Uint8Array(await image.arrayBuffer());
    if (garmentBytes.byteLength <= 0 || garmentBytes.byteLength > MAX_GARMENT_BYTES) {
      return NextResponse.json({ code: 'too_large' }, { status: 413 });
    }
    const header = image.headers.get('content-type') ?? '';
    garmentType = imageContentType(header, garmentBytes) ?? sniffImageType(garmentBytes);
  } catch {
    return NextResponse.json({ code: 'not_found' }, { status: 404 });
  }
  if (!garmentType) return NextResponse.json({ code: 'failed' }, { status: 502 });

  const warmJobId = form.get('warm_job_id');
  await cancelWarmJob(typeof warmJobId === 'string' ? warmJobId : undefined);

  try {
    const started = await createTryOn(
      { bytes: personBytes, contentType: personType, filename: fileName('person', personType) },
      { bytes: garmentBytes, contentType: garmentType, filename: fileName('garment', garmentType) },
      category as Category,
    );
    return NextResponse.json(started);
  } catch (error) {
    if (error instanceof TryOnError && error.code === 'unavailable') return unavailable();
    console.error('try-on start failed');
    return failed();
  }
}

function fileName(label: string, contentType: string): string {
  const ext = contentType === 'image/png' ? 'png'
    : contentType === 'image/webp' ? 'webp'
    : contentType === 'image/heic' ? 'heic'
    : contentType === 'image/heif' ? 'heif'
    : 'jpg';
  return `${label}.${ext}`;
}
