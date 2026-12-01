/* Logique de Pousse, sans dépendance à l'interface (testée par tests/logique.test.js). */
(function (root) {
  'use strict';

  /* ---------- Pièces et emplacements ---------- */

  // Zones de chaque décor, en pourcentage de l'image : x1-x2 = largeur utile, y = ligne où repose le pot, hz = hauteur d'une plante moyenne
  const DECORS = {
    salon: { img: 'salon', zones: {
      rebord: { x1: 31, x2: 62, y: 55.5, hz: 14 },
      etagere: { x1: 83, x2: 95, y: 46.6, hz: 10 },
      sol: { x1: 50, x2: 86, y: 89, hz: 21 },
      coin: { x1: 84, x2: 94, y: 80, hz: 18 } } },
    chambre: { img: 'chambre', zones: {
      rebord: { x1: 87, x2: 97, y: 57.5, hz: 12 },
      etagere: { x1: 30, x2: 58, y: 39.2, hz: 10 },
      sol: { x1: 64, x2: 92, y: 90, hz: 21 },
      coin: { x1: 3, x2: 13, y: 95, hz: 18 } } },
    cuisine: { img: 'cuisine', zones: {
      rebord: { x1: 6, x2: 44, y: 49.5, hz: 13 },
      etagere: { x1: 82, x2: 96, y: 31.4, hz: 10 },
      sol: { x1: 30, x2: 58, y: 93, hz: 21 },
      coin: { x1: 86, x2: 97, y: 92, hz: 18 } } },
    salle_de_bain: { img: 'salle_de_bain', zones: {
      rebord: { x1: 33, x2: 62, y: 37.5, hz: 11 },
      etagere: { x1: 22, x2: 57, y: 46.4, hz: 10 },
      sol: { x1: 30, x2: 74, y: 96, hz: 21 },
      coin: { x1: 84, x2: 96, y: 94, hz: 18 } } },
    entree: { img: 'entree', zones: {
      etagere: { x1: 45, x2: 62, y: 25.6, hz: 10 },
      banc: { x1: 26, x2: 76, y: 68.8, hz: 15 },
      sol: { x1: 30, x2: 76, y: 96, hz: 21 },
      coin: { x1: 86, x2: 97, y: 96, hz: 18 } } }
  };

  const TYPES_PIECES = {
    salon: { n: 'Salon', decor: 'salon', hum: 2 },
    chambre: { n: 'Chambre', decor: 'chambre', hum: 2 },
    bureau: { n: 'Bureau', decor: 'chambre', hum: 2 },
    cuisine: { n: 'Cuisine', decor: 'cuisine', hum: 2 },
    salle_de_bain: { n: 'Salle de bain', decor: 'salle_de_bain', hum: 3 },
    entree: { n: 'Entrée', decor: 'entree', hum: 2 },
    autre: { n: 'Autre pièce', decor: 'salon', hum: 2 }
  };

  const ZONES = {
    rebord: { n: 'rebord de fenêtre', d: 1 },
    sol: { n: 'sol près de la fenêtre', d: 0 },
    etagere: { n: 'étagère', d: -1 },
    banc: { n: 'banc', d: 0 },
    coin: { n: 'coin du fond', d: -2 }
  };

  const ORIENTATIONS = { S: 'sud', O: 'ouest', E: 'est', N: 'nord', X: 'sans fenêtre' };
  const LUMIERES = ['', 'sombre', 'douce', 'vive', 'plein soleil'];
  const LUMIERES_LONG = ['', 'Pénombre', 'Lumière douce', 'Lumière vive, sans soleil direct', 'Soleil direct'];
  const HUMIDITES = ['', 'sec', 'moyen', 'humide'];

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // Lumière d'une pièce : 1 à 4
  function lumierePiece(p) {
    if (!p || p.orient === 'X') return 1;
    let l = { S: 4, O: 3, E: 3, N: 2 }[p.orient] || 2;
    if (p.fenetre === 'petite') l -= 1;
    return clamp(l, 1, 4);
  }

  function zonesPiece(p) {
    const t = TYPES_PIECES[p.type] || TYPES_PIECES.autre;
    return Object.keys(DECORS[t.decor].zones);
  }

  function lumiereZone(p, zone) {
    const base = lumierePiece(p);
    if (!p || p.orient === 'X') return 1;
    const z = ZONES[zone] || ZONES.sol;
    // sans soleil possible au nord : un rebord nord reste en lumière vive au mieux
    let l = base + z.d;
    if (p.orient === 'N' && l > 3) l = 3;
    return clamp(l, 1, 4);
  }

  function humiditePiece(p) {
    if (!p) return 2;
    if (p.hum) return p.hum;
    return (TYPES_PIECES[p.type] || TYPES_PIECES.autre).hum;
  }

  // Évaluation d'un emplacement : k = 0 idéal, 1 acceptable, 2 à éviter
  function evaluer(sp, piece, zone) {
    if (!sp || !piece) return { k: 0, raisons: [], lum: 0, hum: 0 };
    const lum = lumiereZone(piece, zone);
    const hum = humiditePiece(piece);
    let ecart = 0; const raisons = [];
    if (lum < sp.lu[0]) { ecart += sp.lu[0] - lum; raisons.push('trop sombre'); }
    if (lum > sp.lu[1]) { ecart += lum - sp.lu[1]; raisons.push(lum === 4 ? 'soleil trop direct' : 'trop lumineux'); }
    if (hum < sp.h) { ecart += sp.h - hum; raisons.push('air trop sec'); }
    return { k: Math.min(ecart, 2), raisons, lum, hum };
  }

  function capacite(piece, zone) {
    const t = TYPES_PIECES[piece.type] || TYPES_PIECES.autre;
    const z = DECORS[t.decor].zones[zone];
    return z ? Math.max(1, Math.floor((z.x2 - z.x1) / 7)) : 1;
  }

  // occupees(piece, zone) : nombre de plantes déjà à cet endroit (facultatif)
  function meilleursEndroits(sp, pieces, occupees) {
    const res = [];
    (pieces || []).forEach(p => zonesPiece(p).forEach(z => {
      const e = evaluer(sp, p, z);
      const plein = occupees ? occupees(p, z) >= capacite(p, z) : false;
      res.push({ piece: p, zone: z, k: e.k, lum: e.lum, plein });
    }));
    // à score égal : la lumière la plus proche du milieu de la plage idéale
    const mid = sp ? (sp.lu[0] + sp.lu[1]) / 2 : 3;
    res.sort((a, b) => a.k - b.k || (a.plein ? 1 : 0) - (b.plein ? 1 : 0) || Math.abs(a.lum - mid) - Math.abs(b.lum - mid));
    return res;
  }

  /* ---------- Dates ---------- */

  const JOUR = 86400000;
  function jour(d) { const x = d ? new Date(d) : new Date(); x.setHours(12, 0, 0, 0); return x; }
  function iso(d) { const x = jour(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); }
  function ajouter(d, n) { return new Date(jour(d).getTime() + Math.round(n) * JOUR); }
  function ecartJours(a, b) { return Math.round((jour(b) - jour(a)) / JOUR); }
  function estHiver(d) { const m = jour(d).getMonth(); return m >= 10 || m <= 1; }
  function enCroissance(d) { const m = jour(d).getMonth(); return m >= 2 && m <= 8; }
  function saisonRempotage(d) { const m = jour(d).getMonth(); return m >= 2 && m <= 4; }

  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  function dateLongue(d) { const x = jour(d); return JOURS[x.getDay()] + ' ' + x.getDate() + ' ' + MOIS[x.getMonth()]; }
  const MOIS_C = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  function dateCourte(d) { const x = jour(d); return x.getDate() + ' ' + MOIS_C[x.getMonth()] + (x.getFullYear() !== jour().getFullYear() ? ' ' + x.getFullYear() : ''); }

  function quand(d, auj) {
    const n = ecartJours(auj || new Date(), d);
    if (n < -1) return 'en retard de ' + (-n) + ' jours';
    if (n === -1) return 'depuis hier';
    if (n === 0) return 'aujourd’hui';
    if (n === 1) return 'demain';
    if (n < 7) return 'dans ' + n + ' jours';
    if (n < 14) return 'dans 1 semaine';
    if (n < 60) return 'dans ' + Math.round(n / 7) + ' semaines';
    return 'dans ' + Math.round(n / 30) + ' mois';
  }

  // Âge : date d'adoption + âge estimé à l'adoption (en mois)
  function age(plante, auj) {
    if (!plante.adoption) return '';
    const debut = jour(plante.adoption);
    const fin = jour(auj);
    let mois = (fin.getFullYear() - debut.getFullYear()) * 12 + fin.getMonth() - debut.getMonth();
    if (fin.getDate() < debut.getDate()) mois -= 1;
    mois = Math.max(0, mois) + (plante.ageAdoption || 0);
    if (mois < 1) { const j = Math.max(0, ecartJours(debut, fin)); return j <= 1 ? 'arrivée aujourd’hui' : j + ' jours'; }
    const a = Math.floor(mois / 12), m = mois % 12;
    const ta = a ? a + (a > 1 ? ' ans' : ' an') : '';
    const tm = m ? m + ' mois' : '';
    return [ta, tm].filter(Boolean).join(' et ');
  }

  /* ---------- Soins ---------- */

  function intervalleArrosage(plante, sp, d) {
    const base = estHiver(d) ? sp.e[1] : sp.e[0];
    return Math.max(1, Math.round(base * (plante.ajust || 1)));
  }

  function prochainArrosage(plante, sp, auj) {
    if (!plante.arrose) return jour(auj);
    let p = ajouter(plante.arrose, intervalleArrosage(plante, sp, plante.arrose));
    if (plante.report && jour(plante.report) > p) p = jour(plante.report);
    return p;
  }

  function prochainEngrais(plante, sp, auj) {
    if (!sp.en) return null;
    const a = jour(auj);
    let p = plante.engrais ? ajouter(plante.engrais, sp.en) : a;
    if (!enCroissance(p)) {
      // reprise au 15 mars suivant
      let annee = p.getFullYear() + (p.getMonth() > 8 ? 1 : 0);
      p = jour(new Date(annee, 2, 15));
    }
    return p < a && enCroissance(a) ? a : p;
  }

  function prochainRempotage(plante, sp) {
    if (!sp.rp) return null;
    const ref = plante.rempote || plante.adoption;
    if (!ref) return null;
    const d = jour(ref); d.setFullYear(d.getFullYear() + sp.rp);
    return d;
  }

  // Liste des soins à venir pour une plante
  function soins(plante, sp, auj) {
    const a = jour(auj);
    const out = [];
    out.push({ type: 'arrosage', date: prochainArrosage(plante, sp, a) });
    const en = prochainEngrais(plante, sp, a);
    if (en) out.push({ type: 'engrais', date: en });
    const rp = prochainRempotage(plante, sp);
    if (rp) {
      // proposé seulement au printemps : sinon reporté au 1er mars suivant
      let d = rp;
      if (!saisonRempotage(d)) {
        const y = d.getMonth() > 4 ? d.getFullYear() + 1 : d.getFullYear();
        d = jour(new Date(y, 2, 1));
      }
      if (d < a && saisonRempotage(a)) d = a;
      if (d < a && !saisonRempotage(a)) d = jour(new Date(a.getFullYear() + (a.getMonth() > 4 ? 1 : 0), 2, 1));
      out.push({ type: 'rempotage', date: d, du: rp <= a });
    }
    return out;
  }

  function aFaire(plante, sp, auj) {
    const a = jour(auj);
    return soins(plante, sp, a).filter(s => s.date <= a);
  }

  // « Arrosée » : enregistre et ajuste doucement le rythme si on arrose bien avant la date prévue
  function arroser(plante, sp, quandIso) {
    const d = jour(quandIso);
    const prevu = plante.arrose ? prochainArrosage(plante, sp, d) : null;
    if (prevu && ecartJours(d, prevu) >= 3) plante.ajust = Math.max(0.6, (plante.ajust || 1) * 0.95);
    plante.arrose = iso(d);
    plante.report = null;
    return plante;
  }

  // « Terre encore humide » : on repousse de 2 jours et on espace un peu les prochains arrosages
  function reporter(plante, quandIso, jours) {
    plante.report = iso(ajouter(quandIso, jours || 2));
    plante.ajust = Math.min(2, (plante.ajust || 1) * 1.1);
    return plante;
  }

  // « Reporter de 2 jours » : décale seulement ce prochain arrosage, sans changer le rythme
  function decaler(plante, sp, quandIso, jours) {
    const base = prochainArrosage(plante, sp, quandIso);
    const d = jour(quandIso) > base ? jour(quandIso) : base;
    plante.report = iso(ajouter(d, jours || 2));
    return plante;
  }

  /* ---------- Vacances ---------- */

  function vacances(plantes, especeDe, depart, retour) {
    const duree = ecartJours(depart, retour);
    return plantes.map(p => {
      const sp = especeDe(p);
      if (!sp) return null;
      const inter = intervalleArrosage(p, sp, depart);
      let conseil, k;
      if (inter >= duree + 1) { k = 0; conseil = 'Arrose-la juste avant de partir : elle tiendra jusqu’à ton retour.'; }
      else if (inter * 1.5 >= duree) { k = 1; conseil = 'Arrose-la bien la veille du départ et mets-la à l’ombre, loin de la fenêtre : ça devrait passer.'; }
      else { k = 2; const n = Math.max(1, Math.floor(duree / inter)); conseil = 'À confier à quelqu’un : environ ' + n + ' arrosage' + (n > 1 ? 's' : '') + ' pendant ton absence (ou une mèche d’arrosage).'; }
      return { plante: p, k, conseil, intervalle: inter };
    }).filter(Boolean).sort((a, b) => b.k - a.k);
  }

  /* ---------- Recherche ---------- */

  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’'‘\-_]/g, ' ').replace(/\s+/g, ' ').trim(); }

  function distance(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    const m = [];
    for (let i = 0; i <= a.length; i++) { m[i] = [i]; }
    for (let j = 1; j <= b.length; j++) m[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    return m[a.length][b.length];
  }

  function chercher(liste, texte) {
    const q = norm(texte);
    if (!q) return [];
    const mots = q.split(' ');
    const res = [];
    liste.forEach(sp => {
      const champs = [sp.n, sp.l].concat(sp.s || []).map(norm);
      let score = 0;
      champs.forEach((c, i) => {
        const poids = i === 0 ? 3 : i === 1 ? 2 : 1;
        if (c === q) score = Math.max(score, 400 + poids);
        else if (c.startsWith(q)) score = Math.max(score, 60 * poids);
        else if (c.includes(q)) score = Math.max(score, 40 * poids);
        else {
          const cm = c.split(' ');
          let ok = 0;
          mots.forEach(m => {
            if (cm.some(w => w.startsWith(m))) ok += 2;
            else if (m.length >= 4 && cm.some(w => distance(w, m) <= (m.length >= 7 ? 2 : 1))) ok += 1;
          });
          if (ok >= mots.length) score = Math.max(score, (ok / mots.length) * 12 * poids);
        }
      });
      if (score > 0) res.push({ sp, score: score - (sp.genre ? 5 : 0) });
    });
    res.sort((a, b) => b.score - a.score);
    return res.map(r => r.sp);
  }

  // Associe un nom scientifique (identification photo) à une fiche de la base
  function rapprocher(liste, nomScientifique) {
    const q = norm(nomScientifique);
    const genre = q.split(' ')[0];
    const exact = liste.find(sp => !sp.genre && norm(sp.l) === q);
    if (exact) return exact;
    const partiel = liste.find(sp => !sp.genre && norm(sp.l).startsWith(q.split(' ').slice(0, 2).join(' ')));
    if (partiel) return partiel;
    const g = liste.find(sp => sp.genre && norm(sp.l).split(/[ /]/).includes(genre));
    if (g) return g;
    return liste.find(sp => !sp.genre && norm(sp.l).split(' ')[0] === genre) || null;
  }

  const L = {
    DECORS, TYPES_PIECES, ZONES, ORIENTATIONS, LUMIERES, LUMIERES_LONG, HUMIDITES,
    lumierePiece, lumiereZone, humiditePiece, zonesPiece, evaluer, meilleursEndroits, capacite,
    jour, iso, ajouter, ecartJours, estHiver, enCroissance, saisonRempotage, dateLongue, dateCourte, quand, age,
    intervalleArrosage, prochainArrosage, prochainEngrais, prochainRempotage, soins, aFaire, arroser, reporter, decaler,
    vacances, norm, chercher, rapprocher
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = L;
  else root.L = L;
})(typeof window !== 'undefined' ? window : globalThis);
