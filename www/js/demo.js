/* Appartement de démonstration : remplace les données par un T2 et 16 plantes dans des situations variées.
   Les dates sont calculées à partir du jour du chargement, pour qu'il y ait toujours des soins à faire. */
'use strict';

function donneesDemo() {
  const d = n => L.iso(L.ajouter(new Date(), n));
  const pieces = [
    { id: 'demo-cuisine', type: 'cuisine', nom: 'Cuisine', orient: 'N', fenetre: 'grande', hum: null, plan: { x: 0, y: 0, w: 4, h: 3 } },
    { id: 'demo-sdb', type: 'salle_de_bain', nom: 'Salle de bain', orient: 'N', fenetre: 'grande', hum: null, plan: { x: 4, y: 0, w: 3, h: 3 } },
    { id: 'demo-chambre', type: 'chambre', nom: 'Chambre', orient: 'E', fenetre: 'grande', hum: null, plan: { x: 7, y: 0, w: 4, h: 4 } },
    { id: 'demo-salon', type: 'salon', nom: 'Salon', orient: 'S', fenetre: 'grande', hum: null, plan: { x: 0, y: 3, w: 6, h: 5 } },
    { id: 'demo-entree', type: 'entree', nom: 'Entrée', orient: 'X', fenetre: 'grande', hum: null, plan: { x: 6, y: 4, w: 3, h: 3 } }
  ];
  // [id, espèce, surnom, pièce, emplacement, arrosage prévu dans n jours, arrivée il y a n jours, âge à l'arrivée (mois), dernier rempotage il y a n jours, notes]
  const liste = [
    ['gerard', 'monstera', 'Gérard', 'demo-salon', 'etagere', 0, 1150, 12, 900, 'Ma toute première plante, achetée au marché aux fleurs.'],
    ['fiona', 'ficus_lyrata', 'Fiona', 'demo-salon', 'sol', -1, 420, 24, 420, ''],
    ['bonbon', 'sansevieria', 'Bonbon', 'demo-salon', 'coin', 9, 700, 18, 700, ''],
    ['piquant', 'cactus_boule', 'Piquant', 'demo-salon', 'rebord', 21, 380, 36, 380, ''],
    ['doc', 'aloe_vera', 'Doc', 'demo-salon', 'rebord', 14, 250, 12, 250, 'Pour les petites brûlures.'],
    ['araignee', 'chlorophytum', 'Spider', 'demo-salon', 'etagere', 4, 200, 6, 200, ''],
    ['lulu', 'pothos', 'Lulu', 'demo-chambre', 'etagere', 1, 510, 6, 140, 'Offerte par Inès.'],
    ['perle', 'phalaenopsis', 'Perle', 'demo-chambre', 'sol', -2, 95, 24, 95, 'A refleuri en septembre.'],
    ['palmyre', 'kentia', 'Palmyre', 'demo-chambre', 'coin', 5, 800, 36, 800, ''],
    ['ficelle', 'calathea_orbifolia', 'Ficelle', 'demo-sdb', 'rebord', 0, 330, 12, 330, 'Arroser avec l’eau du filtre.'],
    ['frisette', 'nephrolepis', 'Frisette', 'demo-sdb', 'sol', 2, 160, 12, 160, ''],
    ['basile', 'basilic', 'Basile', 'demo-cuisine', 'rebord', 0, 40, 2, 40, ''],
    ['petit-gerard', 'monstera', 'Petit Gérard', 'demo-cuisine', 'rebord', 3, 75, 0, 75, ''],
    ['zou', 'zamioculcas', 'Zou', 'demo-cuisine', 'coin', 16, 600, 12, 600, ''],
    ['spathi', 'spathiphyllum', 'Lune', 'demo-entree', 'banc', 2, 280, 12, 280, ''],
    ['caoutch', 'ficus_elastica', 'Caoutch', 'demo-entree', 'sol', 6, 60, 30, 60, 'Arrivé avec le déménagement, je ne sais pas encore où le mettre.']
  ];
  const plantes = [], historique = [];
  liste.forEach(([id, sp, surnom, pc, zone, dans, arrivee, age, rempote, notes]) => {
    const espece = window.PLANTES.find(s => s.id === sp);
    const p = { id: 'demo-' + id, sp, surnom, piece: pc, zone, px: null, adoption: d(-arrivee), ageAdoption: age, rempote: d(-rempote), notes, ajust: 1, cree: d(-arrivee) };
    const inter = L.intervalleArrosage(p, espece, new Date());
    p.arrose = d(dans - inter);
    plantes.push(p);
    historique.push({ id: 'h-' + id + '-a', pid: p.id, type: id === 'petit-gerard' ? 'bouture' : 'adoption', date: p.adoption, note: id === 'petit-gerard' ? 'de Gérard' : '' });
    for (let k = 0; k < 5; k++) {
      const jour = L.ajouter(p.arrose, -k * inter);
      if (jour < L.jour(p.adoption)) break;
      historique.push({ id: 'h-' + id + '-' + k, pid: p.id, type: 'arrosage', date: L.iso(jour), note: '' });
    }
  });
  plantes.find(p => p.id === 'demo-petit-gerard').parent = 'demo-gerard';
  plantes.find(p => p.id === 'demo-gerard').engrais = d(-70);
  plantes.find(p => p.id === 'demo-frisette').ajust = 0.9;
  historique.push({ id: 'h-gerard-b', pid: 'demo-gerard', type: 'bouture', date: d(-75), note: 'pour Petit Gérard' });
  historique.push({ id: 'h-caoutch-d', pid: 'demo-caoutch', type: 'deplacement', date: d(-12), note: 'Entrée · sol près de la fenêtre' });
  historique.sort((a, b) => (a.date < b.date ? 1 : -1));
  return { version: 1, bienvenue: true, setupFait: true, demo: true, pieces, plantes, historique, especesPerso: [], reglages: Object.assign({ notifs: true, heure: '09:00', plantnet: '' }, (typeof E !== 'undefined' && E.reglages) || {}) };
}

function chargerDemo() {
  const go = () => {
    E.plantes.forEach(p => Photos.toutSupprimer(p.id).catch(() => {}));
    E = donneesDemo();
    sauver();
    S.nuit = null;
    location.hash = '#/appart';
    afficher();
    toast('Appart de démo chargé : 5 pièces et 16 plantes');
  };
  if (E.plantes.length || E.pieces.length) confirmer('Charger l’appart de démo ?', 'Tes pièces, plantes et leur historique seront remplacés. Exporte-les d’abord (Réglages › Sauvegarde) si tu veux les garder.', 'Charger la démo', go);
  else go();
}
