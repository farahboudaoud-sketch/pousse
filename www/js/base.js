/* Fondations de Pousse : données, icônes, outils d'interface, notifications, widget, photos. */
'use strict';

const CLE = 'pousse-v1';
const cleIdentification = () => ((E.reglages.plantnet || '').trim() || ((window.POUSSE_CONFIG || {}).plantnet || '').trim());
const ETAT_VIDE = () => ({ version: 1, bienvenue: false, setupFait: false, pieces: [], plantes: [], historique: [], especesPerso: [], reglages: { notifs: true, heure: '09:00', plantnet: '', theme: 'clair' } });
let E = charger();

function charger() {
  try {
    const brut = localStorage.getItem(CLE);
    if (brut) return Object.assign(ETAT_VIDE(), JSON.parse(brut));
  } catch (e) { /* données illisibles : on repart de zéro */ }
  return ETAT_VIDE();
}
function sauver() {
  try { localStorage.setItem(CLE, JSON.stringify(E)); } catch (e) { toast('Impossible d’enregistrer : la mémoire est pleine'); }
  planifierRappels();
  majWidget();
}

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const auj = () => L.iso(new Date());

function toutesEspeces() { return window.PLANTES.concat(E.especesPerso); }
function espece(id) { return toutesEspeces().find(s => s.id === id) || null; }
function especeDe(p) { return espece(p.sp) || espece('g_verte'); }
function piece(id) { return E.pieces.find(p => p.id === id) || null; }
function plante(id) { return E.plantes.find(p => p.id === id) || null; }
function nomPiece(p) { return p ? p.nom : 'Sans pièce'; }
function imgPlante(p) { return 'img/plantes/' + especeDe(p).img + '.webp'; }
function imgEspece(sp) { return 'img/plantes/' + (sp ? sp.img : 'monstera') + '.webp'; }
function decorDe(pc) { return L.DECORS[(L.TYPES_PIECES[pc.type] || L.TYPES_PIECES.autre).decor]; }
// Les pièces passent en vue de nuit de 19 h 30 à 8 h
function estNuit(d) { d = d || new Date(); const m = d.getHours() * 60 + d.getMinutes(); return m >= 19 * 60 + 30 || m < 8 * 60; }

/* ---------- Thème clair, sombre ou automatique ---------- */
function themeSombre() { const t = (E.reglages && E.reglages.theme) || 'clair'; return t === 'sombre' || (t === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); }
function appliquerTheme() {
  const s = themeSombre();
  document.documentElement.classList.toggle('sombre', s);
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = s ? '#161E15' : '#F4E8CF';
  try { localStorage.setItem('pousse-theme', s ? 'sombre' : 'clair'); } catch (e) { /* rien */ }
  const B = natif() && plugin('SystemBars');
  if (B && B.setStyle) B.setStyle({ style: s ? 'DARK' : 'LIGHT' }).catch(() => {});
}
if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => appliquerTheme());
function imgDecor(pc, nuit) { return 'img/pieces/' + decorDe(pc).img + (nuit ? '_nuit' : '_jour') + '.webp'; }
function evalPlante(p) { const pc = piece(p.piece); return pc ? L.evaluer(especeDe(p), pc, p.zone) : { k: 0, raisons: [] }; }
function lieu(p) { const pc = piece(p.piece); return pc ? pc.nom + ' · ' + (L.ZONES[p.zone] || L.ZONES.sol).n : 'Sans pièce'; }
function journaliser(pid, type, note, date) { E.historique.unshift({ id: uid(), pid, type, date: date || auj(), note: note || '' }); if (E.historique.length > 3000) E.historique.length = 3000; }

