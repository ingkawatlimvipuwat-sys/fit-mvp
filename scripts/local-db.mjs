#!/usr/bin/env node
/**
 * Start the local Supabase stack (Postgres + Auth + Storage on this machine)
 * and write .env.local so Next.js talks to 127.0.0.1, not the hosted project.
 *
 *   node scripts/local-db.mjs start         — docker up, supabase start, write env, seed photos
 *   node scripts/local-db.mjs env           — rewrite .env.local from a running stack
 *   node scripts/local-db.mjs seed-storage  — upload the sample jersey photo to local Storage
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function run(command, { capture = false } = {}) {
  const result = spawnSync(command, {
    shell: true,
    cwd: root,
    encoding: 'utf8',
    stdio: capture ? 'pipe' : 'inherit',
    env: process.env,
  });
  if (result.status !== 0) {
    if (capture && result.stderr) process.stderr.write(result.stderr);
    process.exit(result.status ?? 1);
  }
  return result.stdout ?? '';
}

function dockerRunning() {
  return spawnSync('docker info', { shell: true, stdio: 'pipe' }).status === 0;
}

function ensureDocker() {
  if (dockerRunning()) return;
  const hasColima = spawnSync('which colima', { shell: true, stdio: 'pipe' }).status === 0;
  if (hasColima) {
    console.log('Docker is not running. Starting Colima...');
    run('colima start');
    if (dockerRunning()) return;
  }
  console.error(
    'Docker is not running. Start Docker Desktop (or `colima start`), then retry `npm run setup:local`.',
  );
  process.exit(1);
}

function parseStatusEnv(raw) {
  const vars = {};
  for (const line of raw.split('\n')) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!match) continue;
    vars[match[1]] = match[2].replace(/^"(.*)"$/, '$1');
  }
  return vars;
}

function upsertEnv(text, pairs) {
  const lines = text.length ? text.split(/\r?\n/) : [];
  while (lines.length && lines.at(-1) === '') lines.pop();
  for (const [key, value] of Object.entries(pairs)) {
    const next = `${key}=${value}`;
    const idx = lines.findIndex((line) => line.startsWith(`${key}=`));
    if (idx === -1) lines.push(next);
    else lines[idx] = next;
  }
  return `${lines.join('\n')}\n`;
}

function writeEnv() {
  const raw = run('npx supabase status -o env', { capture: true });
  const vars = parseStatusEnv(raw);
  const url = vars.API_URL;
  const anon = vars.ANON_KEY;
  const service = vars.SERVICE_ROLE_KEY;
  if (!url || !anon || !service) {
    console.error('Could not read local keys from `npx supabase status -o env`.');
    process.exit(1);
  }

  const envPath = join(root, '.env.local');
  const existing = existsSync(envPath) ? readFileSync(envPath, 'utf8') : '';
  writeFileSync(
    envPath,
    upsertEnv(existing, {
      NEXT_PUBLIC_SUPABASE_URL: url,
      NEXT_PUBLIC_SUPABASE_ANON_KEY: anon,
      SUPABASE_SERVICE_ROLE_KEY: service,
    }),
  );
  console.log(`Wrote local keys to ${envPath}`);
  console.log(`  NEXT_PUBLIC_SUPABASE_URL=${url}`);
}

/** Upload the sample garment photo so seeded photo_url values resolve. */
async function seedStorage() {
  const raw = run('npx supabase status -o env', { capture: true });
  const vars = parseStatusEnv(raw);
  const url = vars.API_URL;
  const service = vars.SERVICE_ROLE_KEY;
  if (!url || !service) {
    console.error('Could not read local keys from `npx supabase status -o env`.');
    process.exit(1);
  }

  const file = join(root, 'public/try-on/shirt.png');
  if (!existsSync(file)) {
    console.error(`Missing sample photo: ${file}`);
    process.exit(1);
  }

  const path = '00000000-0000-0000-0000-000000000001/sample-jersey.png';
  const supabase = createClient(url, service, { auth: { persistSession: false } });
  const { error } = await supabase.storage.from('garment-photos').upload(path, readFileSync(file), {
    cacheControl: '3600',
    upsert: false,
    contentType: 'image/png',
  });
  if (error && !/already exists|Duplicate/i.test(error.message)) {
    console.error('Could not upload sample photo to local Storage:', error.message);
    process.exit(1);
  }
  console.log(`Sample photo ready at ${url}/storage/v1/object/public/garment-photos/${path}`);
}

const command = process.argv[2] ?? 'start';

if (command === 'env') {
  writeEnv();
} else if (command === 'seed-storage') {
  await seedStorage();
} else if (command === 'start') {
  ensureDocker();
  run('npx supabase start');
  writeEnv();
  await seedStorage();
  console.log('\nLocal database is ready. Run `npm run dev` and open http://localhost:3000');
  console.log('Demo login: demo@example.com / password123   shop: /shop/demo');
} else {
  console.error(`Unknown command: ${command}`);
  process.exit(1);
}
