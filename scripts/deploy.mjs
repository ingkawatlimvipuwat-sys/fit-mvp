#!/usr/bin/env node
/**
 * Ship the current branch to production.
 *
 * Vercel builds `main` only. This fast-forward merges your branch into main,
 * pushes origin/main, and probes https://fit-mvp-eight.vercel.app.
 *
 *   npm run deploy           — run tests, confirm, merge, push
 *   npm run deploy -- --yes  — skip the confirmation prompt
 *   npm run deploy -- --skip-checks
 *   npm run deploy -- --with-build
 */
import { spawnSync } from 'node:child_process';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const LIVE = 'https://fit-mvp-eight.vercel.app';
const args = new Set(process.argv.slice(2));

function capture(command) {
  const result = spawnSync(command, {
    shell: true,
    cwd: root,
    encoding: 'utf8',
    stdio: 'pipe',
    env: process.env,
  });
  return {
    status: result.status ?? 1,
    stdout: (result.stdout ?? '').trim(),
    stderr: (result.stderr ?? '').trim(),
  };
}

function run(command) {
  console.log(`\n$ ${command}`);
  const result = spawnSync(command, {
    shell: true,
    cwd: root,
    encoding: 'utf8',
    stdio: 'inherit',
    env: process.env,
  });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function git(command) {
  const result = capture(`git ${command}`);
  if (result.status !== 0) {
    if (result.stderr) console.error(result.stderr);
    process.exit(result.status);
  }
  return result.stdout;
}

async function confirm(branch, sha) {
  if (args.has('--yes') || args.has('-y')) return;
  if (!input.isTTY) {
    console.error('Non-interactive shell: pass --yes to deploy.');
    process.exit(1);
  }
  console.log(`\nThis pushes to origin/main. Vercel will update\n  ${LIVE}\n(live shop, live database).`);
  console.log(`Branch: ${branch}`);
  console.log(`Commit: ${sha}`);
  const rl = readline.createInterface({ input, output });
  const answer = await rl.question('Type yes to deploy: ');
  rl.close();
  if (answer.trim().toLowerCase() !== 'yes') {
    console.log('Aborted.');
    process.exit(1);
  }
}

function probeLive() {
  const result = capture(`curl -o /dev/null -sS -w "%{http_code}" --max-time 20 ${LIVE}/`);
  return result.stdout;
}

const branch = git('rev-parse --abbrev-ref HEAD');
if (branch === 'HEAD') {
  console.error('Detached HEAD — check out a branch first.');
  process.exit(1);
}

const dirty = capture('git status --porcelain').stdout;
if (dirty) {
  console.error('Working tree is not clean. Commit or stash first; uncommitted files will not deploy.');
  console.error(dirty);
  process.exit(1);
}

if (!args.has('--skip-checks')) {
  run('npm test');
  if (args.has('--with-build')) {
    run('npm run build');
  }
}

run('git fetch origin');

const localSha = git('rev-parse HEAD');
const originMain = capture('git rev-parse origin/main');
if (originMain.status !== 0) {
  console.error('Could not find origin/main. Fetch failed or the remote has no main branch.');
  process.exit(1);
}

if (localSha === originMain.stdout) {
  console.log(`Already on the same commit as origin/main (${localSha.slice(0, 7)}).`);
  console.log(`Live: ${LIVE}`);
  process.exit(0);
}

const mainHasCommit = capture(`git merge-base --is-ancestor ${localSha} origin/main`);
if (mainHasCommit.status === 0) {
  console.log('origin/main already contains this commit. Nothing to deploy.');
  console.log(`Live: ${LIVE}`);
  process.exit(0);
}

const canFf = capture(`git merge-base --is-ancestor origin/main ${localSha}`);
if (canFf.status !== 0) {
  console.error('Cannot fast-forward origin/main onto this branch (histories have diverged).');
  console.error('Rebase onto origin/main, or open a pull request:');
  console.error(`  https://github.com/ingkawatlimvipuwat-sys/fit-mvp/compare/main...${branch}?expand=1`);
  process.exit(1);
}

await confirm(branch, localSha.slice(0, 7));

if (branch !== 'main') {
  run('git checkout main');
  run('git merge --ff-only origin/main');
  run(`git merge --ff-only ${branch}`);
}

run('git push origin main');

if (branch !== 'main') {
  run(`git checkout ${branch}`);
}

const pushed = git('rev-parse origin/main').slice(0, 7);
console.log(`\nPushed ${pushed} to origin/main.`);
console.log(`Vercel is building ${LIVE} (usually 1–2 minutes).`);
console.log('Hosted Supabase migrations are NOT applied by this script — run those by hand in the SQL editor if the branch added any.');

let code = probeLive();
if (code === '200') {
  console.log(`Live site responded ${code}.`);
} else {
  console.log(`Live site probe returned ${code || 'no response'} — check the Vercel dashboard if it stays down.`);
}

console.log(`\n${LIVE}`);