/* ---------- Icônes (traits, 24 × 24) ---------- */
const I = (() => {
  const p = {
    maison: '<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/>',
    plan: '<rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/><path d="M3.5 12h9v8.5M12.5 3.5v8.5"/>',
    profil: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    trophee: '<path d="M8 4h8v5a4 4 0 0 1-8 0Z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8.5 20h7"/>',
    cadenas: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    aide: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.7M12 17h.01"/>',
    cube: '<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9Z"/><path d="M12 12 20 7.5M12 12 4 7.5M12 12v9"/>',
    grille: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M12 4v16M4 12h16"/>',
    feuille: '<path d="M5 19c0-8 5-14 15-14 0 10-6 15-14 15"/><path d="M5 19c3-4 6-6.5 10-8.5"/>',
    porte: '<path d="M5 20h14"/><path d="M7 20V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v15"/><circle cx="14" cy="12.5" r=".8" fill="currentColor"/>',
    cloche: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    goutte: '<path d="M12 3.5s-6 6.6-6 11a6 6 0 0 0 12 0c0-4.4-6-11-6-11z"/>',
    soleil: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    lune: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
    humidite: '<path d="M8 4.5s-3.5 4-3.5 6.5a3.5 3.5 0 0 0 7 0C11.5 8.5 8 4.5 8 4.5z"/><path d="M16.5 10s-3 3.4-3 5.5a3 3 0 0 0 6 0c0-2.1-3-5.5-3-5.5z"/>',
    thermo: '<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z"/><path d="M12 17v-6"/>',
    engrais: '<path d="M9 3h6"/><path d="M10 3v5l-4.5 9a2 2 0 0 0 1.8 3h9.4a2 2 0 0 0 1.8-3L14 8V3"/><path d="M8 14h8"/>',
    pot: '<path d="M5 10h14l-1.6 9.2a1 1 0 0 1-1 .8H7.6a1 1 0 0 1-1-.8z"/><path d="M4 7h16v3H4z"/><path d="M12 7c0-2 1-3.5 3-4"/>',
    terreau: '<path d="M4 17c2-1 4-1 6 0s4 1 6 0 3-1 4 0"/><path d="M4 13c2-1 4-1 6 0s4 1 6 0 3-1 4 0"/><path d="M12 9V4M9.5 6.5L12 4l2.5 2.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    reglages: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M4.2 7.5l2 1.2M17.8 15.3l2 1.2M4.2 16.5l2-1.2M17.8 8.7l2-1.2"/><circle cx="12" cy="12" r="7"/>',
    retour: '<path d="M15 5l-7 7 7 7"/>',
    chevron: '<path d="M9 5l7 7-7 7"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    croix: '<path d="M6 6l12 12M18 6L6 18"/>',
    photo: '<path d="M4 8a2 2 0 0 1 2-2h2l1.5-2h5L16 6h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.5" r="3.5"/>',
    alerte: '<path d="M12 4l9 16H3z"/><path d="M12 10v4.5M12 17.2v.3"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>',
    ciseaux: '<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8 8.5L20 17M8 15.5L20 7"/>',
    stetho: '<path d="M6 3v6a5 5 0 0 0 10 0V3"/><path d="M11 14v2a4 4 0 0 0 8 0v-2"/><circle cx="19" cy="12" r="2"/>',
    valise: '<rect x="4" y="7" width="16" height="12" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M9 11v4M15 11v4"/>',
    loupe: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
    main: '<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V12M11 11V5a1.5 1.5 0 0 1 3 0v6M14 11V6.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 7-6 7-2.4 0-3.8-1-5-3l-2.3-4a1.4 1.4 0 0 1 2.3-1.6L8 14"/>',
    patte: '<circle cx="7" cy="10" r="1.8"/><circle cx="10.5" cy="6.5" r="1.8"/><circle cx="14.5" cy="6.5" r="1.8"/><circle cx="18" cy="10" r="1.8"/><path d="M12.5 11.5c-3 0-5.5 3.5-5.5 5.5 0 1.5 1.2 2.5 2.8 2.2 1-.2 1.7-.6 2.7-.6s1.7.4 2.7.6c1.6.3 2.8-.7 2.8-2.2 0-2-2.5-5.5-5.5-5.5z"/>',
    crayon: '<path d="M4 20l1-4.5L15.5 5a2.1 2.1 0 0 1 3 3L8 18.5z"/><path d="M13.5 7l3 3"/>',
    corbeille: '<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>',
    deplacer: '<path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/>',
    horloge: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    copier: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.6v.3"/>',
    canape: '<path d="M5.5 11V8.6A2.6 2.6 0 0 1 8.1 6h7.8a2.6 2.6 0 0 1 2.6 2.6V11"/><path d="M3.2 12.2a1.7 1.7 0 0 1 3.4 0v2.3h10.8v-2.3a1.7 1.7 0 0 1 3.4 0v4.8a1.2 1.2 0 0 1-1.2 1.2H4.4A1.2 1.2 0 0 1 3.2 17Z"/><path d="M5.5 18.2v1.6M18.5 18.2v1.6"/>',
    points: '<circle cx="6" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18" cy="12" r="1.3" fill="currentColor"/>',
    image: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-4.5 3.5 3 3-2.5 4.5 4"/>'
  };
  const f = (n, cls) => '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (p[n] || '') + '</svg>';
  return f;
})();

