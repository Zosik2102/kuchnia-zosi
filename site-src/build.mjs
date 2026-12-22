// Generator strony i PDF-ów: npm run build (wynik w folderze docs/)
import fs from 'fs';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import QRCode from 'qrcode';
import sharp from 'sharp';
import puppeteer from 'puppeteer-core';
import { recipes, categories } from './recipes.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'site-src');
const OUT = path.join(ROOT, 'docs');
const CONFIG = { title: 'Kitchen Destruction', subtitle: 'Recipes for controlled chaos', url: 'https://zosik2102.github.io/kuchnia-zosi/' };

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// w każdej kategorii alfabetycznie po nazwie
const ordered = categories.flatMap(c => recipes.filter(r => r.category === c.id).sort((a, b) => a.title.localeCompare(b.title, 'pl')));
if (ordered.length !== recipes.length) throw new Error('Któryś przepis ma nieznaną kategorię');
const catName = id => categories.find(c => c.id === id).name;

// chromowane serce (ozdoba, ikona i zastępcze zdjęcie)
const heart = (id = 'h') => `<svg viewBox="0 0 100 90" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="#e6b9c6"/><stop offset=".45" stop-color="#8f6673"/><stop offset=".6" stop-color="#f8e7ed"/><stop offset=".8" stop-color="#b98996"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><path d="M50 86C20 64 4 48 4 28C4 14 15 4 28 4c10 0 18 6 22 14C54 10 62 4 72 4c13 0 24 10 24 24c0 20-16 36-46 58Z" fill="url(#${id})" stroke="#5a2e3c" stroke-width="3"/><path d="M16 27c1-8 7-13 14-13" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`;
const folderIcon = '<svg viewBox="0 0 64 50" aria-hidden="true"><path d="M3 8h22l6 6h30v33H3Z" fill="#eddae2" stroke="#5a2e3c" stroke-width="3"/><path d="M3 19h58v28H3Z" fill="#f8f4ee" stroke="#5a2e3c" stroke-width="3"/></svg>';
const win = (name, inner, cls = '', close = '') => `<section class="win ${cls}"><div class="bar"><span>${esc(name)}</span>${close ? `<a class="close" href="${close}" aria-label="Zamknij przepis">✕</a>` : ''}</div>${inner}</section>`;

// ── strony A5 ──
const chrome = () => ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p => fs.existsSync(p));
const isWeb = r => r.source?.url.startsWith('http');
const fit = {}; // dobrane rozmiary czcionki, klucz: slug|strona
const qr = async url => QRCode.toString(url, { type: 'svg', margin: 0, color: { dark: '#000', light: '#0000' } });
const notes = `<div class="notes">${'<i></i>'.repeat(32)}</div>`;
const page = (cls, name, inner, attrs = '') => `<section class="a5 ${cls}" ${attrs}><div class="frame"><div class="bar"><span>${esc(name)}</span></div><div class="in">${inner}</div></div></section>`;
const foot = (left, pg) => `<div class="foot">${left}<span class="pg">${pg}</span></div>`;

