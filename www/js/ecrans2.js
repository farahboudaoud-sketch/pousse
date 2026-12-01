/* Pousse — écrans reproduits d'après la planche UI/UX */
'use strict';

/* ---------- Icônes illustrées en couleur (planche) ---------- */
const IC = (() => {
  const s = (vb, c) => '<svg viewBox="0 0 ' + vb + '" aria-hidden="true">' + c + '</svg>';
  const p = {
    goutte: s('24 24', '<path d="M12 2.5S5.2 10 5.2 14.6a6.8 6.8 0 0 0 13.6 0C18.8 10 12 2.5 12 2.5Z" fill="#5BA8DD" stroke="#2F6E9A" stroke-width="1.2"/><path d="M9 15.5a3 3 0 0 0 2.6 2.9" stroke="#D6EEFA" stroke-width="1.6" fill="none" stroke-linecap="round"/>'),
    soleil: s('24 24', '<circle cx="12" cy="12" r="4.6" fill="#F3A93B" stroke="#D07E1C" stroke-width="1.1"/><g stroke="#E8952A" stroke-width="1.8" stroke-linecap="round"><path d="M12 2.6v2.3M12 19.1v2.3M2.6 12h2.3M19.1 12h2.3M5.4 5.4l1.6 1.6M17 17l1.6 1.6M5.4 18.6 7 17M17 7l1.6-1.6"/></g>'),
    thermo: s('24 24', '<path d="M9.6 14.2V5.2a2.4 2.4 0 0 1 4.8 0v9a4.3 4.3 0 1 1-4.8 0Z" fill="#FBF5E8" stroke="#2E3A2A" stroke-width="1.5"/><circle cx="12" cy="17.6" r="2.2" fill="#2E3A2A"/><path d="M12 16v-7" stroke="#2E3A2A" stroke-width="1.8" stroke-linecap="round"/><path d="M16.6 6h1.6M16.6 9h1.6" stroke="#2E3A2A" stroke-width="1.3" stroke-linecap="round"/>'),
    ampoule: s('24 24', '<path d="M12 3.2a6.3 6.3 0 0 0-3.7 11.4c.7.5 1 1.2 1 2v.8h5.4v-.8c0-.8.4-1.5 1-2A6.3 6.3 0 0 0 12 3.2Z" fill="#F6B740" stroke="#C47D16" stroke-width="1.2"/><path d="M9.6 19.6h4.8M10.4 21.4h3.2" stroke="#7A5A2A" stroke-width="1.5" stroke-linecap="round"/><path d="M9.8 8.6a2.6 2.6 0 0 1 2.2-1.8" stroke="#FFF1C9" stroke-width="1.4" fill="none" stroke-linecap="round"/><g stroke="#E8952A" stroke-width="1.3" stroke-linecap="round"><path d="M3.2 9.4h1.4M19.4 9.4h1.4M5.2 3.8l1 1M18.8 3.8l-1 1"/></g>'),
    cloche: s('24 24', '<path d="M6 16.2V11a6 6 0 0 1 12 0v5.2l1.6 2H4.4Z" fill="#F2B04A" stroke="#B9781A" stroke-width="1.3" stroke-linejoin="round"/><path d="M10 20.4a2 2 0 0 0 4 0" stroke="#B9781A" stroke-width="1.4" fill="none" stroke-linecap="round"/>'),
    feuille: s('24 24', '<path d="M4.5 19.5C4.5 10 10 4.5 20.5 4.5c0 10.5-6 15.5-14.5 15.5Z" fill="#6FA35A" stroke="#3E6B33" stroke-width="1.2"/><path d="M5 19.4c3.4-4.6 7-7.8 11.4-10.2" stroke="#E5F1D4" stroke-width="1.5" fill="none" stroke-linecap="round"/>'),
    maison: s('24 24', '<path d="M3.6 11.2 12 4.4l8.4 6.8V19a1.3 1.3 0 0 1-1.3 1.3h-4.4v-5.6H9.3v5.6H4.9A1.3 1.3 0 0 1 3.6 19Z" fill="#F0A14A" stroke="#B66D1E" stroke-width="1.3" stroke-linejoin="round"/>'),
    trophee: s('24 24', '<path d="M7.4 3.6h9.2v5.6a4.6 4.6 0 0 1-9.2 0Z" fill="#F2B23E" stroke="#B9781A" stroke-width="1.2"/><path d="M7.4 5.4H4.6a3.2 3.2 0 0 0 3.4 4.4M16.6 5.4h2.8a3.2 3.2 0 0 1-3.4 4.4" stroke="#B9781A" stroke-width="1.3" fill="none"/><path d="M12 13.8v3.4" stroke="#B9781A" stroke-width="1.8"/><path d="M8 20.4h8l-1-3.2H9Z" fill="#E59A2E" stroke="#B9781A" stroke-width="1.1" stroke-linejoin="round"/>'),
    rappel: s('24 24', '<path d="M12 3.2 14.3 5l2.9-.3.9 2.8 2.5 1.6-.9 2.8.9 2.8-2.5 1.6-.9 2.8-2.9-.3L12 20.8 9.7 19l-2.9.3-.9-2.8-2.5-1.6.9-2.8-.9-2.8 2.5-1.6.9-2.8 2.9.3Z" fill="#7DBEE3" stroke="#3B85B8" stroke-width="1.1" stroke-linejoin="round"/><circle cx="12" cy="12" r="4.4" fill="#EAF6FC"/><path d="M12 9.6V12l1.7 1" stroke="#2F6E9A" stroke-width="1.4" stroke-linecap="round" fill="none"/>'),
    theme: s('24 24', '<path d="M12 3.2 14.3 5l2.9-.3.9 2.8 2.5 1.6-.9 2.8.9 2.8-2.5 1.6-.9 2.8-2.9-.3L12 20.8 9.7 19l-2.9.3-.9-2.8-2.5-1.6.9-2.8-.9-2.8 2.5-1.6.9-2.8 2.9.3Z" fill="#7DBEE3" stroke="#3B85B8" stroke-width="1.1" stroke-linejoin="round"/><path d="M14.6 13.6a4 4 0 0 1-5.2-5.2 4.2 4.2 0 1 0 5.2 5.2Z" fill="#EAF6FC"/>'),
    langue: s('24 24', '<path d="M12 21v-9" stroke="#7A5A2A" stroke-width="1.8" stroke-linecap="round"/><path d="M12 12.4C8.2 12.6 5.4 10.6 5 6.4c3.8-.4 6.6 1.6 7 6Z" fill="#8DB46E" stroke="#4F7A3C" stroke-width="1.1"/><path d="M12 10.6c.4-4 3.2-6 7-5.6-.4 4-3.2 6-7 5.6Z" fill="#A9C98A" stroke="#4F7A3C" stroke-width="1.1"/>'),
    cle: s('24 24', '<circle cx="8.2" cy="12" r="4.4" fill="#F2B04A" stroke="#B9781A" stroke-width="1.3"/><circle cx="8.2" cy="12" r="1.5" fill="#FBF5E8"/><path d="M12.6 12h8.2M17.6 12v3M20.2 12v2.2" stroke="#B9781A" stroke-width="1.8" stroke-linecap="round"/>'),
    sauvegarde: s('24 24', '<rect x="4" y="4" width="16" height="16" rx="3" fill="#8DB46E" stroke="#4F7A3C" stroke-width="1.2"/><rect x="7.5" y="4" width="9" height="5.6" rx="1" fill="#EEF5E4"/><rect x="7" y="13" width="10" height="7" rx="1" fill="#EEF5E4"/>'),
    appart: s('24 24', '<path d="M4 20V8.5L12 4l8 4.5V20Z" fill="#D9C3A0" stroke="#8A6A3A" stroke-width="1.2" stroke-linejoin="round"/><rect x="7" y="10" width="4" height="4" fill="#FBF5E8" stroke="#8A6A3A" stroke-width="1"/><rect x="13" y="10" width="4" height="4" fill="#FBF5E8" stroke="#8A6A3A" stroke-width="1"/><path d="M10.5 20v-3.5h3V20" fill="#6FA35A" stroke="#3E6B33" stroke-width="1"/>'),
    demo: s('24 24', '<path d="M6 10h12l-1.4 9.2a1 1 0 0 1-1 .8H8.4a1 1 0 0 1-1-.8Z" fill="#D58A52" stroke="#9A5A2A" stroke-width="1.2"/><path d="M12 10V6" stroke="#3E6B33" stroke-width="1.5"/><path d="M12 7.4C9.6 7.6 8 6.2 7.8 3.8c2.4-.2 4 1.2 4.2 3.6Z" fill="#6FA35A" stroke="#3E6B33" stroke-width="1"/><path d="M12 6.6c.2-2.4 1.8-3.8 4.2-3.6-.2 2.4-1.8 3.8-4.2 3.6Z" fill="#8DB46E" stroke="#3E6B33" stroke-width="1"/>'),
    effacer: s('24 24', '<rect x="4" y="5" width="16" height="15" rx="3.2" fill="none" stroke="#C4513E" stroke-width="1.8"/><path d="M9.5 10.5 14.5 15.5M14.5 10.5 9.5 15.5" stroke="#C4513E" stroke-width="1.8" stroke-linecap="round"/>'),
    calendrier: s('48 48', '<rect x="7" y="10" width="34" height="31" rx="5" fill="#FBF5E8" stroke="#3B4A2F" stroke-width="2"/><path d="M7 15a5 5 0 0 1 5-5h24a5 5 0 0 1 5 5v4H7Z" fill="#D9694F" stroke="#3B4A2F" stroke-width="2"/><path d="M16 6v8M32 6v8" stroke="#3B4A2F" stroke-width="2.4" stroke-linecap="round"/><text x="24" y="35.5" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="900" font-size="13" fill="#3E6B33">30</text>'),
    rempotage: s('48 48', '<path d="M11 21h26l-3 18.6a2.4 2.4 0 0 1-2.4 2H16.4a2.4 2.4 0 0 1-2.4-2Z" fill="#D58A52" stroke="#7E4A22" stroke-width="2" stroke-linejoin="round"/><rect x="9" y="17" width="30" height="6" rx="2" fill="#E3A06A" stroke="#7E4A22" stroke-width="2"/><path d="M15 17c1-3 4-4.4 9-4.4s8 1.4 9 4.4Z" fill="#6B4A2E" stroke="#3E2A1A" stroke-width="1.6"/><path d="M24 13V6" stroke="#3E6B33" stroke-width="2.2" stroke-linecap="round"/><path d="M24 9c-4.4.4-7.4-2-7.8-6.4 4.4-.4 7.4 2 7.8 6.4Z" fill="#6FA35A" stroke="#3E6B33" stroke-width="1.5"/><path d="M24 8.2c.4-4.4 3.4-6.8 7.8-6.4-.4 4.4-3.4 6.8-7.8 6.4Z" fill="#8DB46E" stroke="#3E6B33" stroke-width="1.5"/>')
  };
  return n => p[n] || '';
})();