const SOINS = {
  arrosage: { n: 'Arroser', ic: 'goutte', fait: 'Arrosée' },
  engrais: { n: 'Engrais', ic: 'engrais', fait: 'Engrais donné' },
  rempotage: { n: 'Rempoter', ic: 'pot', fait: 'Rempotée' },
  adoption: { n: 'Adoption', ic: 'feuille', fait: 'Arrivée dans la jungle' },
  deplacement: { n: 'Déplacement', ic: 'deplacer', fait: 'Déplacée' },
  report: { n: 'Terre humide', ic: 'humidite', fait: 'Terre encore humide, arrosage repoussé' },
  decale: { n: 'Reporter', ic: 'horloge', fait: 'Arrosage reporté de 2 jours' },
  bouture: { n: 'Bouture', ic: 'ciseaux', fait: 'Bouture prélevée' },
  photo: { n: 'Photo', ic: 'photo', fait: 'Photo ajoutée' },
  note: { n: 'Note', ic: 'crayon', fait: 'Note' }
};

/* ---------- Toast et feuille du bas ---------- */
let toastMinuteur = null;
function toast(texte, action, faire) {
  $$('.toast').forEach(t => t.remove());
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = '<span>' + esc(texte) + '</span>' + (action ? '<button>' + esc(action) + '</button>' : '');
  if (action) t.querySelector('button').onclick = () => { t.remove(); faire(); };
  document.body.appendChild(t);
  clearTimeout(toastMinuteur);
  toastMinuteur = setTimeout(() => t.remove(), action ? 5000 : 2600);
}

function feuille(html, apres) {
  fermerFeuille();
  const v = document.createElement('div');
  v.className = 'voile';
  v.innerHTML = '<div class="feuille" role="dialog"><div class="poignee"></div>' + html + '</div>';
  v.addEventListener('click', e => { if (e.target === v) fermerFeuille(); });
  document.body.appendChild(v);
  if (apres) apres(v.querySelector('.feuille'));
  return v;
}
function fermerFeuille() { $$('.voile').forEach(v => v.remove()); }
function confirmer(titre, texte, bouton, faire) {
  feuille('<h2>' + esc(titre) + '</h2><p class="muted" style="margin:8px 0 18px">' + esc(texte) + '</p><div class="btns"><button class="btn second" data-non>Annuler</button><button class="btn" data-oui style="background:var(--terre)">' + esc(bouton) + '</button></div>', f => {
    f.querySelector('[data-non]').onclick = fermerFeuille;
    f.querySelector('[data-oui]').onclick = () => { fermerFeuille(); faire(); };
  });
}

/* ---------- Soins : actions ---------- */
function faireArroser(p, date) {
  const avant = JSON.stringify(p);
  const ecart = Math.round((L.jour(date) - L.prochainArrosage(p, especeDe(p), date || auj())) / 864e5);
  L.arroser(p, especeDe(p), date || auj());
  journaliser(p.id, 'arrosage', '', date);
  if (typeof xpArrosage === 'function') xpArrosage(p, ecart);
  sauver();
  return avant;
}
function annulable(p, avant, message) {
  toast(message, 'Annuler', () => {
    if (typeof annulerGain === 'function') annulerGain(p.id);
    const ancien = JSON.parse(avant);
    Object.keys(p).forEach(k => { if (!(k in ancien)) delete p[k]; });
    Object.assign(p, ancien);
    const i = E.historique.findIndex(h => h.pid === p.id);
    if (i >= 0) E.historique.splice(i, 1);
    sauver(); afficher();
  });
}
function soigner(id, type) {
  const p = plante(id); if (!p) return;
  const avant = JSON.stringify(p);
  if (type === 'arrosage') { faireArroser(p); const xp = S.xpGagne; const msg = () => annulable(p, avant, p.surnom + ' a bu' + (xp ? ' · +' + xp + ' XP' : '')); if (typeof arrosageEnCours === 'function') arrosageEnCours(p, xp, msg); else msg(); return; }
  if (type === 'decale') { L.decaler(p, especeDe(p), auj(), 2); journaliser(p.id, 'decale'); sauver(); annulable(p, avant, 'Arrosage de ' + p.surnom + ' reporté de 2 jours'); return; }
  if (type === 'report') { L.reporter(p, auj(), 2); journaliser(p.id, 'report'); sauver(); annulable(p, avant, 'C’est noté : prochain arrosage dans 2 jours'); return; }
  if (type === 'engrais') { p.engrais = auj(); journaliser(p.id, 'engrais'); sauver(); annulable(p, avant, 'Engrais noté pour ' + p.surnom + (S.xpGagne ? ' · +' + S.xpGagne + ' XP' : '')); return; }
  if (type === 'rempotage') { p.rempote = auj(); journaliser(p.id, 'rempotage'); sauver(); annulable(p, avant, p.surnom + ' a un nouveau pot' + (S.xpGagne ? ' · +' + S.xpGagne + ' XP' : '')); }
}

