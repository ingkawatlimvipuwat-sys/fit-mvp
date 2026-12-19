#!/usr/bin/env node
/**
 * Serve the current `main` commit on this machine. Does not push, and does not
 * use Vercel. The live site at fit-mvp-eight.vercel.app is unchanged.
 *
 * Uncommitted files in this checkout are left out. The build runs from a clean
 * copy of `main` in `.deploy/main`.
 *
 *   npm run deploy:manual
 *   npm run deploy:manual -- --port 4000
 *   npm run deploy:manual -- --host 127.0.0.1
 *   npm run deploy:manual -- --dry-run
 *   npm run deploy:manual -- --reinstall
 *
 * Env comes from `.env.local` in this repo (or `--env-file`). Next inlines the
 * public Supabase URL at build time, so that file must exist before the build.
 * Stop the server with Ctrl+C.
 */
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import net from 'node:net';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const deployDir = join(root, '.deploy', 'main');
const requiredEnv = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
];

const argv = process.argv.slice(2);

function option(name, fallback) {
  const index = argv.indexOf(name);
  if (index === -1) return fallback;
  const value = argv[index + 1];
  if (!value || value.startsWith('--')) {
    console.error(`${name} needs a value.`);
    process.exit(1);
  }
  return value;
}

const port = Number(option('--port', '3000'));
const hostname = option('--host', '0.0.0.0');
const envFile = option('--env-file', join(root, '.env.local'));
const dryRun = argv.includes('--dry-run');
const reinstall = argv.includes('--reinstall');

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  console.error('--port must be an integer from 1 to 65535.');
  process.exit(1);
}

function git(args, { cwd = root, capture = false } = {}) {
  const result = spawnSync('git', args, {
    cwd,
    encoding: 'utf8',
    stdio: capture ? 'pipe' : 'inherit',
  });
  if (result.status !== 0) {
    if (capture && result.stderr) process.stderr.write(result.stderr);
    process.exit(result.status ?? 1);
  }
  return (result.stdout ?? '').trim();
}

function gitOptional(args) {
  const result = spawnSync('git', args, {
    cwd: root,
    encoding: 'utf8',
    stdio: 'pipe',
  });
  if (result.status !== 0) return null;
  return (result.stdout ?? '').trim();
}

function run(command, args, cwd) {
  const result = spawnSync(command, args, {
    cwd,
    stdio: 'inherit',
    env: process.env,
  });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

function parseEnv(text) {
  const vars = {};
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const match = trimmed.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!match) continue;
    vars[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
  }
  return vars;
}

function loadEnv() {
  if (!existsSync(envFile)) {
    console.error(`Missing env file: ${envFile}`);
    console.error('Run `npm run setup:local` for the local database, or pass --env-file.');
    process.exit(1);
  }
  const vars = parseEnv(readFileSync(envFile, 'utf8'));
  const missing = requiredEnv.filter((key) => !vars[key]);
  if (missing.length) {
    console.error(`Env file is missing: ${missing.join(', ')}`);
    process.exit(1);
  }
  return vars;
}

function worktreeListed() {
  const raw = git(['worktree', 'list', '--porcelain'], { capture: true });
  return raw.split('\n').some((line) => line === `worktree ${deployDir}`);
}

function ensureWorktree(sha) {
  mkdirSync(join(root, '.deploy'), { recursive: true });
  if (!existsSync(deployDir)) {
    git(['worktree', 'add', '--detach', deployDir, sha]);
    return;
  }
  if (!worktreeListed()) {
    console.error(`${deployDir} exists but is not a git worktree. Remove that folder and retry.`);
    process.exit(1);
  }
  git(['checkout', '--detach', sha], { cwd: deployDir });
}

function installIfNeeded() {
  const lockPath = join(deployDir, 'package-lock.json');
  if (!existsSync(lockPath)) {
    console.error('main has no package-lock.json, so npm ci cannot run.');
    process.exit(1);
  }
  const hash = createHash('sha256').update(readFileSync(lockPath)).digest('hex');
  const stamp = join(deployDir, 'node_modules', '.deploy-lock-hash');
  const installed = existsSync(stamp) && readFileSync(stamp, 'utf8') === hash;
  if (installed && !reinstall) {
    console.log('Dependencies already match package-lock.json.');
    return;
  }
  run('npm', ['ci'], deployDir);
  writeFileSync(stamp, hash);
}

function portFree(listenPort, host) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.unref();
    server.once('error', () => resolve(false));
    server.listen(listenPort, host, () => {
      server.close(() => resolve(true));
    });
  });
}

const sha = git(['rev-parse', 'main'], { capture: true });
const subject = git(['log', '-1', '--format=%s', 'main'], { capture: true });
const originMain = gitOptional(['rev-parse', 'origin/main']);
const env = loadEnv();

console.log(`Serving local main ${sha.slice(0, 7)} — ${subject}`);
console.log('Uncommitted files in this folder are not included.');
if (originMain && originMain !== sha) {
  console.log(`origin/main is ${originMain.slice(0, 7)}, which is a different commit. This script serves local main.`);
}
console.log(`Database: ${env.NEXT_PUBLIC_SUPABASE_URL}`);
console.log(`Open http://localhost:${port}  (Ctrl+C to stop)`);

if (dryRun) {
  console.log('Dry run: no checkout, install, or server.');
  process.exit(0);
}

if (!(await portFree(port, hostname))) {
  console.error(`Port ${port} is already in use. Stop the other server, or pass --port.`);
  process.exit(1);
}

ensureWorktree(sha);
copyFileSync(envFile, join(deployDir, '.env.local'));
installIfNeeded();
run('npm', ['run', 'build'], deployDir);

console.log(`\nProduction server for main ${sha.slice(0, 7)} at http://localhost:${port}`);
const child = spawn('npm', ['run', 'start', '--', '--port', String(port), '--hostname', hostname], {
  cwd: deployDir,
  stdio: 'inherit',
  env: process.env,
});

function stop() {
  child.kill('SIGINT');
}
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
child.on('exit', (code, signal) => {
  if (signal) process.exit(0);
  process.exit(code ?? 0);
});
