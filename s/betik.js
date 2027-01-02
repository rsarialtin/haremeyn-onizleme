'use strict';
{
  // Arama: dizin yalnız bu sayfada ve ilk harfte iner.
  const f = document.getElementById('arama');
  if (f) {
    const q = document.getElementById('q'), liste = document.getElementById('sonuc'), durum = document.getElementById('durum');
    const ilk = durum.textContent, ek = { 'ı': 'i', 'â': 'a', 'î': 'i', 'û': 'u' };
    const sade = s => s.toLocaleLowerCase(document.documentElement.lang).replace(/[ıâîû]/g, c => ek[c]).normalize('NFD').replace(/[\u0300-\u036f'’ʿʾ]/g, '');
    let dizin;
    const ara = async () => {
      const k = sade(q.value).split(/\s+/).filter(Boolean);
      if (!k.length || q.value.trim().length < 2) { liste.replaceChildren(); durum.textContent = ilk; return; }
      dizin ??= fetch(f.dataset.dizin).then(r => r.json()).then(l => l.map(s => ({ s, ad: sade(s[0]), hepsi: sade([s[0], s[3], s[4]].join(' ')) })));
      const bul = (await dizin).filter(x => k.every(w => x.hepsi.includes(w)))
        .map(x => ({ x, p: k.every(w => x.ad.includes(w)) ? (x.ad.startsWith(k[0]) ? 0 : 1) : 2 })).sort((a, b) => a.p - b.p).slice(0, 40);
      durum.textContent = bul.length ? '' : f.dataset.bos;
      liste.replaceChildren(...bul.map(({ x: { s } }) => {
        const li = document.createElement('li'), a = document.createElement('a'), t = document.createElement('small'), o = document.createElement('span');
        a.href = f.dataset.kok + '/' + s[2] + f.dataset.ek; a.textContent = s[0]; t.textContent = s[1]; o.textContent = s[3] || '';
        li.append(t, a, o); return li;
      }));
    };
    q.addEventListener('input', ara);
    f.addEventListener('submit', e => { e.preventDefault(); ara(); });
  }
  // Yerler: listedeki adın üstüne gelince haritadaki noktası büyür.
  for (const s of document.querySelectorAll('.sehir')) {
    const yak = (e, ac) => { const a = e.target.closest?.('[data-yer]'); if (a) for (const x of s.querySelectorAll(`[data-yer="${a.dataset.yer}"]`)) x.classList.toggle('secili', ac); };
    for (const t of ['pointerover', 'focusin']) s.addEventListener(t, e => yak(e, true));
    for (const t of ['pointerout', 'focusout']) s.addEventListener(t, e => yak(e, false));
  }
  // Telefonda menü kayar: bulunulan bölüm görünür başlar.
  const menu = document.querySelector('.ust nav'), su = menu?.querySelector('[aria-current]');
  if (su) menu.scrollLeft = su.offsetLeft - menu.offsetLeft - menu.clientWidth / 2 + su.clientWidth / 2;
  // Safhalar: okunan safha üstteki sırada işaretlenir.
  const adim = document.querySelector('.adimlar');
  if (adim) {
    const g = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) for (const a of adim.children) {
      const bu = a.hash === '#' + e.target.id; a.toggleAttribute('aria-current', bu);
      if (bu) adim.scrollTo({ left: a.offsetLeft - adim.clientWidth / 2 + a.clientWidth / 2, behavior: 'smooth' });
    } }, { rootMargin: '-40% 0px -55% 0px' });
    document.querySelectorAll('.safha').forEach(s => g.observe(s));
  }
}