// Toutes les tâches, triées par date
function taches(jusqua) {
  const a = auj(), lim = jusqua ? L.jour(jusqua) : null;
  const out = [];
  E.plantes.forEach(p => {
    const sp = especeDe(p);
    L.soins(p, sp, a).forEach(s => { if (!lim || s.date <= lim) out.push(Object.assign({ p }, s)); });
  });
  out.sort((x, y) => x.date - y.date || x.p.surnom.localeCompare(y.p.surnom));
  return out;
}
const tachesDuJour = () => taches(auj());

/* ---------- Capacitor : notifications, widget, bouton retour ---------- */
const natif = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
const plugin = nom => { const C = window.Capacitor; if (!C) return null; return (C.Plugins && C.Plugins[nom]) || (C.registerPlugin ? (plugin[nom] = plugin[nom] || C.registerPlugin(nom)) : null); };

let minuteurRappels = null;
function planifierRappels() { clearTimeout(minuteurRappels); minuteurRappels = setTimeout(planifierMaintenant, 600); }
async function planifierMaintenant() {
  const LN = natif() && plugin('LocalNotifications');
  if (!LN) return;
  try {
    const att = await LN.getPending();
    if (att.notifications && att.notifications.length) await LN.cancel({ notifications: att.notifications.map(n => ({ id: n.id })) });
    if (!E.reglages.notifs || !E.plantes.length) return;
    const perm = await LN.checkPermissions();
    if (perm.display !== 'granted') return;
    const [h, m] = (E.reglages.heure || '09:00').split(':').map(Number);
    const notifs = [];
    for (let j = 0; j < 14; j++) {
      const d = L.ajouter(new Date(), j);
      const quand = new Date(d); quand.setHours(h, m, 0, 0);
      if (quand <= new Date()) continue;
      const liste = taches(L.iso(d));
      const eau = liste.filter(t => t.type === 'arrosage').map(t => t.p.surnom);
      const autres = liste.filter(t => t.type !== 'arrosage');
      if (!eau.length && !autres.length) continue;
      let titre = eau.length ? (eau.length === 1 ? eau[0] + ' a soif' : eau.length <= 3 ? eau.slice(0, -1).join(', ') + ' et ' + eau[eau.length - 1] + ' ont soif' : eau.length + ' plantes ont soif') : 'Soins du jour';
      const corps = [];
      if (eau.length > 3) corps.push(eau.join(', ') + '.');
      autres.slice(0, 3).forEach(t => corps.push((t.type === 'engrais' ? 'Engrais pour ' : 'C’est la saison pour rempoter ') + t.p.surnom + '.'));
      notifs.push({ id: 100 + j, title: titre, body: corps.join(' ') || 'Touche pour voir qui arroser.', schedule: { at: quand, allowWhileIdle: true }, smallIcon: 'ic_stat_pousse', iconColor: '#2F5A43' });
    }
    if (notifs.length) await LN.schedule({ notifications: notifs });
  } catch (e) { console.warn('Rappels', e); }
}
async function demanderNotifs() {
  const LN = natif() && plugin('LocalNotifications');
  if (!LN) return true;
  try { const r = await LN.requestPermissions(); return r.display === 'granted'; } catch (e) { return false; }
}

function majWidget() {
  const W = natif() && plugin('PousseWidget');
  if (!W) return;
  const liste = tachesDuJour().filter(t => t.type === 'arrosage').map(t => ({ id: t.p.id, name: t.p.surnom, place: nomPiece(piece(t.p.piece)) }));
  W.update({ list: liste }).catch(() => {});
}
async function lireWidget() {
  const W = natif() && plugin('PousseWidget');
  if (!W) return;
  try {
    const r = await W.consume();
    const faits = (r && r.done) || [];
    if (!faits.length) return;
    faits.forEach(f => { const p = plante(f.id); if (p) faireArroser(p, L.iso(new Date(f.t))); });
    afficher();
    toast(faits.length === 1 ? 'Arrosage coché depuis le widget' : faits.length + ' arrosages cochés depuis le widget');
  } catch (e) { /* rien */ }
}

