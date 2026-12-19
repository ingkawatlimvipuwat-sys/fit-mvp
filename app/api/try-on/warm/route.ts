import { NextResponse } from 'next/server';
import { clientIpFrom, createFixedWindowLimiter } from '@/lib/rate-limit';
import { warmWorker } from '@/lib/runpod/flow';
import { TryOnError } from '@/lib/openart/parse';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const warmLimiter = createFixedWindowLimiter({ limit: 6, windowMs: 10 * 60_000 });

export async function POST(req: Request) {
  const limit = warmLimiter.hit(clientIpFrom(req.headers));
  if (!limit.allowed) {
    return NextResponse.json(
      { code: 'rate_limited' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } },
    );
  }
  try {
    return NextResponse.json(await warmWorker());
  } catch (error) {
    if (error instanceof TryOnError && error.code === 'unavailable') {
      console.error('try-on warm unavailable');
      return NextResponse.json({ code: 'unavailable' }, { status: 503 });
    }
    console.error('try-on warm failed', error instanceof Error ? error.message : 'failed');
    return NextResponse.json({ code: 'failed' }, { status: 502 });
  }
}