/* ---------- Barre du bas ---------- */
function nav(actif) {
  const l = [['', 'maison', 'Accueil', 'accueil'], ['plantes', 'monstera', 'Plantes', 'plantes'], ['appart', 'canape', 'Chez moi', 'appart'], ['profil', 'profil', 'Profil', 'profil']];
  return '<nav class="nav">' + l.map(([h, ic, t, k]) => '<a href="#/' + h + '" class="' + (actif === k ? 'actif' : '') + '" data-ic="' + ic + '">' + (ic === 'monstera' ? '<i class="ic-monstera" aria-hidden="true"></i>' : I(ic)) + '<span>' + t + '</span></a>').join('') + '</nav>';
}

/* ---------- Petits morceaux partagés ---------- */
const aSoif = p => L.prochainArrosage(p, especeDe(p), auj()) <= L.jour();
function etatPlante(p) {
  if (aSoif(p)) return ['À arroser', 'ambre', 'À arroser'];
  if (piece(p.piece) && evalPlante(p).k === 2) return ['Mal placée', 'rouge', 'Mal placée'];
  return ['Saine', 'vert', 'En bonne santé'];
}
function cartePlante(p) {
  const [t, c] = etatPlante(p);
  return '<a class="carte-plante" href="#/plante/' + p.id + '"><span class="cp-image"><img src="' + imgPlante(p) + '" alt=""></span><b>' + esc(p.surnom) + '</b><span class="cp-etat"><i class="pt ' + c + '"></i>' + t + '</span></a>';
}
const NB_AVATARS = 10;
const avatarVide = cls => E.avatar
  ? '<button class="avatar choisi' + (cls ? ' ' + cls : '') + '" data-avatar aria-label="Changer ma photo de profil"><img src="img/avatars/avatar' + E.avatar + '.webp" alt=""></button>'
  : '<button class="avatar vide' + (cls ? ' ' + cls : '') + '" data-avatar aria-label="Choisir ma photo de profil"><img class="avatar-feuille" src="img/feuille-avatar.webp" alt=""><span class="avatar-plus">' + I('plus') + '</span></button>';
function choisirAvatar() {
  let html = '<h2>Ma photo de profil</h2><p class="petit muted" style="margin:4px 0 14px">Choisis le visage qui te ressemble.</p><div class="grille-avatars">';
  for (let i = 1; i <= NB_AVATARS; i++) html += '<button data-a="' + i + '" class="' + (E.avatar === i ? 'on' : '') + '" aria-label="Visage ' + i + '"><img src="img/avatars/avatar' + i + '.webp" alt=""></button>';
  html += '</div>' + (E.avatar ? '<button class="btn contour large" data-a="0" style="margin-top:14px">Retirer ma photo</button>' : '');
  feuille(html, f => $$('[data-a]', f).forEach(b => b.onclick = () => { E.avatar = +b.dataset.a || null; sauver(); fermerFeuille(); afficher(); }));
}
document.addEventListener('click', e => { if (e.target.closest('[data-avatar]')) { e.preventDefault(); choisirAvatar(); } });
const enTete = (titre, retour, droite) => '<div class="tete">' + (retour ? '<button class="tete-retour" data-retour="' + esc(retour) + '" aria-label="Retour">' + I('retour') + '</button>' : '') + '<h1>' + titre + '</h1>' + (droite || '') + '</div>';
const pluriel = (n, mot) => n + ' ' + mot + (n > 1 ? 's' : '');

/* Résumés pour la fiche plante */
function rythmeArrosage(j) {
  if (j <= 1) return 'Chaque jour';
  if (j === 2) return '3x / semaine';
  if (j <= 4) return '2x / semaine';
  if (j <= 8) return '1x / semaine';
  if (j <= 11) return 'Tous les 10 jours';
  if (j <= 17) return '1x / 2 semaines';
  if (j <= 24) return '1x / 3 semaines';
  return '1x / mois';
}
function lumiereCourte(sp) {
  const [a, b] = sp.lu;
  if (b <= 1) return 'Faible';
  if (b === 2) return 'Douce';
  if (a >= 4) return 'Directe';
  if (b === 4) return 'Vive';
  return 'Indirecte';
}
const temperatureCourte = sp => String(sp.t || '').replace(/\s*à\s*/, '-').replace(/\s*°\s*C/, ' °C');
function quandCourt(d) {
  const n = L.ecartJours(L.jour(), d);
  if (n < -1) return 'En retard de ' + -n + ' jours';
  if (n === -1) return 'Depuis hier';
  if (n === 0) return 'Aujourd’hui';
  if (n === 1) return 'Demain';
  return 'Dans ' + n + ' jours';
}

/* ---------- Démarrage ---------- */
function ecranBienvenue() {
  return {
    html: '<div class="demarrage">' +
      '<div class="dem-centre"><img class="dem-logo" src="img/pousse-logo.webp" alt=""><h1 class="dem-titre">Pousse</h1><p class="dem-slogan">Prenez soin de vos plantes,<br>faites grandir votre intérieur.</p></div>' +
      '<div class="dem-bas"><button class="dem-btn" id="go">Commencer</button><button class="dem-demo" id="demo">Découvrir avec un appart de démo</button></div></div>',
    fond: 'demarrage',
    init: r => { $('#go', r).onclick = () => { E.bienvenue = true; sauver(); location.hash = '#/creer'; afficher(); }; $('#demo', r).onclick = chargerDemo; }
  };
}

