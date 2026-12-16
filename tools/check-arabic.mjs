#!/usr/bin/env node
/**
 * Fails on Arabic words that got split by a stray space.
 *
 * A split word inside a sentence that is teaching German is a typo the reader
 * sees immediately, and it is invisible in a diff review because both halves
 * look like words. This checks a list of known-bad splits, each with the form
 * it should have.
 *
 *   node tools/check-arabic.mjs
 *
 * Exit code 1 when a split is found, 0 when the content is clean.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// [wrong, right]
const SPLITS = [
  // Only real splits: «كل ما» و«بعد ما» و«قبل ما» تراكيب مصرية سليمة، مش كلمات متقسمة.
  ['لا حظ', 'لاحظ'],
  ['لا زم', 'لازم'],
  ['عند ما', 'عندما'],
  ['ما شاء', 'ماشاء'],
  ['إن شاء', 'إنشاء'],
];

const FILES = ['index.html', 'README.md'];

let bad = 0;
for (const file of FILES) {
  let text;
  try {
    text = readFileSync(join(ROOT, file), 'utf8');
  } catch {
    continue;
  }
  const lines = text.split('\n');
  for (const [wrong, right] of SPLITS) {
    lines.forEach((line, i) => {
      if (!line.includes(wrong)) return;
      // a line that shows the wrong form next to the right one is documentation,
      // not a typo in the content
      if (line.includes(right)) return;
      bad++;
      console.log(`${file}:${i + 1}  «${wrong}» — الصح «${right}»`);
      console.log(`    ${line.trim().slice(0, 140)}`);
    });
  }
}

if (bad) {
  console.log(`\n${bad} split word(s) found.`);
  process.exit(1);
}
console.log(`Arabic check: clean (${SPLITS.length} known splits checked in ${FILES.join(', ')}).`);
