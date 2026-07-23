#!/usr/bin/env node
/**
 * Validates skills-contrib SKILL.md frontmatter.
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = join(fileURLToPath(new URL('.', import.meta.url)), '..');

export const SKILLS_DIR = 'skills-contrib';
export const MAX_DESCRIPTION_LENGTH = 1024;

export function parseFrontmatter(content) {
  const match = content.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const data = {};
  const lines = match[1].split(/\r?\n/);
  let inDescriptionBlock = false;
  let descriptionLines = [];

  for (const line of lines) {
    if (inDescriptionBlock) {
      // If the line starts with spaces, it's part of the folded description
      const indentMatch = line.match(/^(\s+)(.*)$/);
      if (indentMatch) {
        descriptionLines.push(indentMatch[2]);
        continue;
      }
      inDescriptionBlock = false;
      data.description = descriptionLines.join(' ');
    }

    const partsMatch = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!partsMatch) continue;

    const key = partsMatch[1];
    const val = partsMatch[2].trim();

    if (key === 'description' && (val === '>' || val === '>-' || val === '|' || val === '|-')) {
      inDescriptionBlock = true;
      descriptionLines = [];
    } else {
      if (
        val.includes(': ') &&
        !((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'")))
      ) {
        throw new Error(
          'YAML syntax error: unquoted colon followed by space is not allowed in single-line mapping values',
        );
      }
      if (val === 'true') data[key] = true;
      else if (val === 'false') data[key] = false;
      else data[key] = val.replace(/^['"]|['"]$/g, '');
    }
  }

  if (inDescriptionBlock) {
    data.description = descriptionLines.join(' ');
  }

  return data;
}

export function validateSkillMd(content) {
  const errors = [];
  const fmMatch = content.match(/^---\s*\r?\n([\s\S]*?)\r?\n---/);
  if (!fmMatch) {
    errors.push('missing frontmatter block');
    return errors;
  }

  let data;
  try {
    data = parseFrontmatter(content);
    if (!data || typeof data !== 'object') {
      errors.push('invalid frontmatter structure');
      return errors;
    }
  } catch (error) {
    const message = error instanceof Error ? error.message.split('\n')[0] : String(error);
    errors.push(`frontmatter parse error: ${message}`);
    return errors;
  }

  if (typeof data.name !== 'string' || !data.name.trim()) {
    errors.push("missing or invalid 'name' (must be a non-empty string)");
  }

  if (typeof data.description !== 'string' || !data.description.trim()) {
    errors.push("missing or invalid 'description' (must be a non-empty string)");
  } else if (data.description.length > MAX_DESCRIPTION_LENGTH) {
    errors.push(
      `description exceeds ${MAX_DESCRIPTION_LENGTH} characters (${data.description.length}); use a folded block scalar (description: >) or shorten the text`,
    );
  }

  return errors;
}

function listSkillFiles(root, skillsDir = SKILLS_DIR) {
  const base = join(root, skillsDir);
  let entries;
  try {
    entries = readdirSync(base);
  } catch {
    return [];
  }

  const files = [];
  for (const name of entries) {
    const skillDir = join(base, name);
    if (!statSync(skillDir).isDirectory()) continue;
    const skillMd = join(skillDir, 'SKILL.md');
    try {
      if (statSync(skillMd).isFile()) {
        files.push({ dirName: name, path: skillMd });
      }
    } catch {
      // no SKILL.md in this directory
    }
  }
  return files.sort((a, b) => a.dirName.localeCompare(b.dirName));
}

export function validateSkillFile(filePath, root) {
  const content = readFileSync(filePath, 'utf8');
  const errors = validateSkillMd(content);
  if (errors.length === 0) return null;
  return {
    file: relative(root, filePath),
    errors,
  };
}

export function runCheck({ root = repoRoot, skillsDir = SKILLS_DIR, files } = {}) {
  if (files?.length) {
    return files.map((file) => validateSkillFile(file, root)).filter((offence) => offence !== null);
  }

  const offences = [];
  for (const { path } of listSkillFiles(root, skillsDir)) {
    const content = readFileSync(path, 'utf8');
    const errors = validateSkillMd(content);
    if (errors.length > 0) {
      offences.push({
        file: relative(root, path),
        errors,
      });
    }
  }
  return offences;
}

function main() {
  const files = process.argv.slice(2).filter((arg) => !arg.startsWith('-'));
  const offences = runCheck(files.length > 0 ? { files } : {});
  if (offences.length === 0) {
    console.log(`All ${SKILLS_DIR} skills passed validation.`);
    return 0;
  }

  console.error('Skill validation failed:\n');
  for (const { file, errors } of offences) {
    for (const error of errors) {
      console.error(`  ${file}: ${error}`);
    }
  }
  console.error(
    '\nUnparseable frontmatter is silently skipped by `skills add` during prepare. ' +
      'Use a folded block scalar (description: >) when the description contains colons.',
  );
  return 1;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.exit(main());
}
