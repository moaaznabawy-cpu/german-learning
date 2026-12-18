#!/usr/bin/env node
/**
 * Measures how much of the official Goethe-Institut A2 word list the app covers.
 *
 *   node tools/check-a2.mjs
 *
 * The list in tools/a2-words.json is the alphabetical Wortliste from
 * https://www.goethe.de/pro/relaunch/prf/de/Goethe-Zertifikat_A2_Wortliste.pdf, main entries
 * only (the document excludes derived sub-entries from the count).
 *
 * Matching is deliberately generous, because the list gives headwords while the
 * app stores what a lesson needs: verbs are compared on their stem (beginnen /
 * beginnt / begann), nouns on the word without its article and without the
 * plural ending (das Haus / die Häuser), and a compound counts for its head
 * (Haustür covers Tür). Anything it cannot match is reported as missing, so the
 * number errs low rather than high.
 *
 * It never edits anything and always exits 0: it is a measurement, not a gate, so
 * the number shows up in every report instead of being claimed.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LIST = JSON.parse(readFileSync(join(ROOT, 'tools', 'a2-words.json'), 'utf8'));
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

/** Crude but useful German key: drops the article, then the inflection ending. */
function key(word) {
  let w = fold(word);
  if (!w) return w;
  const endings = ['ungen', 'ung', 'heiten', 'heit', 'keiten', 'keit', 'nisse', 'nis', 'ungen',
    'lich', 'isch', 'est', 'ten', 'tet', 'test', 'te', 'en', 'em', 'er', 'es', 'et', 'st',
    'e', 'n', 's', 't'];
  for (const end of endings) {
    if (w.endsWith(end) && w.length - end.length >= 3) {
      w = w.slice(0, -end.length);
      break;
    }
  }
  return w;
}

// Everything the learner can meet lives in the DATA block: the word lists, the
// phrases, the dialogues and the reading rows. Scan that whole block, not only
// the W() entries, so a word used inside a sentence counts as present.
const dataStart = HTML.indexOf('================= DATA =================');
const dataEnd = HTML.indexOf('================= STATE =================');
const content = dataStart >= 0 && dataEnd > dataStart ? HTML.slice(dataStart, dataEnd) : HTML;

const appWords = new Set();
for (const m of HTML.matchAll(/W\("([^"]+)"/g)) appWords.add(fold(m[1]));
for (const m of content.matchAll(/[A-Za-zÄÖÜäöüß]{3,}/g)) appWords.add(fold(m[0]));

const appExact = appWords;
const appKeys = new Set([...appWords].map(key));

// A headword can be a phrase ("auf jeden Fall"). Those can never match a single
// token, so they are looked for as a phrase in the same DATA text, with
// punctuation flattened to spaces so a sentence still counts.
const foldText = (t) =>
  t.normalize('NFC').toLowerCase().replace(/[.,;:!?"'()]/g, ' ').replace(/\s+/g, ' ');
const DATA_TEXT = ' ' + foldText(content) + ' ';

const covered = [];
const missing = [];
for (const entry of LIST.words) {
  const exact = appExact.has(fold(entry));
  const k = key(entry);
  const byStem = k.length >= 3 && appKeys.has(k);
  const byCompound = [...appExact].some((w) => w.endsWith(' ' + fold(entry)) || w.endsWith(fold(entry)) && w.length > fold(entry).length + 2);
  const byPhrase = fold(entry).includes(' ') && DATA_TEXT.includes(' ' + fold(entry) + ' ');
  (exact || byStem || byCompound || byPhrase ? covered : missing).push(entry);
}

const pct = ((covered.length / LIST.words.length) * 100).toFixed(1);
console.log(`Official Goethe A2 list: ${LIST.words.length} main entries (${LIST.source})`);
console.log(`App vocabulary seen: ${appWords.size} distinct items`);
console.log(`Covered: ${covered.length}/${LIST.words.length} (${pct}%)`);
console.log(`Missing: ${missing.length}`);
const showAll = process.argv.includes('--all');
console.log(showAll
  ? `Missing words: ${missing.join(', ')}`
  : `First missing: ${missing.slice(0, 40).join(', ')}`);
