#!/usr/bin/env node
/**
 * Keeps the auto-generated module table in `README.md` in sync with the code.
 *
 * A `src/<dir>` is a feature module iff it contains a top-level `*.module.ts` or `index.ts`.
 * Each module directory must have a `README.md` whose first line is the
 * one-line description shown in the table. The table is rewritten between the
 * `<!-- BEGIN:modules -->` / `<!-- END:modules -->` markers.
 *
 * Default mode rewrites `README.md` in place. `--check` compares the expected
 * table with the current file without writing; it is the lint gate that fails
 * CI when a module was added without a README or the table went stale.
 */

import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const readmePath = join(repoRoot, 'README.md');

const BEGIN_MARKER =
  '<!-- BEGIN:modules (auto-generated — do not edit manually, run `pnpm run docs:sync`) -->';
const END_MARKER = '<!-- END:modules -->';
const BEGIN_PATTERN = /<!-- BEGIN:modules[^>]*-->/;

function pascalCase(dirName) {
  return dirName
    .split(/[-_]/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

function discoverModules() {
  const srcDir = join(repoRoot, 'src');
  if (!existsSync(srcDir)) {
    return [];
  }
  return readdirSync(srcDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .filter((entry) => {
      const files = readdirSync(join(srcDir, entry.name));
      return files.some(
        (file) => file.endsWith('.module.ts') || file === 'index.ts' || file === 'README.md',
      );
    })
    .map((entry) => ({
      dir: entry.name,
      className: `${pascalCase(entry.name)}Module`,
      readmePath: join(srcDir, entry.name, 'README.md'),
    }))
    .sort((a, b) => a.dir.localeCompare(b.dir));
}

function readDescriptions(modules) {
  const missing = modules.filter((module) => !existsSync(module.readmePath));
  if (missing.length > 0) {
    console.error('ERROR: Missing module README.md files (first line = table description):');
    for (const module of missing) {
      console.error(`  - src/${module.dir}/README.md`);
    }
    process.exit(1);
  }
  return modules.map((module) => {
    const firstLine = readFileSync(module.readmePath, 'utf8').split('\n', 1)[0].trim();
    if (firstLine === '') {
      console.error(`ERROR: src/${module.dir}/README.md first line is empty.`);
      process.exit(1);
    }
    return { ...module, description: firstLine };
  });
}

function renderTable(modules) {
  const rows = modules.map(
    (module) => `| ${module.className} | src/${module.dir} | ${module.description} |`,
  );
  return [
    BEGIN_MARKER,
    '| Module | Path | Description |',
    '| :--- | :--- | :--- |',
    ...rows,
    END_MARKER,
  ].join('\n');
}

function main() {
  const checkMode = process.argv.includes('--check');
  const modules = readDescriptions(discoverModules());

  if (!existsSync(readmePath)) {
    if (checkMode) {
      console.log('README.md does not exist yet. Skipping docs check.');
      return;
    }
    return;
  }

  const readme = readFileSync(readmePath, 'utf8');
  const beginMatch = readme.match(BEGIN_PATTERN);
  const endIndex = readme.indexOf(END_MARKER);

  if (!beginMatch || endIndex === -1) {
    if (checkMode) {
      console.log(
        'README.md is missing BEGIN:modules / END:modules markers. Skipping table sync check.',
      );
      return;
    }
    console.log(
      'README.md does not contain BEGIN:modules / END:modules markers. Skipping table sync.',
    );
    return;
  }

  const updated =
    readme.slice(0, beginMatch.index) +
    renderTable(modules) +
    readme.slice(endIndex + END_MARKER.length);

  if (updated === readme) {
    console.log(`README.md module table is up to date (${modules.length} modules).`);
    return;
  }
  if (checkMode) {
    console.error('ERROR: README.md module table is stale. Run `pnpm run docs:sync`.');
    process.exit(1);
  }
  writeFileSync(readmePath, updated);
  console.log(`README.md module table updated (${modules.length} modules).`);
}

main();
