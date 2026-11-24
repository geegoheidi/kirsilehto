/* Itsenäisyyspäivän ennakkohinnat: näyttää kampanjanauhan ja laskurin.
   Kampanjan päätyttyä <html> saa luokan "k-ohi": .k-on-elementit piiloutuvat ja .k-off-elementit tulevat näkyviin.
   Päättymisaika: data-kampanja-loppuu <html>-elementissä (oletus 6.12.2026 klo 23.59). */
(function(){
  const root = document.documentElement;
  const loppuu = Date.parse(root.dataset.kampanjaLoppuu || '2026-12-06T23:59:59+02:00');
  // Esikatselua varten: ?kampanja=ohi näyttää tilanteen kampanjan jälkeen
  const pakota = new URLSearchParams(location.search).get('kampanja');
  const ohi = pakota === 'ohi' || (pakota !== 'paalla' && Date.now() > loppuu);
  window.KAMPANJA = !ohi;
  root.classList.toggle('k-ohi', ohi);
  if (ohi) return;
  const paivia = Math.max(0, Math.ceil((loppuu - Date.now()) / 864e5));
  const txt = paivia <= 1 ? 'Päättyy tänään' : `Vielä ${paivia} päivää`;
  const aseta = () => document.querySelectorAll('[data-laskuri]').forEach(el => el.textContent = txt);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', aseta); else aseta();
})();
