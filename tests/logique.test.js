// Tests de la logique de Pousse : node tests/logique.test.js
const assert = require('assert');
const path = require('path');
global.window = {};
require(path.join(__dirname, '../www/js/plantes.js'));
const PLANTES = global.window.PLANTES;
const L = require(path.join(__dirname, '../www/js/logique.js'));
const sp = id => PLANTES.find(p => p.id === id);
let n = 0;
function test(nom, f) { f(); n++; }

test('numéro de version', () => {
  const { calculer } = require(path.join(__dirname, '../scripts/version.js'));
  const J = 86400000, t = Date.parse('2026-12-01T12:00:00Z');
  assert.strictEqual(calculer('v1.0.19', t, t + 2 * J), '1.0.20');
  assert.strictEqual(calculer('v1.0.20', t, t + 3 * J), '1.1.0');
  assert.strictEqual(calculer('v1.1.0', t, t + J), '1.1.1');
  assert.strictEqual(calculer('v1.4.2', t, t + 31 * J), '2.0.0');
  assert.strictEqual(calculer('v1.4.2', t, t + 31 * J, 'Petit correctif [sans majeure]'), '1.5.0');
  assert.strictEqual(calculer('v1.4.2', t, t + J, 'x [version 1.5.0]'), '1.5.0');
  assert.strictEqual(calculer(null, 0, t), '1.0.0');
});

test('base de plantes valide', () => {
  const ids = new Set();
  const fs = require('fs');
  const imgs = fs.readdirSync(path.join(__dirname, '..', 'www', 'img', 'plantes')).map(f => f.replace(/\.webp$/, ''));
  window.ILLUSTRATIONS.forEach(([k]) => assert(imgs.includes(k), 'illustration manquante ' + k));
  PLANTES.forEach(p => {
    assert(!ids.has(p.id), 'doublon ' + p.id); ids.add(p.id);
    assert(imgs.includes(p.img), 'image inconnue ' + p.id);
    assert(p.e[0] > 0 && p.e[1] >= p.e[0], 'arrosage ' + p.id);
    assert(p.lu[0] >= 1 && p.lu[1] <= 4 && p.lu[0] <= p.lu[1], 'lumière ' + p.id);
    assert([1, 2, 3].includes(p.h), 'humidité ' + p.id);
    assert(['', 'animaux', 'tous'].includes(p.tx), 'toxicité ' + p.id);
    assert(['grand', 'moyen', 'petit', 'retombant'].includes(p.port), 'port ' + p.id);
  });
});

test('lumière des pièces et des zones', () => {
  const salon = { type: 'salon', orient: 'S', fenetre: 'grande' };
  assert.strictEqual(L.lumierePiece(salon), 4);
  assert.strictEqual(L.lumiereZone(salon, 'rebord'), 4);
  assert.strictEqual(L.lumiereZone(salon, 'coin'), 2);
  const nord = { type: 'cuisine', orient: 'N', fenetre: 'grande' };
  assert.strictEqual(L.lumiereZone(nord, 'rebord'), 3);
  assert.strictEqual(L.lumiereZone({ type: 'entree', orient: 'X' }, 'banc'), 1);
  assert.strictEqual(L.lumierePiece({ orient: 'E', fenetre: 'petite' }), 2);
});

test('évaluation des emplacements', () => {
  const salon = { id: 'a', type: 'salon', orient: 'S', fenetre: 'grande' };
  const sdb = { id: 'b', type: 'salle_de_bain', orient: 'N', fenetre: 'petite' };
  assert.strictEqual(L.evaluer(sp('monstera'), salon, 'rebord').k, 1);
  assert.deepStrictEqual(L.evaluer(sp('monstera'), salon, 'rebord').raisons, ['soleil trop direct']);
  assert.strictEqual(L.evaluer(sp('monstera'), salon, 'etagere').k, 0);
  assert.strictEqual(L.evaluer(sp('calathea_orbifolia'), salon, 'sol').k, 2); // trop sec + trop lumineux
  const best = L.meilleursEndroits(sp('calathea_orbifolia'), [salon, sdb]);
  assert.strictEqual(best[0].piece.id, 'b');
  assert.strictEqual(best[0].k, 0);
});