/* ---------- Créer mon appartement : Studio → T5 ---------- */
const LOGEMENTS = {
  studio: { n: 'Studio', img: 't1', pieces: [['salon', 'Pièce de vie'], ['cuisine', 'Coin cuisine'], ['salle_de_bain', 'Salle de bain'], ['entree', 'Entrée']] },
  t2: { n: 'T2', img: 't2', pieces: [['salon', 'Salon'], ['chambre', 'Chambre'], ['cuisine', 'Cuisine'], ['salle_de_bain', 'Salle de bain'], ['entree', 'Entrée']] },
  t3: { n: 'T3', img: 't4', pieces: [['salon', 'Salon'], ['chambre', 'Chambre'], ['chambre', 'Chambre 2'], ['cuisine', 'Cuisine'], ['salle_de_bain', 'Salle de bain'], ['entree', 'Entrée']] },
  t4: { n: 'T4', img: 't4', pieces: [['salon', 'Salon'], ['chambre', 'Chambre'], ['chambre', 'Chambre 2'], ['chambre', 'Chambre 3'], ['cuisine', 'Cuisine'], ['salle_de_bain', 'Salle de bain'], ['entree', 'Entrée']] },
  t5: { n: 'T5', img: 't5', pieces: [['salon', 'Salon'], ['chambre', 'Chambre'], ['chambre', 'Chambre 2'], ['chambre', 'Chambre 3'], ['chambre', 'Chambre 4'], ['cuisine', 'Cuisine'], ['salle_de_bain', 'Salle de bain'], ['entree', 'Entrée']] }
};
function ecranCreer() {
  const k = S.logement || 't2', lg = LOGEMENTS[k];
  const liste = lg.pieces.map(x => x[1]);
  return {
    html: '<div class="ecran creer">' + enTete('Créer mon chez-moi', null) +
      '<button class="creer-retour" id="retour" aria-label="Retour">' + I('retour') + '</button>' +
      '<p class="creer-question">Quel est ton logement ?</p>' +
      '<div class="creer-choix">' + Object.keys(LOGEMENTS).map(t => '<button data-t="' + t + '" class="' + (t === k ? 'on' : '') + '" aria-pressed="' + (t === k) + '">' + LOGEMENTS[t].n + '</button>').join('') + '</div>' +
      '<div class="creer-image"><img src="img/appart-' + lg.img + '.webp" alt=""></div>' +
      '<p class="creer-legende">' + liste.map((x, i) => i ? x.toLowerCase() : x).slice(0, -1).join(', ') + ' et ' + liste[liste.length - 1].toLowerCase() + '.' + (k === 't3' ? '<br><span class="petit">En attendant un dessin de T3, ton appart s’affiche sur celui du T4 : une chambre restera vide.</span>' : '') + '<br><span class="petit">Tu pourras ajouter, renommer ou retirer des pièces juste après.</span></p>' +
      '<button class="btn grand-btn" id="continuer">Continuer</button></div>',
    init: r => {
      $$('[data-t]', r).forEach(b => b.onclick = () => { S.logement = b.dataset.t; afficher(); });
      $('#retour', r).onclick = () => { E.bienvenue = false; sauver(); location.hash = '#/'; afficher(); };
      $('#continuer', r).onclick = () => {
        E.pieces = lg.pieces.map(([t, nom]) => ({ id: uid(), type: t, nom, orient: t === 'entree' ? 'X' : 'S', fenetre: t === 'salle_de_bain' ? 'petite' : 'grande', hum: null }));
        E.logement = k;
        PLAN.placerAuto(); sauver(); location.hash = '#/setup'; afficher();
      };
    }
  };
}

/* ---------- Accueil ---------- */
function ecranAccueil() {
  const nbSoins = tachesDuJour().length;
  const sains = E.plantes.filter(p => etatPlante(p)[1] === 'vert').length;
  const liste = E.plantes.slice().sort((a, b) => aSoif(b) - aSoif(a) || a.surnom.localeCompare(b.surnom)).slice(0, 6);
  let html = '<div class="ecran accueil"><div class="acc-haut">' + avatarVide() +
    '<a class="cloche" href="#/alertes" aria-label="Soins du jour' + (nbSoins ? ', ' + nbSoins + ' à faire' : '') + '">' + I('cloche') + (nbSoins ? '<span class="badge">' + nbSoins + '</span>' : '') + '</a></div>' +
    '<h1 class="acc-titre">Bonjour !</h1><p class="acc-sous">Voici vos plantes aujourd’hui ' + I('feuille', 'acc-brin') + '</p>';
  if (E.plantes.length) html += '<a class="acc-sante" href="#/alertes"><span class="acc-sante-ic">' + IC('feuille') + '</span><b>' + pluriel(sains, 'plante') + ' en bonne santé</b></a>';
  html += '<div class="acc-tete"><h2>Mes plantes</h2><a href="#/plantes">Voir tout' + I('chevron') + '</a></div>';
  if (!E.plantes.length) html += '<div class="carte vide"><img src="img/plantes/pilea.webp" alt=""><p>Ta jungle est encore vide.</p><a class="btn" href="#/ajout" style="margin-top:12px">' + I('plus') + 'Ajouter ma première plante</a></div>';
  else html += '<div class="grille-plantes">' + liste.map(cartePlante).join('') + '</div>';
  return { html: html + '</div>', nav: 'accueil' };
}

/* ---------- Appartement illustré (partagé avec Personnaliser) ---------- */
const STYLES = [['dore', 'Lumière dorée', ''], ['matin', 'Matin frais', 'saturate(.82) brightness(1.06) hue-rotate(-12deg)'], ['apres', 'Fin d’après-midi', 'sepia(.28) saturate(1.18) brightness(.98)'], ['soir', 'Soirée cosy', 'brightness(.8) saturate(.92) sepia(.2) hue-rotate(-8deg)']];
const filtreStyle = k => (STYLES.find(s => s[0] === k) || STYLES[0])[2];
function deco() { return { style: (E.deco && E.deco.style) || 'dore' }; }
function peinture(il, d) {
  return '<div class="illu-peinte" style="' + (filtreStyle(d.style) ? 'filter:' + filtreStyle(d.style) : '') + '"><img class="illu-img" src="' + il.img + '" alt="Mon appartement"></div>';
}

