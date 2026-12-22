// Foldery, odznaczanie składników, drukowanie, blokada wygaszania ekranu, zegar, tryb offline
(() => {
  // foldery (kategorie) na stronie głównej
  const folders = document.querySelectorAll('.folder[data-f]');
  if (folders.length) {
    const apply = f => {
      folders.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === f)));
      let shown = 0;
      document.querySelectorAll('.card').forEach(c => {
        const on = f === 'all' || c.dataset.cat === f;
        c.hidden = !on; if (on) shown++;
      });
      document.getElementById('empty').hidden = shown > 0;
      document.getElementById('path').textContent = f === 'all' ? 'wszystkie' : f;
      document.getElementById('count').textContent = shown;
    };
    folders.forEach(b => b.addEventListener('click', () => {
      apply(b.dataset.f);
      history.replaceState(null, '', b.dataset.f === 'all' ? location.pathname : '#' + b.dataset.f);
    }));
    const h = location.hash.slice(1);
    if (h && document.querySelector(`.folder[data-f="${CSS.escape(h)}"]`)) apply(h);
  }

  // odznaczone składniki zapamiętują się na tym urządzeniu
  const boxes = [...document.querySelectorAll('.ing input[type=checkbox]')];
  if (boxes.length) {
    const key = 'skladniki:' + document.body.dataset.slug;
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(key)) || []; } catch {}
    const bar = document.getElementById('bar'), info = document.getElementById('have');
    const update = () => {
      const on = boxes.filter(b => b.checked).map(b => b.value);
      bar.style.width = (on.length / boxes.length) * 100 + '%';
      info.textContent = `Masz ${on.length} z ${boxes.length}`;
      try { localStorage.setItem(key, JSON.stringify(on)); } catch {}
    };
    boxes.forEach(b => { b.checked = saved.includes(b.value); b.addEventListener('change', update); });
    document.getElementById('reset').addEventListener('click', () => { boxes.forEach(b => (b.checked = false)); update(); });
    update();
  }

  // Komputer słucha ustawienia „poziomo”. Telefony je ignorują, więc tam obracamy zawartość (klasa phone).
  if (matchMedia('(pointer: coarse)').matches) document.documentElement.classList.add('phone');
  else if (document.querySelector('.print-root')) document.head.insertAdjacentHTML('beforeend', '<style>@page { size: A4 landscape }</style>');

  // drukowanie pojedynczego przepisu: kolor albo czarno-biało
  document.querySelectorAll('[data-print]').forEach(b => b.addEventListener('click', () => {
    // telefon: gotowy PDF zamiast drukowania strony (własne przepisy nie mają PDF-a, więc drukują się po staremu)
    const slug = document.body.dataset.slug;
    if (slug && document.documentElement.classList.contains('phone'))
      return window.open(`../../pdf/${slug}-${b.dataset.print === 'eco' ? 'czarno-bialy' : 'kolor'}.pdf`, '_blank');
    const root = document.querySelector('.print-root');
    root.classList.remove('m-color', 'm-eco');
    root.classList.add('m-' + b.dataset.print);
    window.print();
  }));

  // nie gaś ekranu podczas gotowania
  const wake = document.getElementById('wake');
  if (wake && 'wakeLock' in navigator) {
    wake.hidden = false;
    let lock = null, wanted = false;
    const acquire = async () => {
      try { lock = await navigator.wakeLock.request('screen'); } catch { lock = null; wanted = false; }
      wake.setAttribute('aria-pressed', String(!!lock));
    };
    wake.addEventListener('click', async () => {
      wanted = !wanted;
      if (wanted) return acquire();
      await lock?.release(); lock = null; wake.setAttribute('aria-pressed', 'false');
    });
    document.addEventListener('visibilitychange', () => { if (wanted && document.visibilityState === 'visible') acquire(); });
  }

  // zegar na pasku
  const clock = document.getElementById('clock');
  if (clock) {
    const tick = () => (clock.textContent = new Date().toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' }));
    tick(); setInterval(tick, 15000);
  }

  // offline
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const base = document.querySelector('link[rel="manifest"]').href.replace(/manifest\.webmanifest.*$/, '');
    navigator.serviceWorker.register(base + 'sw.js').catch(() => {});
  }
})();
