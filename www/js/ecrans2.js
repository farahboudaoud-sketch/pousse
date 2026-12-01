/* Pousse — écrans d'après la planche UI/UX (remplacent les versions de ecrans.js) */

function nav(actif) {
  const l = [['', 'maison', 'Accueil', 'accueil'], ['appart', 'plan', 'Appartement', 'appart'], ['plantes', 'feuille', 'Plantes', 'plantes'], ['profil', 'profil', 'Profil', 'profil']];
  return '<nav class="nav">' + l.map(([h, ic, t, k]) => '<a href="#/' + h + '" class="' + (actif === k ? 'actif' : '') + '">' + I(ic) + t + '</a>').join('') + '</nav>';
}

const aSoif = p => L.prochainArrosage(p, especeDe(p), auj()) <= L.jour();
function etatPlante(p) {
  if (aSoif(p)) return ['À arroser', 'ambre'];
  if (evalPlante(p).k === 2) return ['Mal placée', 'rouge'];
  return ['Saine', 'vert'];
}
function cartePlante(p) {
  const [t, c] = etatPlante(p);
  return '<a class="carte-plante" href="#/plante/' + p.id + '"><img src="' + imgPlante(p) + '" alt=""><b>' + esc(p.surnom) + '</b><span><i class="pt ' + c + '"></i>' + t + '</span></a>';
}
const avatarVide = cls => '<div class="avatar vide' + (cls ? ' ' + cls : '') + '" role="img" aria-label="Photo de profil à venir">' + I('profil') + '</div>';

/* ---------- Démarrage ---------- */
function ecranBienvenue() {
  return {
    html: '<div class="ecran demarrage">' +
      '<img class="deco d1" src="img/plantes/pothos.webp" alt=""><img class="deco d2" src="img/plantes/fougere.webp" alt=""><img class="deco d3" src="img/plantes/calathea.webp" alt=""><img class="deco d4" src="img/plantes/monstera.webp" alt="">' +
      '<div class="demarrage-centre"><svg class="logo-pousse" viewBox="0 0 86 76" aria-hidden="true"><path d="M43 74V40" stroke="#2F4A2C" stroke-width="5" stroke-linecap="round"/><path d="M43 42C40 18 22 8 4 10c0 20 16 32 39 32Z" fill="#4E7A3E"/><path d="M43 36C46 14 62 2 82 4c0 20-16 32-39 32Z" fill="#6E9A54"/></svg>' +
      '<h1>Pousse</h1><p>Prenez soin de vos plantes,<br>faites grandir votre intérieur.</p></div>' +
      '<button class="btn demarrer" id="go">Commencer</button><button class="lien-demo" id="demo">Découvrir avec un appart de démo</button></div>',
    init: r => { $('#go', r).onclick = () => { E.bienvenue = true; sauver(); location.hash = '#/creer'; afficher(); }; $('#demo', r).onclick = chargerDemo; }
  };
}

/* ---------- Accueil ---------- */
function ecranAccueil() {
  const nbSoins = tachesDuJour().length;
  const sains = E.plantes.filter(p => !aSoif(p) && evalPlante(p).k === 0).length;
  const liste = E.plantes.slice().sort((a, b) => aSoif(b) - aSoif(a) || a.surnom.localeCompare(b.surnom)).slice(0, 6);
  let html = '<div class="ecran accueil2"><div class="acc-haut">' + avatarVide() +
    '<a class="cloche" href="#/alertes" aria-label="Soins du jour' + (nbSoins ? ', ' + nbSoins + ' à faire' : '') + '">' + I('cloche') + (nbSoins ? '<span class="badge">' + nbSoins + '</span>' : '') + '</a></div>' +
    '<h1 class="acc-titre">Bonjour !</h1><p class="acc-sous">Voici vos plantes aujourd’hui</p>';
  if (E.plantes.length) html += '<a class="acc-sante" href="#/alertes">' + I('feuille') + '<b>' + sains + ' plante' + (sains > 1 ? 's' : '') + ' en bonne santé</b></a>';
  html += '<div class="acc-tete"><h2>Mes plantes</h2><a href="#/plantes">Voir tout' + I('chevron') + '</a></div>';
  if (!E.plantes.length) html += '<div class="carte vide"><img src="img/plantes/pilea.webp" alt=""><p>Ta jungle est encore vide.</p><a class="btn" href="#/ajout" style="margin-top:12px">' + I('plus') + 'Ajouter ma première plante</a></div>';
  else html += '<div class="grille-plantes">' + liste.map(cartePlante).join('') + '</div>';
  return { html: html + '</div>', nav: 'accueil' };
}

