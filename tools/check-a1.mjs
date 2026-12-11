#!/usr/bin/env node
/**
 * Measures how much of the official Goethe-Institut A1 word list the app covers.
 *
 *   node tools/check-a1.mjs
 *
 * The list in tools/a1-words.json is the alphabetical Wortliste from
 * https://www.goethe.de/pro/relaunch/prf/de/A1_SD1_Wortliste_02.pdf, main entries
 * only (the document excludes derived sub-entries from the count).
 *
 * It reads the vocabulary out of index.html: the W("…","…") entries and the
 * phrases used in the dialogues, then reports coverage and the first missing
 * words. It never edits anything and always exits 0: it is a measurement, not a
 * gate, so the number shows up in every report instead of being claimed.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LIST = JSON.parse(readFileSync(join(ROOT, 'tools', 'a1-words.json'), 'utf8'));
const HTML = readFileSync(join(ROOT, 'index.html'), 'utf8');

const ARTICLE = /^(der|die|das)\s+/i;
const fold = (s) =>
  s
    .normalize('NFC')
    .toLowerCase()
    .replace(ARTICLE, '')
    .replace(/[.,;:!?"'()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const appWords = new Set();
for (const m of HTML.matchAll(/W\("([^"]+)"/g)) appWords.add(fold(m[1]));
for (const m of HTML.matchAll(/["„]([A-ZÄÖÜ][^"“”]{2,40})["“”]/g)) {
  for (const word of m[1].split(/[^A-Za-zÄÖÜäöüß\-]+/)) {
    if (word.length > 2) appWords.add(fold(word));
  }
}

const covered = [];
const missing = [];
for (const entry of LIST.words) {
  const key = fold(entry);
  (appWords.has(key) ? covered : missing).push(entry);
}

const pct = ((covered.length / LIST.words.length) * 100).toFixed(1);
console.log(`Official Goethe A1 list: ${LIST.words.length} main entries (${LIST.source})`);
console.log(`App vocabulary seen: ${appWords.size} distinct items`);
console.log(`Covered: ${covered.length}/${LIST.words.length} (${pct}%)`);
console.log(`Missing: ${missing.length}`);
console.log(`First missing: ${missing.slice(0, 40).join(', ')}`);
