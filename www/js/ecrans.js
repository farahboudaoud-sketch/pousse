/* Écrans de Pousse */
'use strict';

const S = { nuit: null, onglet: 'entretien', ongletSoins: 'avenir', filtre: 'toutes', recherche: '', symptome: null, vacDep: null, vacRet: null, retourFiche: null };
const COURANTES = ['monstera', 'pothos', 'calathea_orbifolia', 'sansevieria', 'ficus_lyrata', 'zamioculcas', 'phalaenopsis', 'nephrolepis', 'spathiphyllum', 'pilea', 'cactus_boule', 'aloe_vera'];
const AGES = [[0, 'Jeune pousse'], [6, 'Quelques mois'], [12, 'Environ 1 an'], [30, '2 à 3 ans'], [48, 'Plus de 3 ans'], [-1, 'Je ne sais pas']];

/* ---------- Routeur ---------- */
function route() {
  const h = location.hash.replace(/^#/, '') || '/';
  const [chemin, qs] = h.split('?');
  const q = {};
  (qs || '').split('&').filter(Boolean).forEach(kv => { const [k, v] = kv.split('='); q[k] = decodeURIComponent(v || ''); });
  return { parts: chemin.split('/').filter(Boolean), q };
}

function afficher() {
  if (typeof verifierJeu === 'function') verifierJeu();
  const { parts, q } = route();
  const [a, b, c] = parts;
  let ecran;
  if (!E.bienvenue) ecran = ecranBienvenue();
  else if (!E.setupFait && a !== 'reglages') ecran = a === 'creer' || (!E.pieces.length && a !== 'setup') ? ecranCreer() : ecranSetup(true);
  else if (!a) ecran = ecranAccueil();
  else if (a === 'profil') ecran = ecranProfil();
  else if (a === 'reussites') ecran = ecranReussites();
  else if (a === 'apropos') ecran = ecranApropos();
  else if (a === 'plantes') ecran = ecranPlantes();
  else if (a === 'appart') ecran = ecranAppart();
  else if (a === 'alertes') ecran = ecranAlertes();
  else if (a === 'piece' && piece(b)) ecran = ecranPiece(piece(b));
  else if (a === 'plante' && plante(b) && c === 'modifier') ecran = ecranDetails(null, q, plante(b));
  else if (a === 'plante' && plante(b)) ecran = ecranFiche(plante(b));
  else if (a === 'espece' && b && espece(b)) ecran = ecranEspece(espece(b), q);
  else if (a === 'ajout' && b && espece(b)) ecran = ecranDetails(espece(b), q);
  else if (a === 'ajout') ecran = ecranAjout(q);
  else if (a === 'identifier') ecran = ecranIdentifier(q);
  else if (a === 'fiche-perso') ecran = ecranFichePerso(b, q);
  else if (a === 'diagnostic') ecran = ecranDiagnostic(q);
  else if (a === 'vacances') ecran = ecranVacances();
  else if (a === 'reglages') ecran = ecranReglages();
  else if (a === 'setup') ecran = ecranSetup(false);
  else if (a === 'personnaliser') ecran = ecranPersonnaliser();
  else { location.hash = '#/'; return; }
  const app = $('#app');
  document.body.dataset.fond = ecran.fond || '';
  app.innerHTML = ecran.html + (ecran.nav ? nav(ecran.nav) : '');
  if (ecran.init) ecran.init(app);
  if (!ecran.garderDefilement) window.scrollTo(0, 0);
}

function entete(titre, retour, droite, sous) {
  return '<div class="entete">' + (retour ? '<button class="icone-btn" data-retour="' + esc(retour) + '" aria-label="Retour">' + I('retour') + '</button>' : '') +
    '<div class="titre"><h1>' + titre + '</h1>' + (sous ? '<p class="muted petit">' + sous + '</p>' : '') + '</div>' + (droite || '') + '</div>';
}

/* ---------- Petits morceaux ---------- */
function vignette(p) { return '<div class="vignette"><img src="' + imgPlante(p) + '" alt=""></div>'; }
function texteTache(t) {
  const q = L.quand(t.date);
  if (t.type === 'arrosage') return 'Arrosage ' + q;
  if (t.type === 'engrais') return 'Engrais ' + q;
  return (t.du ? 'Rempotage conseillé ' : 'Rempotage ') + q;
}
function ligneTache(t, actions) {
  const sp = especeDe(t.p);
  let btn = '';
  if (actions) {
    if (t.type === 'arrosage') btn = '<button class="rond clair" data-act="soin" data-type="report" data-id="' + t.p.id + '" aria-label="Terre encore humide">' + I('horloge') + '</button><button class="rond" data-act="soin" data-type="arrosage" data-id="' + t.p.id + '" aria-label="Arrosée">' + I('goutte') + '</button>';
    else btn = '<button class="rond ' + (t.type === 'engrais' ? 'ambre' : 'bois') + '" data-act="soin" data-type="' + t.type + '" data-id="' + t.p.id + '" aria-label="' + SOINS[t.type].fait + '">' + I(SOINS[t.type].ic) + '</button>';
  }
  return '<div class="carte tache">' + '<a href="#/plante/' + t.p.id + '" style="display:contents;color:inherit;text-decoration:none">' + vignette(t.p) +
    '<div class="info"><h3>' + esc(t.p.surnom) + '</h3><p>' + texteTache(t) + ' · ' + esc(nomPiece(piece(t.p.piece))) + '</p></div></a>' + btn + '</div>';
}
function lignePlante(p) {
  const e = evalPlante(p);
  const prochain = L.prochainArrosage(p, especeDe(p), auj());
  return '<a class="carte ligne-plante" href="#/plante/' + p.id + '">' + vignette(p) + '<div class="info"><h3>' + esc(p.surnom) + '</h3><p>' + esc(especeDe(p).n) + ' · ' + esc(lieu(p)) + '</p><p>' + I('goutte', 'chevron') .replace('class="chevron"', 'style="width:13px;height:13px;vertical-align:-2px;color:var(--foret)"') + ' ' + L.quand(prochain) + '</p></div><span class="point k' + e.k + '" title="Emplacement"></span>' + I('chevron', 'chevron') + '</a>';
}
function jauge(n) { let s = '<span class="lumiere-jauge">'; for (let i = 1; i <= 4; i++) s += '<i class="' + (i <= n ? 'on' : '') + '"></i>'; return s + '</span>'; }
function choix(nom, options, val) { return '<div class="choix" data-choix="' + nom + '">' + options.map(([v, t]) => '<button type="button" data-v="' + esc(v) + '" class="' + (String(v) === String(val) ? 'on' : '') + '">' + esc(t) + '</button>').join('') + '</div>'; }
function lireChoix(root, nom) { const b = root.querySelector('[data-choix="' + nom + '"] .on'); return b ? b.dataset.v : null; }
function phraseVerdict(p) {
  const e = evalPlante(p), sp = especeDe(p);
  const pc = piece(p.piece);
  if (!pc) return { k: 1, t: 'Pas encore de place', d: 'Choisis-lui une pièce pour savoir si elle s’y plaira.' };
  const ici = 'Ici : lumière ' + L.LUMIERES[e.lum] + ', air ' + L.HUMIDITES[e.hum] + '.';
  if (e.k === 0) return { k: 0, t: 'Elle est bien placée', d: ici };
  const best = L.meilleursEndroits(sp, E.pieces)[0];
  const ailleurs = best && best.k < e.k ? ' Idéal pour elle : ' + best.piece.nom.toLowerCase() + ', ' + L.ZONES[best.zone].n + '.' : ' Aucun endroit de l’appart n’est parfait pour elle : c’est déjà un des meilleurs.';
  return { k: e.k, t: e.k === 1 ? 'Ça peut aller (' + e.raisons.join(', ') + ')' : 'Pas idéal ici (' + e.raisons.join(', ') + ')', d: ici + ailleurs, mieux: best && best.k < e.k };
}

/* ---------- Scène illustrée d'une pièce ---------- */
function facteur(port, zone) {
  const haut = zone === 'sol' || zone === 'coin';
  return { grand: haut ? 1.3 : 1.05, moyen: haut ? 0.9 : 1, petit: 0.72, retombant: 0.9 }[port] || 1;
}
function positions(pc) {
  const d = decorDe(pc), zs = d.zones, out = [];
  const parZone = {};
  E.plantes.filter(p => p.piece === pc.id).forEach(p => {
    const z = zs[p.zone] ? p.zone : zs.sol ? 'sol' : Object.keys(zs)[0];
    (parZone[z] = parZone[z] || []).push(p);
  });
  Object.keys(parZone).forEach(z => {
    const liste = parZone[z].sort((a, b) => (a.px == null ? 0.5 : a.px) - (b.px == null ? 0.5 : b.px));
    const zone = zs[z];
    liste.forEach((p, i) => {
      const r = p.px != null ? p.px : (i + 1) / (liste.length + 1);
      const h = zone.hz * facteur(especeDe(p).port, z);
      out.push({ p, z, x: zone.x1 + (zone.x2 - zone.x1) * r, y: zone.y, h });
    });
  });
  return out;
}
function scene(pc, interactif, nuit) {
  const d = decorDe(pc);
  let h = '<div class="scene' + (nuit ? ' nuit' : '') + '" data-piece="' + pc.id + '"><img class="decor" src="' + imgDecor(pc, nuit) + '" alt="">';
  if (interactif) Object.keys(d.zones).forEach(z => { const v = d.zones[z]; h += '<div class="zone-cible" data-z="' + z + '" style="left:' + v.x1 + '%;width:' + (v.x2 - v.x1) + '%;top:' + v.y + '%"></div>'; });
  positions(pc).forEach(o => {
    const k = evalPlante(o.p).k;
    h += '<div class="plante-scene" data-id="' + o.p.id + '" style="left:' + o.x + '%;top:' + (o.y - o.h) + '%;height:' + o.h + '%;z-index:' + Math.round(o.y) + '"><img src="' + imgPlante(o.p) + '" alt="' + esc(o.p.surnom) + '">' + (interactif ? '<i class="point k' + k + '"></i>' : '') + '</div>';
  });
  if (!nuit) h += '<div class="lumiere"></div>';
  return h + '</div>';
}
function animerScene(root, pc) {
  const sc = root.querySelector('.scene'); if (!sc) return;
  const d = decorDe(pc);
  let prise = null;
  sc.querySelectorAll('.plante-scene').forEach(el => {
    el.addEventListener('pointerdown', ev => {
      ev.preventDefault();
      prise = { el, id: el.dataset.id, x0: ev.clientX, y0: ev.clientY, bouge: false, h: parseFloat(el.style.height), zone: null, rx: 0.5 };
      el.setPointerCapture(ev.pointerId);
    });
    el.addEventListener('pointermove', ev => {
      if (!prise || prise.el !== el) return;
      if (!prise.bouge && Math.hypot(ev.clientX - prise.x0, ev.clientY - prise.y0) < 8) return;
      if (!prise.bouge) { prise.bouge = true; el.classList.add('prise'); sc.classList.add('glisse'); }
      const r = sc.getBoundingClientRect();
      const px = (ev.clientX - r.left) / r.width * 100, py = (ev.clientY - r.top) / r.height * 100;
      el.style.left = px + '%'; el.style.top = (py - prise.h) + '%';
      let best = null, bd = 1e9;
      Object.keys(d.zones).forEach(z => {
        const v = d.zones[z];
        const dx = px < v.x1 ? v.x1 - px : px > v.x2 ? px - v.x2 : 0;
        const dist = Math.hypot(dx * r.width / 100, (py - v.y) * r.height / 100);
        if (dist < bd) { bd = dist; best = z; }
      });
      prise.zone = best;
      const v = d.zones[best];
      prise.rx = Math.max(0.06, Math.min(0.94, (px - v.x1) / (v.x2 - v.x1)));
      sc.querySelectorAll('.zone-cible').forEach(zc => zc.classList.toggle('proche', zc.dataset.z === best));
    });
    const fin = () => {
      if (!prise || prise.el !== el) return;
      const p = plante(prise.id);
      const bouge = prise.bouge;
      if (bouge && p) {
        const avant = evalPlante(p).k, ancienne = p.zone;
        p.zone = prise.zone; p.px = prise.rx;
        if (ancienne !== p.zone) journaliser(p.id, 'deplacement', lieu(p));
        sauver();
        const apres = evalPlante(p);
        afficher();
        if (ancienne !== p.zone) toast(apres.k === 0 ? p.surnom + ' est bien placée ici' : apres.k === 1 ? p.surnom + ' : ça peut aller (' + apres.raisons.join(', ') + ')' : p.surnom + ' : pas idéal ici (' + apres.raisons.join(', ') + ')');
        else if (avant !== apres.k) toast('Emplacement mis à jour');
      }
      prise = null;
      if (!bouge && p) feuillePlante(p);
    };
    el.addEventListener('pointerup', fin);
    el.addEventListener('pointercancel', () => { prise = null; afficher(); });
  });
}
function feuillePlante(p) {
  const v = phraseVerdict(p), sp = especeDe(p);
  const du = L.prochainArrosage(p, sp, auj()) <= L.jour();
  feuille('<div style="display:flex;gap:14px;align-items:center"><div class="vignette" style="width:64px;height:64px;border-radius:16px;background:var(--tendre);display:flex;align-items:flex-end;justify-content:center"><img src="' + imgPlante(p) + '" style="height:92%"></div><div><h2>' + esc(p.surnom) + '</h2><p class="latin">' + esc(sp.n) + '</p><p class="muted petit">Arrosage ' + L.quand(L.prochainArrosage(p, sp, auj())) + '</p></div></div>' +
    '<div class="verdict k' + v.k + '" style="margin-top:14px">' + I(v.k === 0 ? 'ok' : 'alerte') + '<div><b>' + esc(v.t) + '</b><p class="petit">' + esc(v.d) + '</p></div></div>' +
    '<div class="btns" style="margin-top:14px">' + (du ? '<button class="btn" data-f="arroser">' + I('goutte') + 'Arrosée</button>' : '<button class="btn second" data-f="arroser">' + I('goutte') + 'Arrosée</button>') + '<a class="btn contour" href="#/plante/' + p.id + '">Voir la fiche</a></div>' +
    (v.mieux ? '<button class="btn contour large" style="margin-top:8px" data-f="deplacer">' + I('deplacer') + 'Voir où la mettre</button>' : ''), f => {
    f.querySelector('[data-f=arroser]').onclick = () => { fermerFeuille(); soigner(p.id, 'arrosage'); afficher(); animerArrosage(p.id); };
    const dep = f.querySelector('[data-f=deplacer]'); if (dep) dep.onclick = () => feuilleDeplacer(p);
    f.querySelector('a').onclick = () => fermerFeuille();
  });
}
function animerArrosage(id) {
  const el = document.querySelector('.plante-scene[data-id="' + id + '"]');
  if (!el) return;
  el.classList.add('arrosee');
  const sc = el.parentElement;
  for (let i = 0; i < 4; i++) {
    const g = document.createElement('i'); g.className = 'goutte';
    g.style.left = 'calc(' + el.style.left + ' + ' + (i * 9 - 14) + 'px)';
    g.style.top = 'calc(' + el.style.top + ' + 10px)';
    g.style.animationDelay = (i * 0.08) + 's';
    sc.appendChild(g); setTimeout(() => g.remove(), 1100);
  }
}
function feuilleDeplacer(p) {
  const liste = L.meilleursEndroits(especeDe(p), E.pieces, (pc, z) => E.plantes.filter(x => x !== p && x.piece === pc.id && x.zone === z).length).slice(0, 8);
  feuille('<h2>Où mettre ' + esc(p.surnom) + ' ?</h2><p class="muted petit" style="margin:4px 0 12px">Du plus adapté au moins adapté, d’après sa fiche et ton appart.</p><div class="pile">' + liste.map((o, i) => {
    const ici = o.piece.id === p.piece && o.zone === p.zone;
    const e = L.evaluer(especeDe(p), o.piece, o.zone);
    return '<button class="resultat" data-i="' + i + '"><span class="point k' + o.k + '" style="margin:0 6px"></span><div style="flex:1"><b>' + esc(o.piece.nom) + '</b> · ' + L.ZONES[o.zone].n + (ici ? ' <span class="pastille neutre">actuellement</span>' : o.plein ? ' <span class="pastille neutre">déjà bien rempli</span>' : '') + '<p class="muted petit">Lumière ' + L.LUMIERES[e.lum] + ', air ' + L.HUMIDITES[e.hum] + (e.raisons.length ? ' · ' + e.raisons.join(', ') : '') + '</p></div></button>';
  }).join('') + '</div>', f => {
    $$('[data-i]', f).forEach(b => b.onclick = () => {
      const o = liste[+b.dataset.i];
      p.piece = o.piece.id; p.zone = o.zone; p.px = null;
      journaliser(p.id, 'deplacement', lieu(p)); sauver(); fermerFeuille(); afficher();
      toast(p.surnom + ' déménage : ' + lieu(p).toLowerCase());
    });
  });
}

/* ---------- Mon appartement : création et réglages des pièces ---------- */
function ecranSetup(premiere) {
  const types = Object.keys(L.TYPES_PIECES);
  const carte = pc => {
    const l = L.lumierePiece(pc);
    return '<div class="carte piece-edit" data-pid="' + pc.id + '"><div class="apercu" style="background-image:url(' + imgDecor(pc, false) + ')"><button class="icone-btn suppr" data-suppr aria-label="Supprimer la pièce">' + I('corbeille') + '</button></div><div class="corps">' +
      '<input class="nom" value="' + esc(pc.nom) + '" aria-label="Nom de la pièce">' +
      '<label class="champ"><span>Fenêtre principale orientée…</span>' + choix('orient', [['S', 'Sud'], ['E', 'Est'], ['O', 'Ouest'], ['N', 'Nord'], ['X', 'Pas de fenêtre']], pc.orient) + '</label>' +
      (pc.orient !== 'X' ? '<label class="champ"><span>Taille de la fenêtre</span>' + choix('fenetre', [['grande', 'Grande'], ['petite', 'Petite']], pc.fenetre) + '</label>' : '') +
      '<label class="champ"><span>L’air de la pièce</span>' + choix('hum', [[1, 'Plutôt sec'], [2, 'Normal'], [3, 'Humide']], L.humiditePiece(pc)) + '</label>' +
      '<p class="petit muted" style="margin-top:12px;display:flex;align-items:center;gap:8px">' + jauge(l) + ' ' + L.LUMIERES_LONG[l] + ' près de la fenêtre</p></div></div>';
  };
  return {
    html: '<div class="ecran">' + (premiere ? '<div class="etapes"><i class="on"></i><i></i></div>' : '') + entete('Mes pièces', premiere ? null : '#/appart', null, premiere ? 'Dis-moi où sont les fenêtres de chaque pièce : c’est ce qui décide de la lumière.' : 'Pièces, fenêtres et humidité') +
      (premiere ? '' : '<h3 style="margin-bottom:8px">Ajouter une pièce</h3><div class="types">' + types.map(t => '<button class="type-btn" data-type="' + t + '"><img src="img/pieces/' + L.DECORS[L.TYPES_PIECES[t].decor].img + '_jour.webp" alt=""><span>' + L.TYPES_PIECES[t].n + '</span></button>').join('') + '</div>') +
      (E.pieces.length && !premiere && !illuUtilisee() ? '<div class="section"><h2>Le plan</h2><p class="petit muted" style="margin:-4px 0 10px">Fais glisser les pièces pour les placer comme chez toi, et tire le rond vert pour les agrandir. Le trait bleu, c’est la fenêtre.</p>' + PLAN.editeur() + '</div>' : '') +
      '<div class="section"><h2>' + (E.pieces.length ? E.pieces.length + ' pièce' + (E.pieces.length > 1 ? 's' : '') : 'Aucune pièce pour l’instant') + '</h2><div class="pile" id="liste">' + E.pieces.map(carte).join('') + '</div></div>' +
      (E.pieces.length ? '<button class="btn large" id="fini" style="margin-top:22px">' + (premiere ? 'C’est mon appart' : 'Terminé') + '</button>' : '') + '</div>',
    garderDefilement: true,
    init: r => {
      $$('.type-btn', r).forEach(b => b.onclick = () => {
        const t = b.dataset.type;
        const memes = E.pieces.filter(p => p.type === t).length;
        E.pieces.push({ id: uid(), type: t, nom: L.TYPES_PIECES[t].n + (memes ? ' ' + (memes + 1) : ''), orient: t === 'entree' ? 'X' : 'S', fenetre: t === 'salle_de_bain' ? 'petite' : 'grande', hum: null });
        PLAN.placerAuto(); sauver(); afficher();
        setTimeout(() => { const c = $$('.piece-edit').pop(); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 50);
      });
      PLAN.animerEditeur(r, afficher);
      $$('.piece-edit', r).forEach(c => {
        const pc = piece(c.dataset.pid);
        $('.nom', c).onchange = e => { pc.nom = e.target.value.trim() || L.TYPES_PIECES[pc.type].n; sauver(); };
        $$('[data-choix] button', c).forEach(b => b.onclick = () => {
          const k = b.parentElement.dataset.choix;
          pc[k] = k === 'hum' ? +b.dataset.v : b.dataset.v;
          sauver(); afficher();
        });
        $('[data-suppr]', c).onclick = () => {
          const n = E.plantes.filter(p => p.piece === pc.id).length;
          const go = () => { E.plantes.forEach(p => { if (p.piece === pc.id) p.piece = null; }); E.pieces = E.pieces.filter(p => p !== pc); sauver(); afficher(); };
          if (n) confirmer('Supprimer ' + pc.nom + ' ?', n + ' plante' + (n > 1 ? 's' : '') + ' n’auront plus de pièce (elles restent dans ta liste).', 'Supprimer', go); else go();
        };
      });
      const f = $('#fini', r);
      if (f) f.onclick = async () => {
        if (premiere) { E.setupFait = true; await demanderNotifs(); sauver(); }
        location.hash = premiere && !E.plantes.length ? '#/ajout' : '#/appart';
      };
    }
  };
}

/* ---------- Mon appart ---------- */
// Appartements illustrés (images détourées) : origine du recadrage, taille, et pièces [type, [x, y, largeur, hauteur]] dans l'image d'origine
const ILLUS = [
  { k: 't1', img: 'img/appart-t1.webp', o: [178, 26], W: 1352, H: 966, zones: [['salon', [230, 300, 770, 480]], ['cuisine', [640, 90, 330, 220]], ['salle_de_bain', [970, 60, 340, 320]], ['entree', [1010, 380, 390, 380]]] },
  { k: 't2', img: 'img/appart-t2.webp', o: [143, 4], W: 1356, H: 978, zones: [['chambre', [190, 60, 400, 420]], ['salle_de_bain', [600, 60, 200, 400]], ['cuisine', [810, 60, 450, 420]], ['salon', [220, 480, 620, 400]], ['entree', [850, 470, 470, 330]]] },
  { k: 't3', img: 'img/appart-t3.webp', o: [156, 41], W: 1380, H: 915, zones: [['chambre', [240, 130, 370, 280]], ['salle_de_bain', [610, 110, 260, 280]], ['chambre', [870, 80, 420, 280]], ['salon', [230, 420, 550, 340]], ['cuisine', [790, 400, 340, 320]], ['entree', [1140, 380, 250, 400]]] },
  { k: 't4', img: 'img/appart-t4.webp', o: [149, 34], W: 1387, H: 929, zones: [['chambre', [240, 110, 290, 300]], ['chambre', [530, 110, 270, 300]], ['salle_de_bain', [800, 110, 170, 300]], ['chambre', [970, 110, 260, 300]], ['salon', [230, 420, 570, 330]], ['cuisine', [800, 420, 310, 330]], ['entree', [1110, 400, 260, 360]]] },
  { k: 't5', img: 'img/appart-t5.webp', o: [39, 29], W: 1497, H: 968, zones: [['chambre', [110, 70, 290, 370]], ['chambre', [395, 70, 220, 370]], ['salle_de_bain', [615, 70, 210, 370]], ['chambre', [825, 70, 280, 370]], ['chambre', [1105, 70, 200, 370]], ['salon', [110, 470, 610, 360]], ['cuisine', [735, 470, 440, 360]], ['entree', [1205, 400, 270, 380]]] }
];
// Choisit l'image qui place le plus de pièces de l'appart (puis celle qui laisse le moins de pièces dessinées vides)
function associationIllu() {
  let mieux = null;
  ILLUS.forEach(il => {
    const libres = E.pieces.slice(), assoc = [];
    il.zones.forEach(([t, r]) => {
      let i = libres.findIndex(p => p.type === t);
      if (i < 0 && t === 'chambre') i = libres.findIndex(p => p.type === 'bureau');
      if (i >= 0) assoc.push({ pc: libres.splice(i, 1)[0], r: [r[0] - il.o[0], r[1] - il.o[1], r[2], r[3]] });
    });
    const score = assoc.length * 10 - (il.zones.length - assoc.length);
    if (!mieux || score > mieux.score) mieux = { il, assoc, hors: libres, score };
  });
  return mieux;
}

// Le dessin de l'appartement est-il utilisé ? (sinon, c'est le plan dessiné à partir des pièces qui s'affiche)
function illuUtilisee() {
  const { assoc } = associationIllu();
  return assoc.length >= Math.min(3, E.pieces.length) && assoc.length * 2 >= E.pieces.length;
}

/* ---------- Une pièce ---------- */
function ecranPiece(pc) {
  const nuit = S.nuit == null ? estNuit() : S.nuit;
  const ps = E.plantes.filter(p => p.piece === pc.id);
  const l = L.lumierePiece(pc);
  let html = '<div class="piece-ecran"><div class="piece-haut"><div class="barre"><button class="icone-btn" data-retour="#/appart" aria-label="Retour">' + I('retour') + '</button><span style="flex:1"></span><button class="icone-btn" id="nuit" aria-label="Jour ou nuit">' + I(nuit ? 'soleil' : 'lune') + '</button><a class="icone-btn" href="#/setup" aria-label="Modifier la pièce">' + I('crayon') + '</a></div>' + scene(pc, true, nuit) + '</div>';
  html += '<div class="piece-bas"><h1>' + esc(pc.nom) + '</h1><div class="infos-piece"><span class="pastille ambre">' + I('soleil') + (pc.orient === 'X' ? 'sans fenêtre' : 'fenêtre ' + L.ORIENTATIONS[pc.orient]) + '</span><span class="pastille neutre">' + L.LUMIERES_LONG[l] + '</span><span class="pastille">' + I('humidite') + 'air ' + L.HUMIDITES[L.humiditePiece(pc)] + '</span></div>';
  if (ps.length) html += '<p class="aide-glisser" style="margin-top:12px">' + I('main') + 'Fais glisser une plante pour la déplacer, touche-la pour la voir.</p><div class="pile">' + ps.map(lignePlante).join('') + '</div>';
  else html += '<div class="carte vide" style="margin-top:16px"><p>Aucune plante ici pour l’instant.</p></div>';
  html += '<a class="btn large" href="#/ajout?piece=' + pc.id + '" style="margin-top:16px">' + I('plus') + 'Ajouter une plante ici</a></div></div>';
  return {
    html, nav: 'appart',
    init: r => {
      animerScene(r, pc);
      $('#nuit', r).onclick = () => { S.nuit = !nuit; afficher(); };
    }
  };
}

function blocBesoins(sp, notes) {
  const b = (ic, t, val, large) => '<div class="besoin' + (large ? ' large' : '') + '"><div class="t">' + I(ic) + t + '</div><div class="v">' + val + '</div></div>';
  return '<div class="besoins">' + b('goutte', 'Arrosage', 'Tous les ' + sp.e[0] + ' j, ' + sp.e[1] + ' j en hiver') + b('soleil', 'Lumière', L.LUMIERES_LONG[sp.lu[0]] + (sp.lu[1] !== sp.lu[0] ? ' à ' + L.LUMIERES_LONG[sp.lu[1]].toLowerCase() : '')) +
      b('humidite', 'Humidité', ['', 'Air sec toléré', 'Air normal', 'Air humide'][sp.h]) + b('thermo', 'Température', esc(sp.t)) +
      b('engrais', 'Engrais', sp.en ? (sp.en === 15 ? 'Tous les 15 jours' : sp.en === 30 ? '1 fois par mois' : 'Tous les ' + Math.round(sp.en / 30) + ' mois') + ', de mars à septembre' : 'Pas besoin') +
      b('pot', 'Rempotage', sp.rp ? 'Tous les ' + sp.rp + ' an' + (sp.rp > 1 ? 's' : '') + ', au printemps' : 'Jamais') + b('terreau', 'Terreau', esc(sp.te), true) +
      (sp.tx ? b('patte', 'Toxicité', sp.tx === 'tous' ? 'Toxique pour les humains et les animaux : hors de portée des enfants, chats et chiens.' : 'Toxique pour les chats et les chiens.', true) : '') +
      b('info', 'Le conseil', esc(sp.c), true) + (notes ? b('crayon', 'Mes notes', esc(notes), true) : '') + '</div>';
}

async function chargerJournal(r, p) {
  const j = $('#journal', r);
  const dessiner = async () => {
    let l = [];
    try { l = await Photos.de(p.id); } catch (e) { /* stockage indisponible */ }
    j.innerHTML = '<button class="ajout" id="ajout-photo">' + I('photo') + 'Ajouter</button>' + l.map(ph => '<figure data-ph="' + ph.id + '"><img src="' + ph.data + '" alt=""><figcaption>' + L.dateCourte(ph.date) + '</figcaption></figure>').join('');
    $('#ajout-photo', j).onclick = async () => {
      const f = await choisirImage(); if (!f) return;
      try { const data = await reduireImage(f, 1080); await Photos.ajouter(p.id, data); journaliser(p.id, 'photo'); sauver(); dessiner(); toast('Photo ajoutée au journal'); }
      catch (e) { toast('Impossible de lire cette image'); }
    };
    $$('figure', j).forEach(fg => fg.onclick = () => {
      const ph = l.find(x => x.id === fg.dataset.ph);
      feuille('<img src="' + ph.data + '" style="width:100%;border-radius:16px"><p class="muted" style="margin:10px 0 14px">' + L.dateLongue(ph.date) + ' · ' + esc(L.age(Object.assign({}, p), ph.date) || '') + '</p><button class="btn danger large" data-s>Supprimer la photo</button>', f => {
        f.querySelector('[data-s]').onclick = async () => { await Photos.supprimer(ph.id); fermerFeuille(); dessiner(); };
      });
    });
  };
  dessiner();
}

/* ---------- Ajouter : choisir l'espèce ---------- */
function ecranAjout(q) {
  const suite = sp => (q.pour ? '#/ajout/' : '#/espece/') + sp.id + (q.piece ? '?piece=' + q.piece : q.pour ? '?pour=' + q.pour : '');
  const res = t => {
    const l = L.chercher(toutesEspeces(), t).slice(0, 25);
    if (!l.length) return '<div class="vide">Je ne la trouve pas.<br><a class="lien" href="#/fiche-perso">Créer sa fiche à la main</a> ou <a class="lien" href="#/identifier">choisir une famille</a>.</div>';
    return l.map(sp => '<a class="resultat" href="' + suite(sp) + '"><div class="vignette"><img src="' + imgEspece(sp) + '" alt=""></div><div style="flex:1;min-width:0"><b>' + esc(sp.n) + '</b>' + (sp.genre ? ' <span class="pastille neutre">fiche générale</span>' : '') + '<p class="latin petit">' + esc(sp.l) + '</p></div></a>').join('');
  };
  const defaut = '<h3 style="margin:18px 0 10px">Les plus courantes</h3><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">' + COURANTES.map(id => espece(id)).map(sp => '<a href="' + suite(sp) + '" class="carte" style="padding:8px 6px 10px;text-align:center;text-decoration:none;color:inherit"><img src="' + imgEspece(sp) + '" style="height:74px"><p class="petit" style="font-weight:500;margin-top:4px">' + esc(sp.n) + '</p></a>').join('') + '</div>' +
    '<div class="pile" style="margin-top:18px"><a class="carte raccourci" href="#/identifier' + (q.piece ? '?piece=' + q.piece : '') + '">' + I('photo') + '<div><b>Je ne connais pas son nom</b><p class="petit muted">Photo ou famille de plantes</p></div></a><a class="carte raccourci" href="#/fiche-perso">' + I('crayon') + '<div><b>Créer une fiche à la main</b><p class="petit muted">Pour une plante rare</p></div></a></div>';
  return {
    html: '<div class="ecran">' + entete(q.pour ? 'Changer d’espèce' : 'Nouvelle plante', q.pour ? '#/plante/' + q.pour + '/modifier' : '#/plantes', null, 'Cherche par nom courant ou nom latin') +
      '<div class="recherche">' + I('loupe') + '<input type="search" id="rch" placeholder="Monstera, langue de belle-mère…" autocomplete="off"></div><div id="res" style="margin-top:12px">' + defaut + '</div></div>',
    init: r => { const i = $('#rch', r); i.oninput = () => { $('#res', r).innerHTML = i.value.trim() ? res(i.value) : defaut; }; }
  };
}

/* ---------- Identifier ---------- */
function ecranIdentifier(q) {
  const familles = toutesEspeces().filter(s => s.genre);
  const suite = sp => '#/espece/' + sp.id + (q.piece ? '?piece=' + q.piece : '');
  const cle = !!cleIdentification();
  return {
    html: '<div class="ecran">' + entete('Quelle est cette plante ?', '#/ajout') +
      (cle ? '<div class="carte" style="text-align:center"><p class="muted petit" style="margin-bottom:12px">Prends une feuille en photo, bien nette, sur un fond simple.</p><button class="btn large" id="photo">' + I('photo') + 'Prendre ou choisir une photo</button><div id="res" style="margin-top:12px;text-align:left"></div></div>'
        : '<div class="carte"><b>Identification par photo</b><p class="petit muted" style="margin:6px 0 12px">Elle passe par Pl@ntNet, un service gratuit de botanistes français. Il faut une clé (gratuite) à coller dans les réglages.</p><a class="btn second" href="#/reglages">Ajouter ma clé Pl@ntNet</a></div>') +
      '<div class="section"><h2>Ou choisis une famille</h2><p class="petit muted" style="margin:-4px 0 10px">L’entretien est proche à l’intérieur d’une même famille : tu pourras affiner plus tard.</p>' +
      familles.map(sp => '<a class="resultat" href="' + suite(sp) + '"><div class="vignette"><img src="' + imgEspece(sp) + '" alt=""></div><div style="flex:1"><b>' + esc(sp.n.replace(/ \(générale?\)/, '')) + '</b><p class="petit muted">' + esc(sp.c) + '</p></div></a>').join('') + '</div></div>',
    init: r => {
      const b = $('#photo', r); if (!b) return;
      b.onclick = async () => {
        const f = await choisirImage(); if (!f) return;
        const zone = $('#res', r);
        const apercu = '<img class="id-photo" src="' + URL.createObjectURL(f) + '" alt="Ta photo">';
        zone.innerHTML = apercu + '<p class="muted petit" style="text-align:center">Pl@ntNet réfléchit…</p>';
        try {
          const l = await identifier(f);
          if (!l.length) { zone.innerHTML = '<p class="muted petit">Pas de résultat. Essaie avec une autre photo, plus proche d’une feuille.</p>'; return; }
          zone.innerHTML = apercu + '<p class="petit muted" style="margin-bottom:8px">Résultats les plus probables :</p>' + l.map(x => '<a class="resultat" href="' + (x.fiche ? suite(x.fiche) : '#/fiche-perso?latin=' + encodeURIComponent(x.latin)) + '"><div class="vignette"><img src="' + imgEspece(x.fiche) + '" alt=""></div><div style="flex:1;min-width:0"><b>' + esc(x.noms[0] || x.latin) + '</b> <span class="pastille neutre">' + Math.round(x.score * 100) + ' %</span><p class="latin petit">' + esc(x.latin) + '</p><p class="petit muted">' + (x.fiche ? 'Fiche : ' + esc(x.fiche.n) : 'Pas dans la base : créer sa fiche') + '</p></div></a>').join('');
        } catch (e) {
          zone.innerHTML = '<p class="erreur">' + (e.message === 'cle-invalide' ? 'La clé Pl@ntNet est refusée : vérifie-la dans les réglages.' : 'Connexion impossible. Vérifie ta connexion internet et réessaie.') + '</p>';
        }
      };
    }
  };
}

/* ---------- Fiche descriptive d'une espèce (avant l'ajout) ---------- */
function ecranEspece(sp, q) {
  const occ = (pc, z) => E.plantes.filter(x => x.piece === pc.id && x.zone === z).length;
  const best = L.meilleursEndroits(sp, E.pieces, occ);
  const top = best.filter(b => b.k === 0 && !b.plein).slice(0, 3);
  const ok = top.length ? top : best.filter(b => b.k <= 1 && !b.plein).slice(0, 2);
  const mauvaise = best.length && best[0].k >= 2;
  const lumTxt = L.LUMIERES_LONG[sp.lu[0]] + (sp.lu[1] !== sp.lu[0] ? ' à ' + L.LUMIERES_LONG[sp.lu[1]].toLowerCase() : '');
  let conseil;
  if (!E.pieces.length) conseil = '<p class="petit muted">Ajoute une pièce à ton appart et je te dirai où elle sera le mieux.</p>';
  else if (mauvaise) conseil = '<p class="petit">Aucun coin de ton appart ne lui convient vraiment : elle aime ' + esc(lumTxt.toLowerCase()) + '. Tu peux quand même l’adopter, je te dirai ce qu’il vaut mieux surveiller.</p>';
  else conseil = '<div class="pile">' + ok.map((o, i) => {
    const e = L.evaluer(sp, o.piece, o.zone);
    return '<div class="resultat" style="cursor:default"><span class="point k' + o.k + '" style="margin:0 6px"></span><div style="flex:1"><b>' + esc(o.piece.nom) + '</b> · ' + L.ZONES[o.zone].n + (i === 0 ? ' <span class="pastille">le mieux</span>' : '') + '<p class="muted petit">Lumière ' + L.LUMIERES[e.lum] + ', air ' + L.HUMIDITES[e.hum] + '</p></div></div>';
  }).join('') + '</div>';
  const pieceReco = ok[0] ? ok[0].piece.id : '';
  const suite = '#/ajout/' + sp.id + (q.piece ? '?piece=' + q.piece : pieceReco ? '?piece=' + pieceReco : '') + (q.parent ? (q.piece || pieceReco ? '&' : '?') + 'parent=' + q.parent : '');
  const html = '<div class="fiche-haut"><div class="barre"><button class="icone-btn" data-retour="' + (q.de === 'dec' ? '#/plantes?v=dec' : '#/ajout' + (q.piece ? '?piece=' + q.piece : '')) + '" aria-label="Retour">' + I('retour') + '</button></div><div class="portrait"><img src="' + imgEspece(sp) + '" alt=""></div></div>' +
    '<div class="fiche-nom"><h1>' + esc(sp.n) + '</h1><p class="latin">' + esc(sp.l) + '</p><div class="pastilles">' + (sp.genre ? '<span class="pastille neutre">fiche générale</span>' : '') + (sp.tx ? '<span class="pastille terre">' + I('patte') + (sp.tx === 'tous' ? 'Toxique' : 'Toxique pour les animaux') + '</span>' : '') + '</div></div>' +
    '<div class="ecran" style="padding-top:18px">' +
    '<div class="section" style="margin-top:0"><h2>Où la mettre chez toi</h2>' + conseil + '</div>' +
    '<div class="section"><h2>Ce qu’elle demande</h2>' + blocBesoins(sp, '') + '</div>' +
    '<a class="btn large" href="' + suite + '" style="margin:18px 0 8px">' + I('plus') + 'Ajouter à mon appart</a></div>';
  return { html, nav: 'plantes' };
}

/* ---------- Détails : ajout ou modification ---------- */
function ecranDetails(sp, q, p) {
  const modif = !!p;
  if (q.pour && plante(q.pour) && sp) {
    // changement d'espèce depuis la modification
    const pl = plante(q.pour); pl.sp = sp.id; sauver();
    setTimeout(() => { location.hash = '#/plante/' + pl.id + '/modifier'; }, 0);
    return { html: '' };
  }
  sp = sp || especeDe(p);
  const parent = q.parent && plante(q.parent);
  const occ = (pc, z) => E.plantes.filter(x => x !== p && x.piece === pc.id && x.zone === z).length;
  const best = L.meilleursEndroits(sp, E.pieces, occ);
  const pieceDef = modif ? p.piece : q.piece || (parent ? parent.piece : best[0] && best[0].piece.id) || (E.pieces[0] && E.pieces[0].id);
  const zoneDef = modif ? p.zone : (best.find(b => b.piece.id === pieceDef) || {}).zone || 'sol';
  const v = modif ? p : { surnom: '', adoption: auj(), ageAdoption: parent ? 0 : null, notes: '' };
  const optPieces = E.pieces.map(pc => '<option value="' + pc.id + '"' + (pc.id === pieceDef ? ' selected' : '') + '>' + esc(pc.nom) + '</option>').join('');
  const html = '<div class="ecran">' + entete(modif ? 'Modifier' : parent ? 'Nouvelle bouture' : 'Presque fini', modif ? '#/plante/' + p.id : '#/espece/' + sp.id + (q.piece ? '?piece=' + q.piece : '')) +
    '<div class="carte" style="display:flex;gap:12px;align-items:center"><div class="vignette" style="width:56px;height:56px;border-radius:14px;background:var(--tendre);display:flex;align-items:flex-end;justify-content:center"><img src="' + imgEspece(sp) + '" style="height:90%"></div><div style="flex:1"><b>' + esc(sp.n) + '</b><p class="latin petit">' + esc(sp.l) + '</p></div>' + (modif ? '<a class="lien" href="#/ajout?pour=' + p.id + '">Changer</a>' : '') + '</div>' +
    (parent ? '<p class="petit muted" style="margin-top:10px">' + I('ciseaux').replace('<svg', '<svg style="width:14px;height:14px;vertical-align:-2px"') + ' Bouture de ' + esc(parent.surnom) + '</p>' : '') +
    '<label class="champ"><span>Son petit nom</span><input type="text" id="surnom" maxlength="40" placeholder="' + esc(parent ? 'Petit ' + parent.surnom : 'Gérard, Lulu, Bonbon…') + '" value="' + esc(v.surnom) + '"></label><p class="erreur" id="err" hidden>Donne-lui un nom.</p>' +
    '<label class="champ"><span>Dans quelle pièce ?</span><select id="piece">' + optPieces + '<option value=""' + (pieceDef ? '' : ' selected') + '>Pas encore de place</option></select></label>' +
    '<label class="champ"><span>À quel endroit ?</span><div id="zones"></div></label><div id="conseil-place" style="margin-top:10px"></div>' +
    '<label class="champ"><span>Arrivée à la maison le</span><input type="date" id="adoption" value="' + esc(v.adoption || '') + '" max="' + auj() + '"></label>' +
    '<label class="champ"><span>Son âge à ce moment-là</span>' + choix('age', AGES.map(([m, t]) => [m, t]), v.ageAdoption == null ? '' : (AGES.find(a => a[0] === v.ageAdoption) ? v.ageAdoption : -1)) + '</label>' +
    (modif ? '' : '<label class="champ"><span>Dernier arrosage</span>' + choix('arrose', [[0, 'Aujourd’hui'], [2, 'Il y a 2 ou 3 jours'], [7, 'Il y a une semaine'], [-1, 'Je ne sais pas']], parent ? 0 : '') + '</label>' +
      '<label class="champ"><span>Dernier rempotage</span>' + choix('rempote', [['adoption', 'À son arrivée'], ['an', 'Il y a environ 1 an'], ['jamais', 'Jamais / je ne sais pas']], parent ? 'adoption' : '') + '</label>') +
    '<label class="champ"><span>Notes (facultatif)</span><textarea id="notes" placeholder="Offerte par ma sœur, pot en céramique bleu…">' + esc(v.notes || '') + '</textarea></label>' +
    '<button class="btn large" id="ok" style="margin-top:22px">' + (modif ? 'Enregistrer' : I('check') + 'Ajouter à ma jungle') + '</button></div>';
  return {
    html,
    init: r => {
      const zonesDe = () => {
        const pc = piece($('#piece', r).value);
        const cur = lireChoix(r, 'zone') || zoneDef;
        if (!pc) { $('#zones', r).innerHTML = '<p class="petit muted">Tu pourras la placer plus tard.</p>'; $('#conseil-place', r).innerHTML = ''; return; }
        const zs = L.zonesPiece(pc);
        $('#zones', r).innerHTML = choix('zone', zs.map(z => [z, L.ZONES[z].n.replace(/^./, c => c.toUpperCase())]), zs.includes(cur) ? cur : zs[0]);
        $$('[data-choix=zone] button', r).forEach(b => b.onclick = () => { $$('[data-choix=zone] button', r).forEach(x => x.classList.remove('on')); b.classList.add('on'); verdict(); });
        verdict();
      };
      const verdict = () => {
        const pc = piece($('#piece', r).value), z = lireChoix(r, 'zone');
        if (!pc || !z) return;
        const e = L.evaluer(sp, pc, z);
        const ideal = best[0];
        $('#conseil-place', r).innerHTML = '<div class="verdict k' + e.k + '">' + I(e.k ? 'alerte' : 'ok') + '<div class="petit"><b>' + (e.k === 0 ? 'Parfait pour elle' : e.k === 1 ? 'Ça peut aller' : 'Pas idéal') + '</b>' + (e.raisons.length ? ' : ' + e.raisons.join(', ') : '') + (e.k && ideal && ideal.k < e.k ? '<br>Idéal : ' + esc(ideal.piece.nom.toLowerCase()) + ', ' + L.ZONES[ideal.zone].n + '. <button class="lien" id="mettre" style="color:inherit;text-decoration:underline">Choisir</button>' : '') + '</div></div>';
        const m = $('#mettre', r);
        if (m) m.onclick = () => { $('#piece', r).value = ideal.piece.id; $('#zones', r).innerHTML = ''; zonesDeAvec(ideal.zone); };
      };
      const zonesDeAvec = z => { const pc = piece($('#piece', r).value); if (!pc) { zonesDe(); return; } const zs = L.zonesPiece(pc); $('#zones', r).innerHTML = choix('zone', zs.map(x => [x, L.ZONES[x].n.replace(/^./, c => c.toUpperCase())]), z); $$('[data-choix=zone] button', r).forEach(b => b.onclick = () => { $$('[data-choix=zone] button', r).forEach(x => x.classList.remove('on')); b.classList.add('on'); verdict(); }); verdict(); };
      $('#piece', r).onchange = zonesDe;
      zonesDeAvec(zoneDef);
      $$('[data-choix]:not([data-choix=zone]) button', r).forEach(b => b.onclick = () => { $$('button', b.parentElement).forEach(x => x.classList.remove('on')); b.classList.add('on'); });
      $('#surnom', r).oninput = () => { $('#err', r).hidden = true; };
      $('#ok', r).onclick = () => {
        const surnom = $('#surnom', r).value.trim();
        if (!surnom) { $('#err', r).hidden = false; $('#surnom', r).focus(); return; }
        const age = lireChoix(r, 'age');
        const pc = $('#piece', r).value || null;
        const z = pc ? lireChoix(r, 'zone') : null;
        const cible = modif ? p : { id: uid(), sp: sp.id, cree: auj(), ajust: 1 };
        const anciennePlace = modif ? lieu(p) : null;
        cible.surnom = surnom;
        if (!modif || cible.piece !== pc || cible.zone !== z) cible.px = null;
        cible.piece = pc; cible.zone = z;
        cible.adoption = $('#adoption', r).value || auj();
        cible.ageAdoption = age == null || +age < 0 ? 0 : +age;
        cible.notes = $('#notes', r).value.trim();
        if (!modif) {
          const ar = lireChoix(r, 'arrose');
          cible.arrose = ar == null || +ar < 0 ? null : L.iso(L.ajouter(new Date(), -(+ar)));
          const rp = lireChoix(r, 'rempote');
          cible.rempote = rp === 'an' ? L.iso(L.ajouter(new Date(), -365)) : rp === 'jamais' ? L.iso(L.ajouter(cible.adoption, -365 * Math.max(1, sp.rp || 1) + 120)) : cible.adoption;
          if (parent) cible.parent = parent.id;
          E.plantes.push(cible);
          journaliser(cible.id, parent ? 'bouture' : 'adoption', parent ? 'de ' + parent.surnom : '', cible.adoption);
          if (parent) journaliser(parent.id, 'bouture', 'pour ' + surnom);
        } else if (anciennePlace !== lieu(cible)) journaliser(cible.id, 'deplacement', lieu(cible));
        sauver();
        S.onglet = 'entretien'; S.retourFiche = pc ? '#/piece/' + pc : '#/plantes';
        location.hash = '#/plante/' + cible.id;
        if (!modif) toast(surnom + ' rejoint la jungle');
      };
    }
  };
}

/* ---------- Fiche créée à la main ---------- */
function ecranFichePerso(id, q) {
  const ex = id && E.especesPerso.find(s => s.id === id);
  const base = ex || { n: '', l: q.latin || '', img: 'monstera', e: [7, 12], lu: [2, 3], h: 2, t: '16 à 26 °C', en: 30, rp: 2, te: 'Terreau plantes vertes', tx: '', c: '' };
  const proches = window.PLANTES.filter(s => !s.genre).slice().sort((a, b) => a.n.localeCompare(b.n));
  const html = '<div class="ecran">' + entete(ex ? 'Modifier la fiche' : 'Nouvelle fiche', '#/ajout', null, 'Pour une plante qui n’est pas dans la base') +
    (ex ? '' : '<label class="champ"><span>Partir d’une plante proche (facultatif)</span><select id="proche"><option value="">—</option>' + proches.map(s => '<option value="' + s.id + '">' + esc(s.n) + '</option>').join('') + '</select></label>') +
    '<label class="champ"><span>Nom de l’espèce</span><input type="text" id="n" value="' + esc(base.n) + '" placeholder="Philodendron gloriosum"></label><p class="erreur" id="err" hidden>Donne un nom à l’espèce.</p>' +
    '<label class="champ"><span>Nom latin (facultatif)</span><input type="text" id="l" value="' + esc(base.l) + '"></label>' +
    '<label class="champ"><span>Illustration</span><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px" id="imgs">' + window.ILLUSTRATIONS.map(([k, t]) => '<button type="button" data-img="' + k + '" class="carte" style="padding:6px;text-align:center;border:2px solid ' + (k === base.img ? 'var(--foret)' : 'transparent') + '"><img src="img/plantes/' + k + '.webp" style="height:52px"><p style="font-size:10px;line-height:1.2">' + t + '</p></button>').join('') + '</div></label>' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label class="champ"><span>Arroser tous les… (jours, été)</span><input type="number" id="e0" min="1" max="90" value="' + base.e[0] + '"></label><label class="champ"><span>… et en hiver</span><input type="number" id="e1" min="1" max="120" value="' + base.e[1] + '"></label></div>' +
    '<label class="champ"><span>Lumière au minimum</span>' + choix('lu0', [[1, 'Pénombre'], [2, 'Douce'], [3, 'Vive'], [4, 'Soleil']], base.lu[0]) + '</label>' +
    '<label class="champ"><span>Lumière au maximum</span>' + choix('lu1', [[1, 'Pénombre'], [2, 'Douce'], [3, 'Vive'], [4, 'Soleil']], base.lu[1]) + '</label>' +
    '<label class="champ"><span>Humidité de l’air</span>' + choix('h', [[1, 'Sec toléré'], [2, 'Normal'], [3, 'Humide']], base.h) + '</label>' +
    '<label class="champ"><span>Engrais</span>' + choix('en', [[0, 'Jamais'], [15, '2 fois/mois'], [30, '1 fois/mois'], [60, 'Tous les 2 mois']], base.en) + '</label>' +
    '<label class="champ"><span>Rempotage</span>' + choix('rp', [[1, 'Chaque année'], [2, 'Tous les 2 ans'], [3, 'Tous les 3 ans']], base.rp) + '</label>' +
    '<label class="champ"><span>Toxicité</span>' + choix('tx', [['', 'Aucune connue'], ['animaux', 'Animaux'], ['tous', 'Humains et animaux']], base.tx) + '</label>' +
    '<label class="champ"><span>Température</span><input type="text" id="t" value="' + esc(base.t) + '"></label>' +
    '<label class="champ"><span>Terreau</span><input type="text" id="te" value="' + esc(base.te) + '"></label>' +
    '<label class="champ"><span>Conseil</span><textarea id="c">' + esc(base.c) + '</textarea></label>' +
    '<button class="btn large" id="ok" style="margin-top:20px">Enregistrer la fiche</button></div>';
  return {
    html,
    init: r => {
      let img = base.img;
      const bindChoix = () => $$('[data-choix] button', r).forEach(b => b.onclick = () => { $$('button', b.parentElement).forEach(x => x.classList.remove('on')); b.classList.add('on'); });
      bindChoix();
      $$('[data-img]', r).forEach(b => b.onclick = () => { img = b.dataset.img; $$('[data-img]', r).forEach(x => x.style.borderColor = x === b ? 'var(--foret)' : 'transparent'); });
      const pr = $('#proche', r);
      if (pr) pr.onchange = () => {
        const s = espece(pr.value); if (!s) return;
        $('#e0', r).value = s.e[0]; $('#e1', r).value = s.e[1]; $('#t', r).value = s.t; $('#te', r).value = s.te; $('#c', r).value = s.c;
        img = s.img; $$('[data-img]', r).forEach(x => x.style.borderColor = x.dataset.img === img ? 'var(--foret)' : 'transparent');
        [['lu0', s.lu[0]], ['lu1', s.lu[1]], ['h', s.h], ['en', s.en], ['rp', s.rp], ['tx', s.tx]].forEach(([k, val]) => $$('[data-choix=' + k + '] button', r).forEach(b => b.classList.toggle('on', b.dataset.v === String(val))));
      };
      $('#ok', r).onclick = () => {
        const n = $('#n', r).value.trim();
        if (!n) { $('#err', r).hidden = false; return; }
        const num = (k, d) => { const v = parseInt($(k, r).value, 10); return isNaN(v) || v < 1 ? d : v; };
        let lu0 = +(lireChoix(r, 'lu0') || 2), lu1 = +(lireChoix(r, 'lu1') || 3);
        if (lu1 < lu0) [lu0, lu1] = [lu1, lu0];
        const e0 = num('#e0', 7);
        const port = { monstera: 'grand', ficus_lyrata: 'grand', pothos: 'retombant', fougere: 'retombant', pilea: 'petit', cactus: 'petit', aloe_vera: 'petit', orchidee: 'petit' }[img] || 'moyen';
        const fiche = Object.assign(ex || { id: 'perso_' + uid(), perso: true }, {
          n, l: $('#l', r).value.trim() || n, s: [], img, port, e: [e0, Math.max(e0, num('#e1', e0))], lu: [lu0, lu1], h: +(lireChoix(r, 'h') || 2),
          en: +(lireChoix(r, 'en') || 0), rp: +(lireChoix(r, 'rp') || 2), tx: lireChoix(r, 'tx') || '', t: $('#t', r).value.trim(), te: $('#te', r).value.trim(), c: $('#c', r).value.trim() || 'Fiche créée à la main.', d: 2
        });
        if (!ex) E.especesPerso.push(fiche);
        sauver();
        location.hash = ex ? '#/plantes' : '#/espece/' + fiche.id;
      };
    }
  };
}

/* ---------- Diagnostic ---------- */
function ecranDiagnostic(q) {
  const p = q.plante && plante(q.plante);
  const indices = new Set();
  if (p) {
    const e = evalPlante(p), sp = especeDe(p);
    if (e.raisons.includes('trop sombre')) indices.add('sombre');
    if (e.raisons.includes('soleil trop direct')) indices.add('brulure');
    if (e.raisons.includes('air trop sec')) indices.add('air_sec');
    if ((p.ajust || 1) > 1.25) indices.add('trop_eau');
    if (L.prochainArrosage(p, sp, auj()) < L.ajouter(new Date(), -3)) { indices.add('soif'); indices.add('trop_peu'); }
    if (L.estHiver(new Date()) && sp.h >= 2) indices.add('air_sec');
    const rp = L.soins(p, sp, auj()).find(s => s.type === 'rempotage');
    if (rp && rp.du) indices.add('rempotage');
    if (E.historique.some(h => h.pid === p.id && h.type === 'deplacement' && L.ecartJours(h.date, auj()) < 30)) indices.add('deplacement');
  }
  const sym = window.DIAGNOSTIC.find(d => d.id === S.symptome);
  let html = '<div class="ecran">' + entete('Une plante va mal ?', p ? '#/plante/' + p.id : '#/', null, p ? esc(p.surnom) + ' · ' + esc(especeDe(p).n) : 'Choisis ce que tu observes');
  if (!p && E.plantes.length) html += '<label class="champ" style="margin-top:0"><span>Pour quelle plante ? (facultatif, pour des conseils sur mesure)</span><select id="pl"><option value="">—</option>' + E.plantes.map(x => '<option value="' + x.id + '">' + esc(x.surnom) + '</option>').join('') + '</select></label>';
  html += '<div class="choix" style="margin-top:14px">' + window.DIAGNOSTIC.map(d => '<button data-s="' + d.id + '" class="' + (d.id === S.symptome ? 'on' : '') + '">' + esc(d.n) + '</button>').join('') + '</div>';
  if (sym) {
    const causes = sym.causes.slice().sort((a, b) => (indices.has(b.k) ? 1 : 0) - (indices.has(a.k) ? 1 : 0));
    html += '<div class="section"><h2>Causes possibles</h2><div class="pile">' + causes.map(c => '<div class="carte"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><h3>' + esc(c.t) + '</h3>' + (indices.has(c.k) ? '<span class="pastille ambre">Probable pour ' + esc(p.surnom) + '</span>' : '') + '</div><p class="petit" style="margin-top:6px">' + esc(c.f) + '</p></div>').join('') + '</div></div>';
    if (p) html += '<p class="petit muted" style="margin-top:12px">« Probable » d’après sa place actuelle, la saison et l’historique de ses arrosages.</p>';
  }
  return {
    html: html + '</div>',
    init: r => {
      $$('[data-s]', r).forEach(b => b.onclick = () => { S.symptome = b.dataset.s; afficher(); });
      const s = $('#pl', r); if (s) s.onchange = () => { if (s.value) location.hash = '#/diagnostic?plante=' + s.value; };
    }
  };
}

/* ---------- Vacances ---------- */
function ecranVacances() {
  S.vacDep = S.vacDep || L.iso(L.ajouter(new Date(), 7));
  S.vacRet = S.vacRet || L.iso(L.ajouter(new Date(), 21));
  const duree = L.ecartJours(S.vacDep, S.vacRet);
  const res = duree > 0 ? L.vacances(E.plantes, especeDe, S.vacDep, S.vacRet) : [];
  let html = '<div class="ecran">' + entete('Je pars en vacances', '#/alertes', null, 'Qui tiendra seule, qui confier à quelqu’un') +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label class="champ" style="margin-top:0"><span>Départ</span><input type="date" id="dep" value="' + S.vacDep + '" min="' + auj() + '"></label><label class="champ" style="margin-top:0"><span>Retour</span><input type="date" id="ret" value="' + S.vacRet + '"></label></div>';
  if (duree <= 0) html += '<p class="erreur">La date de retour doit être après le départ.</p>';
  else {
    const n = k => res.filter(x => x.k === k).length;
    html += '<p class="muted" style="margin-top:14px">' + duree + ' jours d’absence · <b style="color:var(--terre)">' + n(2) + ' à confier</b> · ' + n(1) + ' à préparer · ' + n(0) + ' tranquille' + (n(0) > 1 ? 's' : '') + '</p>';
    html += '<div class="pile" style="margin-top:12px">' + res.map(x => '<div class="carte tache">' + vignette(x.plante) + '<div class="info"><h3>' + esc(x.plante.surnom) + ' <span class="point k' + x.k + '"></span></h3><p style="white-space:normal">' + esc(x.conseil) + '</p></div></div>').join('') + '</div>';
    html += '<div class="carte" style="margin-top:16px"><h3>Astuces avant de partir</h3><p class="petit" style="margin-top:6px">Regroupe les plantes assoiffées loin des fenêtres (la salle de bain est idéale, si elle a de la lumière), sur un plateau de billes d’argile humides. Une bouteille retournée ou une mèche plongée dans un seau d’eau tient une à deux semaines.</p></div>';
  }
  return {
    html: html + '</div>',
    init: r => { $('#dep', r).onchange = e => { S.vacDep = e.target.value; afficher(); }; $('#ret', r).onchange = e => { S.vacRet = e.target.value; afficher(); }; }
  };
}

/* ---------- Démarrage ---------- */
document.addEventListener('click', e => {
  const r = e.target.closest('[data-retour]');
  if (r) { e.preventDefault(); location.hash = r.dataset.retour; return; }
  const a = e.target.closest('[data-act]');
  if (!a) return;
  e.preventDefault(); e.stopPropagation();
  if (a.dataset.act === 'soin') {
    a.classList.add('fait');
    const id = a.dataset.id, type = a.dataset.type;
    setTimeout(() => { soigner(id, type); afficher(); if (type === 'arrosage') animerArrosage(id); }, 180);
  } else if (a.dataset.act === 'deplacer') feuilleDeplacer(plante(a.dataset.id));
});
window.addEventListener('hashchange', () => {
  fermerFeuille();
  const { parts } = route();
  if (parts[0] === 'piece') S.retourFiche = '#/piece/' + parts[1];
  else if (['plantes', 'alertes', 'appart'].includes(parts[0]) || !parts[0]) S.retourFiche = '#/' + (parts[0] || '');
  if (parts[0] === 'plante' && parts.length === 2 && route.derniere !== parts[1]) S.onglet = 'entretien';
  if (parts[0] === 'plante') route.derniere = parts[1];
  afficher();
});

function demarrer() {
  appliquerTheme();
  afficher();
  const intro = $('#intro');
  if (intro) setTimeout(() => { intro.classList.add('out'); setTimeout(() => intro.remove(), 600); }, 1700);
  const App = natif() && plugin('App');
  if (App) {
    App.addListener('backButton', () => {
      if ($('.voile')) { fermerFeuille(); return; }
      const { parts } = route();
      if (!parts.length) App.exitApp();
      else if (['plantes', 'appart', 'alertes'].includes(parts[0])) location.hash = '#/';
      else { const b = $('[data-retour]'); if (b) location.hash = b.dataset.retour; else history.back(); }
    });
    App.addListener('appStateChange', s => { if (s.isActive) { lireWidget(); afficher(); } });
  }
  const LN = natif() && plugin('LocalNotifications');
  if (LN) LN.addListener('localNotificationActionPerformed', () => { location.hash = '#/'; });
  lireWidget();
  planifierRappels();
  majWidget();
  // à minuit, on rafraîchit les tâches du jour
  setInterval(() => { if (new Date().getHours() === 0 && new Date().getMinutes() < 2) { afficher(); majWidget(); } }, 60000);
}

