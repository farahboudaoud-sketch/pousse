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

test('base de plantes valide', () => {
  const ids = new Set();
  const imgs = ['monstera', 'pothos', 'calathea', 'sansevieria', 'ficus_lyrata', 'zamioculcas', 'orchidee', 'fougere', 'spathiphyllum', 'pilea', 'cactus', 'aloe_vera'];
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

console.log(n + ' tests réussis');
