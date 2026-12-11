/* Lippukortit ja kassapaneeli. Tiedot: window.SEMINAARI (sivun alussa).
   Jokaisella lipulla on normaalihinta (hinta, holvi) ja kampanjahinta (kampanja, holviKampanja).
   kampanja.js päättää, onko kampanja päällä (window.KAMPANJA). */
(function(){
  const S = window.SEMINAARI;
  const K = window.KAMPANJA !== false && !!S.kampanja;
  const dlg = document.getElementById('kassa');
  const form = document.getElementById('k-form');
  const opts = document.getElementById('k-opts');
  const eur = n => n.toLocaleString('fi-FI', {minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2}).replace(/\s/g, ' ') + ' €';
  const hinta = l => K && l.kampanja ? l.kampanja : l.hinta;
  const linkki = l => K && l.kampanja ? (l.holviKampanja || l.holvi) : l.holvi;
  const jalkeen = l => K && l.kampanja ? `${S.kampanja.paiva} jälkeen ${eur(l.hinta)}` : '';
  const RYHMA = { yritys: 'Yrityksille', henkilo: 'Yksityishenkilöille' };

  /* ---------- Lippukortit (#cards) ---------- */
  const cards = document.getElementById('cards');
  if (cards) {
    const piirra = ryhma => {
      cards.dataset.ryhma = ryhma;
      cards.innerHTML = S.liput.filter(l => l.ryhma === ryhma).map(l => `
        <div class="card${l.tag ? ' feat' : ''}">
          <div class="k">${l.tag ? l.tag.toUpperCase() : l.kicker}</div>
          <div class="n">${l.kortti || l.nimi}</div>
          ${K && l.kampanja ? `<div class="badge">Ennakkohinta ${S.kampanja.paiva} asti</div>` : ''}
          <div class="p"><b>${eur(hinta(l))}</b><span>${l.yksikko}</span></div>
          <div class="note">${K && l.kampanja ? (l.kampanjaNote ? l.kampanjaNote + ', ' : '') + jalkeen(l) : (l.note || '&nbsp;')}</div>
          <p>${l.kuvaus}</p>
          <button class="btn" data-osta="${l.id}">Osta lippu</button>
        </div>`).join('');
      document.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-selected', b.dataset.ryhma === ryhma));
      const n = document.getElementById('seg-note');
      if (n) n.hidden = ryhma !== 'henkilo';
    };
    document.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => piirra(b.dataset.ryhma)));
    piirra('yritys');
  }

  /* ---------- Kassa ---------- */
  ['yritys', 'henkilo'].forEach(r => {
    const ls = S.liput.filter(l => l.ryhma === r);
    if (!ls.length) return;
    const h = document.createElement('div');
    h.className = 'opt-h';
    h.textContent = RYHMA[r];
    opts.appendChild(h);
    ls.forEach(l => {
      const lab = document.createElement('label');
      lab.className = 'opt';
      lab.innerHTML = `<input type="radio" name="lippuvalinta" value="${l.id}">
        <div><div class="nm">${l.nimi}${l.tag ? `<span class="tag">${l.tag}</span>` : ''}</div><div class="al">${l.ali}</div></div>
        <div class="pr"><b>${eur(hinta(l))}</b>${jalkeen(l) ? `<span>${jalkeen(l)}</span>` : ''}</div>`;
      opts.appendChild(lab);
    });
  });

  function update(){
    const id = form.querySelector('[name=lippuvalinta]:checked').value;
    const l = S.liput.find(x => x.id === id);
    const henkilo = l.ryhma === 'henkilo';
    if (henkilo) form.querySelector('[name=maksutapa][value=nyt]').checked = true;
    dlg.classList.toggle('henkilo', henkilo);
    const lasku = form.querySelector('[name=maksutapa]:checked').value === 'lasku';
    const b = hinta(l);
    dlg.classList.toggle('lasku', lasku);
    document.getElementById('k-s2').textContent = lasku ? '2 Laskutustiedot' : '2 Maksu Holvissa';
    document.getElementById('k-sum').textContent = eur(b);
    document.getElementById('k-vat').textContent = K && l.kampanja ? `Ennakkohinta ${S.kampanja.paiva} asti` : 'Lopullinen hinta';
    document.getElementById('k-save').textContent = K && l.kampanja ? `${S.kampanja.paiva} jälkeen ${eur(l.hinta)}` : (l.saasto || '');
    const go = document.getElementById('k-go');
    go.setAttribute('aria-label', `Siirry maksamaan ${eur(b)} Holviin`);
    go.href = linkki(l);
    document.getElementById('k-warn').style.display = (!lasku && linkki(l).startsWith('HOLVI_')) ? 'block' : 'none';
    document.getElementById('k-lippu').value = l.nimi + (K && l.kampanja ? ' (ennakkohinta)' : '');
    document.getElementById('k-summa').value = eur(b);
    form.querySelectorAll('.inv input').forEach(i => i.required = lasku);
  }

  function open(id){
    dlg.classList.remove('ok');
    document.getElementById('k-err').style.display = 'none';
    const r = form.querySelector(`[name=lippuvalinta][value="${id}"]`) || form.querySelector('[name=lippuvalinta]');
    r.checked = true;
    update();
    dlg.showModal();
    r.focus();
  }

  form.addEventListener('change', update);
  const valitse = v => { form.querySelector(`[name=maksutapa][value=${v}]`).checked = true; update(); };
  document.getElementById('k-lasku').addEventListener('click', () => { valitse('lasku'); form.querySelector('.inv input')?.focus(); });
  document.getElementById('k-back').addEventListener('click', () => valitse('nyt'));
  document.getElementById('k-go').addEventListener('click', e => {
    if (e.currentTarget.getAttribute('href').startsWith('HOLVI_')) e.preventDefault();
  });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    try {
      const res = await fetch('/', { method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'},
        body: new URLSearchParams(new FormData(form)).toString() });
      if (!res.ok) throw new Error(res.status);
      dlg.classList.add('ok');
    } catch(err) {
      document.getElementById('k-err').style.display = 'block';
    }
  });
  dlg.addEventListener('click', e => {
    if (e.target.closest('[data-sulje]') || e.target === dlg) dlg.close();
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-osta]');
    if (b) open(b.dataset.osta);
  });
  // Suora linkki kassaan, esim. puolustus#osta-molemmat
  const m = location.hash.match(/^#osta-(\w+)$/);
  if (m) open(m[1]);
})();