/* ---------- Plantes (style de la boutique, sans achat) ---------- */
function ecranPlantes() {
  const { q } = route();
  if (q.f) S.filtre = q.f === 'place' ? 'place' : S.filtre;
  const filtres = [['toutes', 'Toutes'], ['soif', 'À arroser'], ['place', 'Mal placées']].concat(E.pieces.map(pc => ['p:' + pc.id, pc.nom]));
  const liste = () => {
    let l = E.plantes.slice();
    const t = L.norm(S.recherche);
    if (t) l = l.filter(p => L.norm(p.surnom + ' ' + especeDe(p).n + ' ' + especeDe(p).l).includes(t));
    if (S.filtre === 'soif') l = l.filter(aSoif);
    else if (S.filtre === 'place') l = l.filter(p => evalPlante(p).k > 0).sort((a, b) => evalPlante(b).k - evalPlante(a).k);
    else if (S.filtre.startsWith('p:')) l = l.filter(p => p.piece === S.filtre.slice(2));
    if (S.filtre !== 'place') l.sort((a, b) => a.surnom.localeCompare(b.surnom));
    return l.length ? '<div class="grille-plantes">' + l.map(cartePlante).join('') + '</div>' : '<div class="vide">' + (E.plantes.length ? 'Aucune plante ici.' : 'Pas encore de plantes.') + '</div>';
  };
  const rch = S.rechOuverte || S.recherche;
  return {
    html: '<div class="ecran plantes2"><div class="pl-haut"><h1>Plantes</h1><button class="icone-btn plat" id="ouvrir" aria-label="Chercher une plante">' + I('loupe') + '</button><a class="icone-btn plein" href="#/ajout" aria-label="Ajouter une plante">' + I('plus') + '</a></div>' +
      (rch ? '<div class="recherche">' + I('loupe') + '<input type="search" id="rch" placeholder="Chercher par nom" value="' + esc(S.recherche) + '"></div>' : '') +
      '<div class="onglets">' + filtres.map(([v, t]) => '<button class="onglet' + (S.filtre === v ? ' on' : '') + '" data-f="' + v + '">' + esc(t) + '</button>').join('') + '</div>' +
      '<div id="liste">' + liste() + '</div></div>',
    nav: 'plantes',
    init: r => {
      const i = $('#rch', r); if (i) { i.oninput = e => { S.recherche = e.target.value; $('#liste', r).innerHTML = liste(); }; if (S.rechOuverte && !S.recherche) i.focus(); }
      $('#ouvrir', r).onclick = () => { S.rechOuverte = !rch; if (!S.rechOuverte) S.recherche = ''; afficher(); };
      $$('.onglet', r).forEach(b => b.onclick = () => { S.filtre = b.dataset.f; if (location.hash.includes('?')) location.hash = '#/plantes'; else afficher(); });
    }
  };
}

/* ---------- Mon profil ---------- */
function ecranProfil() {
  const J = jeu(), nv = niveau(J.xp), nbB = Object.keys(J.badges).length;
  const actuel = NIVEAUX.filter(([k]) => nv.n >= k).pop()[0];
  const chemin = NIVEAUX.map(([k, t]) => { const ok = nv.n >= k; return '<div class="niv' + (ok ? ' ok' : '') + (k === actuel ? ' ici' : '') + '"><span>' + (ok ? k : I('cadenas')) + '</span><small>' + t + '</small></div>'; }).join('');
  const prochain = NIVEAUX.find(([k]) => k > nv.n);
  const stats = [['feuille', E.plantes.length, 'Plantes'], ['maison', E.pieces.length, 'Pièces'], ['trophee', nbB, 'Réussites']];
  const menu = [['trophee', 'Mes réussites', '#/reussites'], ['reglages', 'Paramètres', '#/reglages'], ['aide', 'Aide & FAQ', '#/apropos?s=aide'], ['info', 'À propos', '#/apropos']];
  const html = '<div class="ecran profil2"><div class="pl-haut"><h1>Mon profil</h1><a class="icone-btn plat" href="#/reglages" aria-label="Paramètres">' + I('reglages') + '</a></div>' +
    '<div class="carte profil-carte">' + avatarVide('grand') + '<div class="profil-niv"><b>' + nv.titre + '</b><p>Niveau ' + nv.n + '</p><div class="barre-xp"><i style="width:' + Math.round(nv.reste / nv.besoin * 100) + '%"></i></div><small>' + nv.reste + ' / ' + nv.besoin + ' XP</small></div></div>' +
    '<div class="profil-stats">' + stats.map(([i, v, t]) => '<div class="carte">' + I(i) + '<b>' + v + '</b><span>' + t + '</span></div>').join('') + '</div>' +
    '<div class="carte niveaux"><h2>Mes niveaux</h2><div class="chemin">' + chemin + '</div><p class="petit muted">' + (prochain ? 'Prochain titre : « ' + prochain[1] + ' » au niveau ' + prochain[0] + '. Arroser à l’heure rapporte 10 XP.' : 'Tu as atteint le plus haut titre !') + '</p></div>' +
    (J.journal.length ? '<div class="carte derniers"><h2>Derniers points</h2>' + J.journal.slice(0, 5).map(g => '<div class="ligne-xp"><span>' + esc(g.raison) + '</span><b>+' + g.xp + ' XP</b></div>').join('') + '</div>' : '') +
    '<div class="menu-profil">' + menu.map(([i, t, h]) => '<a href="' + h + '">' + I(i) + '<span>' + t + '</span>' + I('chevron') + '</a>').join('') + '</div></div>';
  return { html, nav: 'profil' };
}

