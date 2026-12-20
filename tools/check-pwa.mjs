#!/usr/bin/env node
/**
 * فحص التثبيت والأوفلاين للتطبيق (PWA).
 *
 *   node tools/check-pwa.mjs
 *
 * بيفحص: الـmanifest وأيقوناته، إن الـservice worker بيخزّن كل ملف محلي
 * التطبيق بيشاور عليه، وإن index.html فيه التخزين الدائم والتصدير والاستيراد
 * ورسالة التحديث. البوابة بتفشل (exit 1) لو أي حاجة ناقصة.
 */
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(ROOT, 'index.html'), 'utf8');
const sw = readFileSync(join(ROOT, 'sw.js'), 'utf8');
const man = JSON.parse(readFileSync(join(ROOT, 'manifest.webmanifest'), 'utf8'));

let fails = 0;
const T = (name, ok, extra) => { console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok || !extra ? '' : ' — ' + extra)); if (!ok) fails++; };

// 1) المانيفست
T('manifest name + short_name', !!man.name && !!man.short_name);
T('manifest start_url + scope + display standalone', man.start_url === './' && man.scope === './' && man.display === 'standalone');
T('manifest rtl + lang ar', man.dir === 'rtl' && man.lang === 'ar');
const icons = man.icons || [];
T('manifest has 192 icon', icons.some(i => i.sizes === '192x192'));
T('manifest has 512 icon', icons.some(i => i.sizes === '512x512'));
T('manifest has maskable icon', icons.some(i => i.purpose === 'maskable'));
T('every manifest icon file exists', icons.every(i => existsSync(join(ROOT, i.src))), icons.filter(i => !existsSync(join(ROOT, i.src))).map(i => i.src).join(','));
T('apple-touch-icon file exists', existsSync(join(ROOT, 'apple-touch-icon.png')));
T('apple-touch-icon linked in html', /rel="apple-touch-icon"/.test(html));

// 2) الملفات اللي التطبيق بيشاور عليها لازم تكون متخزّنة في الـservice worker
const swFiles = (sw.match(/var FILES = \[([^\]]*)\]/) || [])[1] || '';
const cached = [...swFiles.matchAll(/'\.\/([^']*)'/g)].map(m => m[1]).filter(Boolean);
const localRefs = new Set();
for (const m of html.matchAll(/(?:href|src)="(?!https?:|data:|#|mailto:)([^"]+)"/g)) {
  const f = m[1].replace(/^\.\//, '').split('?')[0];
  if (f && !f.startsWith('#') && !f.includes('${')) localRefs.add(f);
}
for (const m of html.matchAll(/url\(['"]?(?!https?:|data:)([^)'"]+)/g)) {
  const f = m[1].replace(/^\.\//, '').split('?')[0];
  if (f && !f.includes('${')) localRefs.add(f);
}
const notCached = [...localRefs].filter(f => !cached.includes(f) && f !== 'sw.js');
T('service worker caches every local file the page uses', notCached.length === 0, 'missing: ' + notCached.join(', '));
T('service worker caches the page itself', cached.includes('index.html'));
T('service worker caches the manifest and all icons', ['manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png'].every(f => cached.includes(f)));
const cacheName = (sw.match(/var CACHE = '([^']+)'/) || [])[1] || '';
// النسخة في الصفحة بتتكتب بالأرقام العربية-الهندية، والكاش باللاتينية — بنوحّدهم قبل المقارنة.
const toLatin = (x) => String(x).replace(/[\u0660-\u0669]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
T('cache name carries a version number', /v\d+$/.test(cacheName), cacheName);
const pageVer = toLatin((html.match(/النسخة ([\u0660-\u0669\d]+)/) || [])[1] || '0');
T('cache version matches the page version', cacheName === 'german-learning-v' + pageVer, cacheName + ' vs page ' + pageVer);

// 3) سلوك التحديث
const installBlock = (sw.split("addEventListener('install'")[1] || '').split("addEventListener('message'")[0];
T('service worker waits for the user before activating', /SKIP_WAITING/.test(sw) && !/self\.skipWaiting\(\)/.test(installBlock));
T('page shows an update message', /showUpdateBar/.test(html) && /فيه تحديث جديد/.test(html));

// 4) التخزين الدائم والتصدير والاستيراد
T('page asks for persistent storage', /navigator\.storage\.persist\(\)/.test(html));
T('settings can export a backup file', /expfile/.test(html) && /a\.download/.test(html));
T('settings can import a backup file', /impfile/.test(html) && /type="file"/.test(html) && /readAsText/.test(html));
T('import validates the json before applying', /JSON\.parse\(String\(r\.result\)\)/.test(html));

console.log(fails ? `\nFAILURES: ${fails}` : '\nALL PASSED');
process.exit(fails ? 1 : 0);
