/* BlameTheDessert – Bedienung: Gäste, Räume und Fall lesen, Unterlagen zeichnen. Nichts wird übertragen oder gespeichert. */
(function () { 'use strict'; const { $, f, wert, warte, vorschau, T } = FAM, K = window.FALL, KEIM = { nachtisch: 11, hotel: 23, zug: 37, gans: 41, buero: 53 };
  const lies = () => ({ thema: wert('thema'), stufe: wert('stufe'), papier: wert('papier'), wann: wert('wann').trim(), wo: wert('wo').trim(), gang: [1, 2, 3].map(i => wert('gang' + i).trim()), raeume: wert('raeume'), gaeste: K.namen(wert('gaeste')) });
  const neu = (halten = true) => { const a = lies(), s = $('#stand'), zu = a.gaeste.length < 4 || a.gaeste.length > 10 ? f.zahlfehler.replace('{n}', a.gaeste.length) : a.raeume.length < 5 ? f.raumfehler.replace('{n}', a.raeume.length) : '';
    s.className = 'meldung' + (zu ? ' warnt' : ''); if (zu) { s.textContent = zu; vorschau([]); return; }
    // Die Vorschau zeigt einen Beispielfall. Im Original wird neu gelost.
    const r = K.seiten({ ...a, keim: KEIM[a.thema] + a.gaeste.length * 7, taeter: 2 }, T.fall, T.a.schutz); s.textContent = f.stand.replace('{g}', a.gaeste.length).replace('{n}', r.seiten.length); vorschau(r.seiten, halten); };
  const spaet = warte(() => neu(), 250); $('.famform').addEventListener('input', spaet); $('.famform').addEventListener('change', spaet);
  document.querySelectorAll('[data-thema]').forEach(e => e.addEventListener('click', () => { const q = $(`[name=thema][value=${e.dataset.thema}]`); if (q) q.checked = true; neu(false); }));
  document.querySelectorAll('[data-ding]').forEach(e => { e.innerHTML = K.bild(e.dataset.ding, 200, 120).replace(/width="\d+" height="\d+"/, 'width="100%"'); });
  FAM.beiStart = () => neu(false); })();
