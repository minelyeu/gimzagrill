#!/usr/bin/env node
// Пререндер: вписывает меню из content.js прямо в index.html — так его видят Яндекс, Google и превью ссылок.
// Запуск после правки content.js:  node tools/build.mjs
// Код сборки тот же, что работает в браузере (js/render.js), поэтому страница и HTML совпадают.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ctx = vm.createContext({});
ctx.window = ctx;
for (const f of ['content.js', 'js/art.js', 'js/render.js']) vm.runInContext(readFileSync(resolve(root, f), 'utf8'), ctx, { filename: f });
const D = ctx.GIMZA, R = ctx.GimzaRender;
const P = R.page(D);
const ld = R.jsonld(D).map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n  ');

let html = readFileSync(resolve(root, 'index.html'), 'utf8');
const put = (name, value) => {
  const re = new RegExp(`<!--${name}-->[\\s\\S]*?<!--/${name}-->`);
  if (!re.test(html)) throw new Error(`нет метки <!--${name}--> в index.html`);
  html = html.replace(re, () => `<!--${name}-->${value}<!--/${name}-->`);
};
put('ld', '\n  ' + ld + '\n  ');
put('nav', P.nav); put('promos', P.promos); put('dots', P.dots); put('facts', P.facts); put('strip', P.strip); put('menu', P.sections); put('points', P.points);
writeFileSync(resolve(root, 'index.html'), html);
const n = (D.items || []).filter((it) => !it.hidden).length;
console.log(`index.html: ${n} блюд, ${(D.categories || []).length} разделов, ${(D.points || []).length} точки`);