/* ---------- Mes réussites ---------- */
function medaille() {
  let d = '';
  for (let k = 0; k < 12; k++) d += '<circle cx="' + (54 * Math.cos(k * Math.PI / 6)).toFixed(1) + '" cy="' + (54 * Math.sin(k * Math.PI / 6)).toFixed(1) + '" r="18" fill="#E3B25A"/>';
  return '<svg class="medaille" viewBox="0 0 170 200" aria-hidden="true"><path d="M52 118 34 192l30-14 18 22 10-70Z" fill="#4E7A3E"/><path d="M118 118l18 74-30-14-18 22-10-70Z" fill="#3E6532"/><g transform="translate(85 82)">' + d +
    '<circle r="58" fill="#E3B25A"/><circle r="46" fill="#F6E3B0" stroke="#C98F2E" stroke-width="4"/><path d="M-4 26C-30 20-34-4-22-26c18 6 30 22 18 52Z" fill="#6E9A54"/><path d="M-4 26C18 14 26-8 14-30-4-22-12 0-4 26Z" fill="#4E7A3E"/></g></svg>';
}
function ecranReussites() {
  const J = jeu(); verifierBadges();
  const gagnes = BADGES.filter(b => J.badges[b[0]]).sort((a, b) => J.badges[b[0]] < J.badges[a[0]] ? -1 : 1);
  const autres = BADGES.filter(b => !J.badges[b[0]]);
  const der = gagnes[0];
  const badge = (b, ok) => '<div class="carte badge' + (ok ? '' : ' verrou') + '"><span>' + I(ok ? b[3] : 'cadenas') + '</span><b>' + b[1] + '</b><small>' + b[2] + '</small></div>';
  const html = '<div class="ecran reussites">' + entete('Mes réussites', '#/profil') +
    '<div class="reussite-haut">' + medaille() + '<h2>' + (der ? der[1] + ' !' : 'Ta première réussite t’attend') + '</h2><p class="muted">' + (der ? der[2] + ' : obtenue le ' + L.dateLongue(new Date(J.badges[der[0]])) + '.' : 'Arrose à l’heure et place bien tes plantes pour gagner tes premiers badges.') + '</p></div>' +
    (gagnes.length ? '<div class="grille-badges">' + gagnes.map(b => badge(b, true)).join('') + '</div>' : '') +
    (autres.length ? '<h2 class="sous-titre">À débloquer</h2><div class="grille-badges">' + autres.map(b => badge(b, false)).join('') + '</div>' : '') + '</div>';
  return { html, nav: 'profil' };
}

/* ---------- Aide et À propos ---------- */
function ecranApropos() {
  const { q } = route(), aide = q.s === 'aide';
  const qr = (t, r) => '<div class="carte"><b>' + t + '</b><p class="petit muted" style="margin:6px 0 0">' + r + '</p></div>';
  const corps = aide
    ? qr('Comment gagner de l’XP ?', 'Arroser le jour prévu ou la veille : 10 XP (3 XP avec un ou deux jours de retard). Ajouter une plante : 20 XP, et 50 XP pour la première. Plante bien placée : 15 XP. Engrais à la bonne saison : 10 XP. Rempotage au printemps : 25 XP. Photo de suivi : 5 XP par semaine et par plante. 7 jours sans oubli : 30 XP ; un mois : 100 XP. Rien ne fait perdre d’XP.') +
      qr('Que veulent dire les pastilles ?', 'Vert : la plante est bien placée. Orange : elle s’en sort mais serait mieux ailleurs. Rouge : l’endroit ne lui convient pas.') +
      qr('Comment arroser ?', 'Touche la cloche sur l’accueil pour voir les soins du jour, puis la goutte à côté de la plante.')
    : qr('Pousse', 'Une appli pour prendre soin de ses plantes, pièce par pièce. Les données restent sur ton téléphone.') +
      qr('Identification des plantes', 'L’identification par photo utilise le service gratuit Pl@ntNet.');
  return { html: '<div class="ecran">' + entete(aide ? 'Aide & FAQ' : 'À propos', '#/profil') + '<div class="pile">' + corps + '</div></div>', nav: 'profil' };
}

/* ---------- Arrosage en cours ---------- */
function arrosageEnCours(p, xp, fin) {
  const v = document.createElement('div');
  v.className = 'arrosage-voile';
  v.innerHTML = '<div class="arrosage-carte" role="status"><div class="arrosage-scene"><img src="' + imgPlante(p) + '" alt=""><span class="arrosage-goutte">' + I('goutte') + '</span></div>' +
    '<p class="arrosage-titre">Arrosage en cours…</p><div class="barre-xp"><i></i></div><p class="arrosage-fin">' + I('feuille') + 'Bon travail !' + (xp ? ' +' + xp + ' XP' : '') + '</p></div>';
  document.body.appendChild(v);
  const finir = () => { if (!v.isConnected) return; v.remove(); if (fin) fin(); };
  v.onclick = finir;
  setTimeout(finir, 1900);
}

demarrer();
