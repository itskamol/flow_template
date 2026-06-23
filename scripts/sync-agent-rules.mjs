#!/usr/bin/env node
/**
 * Synchronizes agent rules from the canonical directory `.agents/rules`
 * to harness directories `.cursor/rules` and `.claude/rules`.
 */

import {
  lstatSync,
  mkdirSync,
  readdirSync,
  readlinkSync,
  symlinkSync,
  unlinkSync,
} from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = join(fileURLToPath(new URL('.', import.meta.url)), '..');

const CANONICAL_DIR = '.agents/rules';
const PRESENTATION_DIRS = ['.cursor/rules', '.claude/rules'];
const RULE_EXTENSION = '.mdc';
const INDEX_FILE = 'README.md';

function isMirrored(name) {
  return name.endsWith(RULE_EXTENSION) || name === INDEX_FILE;
}

function listEntries(dir) {
  try {
    return readdirSync(dir);
  } catch {
    return [];
  }
}

function classify(fullPath) {
  let stat;
  try {
    stat = lstatSync(fullPath);
  } catch {
    return 'missing';
  }
  if (stat.isSymbolicLink()) return 'symlink';
  return 'file';
}

function expectedTarget(root, presentationDir, name) {
  return relative(join(root, presentationDir), join(root, CANONICAL_DIR, name));
}

function syncAgentRules({ root = repoRoot, check = false } = {}) {
  const drift = [];
  const actions = [];

  const canonicalDir = join(root, CANONICAL_DIR);
  const canonicalRules = listEntries(canonicalDir)
    .filter((name) => isMirrored(name) && classify(join(canonicalDir, name)) === 'file')
    .sort();
  const canonicalSet = new Set(canonicalRules);

  for (const presentationDir of PRESENTATION_DIRS) {
    const dir = join(root, presentationDir);
    for (const name of canonicalRules) {
      const full = join(dir, name);
      const kind = classify(full);
      const want = expectedTarget(root, presentationDir, name);
      const have = kind === 'symlink' ? readlinkSync(full) : null;

      if (kind === 'symlink' && have === want) continue;

      if (check) {
        drift.push(
          kind === 'missing'
            ? `missing symlink: ${presentationDir}/${name}`
            : `incorrect symlink: ${presentationDir}/${name} -> ${have} (expected ${want})`
        );
        continue;
      }

      mkdirSync(dir, { recursive: true });
      if (kind !== 'missing') unlinkSync(full);
      symlinkSync(want, full);
      actions.push(`linked ${presentationDir}/${name} -> ${want}`);
    }
  }

  // Prune dangling symlinks
  for (const presentationDir of PRESENTATION_DIRS) {
    const dir = join(root, presentationDir);
    for (const name of listEntries(dir)) {
      const full = join(dir, name);
      const kind = classify(full);
      if (kind === 'symlink' && isMirrored(name) && !canonicalSet.has(name)) {
        if (check) {
          drift.push(`stale symlink: ${presentationDir}/${name}`);
          continue;
        }
        unlinkSync(full);
        actions.push(`removed stale symlink ${presentationDir}/${name}`);
      }
    }
  }

  return { ok: drift.length === 0, drift, actions };
}

const check = process.argv.includes('--check');
const result = syncAgentRules({ check });

if (check) {
  if (result.ok) {
    console.log('✅ Agent rule symlinks are consistent.');
    process.exit(0);
  }
  console.error('❌ Agent rule symlink drift detected:\n');
  for (const item of result.drift) console.error(`  - ${item}`);
  console.error('\nRun `node scripts/sync-agent-rules.mjs` to fix.');
  process.exit(1);
}

for (const action of result.actions) console.log(action);
console.log(
  result.actions.length === 0
    ? '✅ Agent rule symlinks already in sync.'
    : `✅ Synced agent rules (${result.actions.length} change(s)).`
);
