import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const sql = readFileSync(join(process.cwd(), 'supabase/migrations/0001_schema.sql'), 'utf8')
  .replace(/--.*$/gm, '').toLowerCase();

describe('0001_schema.sql includes the fit-session write-cap index', () => {
  it('creates fit_sessions_created_at_idx', () => {
    expect(sql).toContain('create index fit_sessions_created_at_idx on public.fit_sessions(created_at)');
  });
});