function ecranAppart() {
  if (PLAN.placerAuto()) sauver();
  const sans = E.plantes.filter(p => !piece(p.piece));
  const { il, assoc, hors } = associationIllu();
  const illu = illuUtilisee();
  const vue = illu ? 'illu' : 'plan';
  const voirPlantes = S.appPlantes !== false;
  const pct = (v, t) => (v / t * 100).toFixed(2) + '%';
  const soifs = E.plantes.filter(aSoif).length;
  let html = '<div class="ecran appart">' +
    '<div class="appart-haut"><div class="bulle bulle-titre">' + I('maison') + '<h1>Chez moi</h1></div>' +
    '<div class="bulle bulle-stats"><div>' + I('porte') + '<p><b>' + E.pieces.length + '</b><span>pièce' + (E.pieces.length > 1 ? 's' : '') + '</span></p></div><i></i><div>' + I('feuille') + '<p><b>' + E.plantes.length + '</b><span>plante' + (E.plantes.length > 1 ? 's' : '') + '</span></p></div><i></i><div>' + I('goutte') + '<p><b>' + soifs + '</b><span>à arroser</span></p></div></div></div>';
  const outils = '<div class="appart-outils"><div class="boussole" role="img" aria-label="Boussole : le nord est en haut"><b>N</b><svg viewBox="0 0 24 28" aria-hidden="true"><path d="M12 2 20 24 12 19 4 24Z" fill="currentColor"/></svg></div>' +
    '<button id="voir-plantes" class="outil' + (voirPlantes ? ' on' : '') + '" aria-pressed="' + voirPlantes + '" aria-label="Afficher les plantes">' + I('feuille') + '</button>' +
    (illu ? '<a class="outil" href="#/personnaliser" aria-label="Personnaliser mon intérieur">' + I('image') + '</a>' : '') + '</div>';
  if (!E.pieces.length) {
    html += '<div class="carte vide" style="margin-top:16px"><p>Ton appart n’a pas encore de pièce.</p><a class="btn" href="#/setup" style="margin-top:12px">' + I('plus') + 'Ajouter une pièce</a></div>';
  } else if (vue === 'illu') {
    html += '<div class="illu-boite">' + outils + '<div class="illu">' + peinture(il, deco());
    assoc.forEach(({ pc, r: [x, y, w, h] }) => {
      html += '<a class="illu-zone" href="#/piece/' + pc.id + '" aria-label="' + esc(pc.nom) + ', ' + pluriel(E.plantes.filter(p => p.piece === pc.id).length, 'plante') + '" style="left:' + pct(x, il.W) + ';top:' + pct(y, il.H) + ';width:' + pct(w, il.W) + ';height:' + pct(h, il.H) + '"></a>';
    });
    if (voirPlantes) assoc.forEach(({ pc, r: [x, y, w, h] }) => {
      const ps = E.plantes.filter(p => p.piece === pc.id);
      const cols = Math.min(ps.length, 4) || 1, rangs = Math.ceil(ps.length / cols);
      ps.forEach((p, k) => {
        const px = x + w * (.16 + .68 * ((k % cols) + .5) / cols), py = y + h * (.5 + .36 * (Math.floor(k / cols) + .5) / rangs);
        html += '<a class="illu-plante' + (aSoif(p) ? ' soif' : '') + '" href="#/plante/' + p.id + '" aria-label="' + esc(p.surnom) + (aSoif(p) ? ', à arroser' : '') + '" style="left:' + pct(px, il.W) + ';top:' + pct(py, il.H) + '"><i class="point k' + (piece(p.piece) ? evalPlante(p).k : 1) + '"></i></a>';
      });
    });
    html += '</div></div>';
    if (hors.length) html += '<p class="illu-hors">Aussi chez toi :' + hors.map(pc => '<a href="#/piece/' + pc.id + '">' + esc(pc.nom) + '</a>').join('') + '</p>';
  } else {
    html += '<div class="plan-boite">' + outils + '<div class="plan-cadre">' + PLAN.svg({ nuit: false, points: voirPlantes }) + '</div></div><p class="aide-glisser" style="margin-top:8px">' + I('main') + 'Glisse une plante d’une pièce à l’autre, touche une pièce pour y entrer.</p>';
  }
  const ordre = ['salon', 'chambre', 'bureau', 'cuisine', 'salle_de_bain', 'entree', 'autre'];
  const tri = E.pieces.slice().sort((a, b) => ordre.indexOf(a.type) - ordre.indexOf(b.type));
  html += '<div class="tiroir"><h2>Mes pièces</h2><div class="tiroir-liste">' + tri.map(pc => {
    const ps = E.plantes.filter(p => p.piece === pc.id);
    const soif = ps.filter(aSoif).length;
    return '<a class="tiroir-piece" href="#/piece/' + pc.id + '"><div class="vignette-scene"><img src="' + imgDecor(pc, false) + '" alt=""></div><b>' + esc(pc.nom) + '</b><span class="' + (soif ? 'soif' : '') + '">' + (soif ? I('goutte') + soif + ' à arroser' : ps.length ? I('feuille') + pluriel(ps.length, 'plante') : 'Vide') + '</span></a>';
  }).join('') + '<a class="tiroir-piece ajout" href="#/setup">' + I('plus') + '<span>Ajouter<br>une pièce</span></a></div></div>';
  if (sans.length) html += '<div class="section"><h2>Sans pièce</h2><div class="pile">' + sans.map(lignePlante).join('') + '</div></div>';
  return {
    html: html + '</div>', nav: 'appart', garderDefilement: true,
    init: r => {
      if (vue === 'plan') PLAN.animer(r, afficher);
      const vp = $('#voir-plantes', r); if (vp) vp.onclick = () => { S.appPlantes = !voirPlantes; afficher(); };
    }
  };
}

/* ---------- Personnaliser mon appartement ---------- */
function ecranPersonnaliser() {
  if (!S.deco) S.deco = deco();
  const d = S.deco;
  const { il } = associationIllu();
  const fleche = '<svg class="style-fleche" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l6 5-6 5Z" fill="currentColor"/></svg>';
  const html = '<div class="ecran perso">' + enTete('Personnaliser mon intérieur', '#/appart') +
    '<div class="perso-apercu"><div class="illu">' + peinture(il, d) + '</div></div>' +
    '<h2 class="perso-titre">Style</h2><div class="perso-styles">' + STYLES.map(([k, t, f], i) => (i ? fleche : '') + '<button class="style-tuile' + (d.style === k ? ' on' : '') + '" data-style="' + k + '" aria-label="' + t + '"><span class="style-rond"><img src="img/pieces/salon_jour.webp" alt="" style="' + (f ? 'filter:' + f : '') + '"></span></button>').join('') + '</div>' +
    '<p class="perso-nom">' + (STYLES.find(s => s[0] === d.style) || STYLES[0])[1] + '</p>' +
    '<button class="btn grand-btn" id="appliquer">Appliquer</button></div>';
  return {
    html,
    init: r => {
      $$('[data-style]', r).forEach(b => b.onclick = () => { d.style = b.dataset.style; afficher(); });
      $('#appliquer', r).onclick = () => { E.deco = { style: d.style }; S.deco = null; sauver(); location.hash = '#/appart'; toast('Ton intérieur a changé d’ambiance'); };
      $('[data-retour]', r).addEventListener('click', () => { S.deco = null; });
    }
  };
}

/* ---------- Plantes (style de la boutique, sans achat) ---------- */
const DEC_GRASSES = ['aloe_vera','haworthia','echeveria','crassula','sedum_morganianum','senecio_rowleyanus','cactus_boule','cereus','opuntia','lithops','schlumbergera','euphorbia_trigona','beaucarnea','kalanchoe','gasteria','aeonium','graptopetalum','kalanchoe_tomentosa','pachyphytum','sempervivum','stapelia','pachypodium','adenium','euphorbia_milii','euphorbia_tirucalli','agave','mammillaria','rhipsalis','gymnocalycium','epiphyllum','hoya_kerrii','ceropegia','tillandsia'];
const DEC_FLEURIES = ['phalaenopsis','dendrobium','spathiphyllum','anthurium','kalanchoe','saintpaulia','cyclamen','poinsettia','guzmania','paphiopedilum','cattleya','aechmea','vriesea','hibiscus','jasmin','gardenia','geranium','amaryllis','clivia','streptocarpus','azalee','bougainvillier','rose_miniature','hoya','schlumbergera','aeschynanthus','oxalis','mammillaria','adenium','euphorbia_milii','stapelia','mimosa','citronnier'];
const DEC_AROMATIQUES = ['basilic','menthe','persil','ciboulette','romarin','thym','coriandre','citronnelle','sauge'];
const DEC_FILTRES = [
  ['toutes', 'Toutes', () => true],
  ['faciles', 'Faciles', sp => sp.d === 1],
  ['fleuries', 'Fleuries', sp => DEC_FLEURIES.includes(sp.id)],
  ['retombantes', 'Retombantes', sp => sp.port === 'retombant'],
  ['grasses', 'Grasses et cactus', sp => DEC_GRASSES.includes(sp.id)],
  ['aromatiques', 'Aromatiques', sp => DEC_AROMATIQUES.includes(sp.id)],
  ['animaux', 'Sans danger pour les animaux', sp => !sp.tx]
];
/* une carte par illustration : les fiches générales et les doublons sont écartés */
function especesDecouverte() {
  return window.PLANTES.filter(sp => !sp.genre && sp.img === sp.id).sort((a, b) => a.n.localeCompare(b.n, 'fr'));
}