test('arrosage, saisons et report', () => {
  const p = { arrose: '2026-06-01' };
  assert.strictEqual(L.iso(L.prochainArrosage(p, sp('monstera'), '2026-06-02')), '2026-06-08');
  const h = { arrose: '2026-12-01' };
  assert.strictEqual(L.iso(L.prochainArrosage(h, sp('monstera'), '2026-12-02')), '2026-12-13');
  L.reporter(h, '2026-12-13');
  assert.strictEqual(h.report, '2026-12-15');
  assert(h.ajust > 1);
  assert.strictEqual(L.iso(L.prochainArrosage(h, sp('monstera'), '2026-12-13')), '2026-12-15');
  L.arroser(h, sp('monstera'), '2026-12-15');
  assert.strictEqual(h.report, null);
  assert.strictEqual(L.aFaire({ arrose: '2026-06-01' }, sp('monstera'), '2026-06-08').length, 2); // eau + engrais jamais donné
});

test('engrais seulement pendant la croissance', () => {
  const p = { arrose: '2026-11-20', engrais: '2026-09-10' };
  assert.strictEqual(L.iso(L.prochainEngrais(p, sp('monstera'), '2026-11-30')), '2027-03-15');
  const q = { engrais: '2026-05-01' };
  assert.strictEqual(L.iso(L.prochainEngrais(q, sp('monstera'), '2026-05-10')), '2026-05-31');
  assert.strictEqual(L.prochainEngrais({}, sp('lithops'), '2026-05-10'), null);
});

test('rempotage proposé au printemps', () => {
  const p = { adoption: '2024-08-10', arrose: '2026-11-29' };
  const r = L.soins(p, sp('monstera'), '2026-11-30').find(s => s.type === 'rempotage');
  assert.strictEqual(L.iso(r.date), '2027-03-01');
  assert.strictEqual(r.du, true);
  const q = { adoption: '2025-04-10', arrose: '2027-04-10', engrais: '2027-04-10' };
  const r2 = L.soins(q, sp('monstera'), '2027-04-20').find(s => s.type === 'rempotage');
  assert.strictEqual(L.iso(r2.date), '2027-04-20');
});

test('âge', () => {
  assert.strictEqual(L.age({ adoption: '2024-07-30', ageAdoption: 0 }, '2026-11-30'), '2 ans et 4 mois');
  assert.strictEqual(L.age({ adoption: '2026-11-30', ageAdoption: 12 }, '2026-11-30'), '1 an');
  assert.strictEqual(L.age({ adoption: '2026-11-25' }, '2026-11-30'), '5 jours');
});

test('recherche', () => {
  assert.strictEqual(L.chercher(PLANTES, 'langue de belle mère')[0].id, 'sansevieria');
  assert.strictEqual(L.chercher(PLANTES, 'monstra')[0].id, 'monstera');
  assert.strictEqual(L.chercher(PLANTES, 'Epipremnum')[0].id, 'pothos');
  assert.strictEqual(L.chercher(PLANTES, 'calatea')[0].id.startsWith('calathea'), true);
  assert(L.chercher(PLANTES, 'hoya').some(p => p.id === 'g_hoya'));
  assert.strictEqual(L.rapprocher(PLANTES, 'Monstera deliciosa').id, 'monstera');
  assert.strictEqual(L.rapprocher(PLANTES, 'Philodendron verrucosum').id, 'g_philodendron');
  assert.strictEqual(L.rapprocher(PLANTES, 'Philodendron gloriosum').id, 'philodendron_gloriosum');
});

test('vacances', () => {
  const ps = [{ id: 1, sp: 'sansevieria', arrose: '2026-07-01' }, { id: 2, sp: 'nephrolepis', arrose: '2026-07-01' }];
  const r = L.vacances(ps, p => sp(p.sp), '2026-07-10', '2026-07-20');
  assert.strictEqual(r[0].plante.id, 2);
  assert.strictEqual(r[0].k, 2);
  assert.strictEqual(r[1].k, 0);
});

