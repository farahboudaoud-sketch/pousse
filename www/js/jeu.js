/* Pousse — XP, niveaux et réussites */
const NIVEAUX = [[1, 'Graine'], [3, 'Pousse'], [6, 'Bouture'], [10, 'Pousseur engagé'], [15, 'Main verte'], [20, 'Jardinier']];
const BADGES = [
  ['arrosage', 'Arrosage parfait', '30 arrosages à l’heure', 'goutte', J => (J.stats.aTemps || 0) >= 30],
  ['mainverte', 'Main verte', '10 plantes bien placées', 'feuille', J => Object.keys(J.vert).length >= 10],
  ['collection', 'Collectionneur', '10 espèces différentes', 'trophee', () => new Set(E.plantes.map(p => especeDe(p).id)).size >= 10],
  ['rempotage', 'Rempotage réussi', 'Un rempotage au printemps', 'pot', J => (J.stats.rempotage || 0) >= 1],
  ['mois', 'Un mois sans oubli', '30 jours d’affilée', 'horloge', J => (J.serie.max || 0) >= 30],
  ['jungle', 'Jungle urbaine', '25 plantes', 'maison', () => E.plantes.length >= 25]
];

function jeu() {
  if (!E.jeu) E.jeu = { xp: 0, stats: {}, vert: {}, journal: [], serie: { n: 0, max: 0, dernier: null }, badges: {} };
  return E.jeu;
}
// XP pour passer du niveau n-1 au niveau n : 200, puis 80 de plus à chaque niveau
const xpNiveau = n => 200 + 80 * (n - 2);
const titreNiveau = n => NIVEAUX.filter(([k]) => n >= k).pop()[1];
function niveau(xp) {
  let n = 1, reste = xp;
  while (reste >= xpNiveau(n + 1)) { reste -= xpNiveau(n + 1); n++; }
  return { n, reste, besoin: xpNiveau(n + 1), titre: titreNiveau(n) };
}

function verifierBadges() {
  const J = jeu(), nouveaux = [];
  BADGES.forEach(b => { if (!J.badges[b[0]] && b[4](J)) { J.badges[b[0]] = auj(); nouveaux.push(b); } });
  return nouveaux;
}

// Ajoute de l'XP ; « silencieux » quand le message est intégré à un autre toast
function gagner(xp, raison, pid, silencieux) {
  if (!xp) return 0;
  const J = jeu(), avant = niveau(J.xp).n;
  J.xp += xp;
  J.journal.unshift({ d: auj(), xp, raison, pid: pid || null });
  if (J.journal.length > 80) J.journal.length = 80;
  const nouveaux = verifierBadges(), apres = niveau(J.xp).n;
  S.xpGagne = xp;
  if (!silencieux) toast('+' + xp + ' XP · ' + raison);
  if (apres > avant) setTimeout(() => toast('Niveau ' + apres + ' : ' + titreNiveau(apres) + ' !'), 2400);
  else if (nouveaux.length) setTimeout(() => toast('Nouvelle réussite : ' + nouveaux[0][1]), 2400);
  return xp;
}

// Annuler le dernier gain lié à une plante (bouton « Annuler »)
function annulerGain(pid) {
  const J = jeu(), i = J.journal.findIndex(g => g.pid === pid && g.d === auj());
  if (i < 0) return;
  const g = J.journal[i];
  J.xp = Math.max(0, J.xp - g.xp);
  if (g.raison === 'arrosage à l’heure') J.stats.aTemps = Math.max(0, (J.stats.aTemps || 1) - 1);
  J.journal.splice(i, 1);
}

// Arrosage : écart en jours par rapport à la date prévue (négatif = en avance)
function xpArrosage(p, ecart) {
  S.xpGagne = 0;
  if (ecart >= -1 && ecart <= 0) { const J = jeu(); J.stats.aTemps = (J.stats.aTemps || 0) + 1; return gagner(10, 'arrosage à l’heure', p.id, true); }
  if (ecart >= 1 && ecart <= 2) return gagner(3, 'arrosage en retard', p.id, true);
  return 0;
}

const moisDe = d => new Date(d).getMonth() + 1;
function xpJournal(pid, type, date) {
  const J = jeu(), a = date || auj();
  S.xpGagne = 0;
  if (type === 'adoption' || type === 'bouture') {
    if (!J.stats.premiere) { J.stats.premiere = 1; return gagner(50, 'ta première plante !', pid); }
    const ajd = J.journal.filter(g => g.d === auj() && g.raison === 'nouvelle plante').length;
    if (ajd < 3) return gagner(20, 'nouvelle plante', pid);
  }
  if (type === 'engrais' && moisDe(a) >= 3 && moisDe(a) <= 9) return gagner(10, 'engrais à la bonne saison', pid, true);
  if (type === 'rempotage' && moisDe(a) >= 3 && moisDe(a) <= 5) {
    const deja = J.journal.some(g => g.pid === pid && g.raison === 'rempotage de printemps' && g.d.slice(0, 4) === String(a).slice(0, 4));
    if (!deja) { J.stats.rempotage = (J.stats.rempotage || 0) + 1; return gagner(25, 'rempotage de printemps', pid, true); }
  }
  if (type === 'photo') {
    const recente = J.journal.some(g => g.pid === pid && g.raison === 'photo de suivi' && new Date(auj()) - new Date(g.d) < 7 * 864e5);
    if (!recente) return gagner(5, 'photo de suivi', pid);
  }
  return 0;
}

// À chaque affichage : plantes devenues bien placées, et série de jours sans oubli (une fois par jour)
function verifierJeu() {
  if (!E.setupFait) return;
  const J = jeu();
  let total = 0, nb = 0;
  E.plantes.forEach(p => { if (!J.vert[p.id] && piece(p.piece) && evalPlante(p).k === 0) { J.vert[p.id] = auj(); total += 15; nb++; } });
  if (total) gagner(total, nb > 1 ? nb + ' plantes bien placées' : 'plante bien placée');
  const a = auj();
  if (J.serie.dernier !== a) {
    const oubli = E.plantes.some(p => L.prochainArrosage(p, especeDe(p), a) < L.jour());
    const hier = L.iso(L.ajouter(new Date(), -1));
    if (oubli) J.serie.n = 0;
    else {
      J.serie.n = J.serie.dernier === hier ? J.serie.n + 1 : 1;
      J.serie.max = Math.max(J.serie.max || 0, J.serie.n);
      if (J.serie.n % 30 === 0) gagner(100, 'un mois sans oubli');
      else if (J.serie.n % 7 === 0) gagner(30, '7 jours sans oubli');
    }
    J.serie.dernier = a;
    verifierBadges();
    sauver();
  }
}