function ecranPlantes() {
  const { q } = route();
  if (q.f) S.filtre = q.f === 'place' ? 'place' : S.filtre;
  if (q.v === 'dec') S.volet = 'dec';
  const dec = S.volet === 'dec';
  const filtres = [['toutes', 'Toutes'], ['soif', 'À arroser'], ['place', 'Mal placées']].concat(E.pieces.map(pc => ['p:' + pc.id, pc.nom]));
  if (!filtres.some(f => f[0] === S.filtre)) S.filtre = 'toutes';
  if (!DEC_FILTRES.some(f => f[0] === S.decFiltre)) S.decFiltre = 'toutes';
  const liste = () => {
    let l = E.plantes.slice();
    const t = L.norm(S.recherche);
    if (t) l = l.filter(p => L.norm(p.surnom + ' ' + especeDe(p).n + ' ' + especeDe(p).l).includes(t));
    if (S.filtre === 'soif') l = l.filter(aSoif);
    else if (S.filtre === 'place') l = l.filter(p => piece(p.piece) && evalPlante(p).k > 0).sort((a, b) => evalPlante(b).k - evalPlante(a).k);
    else if (S.filtre.startsWith('p:')) l = l.filter(p => p.piece === S.filtre.slice(2));
    if (S.filtre !== 'place') l.sort((a, b) => a.surnom.localeCompare(b.surnom));
    return l.length ? '<div class="grille-plantes">' + l.map(cartePlante).join('') + '</div>' : '<div class="vide">' + (E.plantes.length ? 'Aucune plante ici.' : 'Pas encore de plantes.') + '</div>';
  };
  const listeDec = () => {
    const f = DEC_FILTRES.find(x => x[0] === S.decFiltre)[2];
    const t = L.norm(S.recherche);
    const chezMoi = new Set(E.plantes.map(p => especeDe(p).id));
    const l = especesDecouverte().filter(sp => f(sp) && (!t || L.norm(sp.n + ' ' + sp.l + ' ' + (sp.s || []).join(' ')).includes(t)));
    if (!l.length) return '<div class="vide">Aucune plante ne correspond.</div>';
    return '<p class="muted petit dec-compte">' + l.length + ' plante' + (l.length > 1 ? 's' : '') + ' · touche-en une pour la découvrir ou l’ajouter</p>' +
      '<div class="grille-decouverte">' + l.map(sp => '<a class="carte-decouverte" href="#/espece/' + sp.id + '?de=dec"><span class="cd-image"><img src="' + imgEspece(sp) + '" alt="" loading="lazy" decoding="async">' +
        (chezMoi.has(sp.id) ? '<i class="cd-chez" title="Déjà chez toi">' + I('maison') + '</i>' : '') + '</span><b>' + esc(sp.n) + '</b></a>').join('') + '</div>';
  };
  const rch = S.rechOuverte || S.recherche;
  const volets = '<div class="volets"><button class="volet' + (dec ? '' : ' on') + '" data-v="mes">Mes plantes</button><button class="volet' + (dec ? ' on' : '') + '" data-v="dec">Découverte</button></div>';
  const puces = dec ? DEC_FILTRES.map(([v, t]) => '<button class="onglet' + (S.decFiltre === v ? ' on' : '') + '" data-f="' + v + '">' + esc(t) + '</button>').join('')
    : filtres.map(([v, t]) => '<button class="onglet' + (S.filtre === v ? ' on' : '') + '" data-f="' + v + '">' + esc(t) + '</button>').join('');
  return {
    html: '<div class="ecran plantes">' + enTete('Plantes', null, '<button class="tete-ic" id="ouvrir" aria-label="Chercher une plante">' + I('loupe') + '</button><a class="tete-ic plein" href="#/ajout" aria-label="Ajouter une plante">' + I('plus') + '</a>') +
      volets +
      (rch ? '<div class="recherche">' + I('loupe') + '<input type="search" id="rch" placeholder="' + (dec ? 'Chercher une espèce' : 'Chercher par nom') + '" value="' + esc(S.recherche) + '"></div>' : '') +
      '<div class="onglets">' + puces + '</div>' +
      '<div id="liste">' + (dec ? listeDec() : liste()) + '</div></div>',
    nav: 'plantes',
    garderDefilement: dec && q.v === 'dec' && S.decDefil != null,
    init: r => {
      const rafraichir = () => { $('#liste', r).innerHTML = dec ? listeDec() : liste(); };
      const i = $('#rch', r); if (i) { i.oninput = e => { S.recherche = e.target.value; rafraichir(); }; if (S.rechOuverte && !S.recherche) i.focus(); }
      $('#ouvrir', r).onclick = () => { S.rechOuverte = !rch; if (!S.rechOuverte) S.recherche = ''; afficher(); };
      $$('.volet', r).forEach(b => b.onclick = () => { if ((b.dataset.v === 'dec') === dec) return; S.volet = b.dataset.v; S.recherche = ''; S.rechOuverte = false; S.decDefil = null; if (location.hash.includes('?')) location.hash = '#/plantes'; else afficher(); });
      $$('.onglet', r).forEach(b => b.onclick = () => {
        if (dec) { S.decFiltre = b.dataset.f; S.decDefil = null; if (location.hash.includes('?')) location.hash = '#/plantes'; else afficher(); return; }
        S.filtre = b.dataset.f; if (location.hash.includes('?')) location.hash = '#/plantes'; else afficher();
      });
      $$('.carte-decouverte', r).forEach(a => a.addEventListener('click', () => { S.decDefil = window.scrollY; }));
      if (dec && q.v === 'dec' && S.decDefil != null) { const y = S.decDefil; requestAnimationFrame(() => window.scrollTo(0, y)); }
      const on = $('.onglet.on', r); if (on && on.offsetLeft > 200) on.parentElement.scrollLeft = on.offsetLeft - 20;
    }
  };
}