test('reporter de 2 jours sans changer le rythme', () => {
  const p = { arrose: '2026-07-01', ajust: 1 };
  const prevu = L.prochainArrosage(p, sp('monstera'), '2026-07-01');
  L.decaler(p, sp('monstera'), '2026-07-01', 2);
  assert.strictEqual(L.ecartJours(prevu, L.prochainArrosage(p, sp('monstera'), '2026-07-01')), 2);
  assert.strictEqual(p.ajust, 1);
  // en retard : le report part d'aujourd'hui
  const q = { arrose: '2026-06-01', ajust: 1 };
  L.decaler(q, sp('monstera'), '2026-07-01', 2);
  assert.strictEqual(L.iso(L.prochainArrosage(q, sp('monstera'), '2026-07-01')), '2026-07-03');
  // « terre encore humide » allonge doucement l'intervalle
  const r = { arrose: '2026-07-01', ajust: 1 };
  L.reporter(r, '2026-07-08', 2);
  assert(r.ajust > 1 && r.ajust <= 2);
});

// XP, niveaux et réussites (jeu.js), dans un bac à sable avec le strict nécessaire
const vm = require('vm');
const fs = require('fs');
function bacASable(jour) {
  const ctx = { E: { plantes: [], setupFait: true }, S: {}, toasts: [], L, Date, Math, Object, JSON, setTimeout: () => {} };
  ctx.auj = () => jour.v;
  ctx.toast = t => ctx.toasts.push(t);
  ctx.especeDe = p => sp(p.sp);
  ctx.piece = () => null; ctx.evalPlante = () => ({ k: 0 }); ctx.sauver = () => {};
  vm.createContext(ctx);
  return vm.runInContext(fs.readFileSync(path.join(__dirname, '../www/js/jeu.js'), 'utf8') + '\n;({ niveau, xpNiveau, titreNiveau, xpArrosage, xpJournal, annulerGain, jeu, verifierBadges, ctx: this })', ctx);
}

test('niveaux : 200 XP pour le niveau 2, puis 80 de plus à chaque niveau', () => {
  const J = bacASable({ v: '2026-04-10' });
  assert.strictEqual(J.xpNiveau(2), 200);
  assert.strictEqual(J.xpNiveau(3), 280);
  assert.strictEqual(J.xpNiveau(12), 1000);
  assert.strictEqual(J.niveau(0).n, 1);
  assert.strictEqual(J.niveau(199).n, 1);
  assert.strictEqual(J.niveau(200).n, 2);
  assert.strictEqual(J.niveau(480).n, 3);
  assert.deepStrictEqual([1, 3, 6, 10, 15, 20].map(J.titreNiveau), ['Graine', 'Pousse', 'Bouture', 'Pousseur engagé', 'Main verte', 'Jardinier']);
  assert.strictEqual(J.titreNiveau(12), 'Pousseur engagé');
});

test('XP : arrosage, ajout, engrais, rempotage, photo, annulation', () => {
  const jour = { v: '2026-04-10' };
  const J = bacASable(jour);
  const p = { id: 'a', sp: 'monstera' };
  assert.strictEqual(J.xpArrosage(p, 0), 10);
  assert.strictEqual(J.xpArrosage(p, -1), 10);
  assert.strictEqual(J.xpArrosage(p, 2), 3);
  assert.strictEqual(J.xpArrosage(p, 3), 0);
  assert.strictEqual(J.xpArrosage(p, -3), 0);
  assert.strictEqual(J.xpJournal('a', 'adoption'), 50);
  assert.strictEqual(J.xpJournal('b', 'adoption'), 20);
  assert.strictEqual(J.xpJournal('c', 'adoption'), 20);
  assert.strictEqual(J.xpJournal('d', 'adoption'), 20);
  assert.strictEqual(J.xpJournal('e', 'adoption'), 0, '3 ajouts récompensés par jour');
  assert.strictEqual(J.xpJournal('a', 'engrais', '2026-04-10'), 10);
  assert.strictEqual(J.xpJournal('a', 'engrais', '2026-11-10'), 0, 'pas d’XP d’engrais en hiver');
  assert.strictEqual(J.xpJournal('a', 'rempotage', '2026-04-10'), 25);
  assert.strictEqual(J.xpJournal('a', 'rempotage', '2026-05-02'), 0, 'un rempotage récompensé par an');
  assert.strictEqual(J.xpJournal('a', 'rempotage', '2026-08-02'), 0);
  assert.strictEqual(J.xpJournal('a', 'photo'), 5);
  assert.strictEqual(J.xpJournal('a', 'photo'), 0, 'une photo récompensée par semaine');
  const avant = J.jeu().xp;
  J.annulerGain('a');
  assert(J.jeu().xp < avant, 'annuler retire l’XP');
  assert(J.jeu().xp >= 0);
});

console.log(n + ' tests réussis');