/* ---------- Photos (IndexedDB) ---------- */
const Photos = (() => {
  let dbP = null;
  function db() {
    if (dbP) return dbP;
    dbP = new Promise((ok, ko) => {
      const r = indexedDB.open('pousse-photos', 1);
      r.onupgradeneeded = () => { const s = r.result.createObjectStore('photos', { keyPath: 'id' }); s.createIndex('pid', 'pid'); };
      r.onsuccess = () => ok(r.result);
      r.onerror = () => ko(r.error);
    });
    return dbP;
  }
  async function tx(mode, f) { const d = await db(); return new Promise((ok, ko) => { const t = d.transaction('photos', mode); const res = f(t.objectStore('photos')); t.oncomplete = () => ok(res && res.result !== undefined ? res.result : res); t.onerror = () => ko(t.error); }); }
  return {
    ajouter: (pid, data, date) => tx('readwrite', s => s.put({ id: uid(), pid, data, date: date || auj() })),
    de: pid => tx('readonly', s => s.index('pid').getAll(pid)).then(l => (l || []).sort((a, b) => a.date < b.date ? 1 : -1)),
    supprimer: id => tx('readwrite', s => s.delete(id)),
    toutSupprimer: pid => Photos.de(pid).then(l => Promise.all(l.map(x => Photos.supprimer(x.id))))
  };
})();

// Réduit une image choisie à 1080 px et la renvoie en JPEG (data URL)
function reduireImage(fichier, max) {
  return new Promise((ok, ko) => {
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, (max || 1080) / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        ok(c.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = ko;
      img.src = r.result;
    };
    r.onerror = ko;
    r.readAsDataURL(fichier);
  });
}
// Propose l'appareil photo ou la galerie, puis renvoie l'image choisie (ou null)
function choisirImage() {
  return new Promise(ok => {
    let rendu = false;
    const ouvrir = camera => {
      const i = document.createElement('input');
      i.type = 'file'; i.accept = 'image/*';
      if (camera) i.setAttribute('capture', 'environment');
      i.onchange = () => { rendu = true; ok(i.files && i.files[0] ? i.files[0] : null); };
      i.click();
    };
    feuille('<h2>Ajouter une photo</h2><div class="menu-feuille"><button data-cam>' + I('photo') + 'Prendre une photo</button><button data-gal>' + I('image') + 'Choisir dans la galerie</button></div>', f => {
      f.querySelector('[data-cam]').onclick = () => { rendu = true; fermerFeuille(); ouvrir(true); };
      f.querySelector('[data-gal]').onclick = () => { rendu = true; fermerFeuille(); ouvrir(false); };
    });
  });
}

/* ---------- Identification par photo (Pl@ntNet, facultatif) ---------- */
async function identifier(fichier) {
  const cle = cleIdentification();
  if (!cle) throw new Error('cle');
  const data = await reduireImage(fichier, 1280);
  const blob = await (await fetch(data)).blob();
  const form = new FormData();
  form.append('organs', 'auto');
  form.append('images', blob, 'plante.jpg');
  const r = await fetch('https://my-api.plantnet.org/v2/identify/all?include-related-images=false&nb-results=5&lang=fr&api-key=' + encodeURIComponent(cle), { method: 'POST', body: form });
  if (r.status === 401 || r.status === 403) throw new Error('cle-invalide');
  if (r.status === 404) return [];
  if (!r.ok) throw new Error('reseau');
  const j = await r.json();
  return (j.results || []).slice(0, 5).map(x => ({
    score: x.score,
    latin: x.species.scientificNameWithoutAuthor,
    noms: x.species.commonNames || [],
    fiche: L.rapprocher(toutesEspeces(), x.species.scientificNameWithoutAuthor)
  }));
}

// Chaque événement du journal peut rapporter de l'XP (voir jeu.js)
const _journaliser = journaliser;
journaliser = function (pid, type, note, date) { _journaliser(pid, type, note, date); if (type !== 'arrosage' && typeof xpJournal === 'function') xpJournal(pid, type, date); };