/* ---------- Fiche d'une plante ---------- */
function ecranFiche(p) {
  const sp = especeDe(p), v = phraseVerdict(p);
  const soins = L.soins(p, sp, auj()).sort((a, b) => a.date - b.date);
  const du = type => { const s = soins.find(x => x.type === type); return s && s.date <= L.jour(); };
  const prochain = soins[0];
  const [, couleur, etat] = etatPlante(p);
  const parent = p.parent && plante(p.parent);
  const enfants = E.plantes.filter(x => x.parent === p.id);
  const onglet = ['entretien', 'journal', 'histo', 'boutures'].includes(S.onglet) ? S.onglet : 'entretien';
  const conseil = v.k > 0 && piece(p.piece) ? v.d : (sp.c || '').split(/(?<=\.)\s/)[0];
  const soif = aSoif(p);
  let html = '<div class="ecran fiche">' +
    '<div class="fiche-barre"><button class="tete-retour" data-retour="' + esc(S.retourFiche || '#/plantes') + '" aria-label="Retour">' + I('retour') + '</button><button class="rond-menu" id="menu" aria-label="Plus d’options">' + I('points') + '</button></div>' +
    '<div class="fiche-portrait"><img src="' + imgPlante(p) + '" alt=""></div>' +
    '<h1 class="fiche-titre">' + esc(p.surnom) + '</h1><p class="fiche-sous">Plante d’intérieur' + (L.norm(p.surnom) !== L.norm(sp.n) ? ' · ' + esc(sp.n) : '') + '</p>' +
    '<div class="fiche-etat"><span class="etat ' + couleur + '"><i class="pt ' + couleur + '"></i>' + etat + '</span></div>' +
    '<div class="fiche-infos"><div>' + IC('goutte') + '<b>Arrosage</b><span>' + rythmeArrosage(L.intervalleArrosage(p, sp, new Date())) + '</span></div><div>' + IC('soleil') + '<b>Lumière</b><span>' + lumiereCourte(sp) + '</span></div><div>' + IC('thermo') + '<b>Température</b><span>' + esc(temperatureCourte(sp)) + '</span></div></div>' +
    '<div class="carte fiche-prochain"><h2>Prochain entretien</h2><div class="fp-ligne">' + (prochain.type === 'arrosage' ? IC('goutte') : '<span class="fp-ic">' + I(SOINS[prochain.type].ic) + '</span>') + '<div><b>' + quandCourt(prochain.date) + '</b><span>' + SOINS[prochain.type].n + (prochain.type === 'arrosage' ? '' : ' · ' + L.dateCourte(prochain.date)) + '</span></div></div></div>' +
    '<div class="carte fiche-conseil">' + IC('ampoule') + '<div><span>Conseils</span><p>' + esc(conseil) + '</p></div></div>';
  html += '<div class="fiche-bouton">' + (soif
    ? '<button class="btn grand-btn" data-act="soin" data-type="arrosage" data-id="' + p.id + '">' + I('goutte') + 'Arroser maintenant</button>'
    : '<a class="btn grand-btn" href="' + (piece(p.piece) ? '#/piece/' + p.piece + '?voir=' + p.id : '#/plante/' + p.id + '/modifier') + '">Voir ma plante</a>') + '</div>';
  // Soins et détails, sous la partie reprise de la planche
  html += '<h2 class="fiche-suite">Soins et suivi</h2><div class="actions-soin">' +
    '<button class="action' + (du('arrosage') ? ' urgent' : '') + '" data-act="soin" data-type="arrosage" data-id="' + p.id + '"><span class="ic">' + I('goutte') + '</span>Arrosée</button>' +
    '<button class="action" data-act="soin" data-type="report" data-id="' + p.id + '"><span class="ic">' + I('humidite') + '</span>Terre humide</button>' +
    '<button class="action" data-act="soin" data-type="engrais" data-id="' + p.id + '"' + (du('engrais') ? ' data-urgent' : '') + '><span class="ic">' + I('engrais') + '</span>Engrais</button>' +
    '<button class="action' + (du('rempotage') ? ' urgent' : '') + '" data-act="soin" data-type="rempotage" data-id="' + p.id + '"><span class="ic">' + I('pot') + '</span>Rempotée</button></div>';
  html += '<div class="verdict k' + v.k + '" style="margin-top:12px">' + I(v.k === 0 ? 'ok' : 'alerte') + '<div style="flex:1"><b>' + esc(v.t) + '</b><p class="petit">' + esc(v.d) + '</p>' + (v.mieux || !piece(p.piece) ? '<button class="lien" data-act="deplacer" data-id="' + p.id + '" style="margin-top:6px;color:inherit;text-decoration:underline">Voir où la mettre</button>' : '') + '</div></div>';
  html += '<div class="onglets-fiche">' + [['entretien', 'Entretien'], ['journal', 'Journal'], ['histo', 'Historique'], ['boutures', 'Boutures']].map(([k, t]) => '<button class="' + (onglet === k ? 'on' : '') + '" data-o="' + k + '">' + t + '</button>').join('') + '</div><div id="onglet" style="margin-top:14px">';
  if (onglet === 'entretien') {
    html += '<div class="carte" style="margin-bottom:12px"><ul class="historique">' + soins.map(s => '<li>' + I(SOINS[s.type].ic) + '<span>' + texteTache(s) + '</span><span class="d">' + L.dateCourte(s.date) + '</span></li>').join('') + '</ul><p class="petit muted" style="margin-top:8px">Dernier arrosage : ' + (p.arrose ? L.dateCourte(p.arrose) : 'pas encore noté') + ' · rythme actuel : tous les ' + L.intervalleArrosage(p, sp, new Date()) + ' jours' + (L.estHiver(new Date()) ? ' (hiver)' : '') + '</p></div>' + blocBesoins(sp, p.notes);
  } else if (onglet === 'journal') {
    html += '<div class="journal" id="journal"><button class="ajout" id="ajout-photo">' + I('photo') + 'Ajouter</button></div><p class="petit muted" style="margin-top:10px">Une photo de temps en temps, et tu la verras grandir.</p>';
  } else if (onglet === 'histo') {
    const h = E.historique.filter(x => x.pid === p.id);
    html += h.length ? '<ul class="historique carte" style="padding:4px 16px">' + h.map(x => '<li>' + I(SOINS[x.type] ? SOINS[x.type].ic : 'info') + '<span>' + esc((SOINS[x.type] || SOINS.note).fait) + (x.note ? ' <span class="muted">· ' + esc(x.note) + '</span>' : '') + '</span><span class="d">' + L.dateCourte(x.date) + '</span></li>').join('') + '</ul>' : '<div class="vide">Rien pour l’instant.</div>';
  } else {
    html += (parent ? '<p class="muted petit" style="margin-bottom:8px">Plante mère</p><div class="pile" style="margin-bottom:16px">' + lignePlante(parent) + '</div>' : '') +
      (enfants.length ? '<p class="muted petit" style="margin-bottom:8px">Ses boutures</p><div class="pile">' + enfants.map(lignePlante).join('') + '</div>' : '<div class="vide">Pas encore de bouture.</div>') +
      '<a class="btn large second" href="#/ajout/' + sp.id + '?parent=' + p.id + '" style="margin-top:14px">' + I('ciseaux') + 'J’ai fait une bouture</a>';
  }
  html += '</div></div>';
  return {
    html,
    init: r => {
      $$('[data-o]', r).forEach(b => b.onclick = () => { S.onglet = b.dataset.o; afficher(); });
      $('.fiche-conseil', r).onclick = e => e.currentTarget.classList.toggle('ouvert');
      $('#menu', r).onclick = () => feuille('<h2>' + esc(p.surnom) + '</h2><div class="menu-feuille">' +
        '<a href="#/plante/' + p.id + '/modifier">' + I('crayon') + 'Modifier</a>' +
        '<button data-m="deplacer">' + I('deplacer') + 'Où la mettre ?</button>' +
        '<button data-m="decale">' + I('horloge') + 'Reporter l’arrosage de 2 jours</button>' +
        '<a href="#/diagnostic?plante=' + p.id + '">' + I('stetho') + 'Elle a un souci ?</a>' +
        '<button data-m="suppr" class="danger">' + I('corbeille') + 'Supprimer ' + esc(p.surnom) + '</button></div>', f => {
        f.querySelector('[data-m=deplacer]').onclick = () => feuilleDeplacer(p);
        f.querySelector('[data-m=decale]').onclick = () => { fermerFeuille(); soigner(p.id, 'decale'); afficher(); };
        f.querySelector('[data-m=suppr]').onclick = () => confirmer('Supprimer ' + p.surnom + ' ?', 'Sa fiche, son historique et ses photos seront effacés.', 'Supprimer', () => {
          E.plantes = E.plantes.filter(x => x !== p);
          E.plantes.forEach(x => { if (x.parent === p.id) x.parent = null; });
          E.historique = E.historique.filter(x => x.pid !== p.id);
          Photos.toutSupprimer(p.id).catch(() => {});
          sauver(); location.hash = '#/plantes';
        });
      });
      if (onglet === 'journal') chargerJournal(r, p);
    }
  };
}

/* ---------- Soins (depuis la cloche) ---------- */
function ecranAlertes() {
  const a = L.jour();
  const toutes = taches(L.iso(L.ajouter(new Date(), 14)));
  const groupes = [['En retard', t => t.date < a], ['Aujourd’hui', t => +t.date === +a], ['À venir', t => t.date > a]];
  const ligne = (t, actions) => {
    let btn = '';
    if (actions) {
      if (t.type === 'arrosage') btn = '<div class="soin-actions"><button class="rond clair" data-act="soin" data-type="report" data-id="' + t.p.id + '" aria-label="Terre encore humide">' + I('humidite') + '</button><button class="rond clair" data-act="soin" data-type="decale" data-id="' + t.p.id + '" aria-label="Reporter de 2 jours"><small>+2 j</small></button><button class="rond" data-act="soin" data-type="arrosage" data-id="' + t.p.id + '" aria-label="Arroser">' + I('goutte') + '</button></div>';
      else btn = '<div class="soin-actions"><button class="rond ' + (t.type === 'engrais' ? 'ambre' : 'bois') + '" data-act="soin" data-type="' + t.type + '" data-id="' + t.p.id + '" aria-label="' + SOINS[t.type].fait + '">' + I(SOINS[t.type].ic) + '</button></div>';
    }
    return '<div class="carte tache"><a href="#/plante/' + t.p.id + '" class="tache-lien"><span class="cp-image mini"><img src="' + imgPlante(t.p) + '" alt=""></span><div class="info"><h3>' + esc(t.p.surnom) + '</h3><p>' + texteTache(t) + ' · ' + esc(nomPiece(piece(t.p.piece))) + '</p></div></a>' + btn + '</div>';
  };
  let html = '<div class="ecran soins">' + enTete('Soins', '#/', '<a class="tete-ic" href="#/vacances" aria-label="Je pars en vacances">' + I('valise') + '</a>');
  html += '<div class="onglets"><button class="onglet' + (S.ongletSoins !== 'histo' ? ' on' : '') + '" data-o="a">À faire</button><button class="onglet' + (S.ongletSoins === 'histo' ? ' on' : '') + '" data-o="histo">Historique</button></div>';
  if (S.ongletSoins === 'histo') {
    const h = E.historique.slice(0, 120);
    html += h.length ? '<ul class="historique carte" style="padding:4px 16px">' + h.map(x => { const p = plante(x.pid); return '<li>' + I(SOINS[x.type] ? SOINS[x.type].ic : 'info') + '<span><b>' + esc(p ? p.surnom : 'Plante supprimée') + '</b> · ' + esc((SOINS[x.type] || SOINS.note).fait) + (x.note ? ' <span class="muted">(' + esc(x.note) + ')</span>' : '') + '</span><span class="d">' + L.dateCourte(x.date) + '</span></li>'; }).join('') + '</ul>' : '<div class="vide">Rien pour l’instant.</div>';
  } else {
    if (!toutes.length) html += '<div class="vide">' + (E.plantes.length ? 'Rien de prévu.' : 'Ajoute une plante pour voir ses soins ici.') + '</div>';
    else html += '<p class="soins-aide">' + I('humidite') + 'terre encore humide · <b>+2 j</b> reporter · ' + I('goutte') + 'arroser</p>';
    groupes.forEach(([titre, f]) => {
      const l = toutes.filter(f);
      if (!l.length) return;
      html += '<div class="section"><h2>' + titre + ' <span class="compte">' + l.length + '</span></h2><div class="pile">' + l.slice(0, 40).map(t => ligne(t, t.date <= a)).join('') + '</div></div>';
    });
  }
  return { html: html + '</div>', init: r => $$('[data-o]', r).forEach(b => b.onclick = () => { S.ongletSoins = b.dataset.o === 'histo' ? 'histo' : 'avenir'; afficher(); }) };
}