async function a5Pages(r, prefix, pageNo) {
  const ing = r.ingredients.map(g => `${g.group ? `<h3>${esc(g.group)}</h3>` : ''}<ul class="ings">${g.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`).join('');
  const src = r.source && isWeb(r) ? `<div class="qr">${await qr(r.source.url)}</div><span>Oryginał: ${esc(r.source.name)}</span>` : `<span>${esc(CONFIG.title)}</span>`;
  const tags = [r.origin, r.servings, r.time].filter(Boolean).map(t => `<span>${esc(t)}</span>`).join('');
  const size = p => `data-key="${r.slug}|${p}" style="${fit[`${r.slug}|${p}`] ?? ''}"`;
  return [
    page('p1', `${r.slug}.txt`, `<h1>${esc(r.title)}</h1><div class="tags">${tags}</div>${r.image ? `<div class="photo${r.ingredients.flatMap(g => g.items).length > 11 ? ' low' : ''}"><img src="${prefix}img/${r.slug}.jpg" alt=""></div>` : ''}
      <div class="body"><p class="intro">${esc(r.intro)}</p><h2>Składniki</h2>${ing}</div>${foot(`<span>${esc(catName(r.category))}</span>`, pageNo ?? '1/2')}`, size(1)),
    page('p2', `${r.slug}.txt`, `<h1>${esc(r.title)}</h1><div class="body"><h2>Przygotowanie</h2><ol>${r.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
      ${r.tips?.length ? `<div class="tipbox"><b>Wskazówki</b><ul>${r.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}${notes}</div>${foot(src, pageNo ? pageNo + 1 : '2/2')}`, size(2)),
  ];
}

// ── szkielet HTML ──
// numer wersji w adresach stylów i skryptów: nowa strona nigdy nie dostanie starych plików z pamięci przeglądarki
const VER = crypto.createHash('md5').update(['style.css', 'a5.css', 'app.js', 'my.js'].map(f => fs.readFileSync(path.join(SRC, f), 'utf8')).join('')).digest('hex').slice(0, 8);
const layout = ({ title, prefix, body, slug = '', extra = '', script = true }) => `<!DOCTYPE html>
<html lang="pl"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title><meta name="theme-color" content="#cfa0ab"><meta name="robots" content="noindex">
<link rel="icon" href="${prefix}assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${prefix}assets/icon-192.png">
<link rel="manifest" href="${prefix}manifest.webmanifest">
<link rel="stylesheet" href="${prefix}assets/fonts.css">
<link rel="stylesheet" href="${prefix}assets/style.css?v=${VER}">
<link rel="stylesheet" href="${prefix}assets/a5.css?v=${VER}">
<style>@media print { @page { margin: 0 } body { background: #fff; padding: 0; margin: 0; min-height: 0 } body > *:not(.print-root) { display: none !important } .print-root { display: block !important } }</style>${extra}
</head>
<body data-slug="${slug}">
${body}
${script ? `<script>window.KD=${JSON.stringify({ site: CONFIG.title, prefix, categories: categories.map(({ id, name }) => ({ id, name })) })}</script>
<script src="${prefix}assets/my.js?v=${VER}" defer></script>
<script src="${prefix}assets/app.js?v=${VER}" defer></script>` : ''}
</body></html>`;

const menubar = home => `<nav class="menubar"><a href="${home || './'}">♥ ${esc(CONFIG.title)}</a><span class="right">smacznego ♥</span></nav>`;
const taskbar = home => `<div class="taskbar"><a class="start" href="${home || './'}">♥ start</a><a class="add" href="${home}dodaj/">+ Dodaj przepis</a><span id="clock"></span></div>`;

function indexPage() {
  const folders = [{ id: 'all', name: 'Wszystko' }, ...categories].map(c => {
    const n = c.id === 'all' ? recipes.length : recipes.filter(r => r.category === c.id).length;
    const hide = !n && !['all', 'dania-glowne'].includes(c.id);
    return `<button class="folder"${hide ? ' hidden' : ''} data-f="${c.id}" aria-pressed="${c.id === 'all'}">${folderIcon}<span>${esc(c.name)} (${n})</span></button>`;
  }).join('');
  const cards = ordered.map(r => `<a class="card" data-cat="${r.category}" href="przepis/${r.slug}/"><div class="ph">${r.image ? `<img src="img/${r.slug}.jpg" alt="" loading="lazy">` : heart('c-' + r.slug)}</div>
    <div class="tx"><h3>${esc(r.title)}</h3><div class="meta">${esc(catName(r.category))} · ${esc(r.time)}</div></div></a>`).join('');
  const body = `${menubar('')}<main class="wrap">
    <div class="desktop">
      ${win('witaj.txt', `<div class="in hello"><h1>${esc(CONFIG.title)}</h1><p class="subtitle" lang="en">${esc(CONFIG.subtitle)}</p></div>`)}
      <div class="side"><div class="heart">${heart('deco')}</div>
        <div id="druk">${win('drukuj_ksiazke.exe', `<div class="in stack"><h2>Cała książka do druku</h2><a class="btn" href="pdf/ksiazka-kolor.pdf">Kolorowa (PDF)</a><a class="btn light" href="pdf/ksiazka-czarno-biala.pdf">Czarno-biała (PDF)</a></div>`)}</div>
      </div>
    </div>
    <div class="folders">${folders}</div>
    <div id="przepisy">${win('przepisy', `<div class="in"><div class="cards">${cards}</div><p id="empty" hidden>Ten folder jest jeszcze pusty ♡</p></div>
      <div class="status">C:\\kuchnia\\<span id="path">wszystkie</span> · przepisów: <span id="count">${recipes.length}</span></div>`)}</div>
  </main>${taskbar('')}`;
  fs.writeFileSync(path.join(OUT, 'index.html'), layout({ title: CONFIG.title, prefix: '', body }));
}

async function recipePages() {
  for (const r of ordered) {
    const prefix = '../../';
    const ing = r.ingredients.map((g, gi) => `${g.group ? `<h3>${esc(g.group)}</h3>` : ''}<ul>${g.items.map((t, i) => `<li><label><input type="checkbox" value="${gi}:${esc(t)}"><span>${esc(t)}</span></label></li>`).join('')}</ul>`).join('');
    const tags = [catName(r.category), r.origin, r.servings, r.time].filter(Boolean).map(t => `<span>${esc(t)}</span>`).join('');
    const body = `${menubar(prefix)}<main class="wrap">
      <div class="r-top">
        ${win(`${r.slug}.txt`, `<div class="in"><h1>${esc(r.title)}</h1><div class="tags">${tags}</div><p>${esc(r.intro)}</p></div>`, '', prefix)}
        ${win(`${r.slug}.jpg`, `<div class="ph">${r.image ? `<img src="${prefix}img/${r.slug}.jpg" alt="${esc(r.title)}">` : heart('r')}</div>`, 'r-photo', prefix)}
      </div>
      <div class="tools"><div class="group"><button class="btn" data-print="color">Drukuj (kolor)</button><button class="btn light" data-print="eco">Drukuj (czarno-biało)</button></div><div class="group end"><button class="btn light" id="wake" aria-pressed="false" hidden>☼ Nie gaś ekranu</button>${r.source ? `<a class="btn" href="${isWeb(r) ? '' : prefix}${esc(r.source.url)}" target="_blank" rel="noopener">Oryginalny przepis ↗</a>` : ''}</div></div>
      <p class="phone-hint">Na telefonie przycisk druku otwiera PDF. Wydrukuj go przez „Udostępnij” albo menu ⋮ → „Drukuj”.</p>
      <div class="r-body">
        ${win('skladniki.lst', `<div class="in ing"><h2>Składniki</h2><div class="progress"><i id="bar"></i></div><div class="have"><span id="have"></span><button id="reset">wyczyść</button></div>${ing}</div>`)}
        ${win('przygotowanie.doc', `<div class="in"><h2>Przygotowanie</h2><ol class="steps">${r.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
          ${r.tips?.length ? `<div class="tips"><h3>Wskazówki</h3><ul>${r.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}</div>`)}
      </div>
    </main>${taskbar(prefix)}
    <div class="print-root m-color"><div class="sheet">${(await a5Pages(r, prefix)).join('')}</div></div>`;
    const dir = path.join(OUT, 'przepis', r.slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), layout({ title: `${r.title} · ${CONFIG.title}`, prefix, body, slug: r.slug }));
  }
}

// ── własne przepisy: formularz i strona podglądu (treść wypełnia my.js) ──
function ownPages() {
  const prefix = '../';
  const field = (label, name, extra = '') => `<label>${label}<input name="${name}" ${extra}></label>`;
  const form = `<form id="form" class="in" novalidate>
    <h1 id="heading">Dodaj przepis</h1>
    <p class="note">Przepis zapisze się tylko na tym urządzeniu, w tej przeglądarce. Inni go nie zobaczą.</p>
    ${field('Tytuł', 'title', 'required')}
    <label>Kategoria<select name="category">${categories.map(c => `<option value="${c.id}"${c.id === 'slodkie' ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label>
    <label>Opis<textarea name="intro" rows="3"></textarea></label>
    <div class="three">${field('Czas', 'time', 'placeholder="np. 30 min"')}${field('Porcje / forma', 'servings', 'placeholder="np. 4 porcje"')}${field('Skąd przepis', 'origin', 'placeholder="np. od babci"')}</div>
    <h2>Zdjęcie</h2>
    <div class="box"><div id="preview"></div><label class="more file">Wybierz zdjęcie<input type="file" id="photo" accept="image/*"></label><button type="button" class="more" id="nophoto" hidden>Usuń zdjęcie</button></div>
    <h2>Składniki</h2><div id="groups"></div><button type="button" class="more" id="add-group">+ kategoria składników</button>
    <h2>Przygotowanie</h2><div class="box"><div id="steps"></div><button type="button" class="more" id="add-step">+ punkt</button></div>
    <h2>Wskazówki</h2><div class="box"><div id="tips"></div><button type="button" class="more" id="add-tip">+ wskazówka</button></div>
    <h2>Źródło</h2>
    ${field('Link (opcjonalnie)', 'source', 'type="url" placeholder="https://..."')}
    <p id="error" role="alert"></p>
    <div class="actions"><button class="btn light" type="button" data-cancel>Anuluj</button><button class="btn" type="submit">Zapisz przepis</button></div>
  </form>`;
  const formWin = `<section class="win form-win"><div class="bar"><span>nowy_przepis.doc</span><button type="button" class="close" data-cancel aria-label="Zamknij bez zapisywania">✕</button></div>${form}</section>`;
  for (const [dir, title, main] of [['dodaj', 'Dodaj przepis', formWin], ['moj', 'Mój przepis', '<div id="mine"></div>']]) {
    fs.mkdirSync(path.join(OUT, dir), { recursive: true });
    const body = `${menubar(prefix)}<main class="wrap">${main}</main>${taskbar(prefix)}${dir === 'moj' ? '<div class="print-root m-color"></div>' : ''}`;
    fs.writeFileSync(path.join(OUT, dir, 'index.html'), layout({ title: `${title} · ${CONFIG.title}`, prefix, body }));
  }
}

// ── książka PDF (A5). Parzysta liczba stron, każdy przepis na przodzie i tyle jednej kartki. ──
async function books() {
  const lines = n => page('', 'notatki.txt', notes + foot(`<span>${esc(CONFIG.title)}</span>`, n));
  const pages = [];
  let toc = '', pg = 5;
  for (const c of categories) {
    const items = ordered.filter(r => r.category === c.id);
    if (!items.length) continue;
    toc += `<h3>${esc(c.name)}</h3><ul>`;
    for (const r of items) { toc += `<li><b>${esc(r.title)}</b><i></i><span>${pg}</span></li>`; pages.push(...await a5Pages(r, '', pg)); pg += 2; }
    toc += '</ul>';
  }
  const siteQr = await qr(CONFIG.url);
  const all = [
    page('cover', 'witaj.txt', `<div class="big">${heart('cov')}</div><h1>${esc(CONFIG.title)}</h1><p lang="en">${esc(CONFIG.subtitle)}</p><div class="siteqr">${siteQr}</div><p class="small">wersja mobilna</p>`),
    lines(2),
    page('toc', 'spis_tresci.doc', `<h1>Spis treści</h1><div class="body">${toc}</div>${foot(`<span>${esc(CONFIG.title)}</span>`, 3)}`),
    lines(4), ...pages, lines(pg),
    page('cover', 'koniec.txt', `<div class="big">${heart('back')}</div><h1>Smacznego!</h1>`),
  ];
  const css = '<style>@page { size: 148mm 210mm; margin: 0 } body { margin: 0; padding: 0; background: #fff; min-height: 0 } .print-root { display: block !important } .a5 { break-after: page } .a5:last-child { break-after: auto }</style>';
  const tmp = path.join(OUT, '_book.html');
  fs.writeFileSync(tmp, layout({ title: 'Książka', prefix: '', body: `<div class="print-root m-color" id="root">${all.join('')}</div>`, extra: css, script: false }).replace(/<style>@media print[\s\S]*?<\/style>/, ''));

  const browser = await puppeteer.launch({ executablePath: chrome(), headless: true });
  const p = await browser.newPage();
  await p.goto(pathToFileURL(tmp).href, { waitUntil: 'networkidle0' });
  for (const [mode, file] of [['color', 'ksiazka-kolor.pdf'], ['eco', 'ksiazka-czarno-biala.pdf']]) {
    // zmniejsza czcionkę na stronach, które się nie mieszczą
    const tooLong = await p.evaluate(async m => {
      document.getElementById('root').className = 'print-root m-' + m;
      await document.fonts.ready;
      return [...document.querySelectorAll('.a5')].filter(el => {
        const body = el.querySelector('.body');
        if (!body) return false;
        for (let s = 10.5; s >= 7.5; s -= 0.25) {
          el.style.setProperty(`--fs-${m}`, s + 'pt');
          if (body.scrollHeight <= body.clientHeight + 1) return false;
        }
        return true;
      }).map(el => el.querySelector('h1').textContent);
    }, mode);
    if (tooLong.length) console.warn('UWAGA, nie mieści się na stronie:', tooLong.join(', '));
    Object.assign(fit, ...await p.evaluate(prev => [...document.querySelectorAll('.a5[data-key]')].map(el => ({ [el.dataset.key]: el.getAttribute('style') })), null));
    await p.pdf({ path: path.join(OUT, 'pdf', file), preferCSSPageSize: true, printBackground: true });
  }
  await browser.close();
  fs.rmSync(tmp);
  console.log('PDF-y gotowe, stron:', all.length);
}

// ── PDF każdego przepisu dla telefonów: ich przeglądarki ucinają wydruk strony, a PDF ma stały, poziomy układ jak na komputerze ──
async function recipePdfs() {
  const browser = await puppeteer.launch({ executablePath: chrome(), headless: true });
  const p = await browser.newPage();
  for (const r of ordered) {
    await p.goto(pathToFileURL(path.join(OUT, 'przepis', r.slug, 'index.html')).href, { waitUntil: 'networkidle0' });
    for (const [mode, name] of [['color', 'kolor'], ['eco', 'czarno-bialy']]) {
      await p.evaluate(async m => { document.querySelector('.print-root').className = 'print-root m-' + m; await document.fonts.ready; }, mode);
      const pdf = await p.pdf({ path: path.join(OUT, 'pdf', `${r.slug}-${name}.pdf`), preferCSSPageSize: true, printBackground: true });
      const n = (Buffer.from(pdf).toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
      if (n !== 1) console.warn('UWAGA, PDF ma stron:', n, r.slug, name);
    }
  }
  await browser.close();
}

// ── pliki statyczne ──
function assets() {
  let css = '';
  for (const [pkg, files] of [['lora', ['500-italic', '600', '700']], ['dm-sans', ['400', '400-italic', '700']], ['vt323', ['400']]]) {
    for (const f of files) {
      const dir = path.join(ROOT, 'node_modules/@fontsource', pkg);
      for (const block of fs.readFileSync(path.join(dir, f + '.css'), 'utf8').match(/@font-face\s*{[^}]*}/g)) {
        const file = block.match(/files\/([^)]+-latin(-ext)?-[^)]+\.woff2)/)?.[1];
        if (!file) continue;
        fs.copyFileSync(path.join(dir, 'files', file), path.join(OUT, 'assets/fonts', file));
        css += block.replace(/src:[^;]*;/, `src: url(fonts/${file}) format('woff2');`) + '\n';
      }
    }
  }
  fs.writeFileSync(path.join(OUT, 'assets/fonts.css'), css);
  fs.cpSync(path.join(SRC, 'oryginaly'), path.join(OUT, 'oryginaly'), { recursive: true });
  for (const f of ['style.css', 'a5.css', 'app.js', 'my.js']) fs.copyFileSync(path.join(SRC, f), path.join(OUT, 'assets', f));
}

async function images() {
  for (const r of recipes.filter(r => r.image))
    await sharp(path.join(SRC, 'img', r.image + '.jpg')).rotate().resize({ width: 1000, withoutEnlargement: true }).jpeg({ quality: 78 }).toFile(path.join(OUT, 'img', r.slug + '.jpg'));
  const icon = heart('i').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
  fs.writeFileSync(path.join(OUT, 'assets/favicon.svg'), icon);
  for (const s of [192, 512]) {
    const inner = await sharp(Buffer.from(icon.replace('<svg ', `<svg width="${s}" `))).resize(Math.round(s * 0.7)).png().toBuffer();
    await sharp({ create: { width: s, height: s, channels: 4, background: '#eddae2' } }).composite([{ input: inner }]).png().toFile(path.join(OUT, `assets/icon-${s}.png`));
  }
}

function pwa() {
  fs.writeFileSync(path.join(OUT, 'manifest.webmanifest'), JSON.stringify({
    name: CONFIG.title, short_name: CONFIG.title, start_url: './', scope: './', display: 'standalone', background_color: '#f8f4ee', theme_color: '#cfa0ab', lang: 'pl',
    icons: [192, 512].map(s => ({ src: `assets/icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png' })),
  }, null, 1));
  const files = fs.readdirSync(OUT, { recursive: true, withFileTypes: true }).filter(f => f.isFile() && !/\.pdf$|^[_.]|^sw\.js$/.test(f.name))
    .map(f => path.relative(OUT, path.join(f.parentPath, f.name)).replace(/\\/g, '/')).map(f => f.endsWith('index.html') ? f.replace(/index\.html$/, '') || './' : f);
  fs.writeFileSync(path.join(OUT, 'sw.js'), fs.readFileSync(path.join(SRC, 'sw.js'), 'utf8').replace('__FILES__', JSON.stringify(files)).replace('__VER__', Date.now()));
}

// docs/ powstaje od zera, żeby usunięte przepisy nie zostawały na stronie
fs.rmSync(OUT, { recursive: true, force: true });
for (const d of ['img', 'assets/fonts', 'pdf']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
assets();
await images();
indexPage();
await books(); // najpierw książka: ustala rozmiary czcionek
await recipePages();
await recipePdfs();
ownPages();
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
pwa();
console.log('OK: przepisów', recipes.length);
