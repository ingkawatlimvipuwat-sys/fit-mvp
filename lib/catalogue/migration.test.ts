import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = join(process.cwd(), 'supabase/migrations');
const files = readdirSync(dir).filter(f => f.endsWith('.sql'));
const sql = readFileSync(join(dir, '0001_schema.sql'), 'utf8')
  .replace(/--.*$/gm, '').toLowerCase();

describe('supabase/migrations is one current schema file', () => {
  it('contains only 0001_schema.sql', () => {
    expect(files).toEqual(['0001_schema.sql']);
  });

  it('creates the catalogue tables with row level security', () => {
    for (const t of ['folders', 'products', 'product_pickers', 'tags', 'product_tags']) {
      expect(sql).toContain(`create table public.${t} `);
      expect(sql).toContain(`alter table public.${t} enable row level security`);
    }
  });

  it('makes every garment a product version, with picks and value_order', () => {
    expect(sql).toMatch(/product_id\s+uuid not null references public\.products\(id\)/);
    expect(sql).toMatch(/picks\s+jsonb not null default '\{\}'::jsonb/);
    expect(sql).toMatch(/value_order text\[\] not null default '\{\}'/);
  });

  it('gives catalogue tables no anon read policy', () => {
    for (const t of ['folders', 'products', 'product_pickers', 'tags', 'product_tags']) {
      const policy = sql.match(new RegExp(`create policy "[^"]+" on public\\.${t}[\\s\\S]*?;`));
      expect(policy?.[0] ?? '').not.toMatch(/to anon/);
    }
  });
});