/* ---------- Mon profil ---------- */
function ecranProfil() {
  const J = jeu(), nv = niveau(J.xp), nbB = Object.keys(J.badges).length;
  const actuel = NIVEAUX.filter(([k]) => nv.n >= k).pop()[0];
  const chemin = NIVEAUX.map(([k, t]) => { const ok = nv.n >= k; return '<div class="niv' + (ok ? ' ok' : '') + (k === actuel ? ' ici' : '') + '"><span>' + (ok ? k : I('cadenas')) + '</span><small>' + t + '</small></div>'; }).join('<i class="niv-trait"></i>');
  const prochain = NIVEAUX.find(([k]) => k > nv.n);
  const stats = [['feuille', E.plantes.length, 'Plantes'], ['maison', E.pieces.length, 'Pièces'], ['trophee', nbB, 'Réussites']];
  const menu = [['trophee', 'Mes réussites', '#/reussites'], ['reglages', 'Paramètres', '#/reglages'], ['aide', 'Aide & FAQ', '#/apropos?s=aide'], ['info', 'À propos', '#/apropos']];
  const html = '<div class="ecran profil">' + enTete('Mon profil', null, '<a class="tete-ic" href="#/reglages" aria-label="Paramètres">' + I('reglages') + '</a>') +
    '<div class="profil-carte">' + avatarVide('grand') + '<div class="profil-niv"><b>' + nv.titre + '</b><p>Niveau ' + nv.n + '</p><div class="barre-xp"><i style="width:' + Math.round(nv.reste / nv.besoin * 100) + '%"></i></div><small>' + nv.reste + ' / ' + nv.besoin + ' XP</small></div></div>' +
    '<div class="profil-stats">' + stats.map(([i, v, t]) => '<div class="stat">' + IC(i) + '<b>' + v + '</b><span>' + t + '</span></div>').join('') + '</div>' +
    '<div class="carte niveaux"><h2>Mes niveaux</h2><div class="chemin">' + chemin + '</div><p class="petit muted">' + (prochain ? 'Prochain titre : « ' + prochain[1] + ' » au niveau ' + prochain[0] + '.' : 'Tu as atteint le plus haut titre !') + '</p></div>' +
    '<div class="menu-profil">' + menu.map(([i, t, h]) => '<a href="' + h + '">' + I(i) + '<span>' + t + '</span>' + I('chevron') + '</a>').join('') + '</div></div>';
  return { html, nav: 'profil' };
}

/* ---------- Mes réussites ---------- */
const IMG_BADGES = { arrosage: '<img src="img/badges/arrosage.webp" alt="">', mainverte: '<img src="img/badges/mainverte.webp" alt="">', collection: '<img src="img/badges/collection.webp" alt="">', rempotage: IC('rempotage'), mois: IC('calendrier'), jungle: '<img src="img/plantes/monstera.webp" alt="">' };
function ecranReussites() {
  const J = jeu(); verifierBadges();
  const gagnes = BADGES.filter(b => J.badges[b[0]]).sort((a, b) => J.badges[b[0]] < J.badges[a[0]] ? -1 : 1);
  const ordre = gagnes.concat(BADGES.filter(b => !J.badges[b[0]]));
  const der = gagnes[0];
  const badge = b => { const ok = !!J.badges[b[0]]; return '<div class="badge-carte' + (ok ? '' : ' verrou') + '"><span class="badge-ill">' + IMG_BADGES[b[0]] + '</span><b>' + b[1] + '</b>' + (ok ? '' : '<small>' + b[2] + '</small>') + '</div>'; };
  const html = '<div class="ecran reussites">' + enTete('Mes réussites', '#/profil') +
    '<div class="reussite-haut"><img class="medaille' + (der ? '' : ' terne') + '" src="img/badges/medaille.webp" alt=""><h2>' + (der ? der[1] + ' !' : 'Ta première réussite t’attend') + '</h2><p>' + (der ? 'Vous avez obtenu « ' + der[2].replace(/^./, c => c.toLowerCase()) + ' », le ' + L.dateLongue(new Date(J.badges[der[0]])) + '.' : 'Arrose à l’heure et place bien tes plantes pour gagner tes premiers badges.') + '</p></div>' +
    '<div class="grille-badges">' + ordre.map(badge).join('') + '</div></div>';
  return { html, nav: 'profil' };
}

