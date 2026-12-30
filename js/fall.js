/* BlameTheDessert – Krimidinner: lost den Täter, verteilt Alibis und Spuren so, dass genau eine Person übrig bleibt, und zeichnet alle Unterlagen.
   Eigene Entwicklung, keine fremden Bibliotheken, alle Motive selbst gezeichnet. */
(function (W) {
  'use strict';
  const S = W.SATZ, { txt, umbruch, breite, seite } = S, z = n => (+n).toFixed(2);
  const PAPIER = { a4: [210, 297], letter: [215.9, 279.4] }, T0 = '#1b1a1f', GELB = '#ffcf1a', GRAU = '#5e5b57';
  const TON = { nachtisch: '#a12c54', hotel: '#1f5a4c', zug: '#23466e', gans: '#8c2f1c', buero: '#5a3d2b' };
  const zufall = k => { let a = k >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  // ---------- Der Fall. n Gäste, R Räume, vier Zeiten. Um t war der Täter allein in Raum x und behauptet, in y gewesen zu sein.
  function lose(n, R, stufe, keim, taeter) {
    const r = zufall(keim), i0 = m => Math.floor(r() * m), misch = l => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = i0(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    for (let versuch = 0; versuch < 400; versuch++) {
      const c = taeter === undefined ? i0(n) : taeter, t = 1 + i0(3), wo = [], ohne = stufe === 'knifflig' ? 3 : 2;
      for (let q = 0; q < 4; q++) { // wer wann wo: Einzelne in eigenen Räumen, der Rest in Gruppen zu mindestens zweit
        const raeume = misch([...Array(R).keys()]), leute = misch([...Array(n).keys()].filter(p => q !== t || p !== c)), platz = q === t ? R - 2 : R;
        let e = q === t ? Math.max(1, Math.min(ohne - 1 + i0(2), leute.length - 2, platz - 1)) : i0(Math.min(3, platz - 1)); let rest = leute.length - e; if (rest === 1) { e++; rest = 0; }
        const zeile = Array(n).fill(-1); let k = 0; for (let i = 0; i < e; i++) zeile[leute[i]] = raeume[k++];
        const g = rest ? Math.max(1, Math.min(platz - k, Math.floor(rest / 2), 1 + i0(3))) : 0; for (let i = 0; i < rest; i++) zeile[leute[e + i]] = raeume[k + i % g]; k += g;
        if (q === t) { zeile[c] = raeume[k]; wo.push(zeile); wo.x = raeume[k]; wo.y = raeume[k + 1]; } else wo.push(zeile);
      }
      if (wo[t].includes(-1) || wo.y === undefined || wo.x === undefined) continue;
      const sagt = wo.map(q => [...q]); sagt[t][c] = wo.y;
      const allein = (q, p) => sagt[q].filter(v => v === sagt[q][p]).length === 1;
      // Merkmale: Verdächtige gleichen dem Täter in den ersten beiden, das dritte trennt sie
      const mk = Array.from({ length: n }, () => [i0(2), i0(2), i0(2)]), solo = misch([...Array(n).keys()].filter(p => p !== c && allein(t, p))); if (!solo.length) continue;
      const gleich = Math.min(solo.length, stufe === 'knifflig' ? 2 : 1); solo.forEach((p, i) => { mk[p] = i < gleich ? [mk[c][0], mk[c][1], 1 - mk[c][2]] : [mk[c][0], 1 - mk[c][1], i0(2)]; });
      const nach = [[...Array(n).keys()].filter(p => mk[p][0] === mk[c][0] && [1, 2, 3].some(q => allein(q, p))), [...Array(n).keys()].filter(p => mk[p][0] === mk[c][0] && mk[p][1] === mk[c][1] && allein(t, p))];
      if (nach[1].length < 2 || nach[0].length < Math.min(3, n - 1)) continue;
      const hinweise = [{ a: 'zeit1', q: 0 }, { a: 'merkmal', m: 0 }, { a: 'zeit2', q: t }, { a: 'merkmal', m: 1 }, { a: 'raum', x: wo.x, q: t }, stufe === 'knifflig' ? { a: 'leer', x: wo.y, q: t } : { a: 'merkmal', m: 2 }];
      return { c, t, x: wo.x, y: wo.y, wo, sagt, mk, hinweise, nach: [nach[0].length, nach[1].length] };
    } return null; }

  // ---------- Motive
  const p = (d, f, x = '') => `<path d="${d}" fill="${f}"${x}/>`, li = (d, f, w) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, kr = (x, y, r, f, m = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${m}/>`, re = (x, y, b, h, f, r = 0) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" fill="${f}"${r ? ` rx="${r}"` : ''}/>`;
  // Zeichenfeld 200 × 140, Lichtkegel von oben, Gegenstand auf dem Tisch
  const DING = {
    nachtisch: f => p('M62 62H138L128 112Q100 120 72 112Z', '#fff', ' opacity=".22"') + p('M66 82H134L128 111Q100 118 72 111Z', f) + p('M64 72H136L134 84H66Z', '#fff') + li('M62 62H138L128 112Q100 120 72 112Z', '#fff', 2.4) + p('M96 114H104V122H96Z', '#fff') + p('M78 122H122V127H78Z', '#fff') + kr(150, 121, 6.5, GELB) + li('M151 115Q155 106 163 104', GELB, 2) + li('M112 60L134 28', '#fff', 3.4) + `<ellipse cx="137" cy="23" rx="6" ry="9" transform="rotate(35 137 23)" fill="#fff"/>`,
    hotel: f => p('M52 104Q56 58 100 56Q144 58 148 104Z', GELB) + re(44, 104, 112, 10, '#fff', 2) + re(96, 44, 8, 12, '#fff') + kr(100, 42, 6, '#fff') + li('M66 96Q70 74 88 68', '#fff', 3) + re(56, 114, 88, 8, f) + `<g transform="translate(160 78) rotate(18)">${re(-9, 0, 18, 32, '#fff', 3)}${kr(0, 7, 3, f)}${txt(0, 25, '13', 11, { sch: 'Dela', f: T0 })}</g>`,
    zug: f => p('M20 58Q20 46 34 46H180V108H20Z', f) + re(20, 78, 160, 6, GELB) + [40, 70, 100, 130, 156].map((x, i) => re(x - (i ? 0 : 8), 55, 20, 17, i === 2 ? GELB : '#fff', 2)).join('') + re(20, 108, 160, 4, '#fff') + [44, 66, 134, 156].map(x => kr(x, 115, 7, '#fff') + kr(x, 115, 2.6, T0)).join('') + li('M6 124H194', '#fff', 2.4) + [[14, 30], [48, 20], [92, 32], [134, 16], [172, 30], [186, 12], [70, 8], [112, 12], [28, 10]].map(([x, y]) => kr(x, y, 1.8, '#fff')).join(''),
    gans: f => `<ellipse cx="100" cy="112" rx="74" ry="10" fill="#fff"/><ellipse cx="100" cy="109" rx="58" ry="6" fill="${T0}" opacity=".16"/>` + p('M44 60Q46 18 100 16Q154 18 156 60Z', GELB, ' transform="rotate(-14 100 60) translate(4 4)"') + `<g transform="rotate(-14 100 60) translate(4 4)">${kr(100, 11, 6, '#fff')}${li('M58 52Q62 32 82 26', '#fff', 3)}${re(38, 60, 124, 6, '#fff', 3)}</g>` + li('M84 106q6 -5 12 0t12 0t12 0', f, 2.4) + S.zweig(34, 104, 62, 96, .2, 3, 9, '#6f9a6a', '#fff'),
    buero: f => re(56, 26, 88, 24, f, 4) + re(56, 26, 26, 92, f, 4) + re(56, 106, 88, 14, f, 3) + re(120, 32, 16, 8, GELB, 1) + txt(128, 38.6, '7', 7, { sch: 'Dela', f: T0 }) + re(96, 50, 22, 7, '#fff', 1) + p('M94 78H124V96Q124 104 116 104H102Q94 104 94 96Z', '#fff') + li('M124 82Q133 82 133 89T123 95', '#fff', 3) + li('M104 70q-4 -5 0 -9M112 70q-4 -5 0 -9', '#fff', 1.8) + li('M56 112Q34 114 34 98T22 84', '#fff', 3) + li('M19 88L25 78', GELB, 3) + re(14, 66, 9, 12, '#fff', 2)
  };
  const buehne = (th, x, y, b, h) => { const g = Math.min(b / 200, h / 140), ox = x + (b - 200 * g) / 2, oy = y + h - 134 * g; return `<rect x="${z(x)}" y="${z(y)}" width="${z(b)}" height="${z(h)}" fill="${T0}"/><path d="M${z(x + b * .44)} ${z(y)}H${z(x + b * .56)}L${z(x + b * .97)} ${z(y + h)}H${z(x + b * .03)}Z" fill="${TON[th]}" opacity=".55"/><ellipse cx="${z(x + b / 2)}" cy="${z(oy + 122 * g)}" rx="${z(Math.min(b * .47, 96 * g))}" ry="${z(9 * g)}" fill="#000" opacity=".35"/><g transform="translate(${z(ox)} ${z(oy)}) scale(${g.toFixed(4)})">${DING[th](TON[th])}</g>`; };
  const lupe = (x, y, g, f) => `<g transform="translate(${z(x)} ${z(y)}) scale(${z(g / 20)})">${li('M6 6L14 14', f, 3.4)}<circle cx="0" cy="0" r="8" fill="none" stroke="${f}" stroke-width="2.4"/></g>`;

  // ---------- Text
  const absatz = (t, x, y, b, gr, o = {}) => { const zl = umbruch(t, b, gr, o.sch, o.fett); return [zl.map((q, i) => txt(x, y + i * gr * (o.zh || 1.42), q, gr, { a: 'start', ...o })).join(''), y + zl.length * gr * (o.zh || 1.42)]; };
  const gross = (t, x, y, b, gr, o = {}) => txt(x, y, t, S.pass(t, b, gr, 'Dela', 0), { sch: 'Dela', a: 'start', ...o });
  const titel = (t, x, y, b, gr, zeilen, o = {}) => { let g = gr, l; for (; g > 5; g *= .94) { l = umbruch(t, b, g, 'Dela'); if (l.length <= zeilen && l.every(q => breite(q, g, 'Dela') <= b)) break; } return [l.map((q, i) => txt(x, y + g * .8 + i * g * 1.12, q, g, { sch: 'Dela', a: 'start', ...o })).join(''), y + l.length * g * 1.12, g]; };
  const setz = (t, o) => String(t).replace(/\{(\w+)\}/g, (m, k) => o[k] === undefined ? m : o[k]);
  const reihe = (l, und) => { if (und === 'y' && /^h?i(?!e)/i.test(l[l.length - 1])) und = 'e'; return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' ' + und + ' ' + l[l.length - 1]; };
  // Was nur im Original steht, erscheint in der Vorschau als Balken
  const balken = (x, y, b, gr, n) => Array.from({ length: n }, (_, i) => re(z(x), z(y - gr * .75 + i * gr * 1.42), z(i === n - 1 ? b * .55 : b * (.97 - (i % 2) * .06)), z(gr * .8), '#cfccc6')).join('');

  function namen(t) { const aus = []; for (const q of String(t || '').split(/[\n,;]+/).map(s => s.trim().replace(/\s+/g, ' ').slice(0, 22)).filter(Boolean)) if (!aus.some(v => v.toLowerCase() === q.toLowerCase())) aus.push(q); return aus; }

  /* a: { thema, gaeste:[…], raeume:[…], stufe, papier, wann, wo, gang:[3], keim, taeter?, original? } · D: Texte einer Sprache */
  function seiten(a, D, schutz) {
    const w = D.worte, [B, H] = PAPIER[a.papier] || PAPIER.a4, th = DING[a.thema] ? a.thema : 'nachtisch', F = D.faelle[th], ton = TON[th], N = a.gaeste.slice(0, 10), n = N.length, RA = a.raeume, aus = [], R = 18, IB = B - 2 * R;
    const fall = lose(n, RA.length, a.stufe, a.keim, a.taeter); if (!fall) return { seiten: [], fall: null };
    const rn = i => D.raeume[RA[i]][0], zt = w.zeiten, MK = F.merkmale.map(i => D.merkmale[i]), rolle = i => F.rollen[i];
    const blatt = (id, name, inh, o = {}) => aus.push({ id, name, svg: seite(inh, B, H, { schutz, ...o }) });
    const fuss = f => txt(B / 2, H - 8, F.titel, 3.2, { f: f || GRAU });
    const r2 = zufall(a.keim ^ 0x51f3), gm = [...Array(10).keys()], geheim = i => D.geheim[a.original ? gm[i] : i]; if (a.original) for (let i = 9; i > 0; i--) { const j = Math.floor(r2() * (i + 1)); [gm[i], gm[j]] = [gm[j], gm[i]]; }

    // Plakat
    { let s = re(0, 0, B, H, T0) + buehne(th, 0, H * .3, B, H * .46) + re(0, H * .76, B, H * .24, GELB); s += titel(F.titel, R, 24, IB, 25, 3, { f: GELB })[0]; const [q, y] = titel(F.frage, R, H * .76 + 9, IB, 12.5, 2, { f: T0 }); s += q + txt(R, y + 7, [a.wann, a.wo].filter(Boolean).join(', ').slice(0, 80), Math.min(5.4, S.pass([a.wann, a.wo].filter(Boolean).join(', ').slice(0, 80) || 'x', IB, 5.4, 'Figtree', 1)), { a: 'start', fett: 1 }) + absatz(reihe(N, w.und), R, y + 15, IB, 4.3)[0]; blatt('plakat', w.plakat, s); }

    // Geschichte zum Vorlesen
    { let s = buehne(th, 0, 0, B, H * .36), y = H * .36 + 16, q; [q, y] = titel(F.titel, R, y - 6, IB, 13, 2); s += q; y += 11; for (const t of F.lage) { [q, y] = absatz(t, R, y, IB, 5.6, { zh: 1.5 }); s += q; y += 5; } blatt('geschichte', w.geschichte, s + fuss()); }

    // Anleitung, zwei Seiten
    { const kopf = (t, i) => re(0, 0, B, 30, T0) + gross(t, R, 19.5, IB - 24, 9.5, { f: GELB }) + txt(B - R, 19, `${i}/2`, 5, { a: 'end', f: '#fff', fett: 1 });
      const liste = (l, y, nr) => { let s = ''; l.forEach(([k, t], i) => { s += (nr ? kr(R + 4, z(y - 1.6), 4.6, GELB) + txt(R + 4, y, String(i + 1), 5, { sch: 'Dela' }) : re(R, z(y - 4), 3, 3, ton)) + txt(R + (nr ? 13 : 7), y, k, 5, { a: 'start', fett: 1 }); const [q, y2] = absatz(t, R + (nr ? 13 : 7), y + 6.4, IB - (nr ? 13 : 7), 4.3); s += q; y = y2 + 4.6; }); return [s, y]; };
      let [s, y] = liste(w.vorher, 46, 1); s = kopf(w.anleitung, 1) + s; const verst = fall.hinweise.map((h, i) => `${w.hinweis} ${i + 1}: ${versteck(i)}`); y += 1; if (y + 10 + verst.length * 6.2 < H - 16) { s += txt(R, y, w.verstecke, 5, { a: 'start', fett: 1 }) + verst.map((q, i) => txt(R, y + 7 + i * 6.2, q, S.pass(q, IB, 4.3), { a: 'start' })).join(''); } blatt('anleitung1', w.anleitung, s + fuss());
      let [s2, y2] = liste(w.abend, 46, 1); s2 = kopf(w.ablauf, 2) + s2; s2 += txt(R, y2 + 2, w.regeln_h, 5, { a: 'start', fett: 1 }); y2 += 9; for (const q of w.regeln) { const [e, y3] = absatz(q, R + 7, y2, IB - 7, 4.3); s2 += re(R, z(y2 - 3), 3, 3, ton) + e; y2 = y3 + 1.4; } blatt('anleitung2', w.ablauf, s2 + fuss()); }

    // Einladungen, zwei je Blatt
    const paare = (id, name, l, zeichne) => { for (let i = 0; i < l.length; i += 2) { const h = H / 2; blatt(id + (i / 2 + 1), l.length > 2 ? `${name} ${i / 2 + 1}` : name, zeichne(l[i], 0, h) + (i + 1 < l.length ? zeichne(l[i + 1], h, h) : '') + `<path d="M4 ${z(h)}H${z(B - 4)}" stroke="${GRAU}" stroke-width=".3" stroke-dasharray="2.4 2"/>`); } };
    const trage = i => fall.mk[i].map((v, k) => MK[k][1][v]);
    paare('einladung', w.einladungen, [...Array(n).keys()], (i, y0, h) => { const bb = B * .38, x = bb + 12, b = B - x - 14; let s = buehne(th, 0, y0, bb, h) + titel(F.titel, 10, y0 + 13, bb - 18, 10.5, 5, { f: GELB })[0]; let [q, y] = titel(N[i], x, y0 + 13, b, 13, 1); s += q; [q, y] = absatz(w.eintext, x, y + 6, b, 4.2); s += q; s += txt(x, y + 4.4, `${w.amt}: ${rolle(i)[0]}`, S.pass(`${w.amt}: ${rolle(i)[0]}`, b, 5.4, 'Figtree', 1), { a: 'start', fett: 1 }); [q, y] = absatz(rolle(i)[1], x, y + 11, b, 4.2); s += q; s += txt(x, y + 4, w.trage, 4.2, { a: 'start', fett: 1 }); [q, y] = absatz(reihe(trage(i), w.und), x, y + 10, b, 4.2); s += q; const u = y0 + h - 25; s += re(z(x), z(u - 6), z(b), .8, ton) + txt(x, u + 1, a.wann.slice(0, 60), S.pass(a.wann.slice(0, 60) || 'x', b, 5.2, 'Figtree', 1), { a: 'start', fett: 1 }) + txt(x, u + 8, a.wo.slice(0, 80), S.pass(a.wo.slice(0, 80) || 'x', b, 4.4), { a: 'start' }) + txt(x, u + 15, F.alter, S.pass(F.alter, b, 3.6), { a: 'start', f: GRAU }); return s; });

    // Tischkarten zum Aufstellen, zwei je Blatt
    paare('tisch', w.tischkarten, [...Array(n).keys()], (i, y0, h) => { const m = y0 + h / 2, vorn = re(0, z(m), B, z(h / 2), GELB) + gross(N[i], R, m + 25, IB, 19) + txt(R, m + 36, rolle(i)[0], S.pass(rolle(i)[0], IB, 6.4, 'Figtree', 1), { a: 'start', fett: 1 }) + trage(i).map((t, k) => { const bk = (IB - 8) / 3, x = R + k * (bk + 4); return re(z(x), z(m + h / 2 - 27), z(bk), 15, T0) + txt(x + bk / 2, m + h / 2 - 17.6, t, S.pass(t, bk - 4, 4.8, 'Figtree', 1), { f: '#fff', fett: 1 }); }).join(''); return vorn + `<g transform="rotate(180 ${z(B / 2)} ${z(y0 + h / 4)})">${re(0, z(y0), B, z(h / 2), T0)}${txt(B / 2, y0 + h / 4 + 6, N[i], S.pass(N[i], IB, 19, 'Dela'), { sch: 'Dela', f: GELB })}</g><path d="M0 ${z(m)}H${z(B)}" stroke="#fff" stroke-width=".4" stroke-dasharray="3 2"/>`; });

    // Ermittlungsbogen
    { let s = re(0, 0, B, 30, T0) + gross(w.bogen, R, 19.5, IB - 22, 9.5, { f: GELB }) + lupe(B - R - 10, 14, 12, GELB); const [q, y0] = absatz(w.bogentipp, R, 41, IB, 4.2); s += q; const nb = 34, zb = (IB - nb) / 4, rh = Math.min(14.5, (H - y0 - 100) / n); let y = y0 + 2; s += re(R, z(y), z(IB), 9, GELB) + txt(R + 2, y + 6.2, w.wer, 4.2, { a: 'start', fett: 1 }) + zt.map((t, k) => txt(R + nb + zb * (k + .5), y + 6.2, t, S.pass(t, zb - 2, 4.2, 'Figtree', 1), { fett: 1 })).join(''); y += 9;
      N.forEach((nm, i) => { s += `<path d="M${R} ${z(y + rh)}H${z(B - R)}" stroke="${T0}" stroke-width=".35"/>` + txt(R + 2, y + 5.6, nm, S.pass(nm, nb - 4, 4.4, 'Figtree', 1), { a: 'start', fett: 1 }) + trage(i).slice(0, 3).map((t, k) => rh > 12.5 ? (k < 2 ? txt(R + 2, y + 9.4 + k * 3.4, k ? trage(i).slice(1).join(', ') : t, S.pass(k ? trage(i).slice(1).join(', ') : t, nb - 4, 3), { a: 'start', f: GRAU }) : '') : (k ? '' : txt(R + 2, y + 9.2, trage(i).join(', '), S.pass(trage(i).join(', '), nb - 4, 3), { a: 'start', f: GRAU }))).join(''); y += rh; });
      for (let k = 0; k < 4; k++) s += `<path d="M${z(R + nb + zb * k)} ${z(y0 + 2)}V${z(y)}" stroke="${T0}" stroke-width=".35"/>`; s += `<rect x="${R}" y="${z(y0 + 2)}" width="${z(IB)}" height="${z(y - y0 - 2)}" fill="none" stroke="${T0}" stroke-width=".7"/>`; y += 11;
      const strich = (t, x, b) => txt(x, y, t, 4.4, { a: 'start', fett: 1 }) + `<path d="M${z(x + breite(t, 4.4, 'Figtree', 1) + 2)} ${z(y + .8)}H${z(x + b)}" stroke="${T0}" stroke-width=".35"/>`; for (const t of w.verdacht) { s += strich(t, R, IB); y += 11; } y += 3; s += re(R, z(y - 6), z(IB), 25, '#fff3c4'); y += 2; s += strich(w.anklage[0], R + 4, IB / 3 - 6) + strich(w.anklage[1], R + IB / 3 + 2, IB / 3 - 5) + strich(w.anklage[2], R + IB * 2 / 3 + 2, IB / 3 - 6); y += 10; s += txt(R + 4, y, w.punkte, S.pass(w.punkte, IB - 8, 4), { a: 'start' }); blatt('bogen', w.bogen, s + fuss()); }

    // Speisekarte und Urkunde
    { let s = buehne(th, 0, 0, B, H * .4) + txt(B / 2, H * .4 + 24, w.menue, 15, { sch: 'Dela' }); w.gaenge.forEach((g, k) => { const y = H * .4 + 44 + k * 33; s += re(z(B / 2 - 14), z(y - 6), 28, .8, ton) + txt(B / 2, y + 3, g, 5, { fett: 1, f: ton }); const t = (a.gang[k] || '').slice(0, 90), l = umbruch(t, IB - 10, 7, 'Figtree', 1).slice(0, 2); s += t ? l.map((q, j) => txt(B / 2, y + 12 + j * 8, q, S.pass(q, IB, 7, 'Figtree', 1), { fett: 1 })).join('') : `<path d="M${z(B * .25)} ${z(y + 13)}H${z(B * .75)}" stroke="${GRAU}" stroke-width=".35"/>`; }); blatt('menue', w.menue, s + fuss()); }
    { let s = re(0, 0, B, H, GELB) + `<rect x="9" y="9" width="${z(B - 18)}" height="${z(H - 18)}" fill="none" stroke="${T0}" stroke-width="1.6"/>` + lupe(B / 2 - 9, 62, 62, T0) + txt(B / 2, 142, w.urkunde, S.pass(w.urkunde, IB - 10, 19, 'Dela'), { sch: 'Dela' }); umbruch(w.urtext, IB - 20, 6.2).forEach((q, i) => { s += txt(B / 2, 158 + i * 9, q, 6.2); }); s += `<path d="M${z(B * .2)} 206H${z(B * .8)}" stroke="${T0}" stroke-width=".6"/>` + txt(B / 2, 213, w.urname, 4.2) + txt(B / 2, H - 30, F.titel, S.pass(F.titel, IB - 10, 8, 'Dela'), { sch: 'Dela' }) + txt(B / 2, H - 21, a.wann.slice(0, 60), 4.6); blatt('urkunde', w.urkunde, s); }

    // Ab hier geheim. Blätter zum Falten: Oben bleibt nur der Streifen sichtbar.
    const falz = (y0, hoch, kopfh) => { const f1 = y0 + kopfh, f2 = f1 + (hoch - kopfh) / 2; return `<path d="M0 ${z(f1)}H${z(B)}M0 ${z(f2)}H${z(B)}" stroke="${GRAU}" stroke-width=".35" stroke-dasharray="1.2 2.2"/>`; };
    function versteck(i) { const r3 = zufall(a.keim ^ 0x2c9d); const ord = [...RA.keys()]; for (let k = ord.length - 1; k > 0; k--) { const j = Math.floor(r3() * (k + 1)); [ord[k], ord[j]] = [ord[j], ord[k]]; } const q = D.raeume[RA[ord[i % ord.length]]]; return `${q[0]}, ${q[1][i < ord.length ? i % 2 : 1 - (i - ord.length) % 2]}`; }
    const hintext = h => h.a === 'zeit1' ? setz(w.h_zeit1, { t: zt[h.q] }) : h.a === 'zeit2' ? setz(w.h_zeit2, { t: zt[h.q] }) : h.a === 'raum' ? setz(w.h_raum, { r: rn(h.x), t: zt[h.q] }) : h.a === 'leer' ? setz(w.h_leer, { r: rn(h.x), t: zt[h.q] }) : MK[h.m][2][fall.mk[fall.c][h.m]];
    paare('hinweis', w.hinweise, [0, 1, 2, 3, 4, 5], (i, y0, h) => { const k = 36, g = Math.floor(i / 2); let s = re(0, z(y0), B, k, T0) + gross(`${w.hinweis} ${i + 1}`, R, y0 + 16, 78, 10, { f: GELB }) + txt(B - R, y0 + 15, w.gaenge[g], 5.4, { a: 'end', f: '#fff', fett: 1 }); const v = versteck(i); s += txt(R, y0 + 28, v, S.pass(v, IB, 4.8), { a: 'start', f: '#fff' }); const [q] = absatz(hintext(fall.hinweise[i]), R, y0 + k + 20, IB, 7.4, { fett: 1, zh: 1.36 }); return s + q + falz(y0, h, k) + lupe(B - R - 12, y0 + h - 20, 12, ton); });
    N.forEach((nm, i) => { const k = 62, ich = i === fall.c, g = geheim(i), nb = (i + 1) % n, o = geheim(nb); let s = re(0, 0, B, k, GELB) + gross(nm, R, 32, IB, 19) + txt(R, 44, rolle(i)[0], S.pass(rolle(i)[0], IB, 6, 'Figtree', 1), { a: 'start', fett: 1 }) + txt(R, 54, w.nurdu, S.pass(w.nurdu, IB, 4.3), { a: 'start' });
      const vorn = s, knick = k + (H - k) / 2; let y, q, G = 4.6, mitte = 0; do { G -= .2; s = vorn; y = k + 13; const kopf = t => { s += txt(R, y, t, G + .6, { a: 'start', fett: 1, f: ton }); y += G + 3; }, text = (t, m = 2) => { if (t) { [q, y] = absatz(t, R, y, IB, G); s += q; } else { s += balken(R, y, IB, G, m); y += m * G * 1.42; } y += G; };
      s += txt(R, y, ich ? w.schuldig : w.unschuldig, S.pass(ich ? w.schuldig : w.unschuldig, IB, 8, 'Dela'), { sch: 'Dela', a: 'start' }); y += 8.6; text(ich ? setz(w.schuldtext, { tat: F.du }) : w.unschuldtext);
      kopf(w.alibi); for (let t = 0; t < 4; t++) { const mit = N.filter((_, p2) => p2 !== i && fall.sagt[t][p2] === fall.sagt[t][i]), zl = `${rn(fall.sagt[t][i])}, ${mit.length ? w.mit + ' ' + reihe(mit, w.und) : w.allein}`; s += txt(R, y, zt[t], G, { a: 'start', fett: 1 }); [q, y] = absatz(zl, R + 27, y, IB - 27, G); s += q; y += .8; } y += G - .6;
      if (ich) { kopf(w.wahrheit); text(setz(w.wahrtext, { t: zt[fall.t], x: rn(fall.x), y: rn(fall.y) })); } else { kopf(w.geheimnis); text(g[1], 1); kopf(w.gesehen); text(o[0] ? setz(o[0], { N: N[nb] }) : '', 1); }
      // Über dem Knick endet der obere Teil, darunter geht es weiter. Alle Hefte sind etwa gleich voll, damit niemand am Blatt erkennt, wer es war.
      mitte = y - G; y = knick + 13; if (ich) { kopf(w.gestaendnis); text(rolle(i)[2]); kopf(w.geheimnis); text(g[1], 1); kopf(w.gesehen); text(o[0] ? setz(o[0], { N: N[nb] }) : '', 1); } else { kopf(w.fragen_h); for (const t of w.fragen) { s += kr(R + 1.4, z(y - 1.5), 1.2, ton); [q, y] = absatz(t, R + 7, y, IB - 7, G); s += q; y += 1.6; } } } while (mitte > knick - 5 && G > 3.1);
      blatt('heft' + (i + 1), `${w.heft} ${nm}`, s + falz(0, H, k)); });
    // Auflösung: in der Vorschau verschlossen, im Original zum Falten
    if (!a.original) aus.push({ id: 'loesung', name: w.loesung, zu: true }); else { const k = 62; let s = re(0, 0, B, k, T0) + gross(w.loesung, R, 32, IB, 17, { f: GELB }) + txt(R, 46, w.erstam, S.pass(w.erstam, IB, 5), { a: 'start', f: '#fff' }); const [q, y1] = titel(setz(w.warens, { N: N[fall.c] }), R, k + 10, IB, 15, 2); s += q; let y = y1 + 9, e, q2; for (const t of [setz(w.los1, { N: N[fall.c], tat: F.tat, t: zt[fall.t], x: rn(fall.x) }), setz(w.los2, { N: N[fall.c], y: rn(fall.y), t: zt[fall.t] }), setz(w.los3, { m: reihe(trage(fall.c).slice(0, a.stufe === 'knifflig' ? 2 : 3), w.und), t: zt[fall.t] }), `„${rolle(fall.c)[2]}“`.replace(/[„“]/g, c => c === '„' ? w.zf[0] : w.zf[1])]) { const kn = k + (H - k) / 2; [e, q2] = absatz(t, R, y, IB, 5); if (y - 5 < kn + 3 && q2 - 7 > kn - 3) { y = kn + 14; [e, q2] = absatz(t, R, y, IB, 5); } s += e; y = q2 + 5; } blatt('loesung', w.loesung, s + falz(0, H, k)); }
    return { seiten: aus, fall };
  }
  W.FALL = { lose, seiten, namen, THEMEN: Object.keys(DING), TON, bild: (th, b, h) => seite(buehne(th, 0, 0, b, h), b, h) };
})(typeof window !== 'undefined' ? window : globalThis);
