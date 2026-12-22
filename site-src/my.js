// Własne przepisy dodawane na stronie. Zapisują się tylko na tym urządzeniu (localStorage).
// Ładowany przed app.js, żeby foldery, odhaczanie i druk działały też dla nich.
(() => {
  const KEY = 'moje-przepisy';
  const { site, prefix, categories } = window.KD;
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const save = list => localStorage.setItem(KEY, JSON.stringify(list));
  const catName = id => categories.find(c => c.id === id)?.name ?? '';
  const webUrl = u => (/^https?:\/\//i.test(u || '') ? u : '');
  const photo = r => (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(r.image || '') ? r.image : '');
  const id = new URLSearchParams(location.search).get('id');
  const all = load();
  const heart = '<svg viewBox="0 0 100 90" aria-hidden="true"><path d="M50 86C20 64 4 48 4 28C4 14 15 4 28 4c10 0 18 6 22 14C54 10 62 4 72 4c13 0 24 10 24 24c0 20-16 36-46 58Z" fill="#cfa0ab" stroke="#5a2e3c" stroke-width="3"/></svg>';
  const win = (name, inner, cls = '', close = '') => `<section class="win ${cls}"><div class="bar"><span>${esc(name)}</span>${close ? `<a class="close" href="${close}" aria-label="Zamknij przepis">✕</a>` : ''}</div>${inner}</section>`;

  // ── strona główna: karty i foldery ──
  const cards = document.querySelector('.cards');
  if (cards && all.length) {
    for (const r of all) {
      cards.insertAdjacentHTML('beforeend', `<a class="card" data-cat="${esc(r.category)}" href="moj/?id=${encodeURIComponent(r.id)}"><div class="ph">${photo(r) ? `<img src="${photo(r)}" alt="">` : heart}</div>
        <div class="tx"><h3>${esc(r.title)}</h3><div class="meta">${esc(catName(r.category))}${r.time ? ' · ' + esc(r.time) : ''} · mój</div></div></a>`);
    }
    const rank = c => categories.findIndex(x => x.id === c.dataset.cat);
    cards.append(...[...cards.children].sort((a, b) => rank(a) - rank(b) || a.querySelector('h3').textContent.localeCompare(b.querySelector('h3').textContent, 'pl')));
    document.querySelectorAll('.folder[data-f]').forEach(f => {
      const n = [...cards.children].filter(c => f.dataset.f === 'all' || c.dataset.cat === f.dataset.f).length;
      const label = f.querySelector('span');
      label.textContent = label.textContent.replace(/\(\d+\)/, `(${n})`);
      if (n) f.hidden = false;
    });
    document.getElementById('count').textContent = cards.children.length;
  }

  // ── strona własnego przepisu ──
  const view = document.getElementById('mine');
  if (view) {
    const r = all.find(x => x.id === id);
    if (!r) {
      view.innerHTML = win('ups.txt', '<div class="in"><p>Nie ma takiego przepisu na tym urządzeniu.</p></div>');
    } else {
      document.title = `${r.title} · ${site}`;
      document.body.dataset.slug = r.id;
      const tags = [catName(r.category), r.origin, r.servings, r.time].filter(Boolean);
      const groups = r.ingredients || [], steps = r.steps || [], tips = r.tips || [];
      const src = webUrl(r.source);
      view.innerHTML = `<div class="r-top">
          ${win('przepis.txt', `<div class="in"><h1>${esc(r.title)}</h1><div class="tags">${tags.map(t => `<span>${esc(t)}</span>`).join('')}</div><p>${esc(r.intro)}</p></div>`, '', prefix)}
          ${win('zdjecie.jpg', `<div class="ph">${photo(r) ? `<img src="${photo(r)}" alt="">` : heart}</div>`, 'r-photo', prefix)}
        </div>
        <div class="tools"><div class="group"><button class="btn" data-print="color">Drukuj (kolor)</button><button class="btn light" data-print="eco">Drukuj (czarno-biało)</button></div>
          <div class="group end"><button class="btn light" id="wake" aria-pressed="false" hidden>☼ Nie gaś ekranu</button>${src ? `<a class="btn" href="${esc(src)}" target="_blank" rel="noopener">Oryginalny przepis ↗</a>` : ''}</div></div>
        <div class="r-body">
          ${win('skladniki.lst', `<div class="in ing"><h2>Składniki</h2><div class="progress"><i id="bar"></i></div><div class="have"><span id="have"></span><button id="reset">wyczyść</button></div>
            ${groups.map((g, gi) => `${g.group ? `<h3>${esc(g.group)}</h3>` : ''}<ul>${g.items.map(t => `<li><label><input type="checkbox" value="${gi}:${esc(t)}"><span>${esc(t)}</span></label></li>`).join('')}</ul>`).join('')}</div>`)}
          ${win('przygotowanie.doc', `<div class="in"><h2>Przygotowanie</h2><ol class="steps">${steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
            ${tips.length ? `<div class="tips"><h3>Wskazówki</h3><ul>${tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}</div>`)}
        </div>
        <div class="tools"><div class="group"><a class="btn light" href="${prefix}dodaj/?id=${encodeURIComponent(r.id)}">Edytuj</a><button class="btn light" id="export">Pobierz plik (do wysłania)</button></div>
          <div class="group end"><button class="btn light" id="del">Usuń przepis</button></div></div>`;

      // wydruk: dwie strony A5 na A4, czcionka dopasowana do ilości tekstu
      const page = (cls, inner, foot, pg) => `<section class="a5 ${cls}"><div class="frame"><div class="bar"><span>przepis.txt</span></div><div class="in">${inner}<div class="foot"><span>${foot}</span><span class="pg">${pg}</span></div></div></div></section>`;
      const root = document.querySelector('.print-root');
      const long = groups.reduce((n, g) => n + g.items.length, 0) > 11;
      root.innerHTML = `<div class="sheet">
        ${page('p1', `<h1>${esc(r.title)}</h1><div class="tags">${tags.slice(1).map(t => `<span>${esc(t)}</span>`).join('')}</div>${photo(r) ? `<div class="photo${long ? ' low' : ''}"><img src="${photo(r)}" alt=""></div>` : ''}
          <div class="body"><p class="intro">${esc(r.intro)}</p><h2>Składniki</h2>${groups.map(g => `${g.group ? `<h3>${esc(g.group)}</h3>` : ''}<ul class="ings">${g.items.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`).join('')}</div>`, esc(catName(r.category)), '1/2')}
        ${page('p2', `<h1>${esc(r.title)}</h1><div class="body"><h2>Przygotowanie</h2><ol>${steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
          ${tips.length ? `<div class="tipbox"><b>Wskazówki</b><ul>${tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}<div class="notes">${'<i></i>'.repeat(32)}</div></div>`, esc(site), '2/2')}
      </div>`;
      const fit = async () => {
        await document.fonts.ready;
        root.style.cssText = 'display:block;position:absolute;left:-10000px;top:0';
        for (const mode of ['color', 'eco']) {
          root.className = 'print-root m-' + mode;
          root.querySelectorAll('.a5').forEach(el => {
            const body = el.querySelector('.body');
            for (let s = 10.5; s >= 6.5; s -= 0.25) {
              el.style.setProperty(`--fs-${mode}`, s + 'pt');
              if (body.scrollHeight <= body.clientHeight + 1) break;
            }
          });
        }
        root.style.cssText = '';
        root.className = 'print-root m-color';
      };
      fit();

      document.getElementById('del').addEventListener('click', () => {
        if (!confirm(`Usunąć przepis „${r.title}”? Tego nie da się cofnąć.`)) return;
        save(load().filter(x => x.id !== r.id));
        location.href = prefix;
      });
      document.getElementById('export').addEventListener('click', () => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify(r, null, 1)], { type: 'application/json' }));
        a.download = (r.title.replace(/[^\p{L}\p{N}]+/gu, '-') || 'przepis') + '.json';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      });
    }
  }

  // ── formularz ──
  const form = document.getElementById('form');
  if (!form) return;
  const old = all.find(x => x.id === id);
  let image = old ? photo(old) : '';
  const $ = s => form.querySelector(s);

  const row = (list, value = '', placeholder = '', area = false) => {
    const div = document.createElement('div');
    div.className = 'row';
    const input = document.createElement(area ? 'textarea' : 'input');
    if (area) input.rows = 2;
    input.value = value;
    input.placeholder = placeholder;
    input.setAttribute('aria-label', placeholder);
    const x = document.createElement('button');
    x.type = 'button'; x.className = 'x'; x.textContent = '✕'; x.setAttribute('aria-label', 'usuń');
    x.addEventListener('click', () => div.remove());
    // Enter dodaje następny punkt zamiast wysyłać formularz
    input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); row(list, '', placeholder, area).focus(); } });
    div.append(input, x);
    list.append(div);
    return input;
  };
  const group = (g = { group: '', items: [''] }) => {
    const box = document.createElement('fieldset');
    box.className = 'group-box';
    box.innerHTML = '<div class="row"><input class="gname" placeholder="Grupa, np. Ciasto" aria-label="nazwa kategorii składników"><button type="button" class="x" aria-label="usuń kategorię">✕</button></div><div class="items"></div><button type="button" class="more">+ składnik</button>';
    box.querySelector('.gname').value = g.group || '';
    box.querySelector('.x').addEventListener('click', () => box.remove());
    const items = box.querySelector('.items');
    g.items.forEach(t => row(items, t, 'np. 2 jajka'));
    box.querySelector('.more').addEventListener('click', () => row(items, '', 'np. 2 jajka').focus());
    $('#groups').append(box);
  };

  const preview = () => { $('#preview').innerHTML = image ? `<img src="${image}" alt="podgląd zdjęcia">` : ''; $('#nophoto').hidden = !image; };
  for (const f of ['title', 'intro', 'time', 'servings', 'origin', 'source']) if (old) form.elements[f].value = old[f] || '';
  if (old) { form.elements.category.value = categories.some(c => c.id === old.category) ? old.category : 'slodkie'; document.getElementById('heading').textContent = 'Edytuj przepis'; }
  (old?.ingredients?.length ? old.ingredients : [undefined]).forEach(g => group(g));
  (old?.steps?.length ? old.steps : ['']).forEach(t => row($('#steps'), t, 'co zrobić', true));
  (old?.tips || []).forEach(t => row($('#tips'), t, 'wskazówka', true));
  preview();
  $('#add-group').addEventListener('click', () => group());
  $('#add-step').addEventListener('click', () => row($('#steps'), '', 'co zrobić', true).focus());
  $('#add-tip').addEventListener('click', () => row($('#tips'), '', 'wskazówka', true).focus());

  // zdjęcie zmniejszamy, żeby zmieściło się w pamięci przeglądarki
  $('#photo').addEventListener('change', async e => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.src = url;
      await img.decode();
      const k = Math.min(1, 900 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      image = c.toDataURL('image/jpeg', 0.75);
      URL.revokeObjectURL(url);
      preview();
    } catch { alert('Nie udało się otworzyć tego zdjęcia. Spróbuj pliku JPG lub PNG.'); }
  });
  $('#nophoto').addEventListener('click', () => { image = ''; $('#photo').value = ''; preview(); });

  // Anuluj i ✕: wychodzimy bez zapisywania (pytamy tylko, gdy coś już zostało zmienione)
  let dirty = false;
  form.addEventListener('input', () => (dirty = true));
  form.addEventListener('click', e => { if (e.target.closest('.x, .more')) dirty = true; });
  document.querySelectorAll('[data-cancel]').forEach(btn => btn.addEventListener('click', () => {
    if (dirty && !confirm('Zamknąć bez zapisywania? Wpisane rzeczy przepadną.')) return;
    location.href = old ? `${prefix}moj/?id=${encodeURIComponent(old.id)}` : prefix;
  }));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const values = el => [...el.querySelectorAll('.row input:not(.gname), .row textarea')].map(i => i.value.trim()).filter(Boolean);
    const r = { id: old?.id || 'moj-' + Date.now().toString(36), image };
    for (const f of ['title', 'category', 'intro', 'time', 'servings', 'origin', 'source']) r[f] = form.elements[f].value.trim();
    r.ingredients = [...form.querySelectorAll('.group-box')].map(b => ({ group: b.querySelector('.gname').value.trim(), items: values(b.querySelector('.items')) })).filter(g => g.items.length);
    r.steps = values($('#steps'));
    r.tips = values($('#tips'));
    const error = !r.title ? 'Wpisz tytuł.' : !r.ingredients.length ? 'Dodaj przynajmniej jeden składnik.' : !r.steps.length ? 'Dodaj przynajmniej jeden punkt przygotowania.' : r.source && !webUrl(r.source) ? 'Link do źródła musi zaczynać się od http:// lub https://.' : '';
    const msg = $('#error');
    msg.textContent = error;
    if (error) return;
    try {
      const list = load();
      const i = list.findIndex(x => x.id === r.id);
      if (i < 0) list.push(r); else list[i] = r;
      save(list);
    } catch {
      msg.textContent = 'Nie udało się zapisać: brak miejsca w przeglądarce albo tryb prywatny. Spróbuj bez zdjęcia.';
      return;
    }
    location.href = `${prefix}moj/?id=${encodeURIComponent(r.id)}`;
  });
})();