/* ---------- Paramètres ---------- */
function ecranReglages() {
  const R = E.reglages;
  const cleIntegree = !!((window.POUSSE_CONFIG || {}).plantnet);
  const ligne = (ic, t, val, attr) => '<button class="reglage" ' + attr + '><span class="reg-ic">' + IC(ic) + '</span><span class="reg-t">' + t + '</span><span class="reg-v">' + val + '</span>' + I('chevron') + '</button>';
  const html = '<div class="ecran reglages">' + enTete('Paramètres', '#/profil') +
    '<div class="carte-reglages">' +
    '<label class="reglage"><span class="reg-ic">' + IC('cloche') + '</span><span class="reg-t">Notifications</span><input type="checkbox" class="bascule-on" id="notifs"' + (R.notifs ? ' checked' : '') + '></label>' +
    ligne('rappel', 'Rappels d’arrosage', esc((R.heure || '09:00').replace(':', ' h ')), 'id="heure"') +
    ligne('theme', 'Thème', { clair: 'Clair', sombre: 'Sombre', auto: 'Automatique' }[R.theme || 'clair'], 'id="theme"') +
    ligne('langue', 'Langue', 'Français', 'id="langue"') + '</div>' +
    '<div class="carte-reglages">' +
    ligne('cle', 'Clé Pl@ntNet', R.plantnet ? 'La mienne' : cleIntegree ? 'Intégrée' : 'À ajouter', 'id="cle"') +
    ligne('sauvegarde', 'Sauvegarde', 'Exporter', 'id="sauve"') +
    ligne('appart', 'Mes pièces', E.pieces.length ? pluriel(E.pieces.length, 'pièce') : '', 'id="appart"') +
    ligne('demo', 'Appart de démo', 'Charger', 'id="demo"') +
    (E.especesPerso.length ? ligne('feuille', 'Mes fiches à la main', String(E.especesPerso.length), 'id="fiches"') : '') + '</div>' +
    '<div class="carte-reglages"><button class="reglage danger" id="raz"><span class="reg-ic">' + IC('effacer') + '</span><span class="reg-t">Tout effacer</span>' + I('chevron') + '</button></div>' +
    '<p class="petit muted" style="text-align:center;margin-top:18px">Pousse · ' + window.PLANTES.filter(s => !s.genre).length + ' espèces et ' + window.PLANTES.filter(s => s.genre).length + ' fiches générales</p></div>';
  return {
    html,
    init: r => {
      $('#notifs', r).onchange = async e => {
        R.notifs = e.target.checked;
        if (R.notifs && !(await demanderNotifs())) { R.notifs = false; e.target.checked = false; toast('Autorise les notifications de Pousse dans les réglages d’Android'); }
        sauver();
      };
      $('#heure', r).onclick = () => feuille('<h2>Rappels d’arrosage</h2><p class="petit muted" style="margin:6px 0 12px">Une notification chaque jour où une plante a besoin de toi, à cette heure-là.</p><input type="time" id="h" value="' + esc(R.heure || '09:00') + '"><button class="btn large" data-ok style="margin-top:12px">Enregistrer</button>', f => {
        f.querySelector('[data-ok]').onclick = () => { R.heure = f.querySelector('#h').value || '09:00'; sauver(); fermerFeuille(); afficher(); toast('Rappels à ' + R.heure.replace(':', ' h ')); };
      });
      $('#theme', r).onclick = () => feuille('<h2>Thème</h2><div class="menu-feuille">' + [['clair', 'soleil', 'Clair'], ['sombre', 'lune', 'Sombre'], ['auto', 'reglages', 'Automatique (comme le téléphone)']].map(([k, ic, t]) => '<button data-th="' + k + '" class="' + ((R.theme || 'clair') === k ? 'on' : '') + '">' + I(ic) + t + ((R.theme || 'clair') === k ? I('check') : '') + '</button>').join('') + '</div>', f => {
        f.querySelectorAll('[data-th]').forEach(b => b.onclick = () => { R.theme = b.dataset.th; sauver(); appliquerTheme(); fermerFeuille(); afficher(); });
      });
      $('#langue', r).onclick = () => feuille('<h2>Langue</h2><div class="menu-feuille"><button class="on">' + I('check') + 'Français</button></div>');
      $('#cle', r).onclick = () => feuille('<h2>Identification par photo</h2><p class="petit muted" style="margin:6px 0 4px">' + (cleIntegree ? 'Elle marche déjà : une clé est intégrée à l’appli. Tu peux coller ta propre clé ci-dessous (facultatif).' : 'Crée un compte gratuit sur my.plantnet.org, puis copie ta clé d’API ici (500 identifications par jour).') + ' La photo est envoyée à Pl@ntNet seulement quand tu lances une identification.</p><label class="champ"><span>Ma clé Pl@ntNet</span><input type="password" id="k" value="' + esc(R.plantnet) + '" placeholder="2b10…" autocomplete="off"></label><button class="btn large" data-ok style="margin-top:12px">Enregistrer</button>', f => {
        f.querySelector('[data-ok]').onclick = () => { R.plantnet = f.querySelector('#k').value.trim(); sauver(); fermerFeuille(); afficher(); toast(R.plantnet ? 'Clé enregistrée' : 'Clé retirée'); };
      });
      $('#sauve', r).onclick = () => feuille('<h2>Sauvegarde</h2><p class="petit muted" style="margin:6px 0 12px">Copie tes données (pièces, plantes, historique, XP) pour les garder ou les transférer sur un autre téléphone. Les photos du journal ne sont pas incluses.</p><div class="btns"><button class="btn second" data-exp>' + I('copier') + 'Exporter</button><button class="btn second" data-imp>Importer</button></div>', f => {
        f.querySelector('[data-exp]').onclick = exporter;
        f.querySelector('[data-imp]').onclick = importer;
      });
      $('#appart', r).onclick = () => { location.hash = '#/setup'; };
      $('#demo', r).onclick = chargerDemo;
      const fi = $('#fiches', r); if (fi) fi.onclick = () => feuille('<h2>Mes fiches créées à la main</h2><div class="menu-feuille">' + E.especesPerso.map(s => '<a href="#/fiche-perso/' + s.id + '">' + I('crayon') + esc(s.n) + '</a>').join('') + '</div>');
      $('#raz', r).onclick = () => confirmer('Tout effacer ?', 'Pièces, plantes, historique, XP et réglages seront supprimés. Exporte d’abord si tu veux les garder.', 'Tout effacer', () => {
        E.plantes.forEach(p => Photos.toutSupprimer(p.id).catch(() => {}));
        E = ETAT_VIDE(); sauver(); location.hash = '#/'; afficher();
      });
    }
  };
}
function exporter() {
  const txt = JSON.stringify(E);
  feuille('<h2>Exporter</h2><p class="petit muted" style="margin:6px 0 10px">Copie ce texte et garde-le dans tes notes ou un mail.</p><textarea readonly style="min-height:160px;font-size:11px">' + esc(txt) + '</textarea><button class="btn large" data-c style="margin-top:10px">' + I('copier') + 'Copier</button>', f => {
    f.querySelector('[data-c]').onclick = async () => { try { await navigator.clipboard.writeText(txt); toast('Copié'); } catch (e) { const t = f.querySelector('textarea'); t.select(); document.execCommand('copy'); toast('Copié'); } };
  });
}
function importer() {
  feuille('<h2>Importer</h2><p class="petit muted" style="margin:6px 0 10px">Colle ici un export de Pousse. Il remplacera les données actuelles.</p><textarea id="t" style="min-height:160px;font-size:11px"></textarea><p class="erreur" id="e" hidden>Ce texte n’est pas un export de Pousse.</p><button class="btn large" data-i style="margin-top:10px">Importer</button>', f => {
    f.querySelector('[data-i]').onclick = () => {
      try {
        const d = JSON.parse(f.querySelector('#t').value);
        if (!d || !Array.isArray(d.plantes) || !Array.isArray(d.pieces)) throw new Error();
        E = Object.assign(ETAT_VIDE(), d); sauver(); fermerFeuille(); location.hash = '#/'; afficher(); toast('Données importées');
      } catch (e) { f.querySelector('#e').hidden = false; }
    };
  });
}

/* ---------- Aide et À propos ---------- */
function ecranApropos() {
  const { q } = route(), aide = q.s === 'aide';
  const qr = (t, r) => '<div class="carte"><b>' + t + '</b><p class="petit muted" style="margin:6px 0 0">' + r + '</p></div>';
  const corps = aide
    ? qr('Comment gagner de l’XP ?', 'Arroser le jour prévu ou la veille : 10 XP (3 XP avec un ou deux jours de retard). Ajouter une plante : 20 XP, et 50 XP pour la première (3 par jour). Plante bien placée : 15 XP. Engrais de mars à septembre : 10 XP. Rempotage de mars à mai : 25 XP. Photo de suivi : 5 XP par semaine et par plante. 7 jours sans oubli : 30 XP ; un mois : 100 XP. Rien ne fait perdre d’XP : un oubli casse seulement la série.') +
      qr('Que veulent dire les pastilles ?', 'Vert : la plante est bien placée. Orange : elle s’en sort mais serait mieux ailleurs. Rouge : l’endroit ne lui convient pas. Une pastille qui pulse : elle a soif.') +
      qr('Terre encore humide ou reporter ?', '« Terre encore humide » repousse l’arrosage de 2 jours et espace un peu les suivants. « Reporter de 2 jours » décale seulement cet arrosage-là.') +
      qr('Comment arroser ?', 'Touche la cloche sur l’accueil pour voir les soins du jour, puis la goutte à côté de la plante. Le widget de l’écran d’accueil permet aussi de cocher les arrosages.')
    : qr('Pousse', 'Une appli pour prendre soin de ses plantes, pièce par pièce. Les données restent sur ton téléphone.') +
      qr('Identification des plantes', 'L’identification par photo utilise le service gratuit Pl@ntNet.');
  return { html: '<div class="ecran">' + enTete(aide ? 'Aide & FAQ' : 'À propos', '#/profil') + '<div class="pile">' + corps + '</div></div>', nav: 'profil' };
}

/* ---------- Arrosage en cours ---------- */
function arrosageEnCours(p, xp, fin) {
  const v = document.createElement('div');
  v.className = 'arrosage-plein';
  v.innerHTML = '<div class="arrosage-carte" role="status"><div class="arrosage-scene"><img src="img/arrosage.webp" alt=""><span class="arrosage-goutte">' + IC('goutte') + '</span><i class="gt g1"></i><i class="gt g2"></i><i class="gt g3"></i></div>' +
    '<div class="arrosage-bas"><p class="arrosage-titre">Arrosage en cours…</p><div class="barre-arrosage"><i></i></div></div></div>' +
    '<p class="arrosage-fin">' + I('feuille') + 'Bon travail !' + (xp ? ' <b>+' + xp + ' XP</b>' : '') + '</p><p class="arrosage-nom">' + esc(p.surnom) + ' a bu</p>';
  document.body.appendChild(v);
  const finir = () => { if (!v.isConnected) return; v.classList.add('sortie'); setTimeout(() => { v.remove(); if (fin) fin(); }, 250); };
  v.onclick = finir;
  setTimeout(finir, 2600);
}

/* Pièce : ouverte depuis « Voir ma plante », la plante est mise en avant */
const _ecranPiece = ecranPiece;
ecranPiece = function (pc) {
  const e = _ecranPiece(pc), { q } = route();
  if (!q.voir) return e;
  const init = e.init;
  e.init = r => { init(r); const el = r.querySelector('.plante-scene[data-id="' + q.voir + '"]'); if (el) el.classList.add('choisie'); };
  return e;
};

demarrer();
