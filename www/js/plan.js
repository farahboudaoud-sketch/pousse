/* Plan de l'appartement : vue isométrique façon maison de poupée, et éditeur sur grille. */
'use strict';

const PLAN = (() => {
  const TAILLES = { salon: [6, 5], chambre: [4, 4], bureau: [3, 3], cuisine: [4, 3], salle_de_bain: [3, 3], entree: [3, 2], autre: [3, 3] };
  const C = 0.84, SN = 0.56, U = 34, HMUR = 1.25, HBAS = 0.34, HCLOISON = 0.62, EP = 0.13, SOCLE = 0.32;
  const CAP = '#34433A', EXT = '#566B55', EXT2 = '#455A47';
  const SOLS = {
    salon: { f: '#C99A63', l: '#B7864F', m: 'parquet' }, bureau: { f: '#C99A63', l: '#B7864F', m: 'parquet' }, autre: { f: '#C99A63', l: '#B7864F', m: 'parquet' },
    chambre: { f: '#D6C79C', l: '#C2B384', m: 'tatami' }, cuisine: { f: '#E4DCC8', l: '#CFC5AC', m: 'carreaux' },
    salle_de_bain: { f: '#CFDDD0', l: '#B5C8B8', m: 'petits' }, entree: { f: '#C98F6B', l: '#B07A58', m: 'petits' }
  };
  const MURS = { salon: '#EFE4CC', bureau: '#EBE2CC', autre: '#EFE4CC', chambre: '#ECE0C8', cuisine: '#EEE6D2', salle_de_bain: '#CFDCCB', entree: '#DCCBA9' };

  const taille = pc => TAILLES[pc.type] || [3, 3];
  const chevauche = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const P = (x, y, z) => [(x - y) * C * U, (x + y) * SN * U - (z || 0) * U];
  const pts = l => l.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  const poly = (l, fill, extra) => '<polygon points="' + pts(l) + '" fill="' + fill + '"' + (extra || '') + '/>';

  // Donne une place sur la grille aux pièces qui n'en ont pas encore
  function placerAuto() {
    let change = false;
    const places = E.pieces.filter(p => p.plan).map(p => p.plan);
    E.pieces.forEach(pc => {
      if (pc.plan) return;
      const [w, h] = taille(pc);
      for (let y = 0; y < 80 && !pc.plan; y++) for (let x = 0; x <= Math.max(0, 10 - w) && !pc.plan; x++) {
        const r = { x, y, w, h };
        if (!places.some(o => chevauche(o, r))) { pc.plan = r; places.push(r); change = true; }
      }
    });
    return change;
  }

  // Repère local d'une pièce : u le long du mur de la fenêtre, v en s'éloignant de la fenêtre
  function repere(pc) {
    const r = pc.plan, o = pc.orient === 'X' ? 'S' : pc.orient;
    const horiz = o === 'N' || o === 'S';
    const len = horiz ? r.w : r.h, prof = horiz ? r.h : r.w;
    const pt = (u, v) => {
      if (o === 'S') return [r.x + u, r.y + r.h - v];
      if (o === 'N') return [r.x + u, r.y + v];
      if (o === 'E') return [r.x + r.w - v, r.y + u];
      return [r.x + v, r.y + u];
    };
    return { o, len, prof, pt };
  }

  // Segments des emplacements de plantes, dans le repère de la pièce
  function zonesIso(pc) {
    const { len, prof } = repere(pc);
    const fen = Math.min(2.2, len - 0.8), c = len / 2;
    const z = {};
    if (pc.type === 'entree' || pc.orient === 'X') {
      z.etagere = { u1: len * 0.55, u2: Math.min(len - 0.35, len * 0.55 + 1.3), v: prof - 0.22, h: 0.95 };
      z.banc = { u1: len * 0.2, u2: len * 0.2 + 1.4, v: prof - 0.45, h: 0.42 };
      z.sol = { u1: 0.6, u2: len - 0.6, v: Math.min(prof - 0.9, 0.9), h: 0 };
      z.coin = { u1: len - 0.45, u2: len - 0.45, v: 0.45, h: 0 };
      if (pc.type !== 'entree') { z.rebord = { u1: c - fen / 2 + 0.3, u2: c + fen / 2 - 0.3, v: 0.22, h: 0.42 }; delete z.banc; }
      return z;
    }
    z.rebord = { u1: c - fen / 2 + 0.3, u2: c + fen / 2 - 0.3, v: 0.22, h: 0.42 };
    z.sol = { u1: c - fen / 2, u2: c + fen / 2, v: Math.min(1.25, prof * 0.4), h: 0 };
    z.etagere = { u1: len - 1.4, u2: len - 0.35, v: prof - 0.22, h: 0.95 };
    z.coin = { u1: 0.45, u2: 0.45, v: prof - 0.45, h: 0 };
    return z;
  }

  // Meubles par type de pièce : [u, v, du, dv, hauteur, couleur dessus, couleur côtés]
  function meubles(pc) {
    const { len, prof } = repere(pc);
    const m = [];
    const fond = prof - 1.0;
    if (pc.type === 'salon' || pc.type === 'autre') {
      m.push({ u: 0.9, v: fond, du: Math.min(2.4, len - 2.2), dv: 0.85, h: 0.5, t: '#5E7D5A', c: '#4B6748', dos: true });
      m.push({ u: 1.3, v: fond - 1.25, du: 1.1, dv: 0.7, h: 0.3, t: '#A8743F', c: '#8C5E31' });
      m.tapis = { u: 0.7, v: fond - 1.7, du: Math.min(2.8, len - 1.6), dv: 1.9 };
    } else if (pc.type === 'chambre') {
      m.push({ u: 0.8, v: prof - 2.3, du: 1.7, dv: 2.1, h: 0.42, t: '#A9BB93', c: '#8FA27A', oreiller: true });
      m.push({ u: 2.6, v: prof - 0.75, du: 0.55, dv: 0.5, h: 0.5, t: '#A8743F', c: '#8C5E31' });
    } else if (pc.type === 'bureau') {
      m.push({ u: 0.7, v: prof - 0.95, du: 1.5, dv: 0.7, h: 0.72, t: '#A8743F', c: '#8C5E31' });
      m.push({ u: 1.15, v: prof - 1.65, du: 0.55, dv: 0.55, h: 0.45, t: '#5E7D5A', c: '#4B6748' });
    } else if (pc.type === 'cuisine') {
      m.push({ u: 0.25, v: prof - 0.75, du: Math.max(1.4, len - 1.8), dv: 0.65, h: 0.85, t: '#C9A06D', c: '#8FA486' });
      m.push({ u: len * 0.5, v: 0.9, du: 1.0, dv: 0.8, h: 0.6, t: '#B07E48', c: '#906335' });
    } else if (pc.type === 'salle_de_bain') {
      m.push({ u: 0.2, v: prof - 1.05, du: 1.7, dv: 0.85, h: 0.5, t: '#F6F3EA', c: '#DCD8CC', baignoire: true });
      m.push({ u: len - 0.85, v: 0.55, du: 0.6, dv: 0.45, h: 0.75, t: '#F6F3EA', c: '#C9B48F' });
    } else if (pc.type === 'entree') {
      m.push({ u: len * 0.2, v: prof - 0.7, du: 1.4, dv: 0.42, h: 0.4, t: '#A8743F', c: '#8C5E31' });
    }
    return m;
  }

  // Boîte isométrique (x, y, largeur, profondeur, z, hauteur)
  function boite(x, y, w, d, z, h, haut, cote, cote2) {
    const top = [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)];
    const sud = [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)];
    const est = [P(x + w, y, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x + w, y, z + h)];
    return poly(sud, cote) + poly(est, cote2 || assombrir(cote)) + poly(top, haut);
  }
  function assombrir(hex, k) {
    k = k || 0.85;
    const n = parseInt(hex.slice(1), 16);
    const f = v => Math.round(v * k).toString(16).padStart(2, '0');
    return '#' + f(n >> 16) + f((n >> 8) & 255) + f(n & 255);
  }
  function rectRel(pc, u, v, du, dv) {
    const { pt } = repere(pc);
    const a = pt(u, v), b = pt(u + du, v + dv);
    return { x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), w: Math.abs(a[0] - b[0]), d: Math.abs(a[1] - b[1]) };
  }

  function occupe(x, y, sauf) { return E.pieces.some(o => o !== sauf && o.plan && x >= o.plan.x && x < o.plan.x + o.plan.w && y >= o.plan.y && y < o.plan.y + o.plan.h); }

  // Position (plan) d'une plante dans sa pièce
  function positionsPlantes(pc) {
    const zs = zonesIso(pc), { pt } = repere(pc);
    const parZone = {};
    E.plantes.filter(p => p.piece === pc.id).forEach(p => { const z = zs[p.zone] ? p.zone : (zs.sol ? 'sol' : Object.keys(zs)[0]); (parZone[z] = parZone[z] || []).push(p); });
    const out = [];
    Object.keys(parZone).forEach(z => {
      const l = parZone[z].sort((a, b) => (a.px == null ? 0.5 : a.px) - (b.px == null ? 0.5 : b.px)), s = zs[z];
      l.forEach((p, i) => {
        const r = p.px != null ? p.px : (i + 1) / (l.length + 1);
        const u = s.u1 + (s.u2 - s.u1) * r;
        const [x, y] = pt(u, s.v);
        out.push({ p, x, y, z: s.h });
      });
    });
    return out;
  }

  /* ---------- Rendu isométrique ---------- */
  function svg(opts) {
    opts = opts || {};
    const nuit = !!opts.nuit;
    const pieces = E.pieces.filter(p => p.plan);
    if (!pieces.length) return '';
    let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    pieces.forEach(pc => {
      const r = pc.plan;
      [[r.x, r.y, HMUR + 0.4], [r.x + r.w, r.y, HMUR + 0.4], [r.x, r.y + r.h + EP, -SOCLE], [r.x + r.w + EP, r.y + r.h + EP, -SOCLE], [r.x + r.w + EP, r.y, -SOCLE], [r.x, r.y + r.h, HMUR], [r.x + r.w, r.y, HMUR]].forEach(([x, y, z]) => {
        const [a, b] = P(x, y, z); minX = Math.min(minX, a); maxX = Math.max(maxX, a); minY = Math.min(minY, b); maxY = Math.max(maxY, b);
      });
    });
    const pad = 22;
    const vb = [minX - pad, minY - pad, maxX - minX + 2 * pad, maxY - minY + 2 * pad + 14];
    let monde = '', dessus = '';
    pieces.slice().sort((a, b) => (a.plan.x + a.plan.y) - (b.plan.x + b.plan.y)).forEach(pc => {
      const r = pc.plan, sol = SOLS[pc.type] || SOLS.salon, mur = MURS[pc.type] || MURS.salon;
      const coins = [P(r.x, r.y), P(r.x + r.w, r.y), P(r.x + r.w, r.y + r.h), P(r.x, r.y + r.h)];
      let g = '<g class="piece-iso" data-piece="' + pc.id + '">';
      g += poly(coins, sol.f, ' class="sol"');
      // motif du sol
      let lignes = '';
      if (sol.m === 'parquet') for (let y = r.y + 0.5; y < r.y + r.h; y += 0.5) lignes += '<line x1="' + P(r.x, y)[0] + '" y1="' + P(r.x, y)[1] + '" x2="' + P(r.x + r.w, y)[0] + '" y2="' + P(r.x + r.w, y)[1] + '"/>';
      else {
        const pas = sol.m === 'petits' ? 0.5 : 1;
        for (let y = r.y + pas; y < r.y + r.h; y += pas) lignes += '<line x1="' + P(r.x, y)[0] + '" y1="' + P(r.x, y)[1] + '" x2="' + P(r.x + r.w, y)[0] + '" y2="' + P(r.x + r.w, y)[1] + '"/>';
        for (let x = r.x + pas; x < r.x + r.w; x += pas) lignes += '<line x1="' + P(x, r.y)[0] + '" y1="' + P(x, r.y)[1] + '" x2="' + P(x, r.y + r.h)[0] + '" y2="' + P(x, r.y + r.h)[1] + '"/>';
      }
      g += '<g stroke="' + sol.l + '" stroke-width="' + (sol.m === 'parquet' ? 0.8 : 0.7) + '" pointer-events="none">' + lignes + '</g>';
      // tapis
      const ms = meubles(pc);
      if (ms.tapis) { const t = rectRel(pc, ms.tapis.u, ms.tapis.v, ms.tapis.du, ms.tapis.dv); g += poly([P(t.x, t.y), P(t.x + t.w, t.y), P(t.x + t.w, t.y + t.d), P(t.x, t.y + t.d)], '#EADFC6', ' stroke="#D2C29F" stroke-width="2" pointer-events="none"'); }
      // tache de soleil devant la fenêtre
      const rp = repere(pc);
      if (pc.orient !== 'X' && !nuit) {
        const fen = Math.min(2.2, rp.len - 0.8), c = rp.len / 2, force = { S: 0.5, O: 0.38, E: 0.38, N: 0.16 }[pc.orient];
        const a = rp.pt(c - fen / 2, 0), b = rp.pt(c + fen / 2, 0), cc = rp.pt(c + fen / 2 + 0.6, Math.min(2.3, rp.prof - 0.3)), d = rp.pt(c - fen / 2 + 0.6, Math.min(2.3, rp.prof - 0.3));
        g += poly([P(a[0], a[1]), P(b[0], b[1]), P(cc[0], cc[1]), P(d[0], d[1])], '#FFE29A', ' opacity="' + force + '" pointer-events="none"');
      }
      // murs du fond (nord et ouest) : hauts s'ils donnent sur l'extérieur, cloisons sinon ; épaisseur avec un dessus sombre
      for (let x = r.x; x < r.x + r.w; x++) {
        const h = occupe(x, r.y - 1, pc) ? HCLOISON : HMUR;
        g += poly([P(x, r.y), P(x + 1, r.y), P(x + 1, r.y, h), P(x, r.y, h)], mur, ' stroke="' + mur + '" stroke-width=".6" pointer-events="none"');
        g += poly([P(x, r.y - EP, h), P(x + 1, r.y - EP, h), P(x + 1, r.y, h), P(x, r.y, h)], CAP, ' stroke="' + CAP + '" stroke-width=".6" pointer-events="none"');
      }
      for (let y = r.y; y < r.y + r.h; y++) {
        const h = occupe(r.x - 1, y, pc) ? HCLOISON : HMUR;
        const m2 = assombrir(mur, 0.9);
        g += poly([P(r.x, y), P(r.x, y + 1), P(r.x, y + 1, h), P(r.x, y, h)], m2, ' stroke="' + m2 + '" stroke-width=".6" pointer-events="none"');
        g += poly([P(r.x - EP, y, h), P(r.x, y, h), P(r.x, y + 1, h), P(r.x - EP, y + 1, h)], CAP, ' stroke="' + CAP + '" stroke-width=".6" pointer-events="none"');
      }
      // coin nord-ouest
      { const h = Math.max(occupe(r.x, r.y - 1, pc) ? HCLOISON : HMUR, occupe(r.x - 1, r.y, pc) ? HCLOISON : HMUR); g += poly([P(r.x - EP, r.y - EP, h), P(r.x, r.y - EP, h), P(r.x, r.y, h), P(r.x - EP, r.y, h)], CAP, ' pointer-events="none"'); }
      // fenêtre
      if (pc.orient !== 'X') {
        const fen = Math.min(2.2, rp.len - 0.8), c = rp.len / 2;
        const a = rp.pt(c - fen / 2, 0), b = rp.pt(c + fen / 2, 0);
        const ciel = nuit ? '#2E4560' : '#BFE0EA';
        if (pc.orient === 'N' || pc.orient === 'O') {
          const quad = [P(a[0], a[1], 0.5), P(b[0], b[1], 0.5), P(b[0], b[1], 1.3), P(a[0], a[1], 1.3)];
          g += poly(quad, ciel, ' stroke="#7A5534" stroke-width="2.5" pointer-events="none"');
          const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          g += '<line x1="' + P(m[0], m[1], 0.5)[0] + '" y1="' + P(m[0], m[1], 0.5)[1] + '" x2="' + P(m[0], m[1], 1.3)[0] + '" y2="' + P(m[0], m[1], 1.3)[1] + '" stroke="#7A5534" stroke-width="2" pointer-events="none"/>';
          g += '<line x1="' + P(a[0], a[1], 0.9)[0] + '" y1="' + P(a[0], a[1], 0.9)[1] + '" x2="' + P(b[0], b[1], 0.9)[0] + '" y2="' + P(b[0], b[1], 0.9)[1] + '" stroke="#7A5534" stroke-width="1.5" pointer-events="none"/>';
        }
        // rebord de fenêtre
        const s1 = rp.pt(c - fen / 2, 0), s2 = rp.pt(c + fen / 2, 0.35);
        const sx = Math.min(s1[0], s2[0]), sy = Math.min(s1[1], s2[1]);
        g += '<g pointer-events="none">' + boite(sx, sy, Math.abs(s1[0] - s2[0]), Math.abs(s1[1] - s2[1]), 0.36, 0.06, '#C49563', '#9C6E3F') + '</g>';
      }
      // objets triés par profondeur : meubles, étagère, plantes
      const objets = [];
      ms.forEach(m => {
        const b = rectRel(pc, m.u, m.v, m.du, m.dv);
        let s = boite(b.x, b.y, b.w, b.d, 0, m.h, m.t, m.c);
        if (m.oreiller) { const o = rectRel(pc, m.u + 0.2, m.v + m.dv - 0.55, m.du - 0.4, 0.4); s += boite(o.x, o.y, o.w, o.d, m.h, 0.1, '#F6F1E4', '#E2DACA'); }
        if (m.baignoire) { const o = rectRel(pc, m.u + 0.15, m.v + 0.15, m.du - 0.3, m.dv - 0.3); s += poly([P(o.x, o.y, m.h), P(o.x + o.w, o.y, m.h), P(o.x + o.w, o.y + o.d, m.h), P(o.x, o.y + o.d, m.h)], '#BFDCE0'); }
        if (m.dos) { const o = rectRel(pc, m.u, m.v + m.dv - 0.25, m.du, 0.25); s += boite(o.x, o.y, o.w, o.d, m.h, 0.35, '#6C8C67', '#4B6748'); }
        objets.push({ k: b.x + b.w + b.y + b.d, s });
      });
      const zs = zonesIso(pc);
      if (zs.etagere) {
        const s = zs.etagere, b = rectRel(pc, s.u1 - 0.3, s.v - 0.12, s.u2 - s.u1 + 0.6, 0.32);
        objets.push({ k: b.x + b.y, s: boite(b.x, b.y, b.w, b.d, s.h - 0.06, 0.06, '#B98450', '#8C5E31') });
      }
      positionsPlantes(pc).forEach(o => {
        const sp = especeDe(o.p), hh = ({ grand: 1.35, moyen: 1.0, petit: 0.72, retombant: 0.9 }[sp.port] || 1) * (o.z > 0 ? 0.8 : 1) * U;
        const [bx, by] = P(o.x, o.y, o.z);
        const k = evalPlante(o.p).k;
        objets.push({ k: o.x + o.y + 0.01, s: '<g class="plante-iso" data-id="' + o.p.id + '" transform="translate(' + bx.toFixed(1) + ',' + by.toFixed(1) + ')"><ellipse cx="0" cy="-1" rx="' + (hh * 0.22).toFixed(1) + '" ry="' + (hh * 0.09).toFixed(1) + '" fill="rgba(40,30,20,.22)"/><image href="' + imgPlante(o.p) + '" x="' + (-hh / 2).toFixed(1) + '" y="' + (-hh).toFixed(1) + '" width="' + hh.toFixed(1) + '" height="' + hh.toFixed(1) + '" preserveAspectRatio="xMidYMax meet"/>' + (opts.points ? '<circle cx="' + (hh * 0.3).toFixed(1) + '" cy="' + (-hh * 0.9).toFixed(1) + '" r="5" class="k' + k + '" stroke="#FFFDF6" stroke-width="2"/>' : '') + '</g>' });
      });
      objets.sort((a, b) => a.k - b.k).forEach(o => { g += o.s; });
      // murets avant, seulement côté extérieur (coupés pour voir l'intérieur) : face extérieure sombre et dessus épais
      for (let x = r.x; x < r.x + r.w; x++) if (!occupe(x, r.y + r.h, pc)) {
        const y = r.y + r.h;
        g += poly([P(x, y + EP, -SOCLE), P(x + 1, y + EP, -SOCLE), P(x + 1, y + EP, HBAS), P(x, y + EP, HBAS)], EXT, ' stroke="' + EXT + '" stroke-width=".6" pointer-events="none"');
        g += poly([P(x, y, HBAS), P(x + 1, y, HBAS), P(x + 1, y + EP, HBAS), P(x, y + EP, HBAS)], CAP, ' stroke="' + CAP + '" stroke-width=".6" pointer-events="none"');
      }
      for (let y = r.y; y < r.y + r.h; y++) if (!occupe(r.x + r.w, y, pc)) {
        const x = r.x + r.w;
        g += poly([P(x + EP, y, -SOCLE), P(x + EP, y + 1, -SOCLE), P(x + EP, y + 1, HBAS), P(x + EP, y, HBAS)], EXT2, ' stroke="' + EXT2 + '" stroke-width=".6" pointer-events="none"');
        g += poly([P(x, y, HBAS), P(x + EP, y, HBAS), P(x + EP, y + 1, HBAS), P(x, y + 1, HBAS)], CAP, ' stroke="' + CAP + '" stroke-width=".6" pointer-events="none"');
      }
      if (!occupe(r.x + r.w, r.y + r.h, pc) && !occupe(r.x + r.w - 1, r.y + r.h, pc) && !occupe(r.x + r.w, r.y + r.h - 1, pc)) {
        const x = r.x + r.w, y = r.y + r.h;
        g += poly([P(x + EP, y, HBAS), P(x + EP, y + EP, HBAS), P(x, y + EP, HBAS), P(x, y, HBAS)], CAP, ' pointer-events="none"');
        g += poly([P(x, y + EP, -SOCLE), P(x + EP, y + EP, -SOCLE), P(x + EP, y + EP, HBAS), P(x, y + EP, HBAS)], EXT, ' pointer-events="none"');
        g += poly([P(x + EP, y, -SOCLE), P(x + EP, y + EP, -SOCLE), P(x + EP, y + EP, HBAS), P(x + EP, y, HBAS)], EXT2, ' pointer-events="none"');
      }
      if (pc.orient === 'S' || pc.orient === 'E') {
        const fen = Math.min(2.2, rp.len - 0.8), c = rp.len / 2, a = rp.pt(c - fen / 2, 0), b = rp.pt(c + fen / 2, 0);
        const ext = (pc.orient === 'S' && !occupe(Math.floor(a[0]), r.y + r.h, pc)) || (pc.orient === 'E' && !occupe(r.x + r.w, Math.floor(a[1]), pc));
        if (ext) {
          const off = pc.orient === 'S' ? [0, EP] : [EP, 0];
          g += poly([P(a[0] + off[0], a[1] + off[1], 0.05), P(b[0] + off[0], b[1] + off[1], 0.05), P(b[0] + off[0], b[1] + off[1], HBAS - 0.04), P(a[0] + off[0], a[1] + off[1], HBAS - 0.04)], nuit ? '#2E4560' : '#BFE0EA', ' stroke="#2F3A2D" stroke-width="1.5" pointer-events="none"');
        }
      }
      g += '</g>';
      monde += g;
      // étiquette
      const n = E.plantes.filter(p => p.piece === pc.id).length;
      const [lx, ly] = P(r.x + r.w / 2, r.y + r.h / 2, 0);
      const txt = pc.nom + (n ? ' · ' + n : '');
      const lw = Math.max(54, txt.length * 6.6 + 22);
      dessus += '<g class="etiquette" pointer-events="none" data-piece="' + pc.id + '" transform="translate(' + lx.toFixed(1) + ',' + (ly - 11).toFixed(1) + ')" opacity=".93"><rect x="' + (-lw / 2) + '" y="-2" width="' + lw + '" height="22" rx="11" fill="#FFFDF6" stroke="#E6E0CF"/><text x="0" y="13" text-anchor="middle" font-size="11.5" font-weight="600" fill="#26382E">' + esc(txt) + '</text></g>';
    });
    let lampes = '';
    if (nuit) pieces.forEach(pc => { const r = pc.plan; const [cx, cy] = P(r.x + r.w / 2, r.y + r.h / 2, 0.6); lampes += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (Math.min(r.w, r.h) * U * 0.75) + '" fill="url(#lampe)"/>'; });
    return '<svg class="plan-iso' + (nuit ? ' nuit' : '') + '" viewBox="' + vb.map(v => v.toFixed(1)).join(' ') + '" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="lampe"><stop offset="0" stop-color="#FFC76B" stop-opacity=".45"/><stop offset="1" stop-color="#FFC76B" stop-opacity="0"/></radialGradient></defs><g class="monde">' + monde + '</g><g pointer-events="none" style="mix-blend-mode:screen">' + lampes + '</g>' + dessus + '</svg>';
  }

  // Inverse de la projection, au niveau du sol
  function versPlan(sx, sy) { const a = sx / (C * U), b = sy / (SN * U); return [(a + b) / 2, (b - a) / 2]; }

  function animer(root, apresChangement) {
    const s = root.querySelector('svg.plan-iso'); if (!s) return;
    const coord = ev => { const q = s.createSVGPoint(); q.x = ev.clientX; q.y = ev.clientY; return q.matrixTransform(s.getScreenCTM().inverse()); };
    let prise = null;
    s.querySelectorAll('.plante-iso').forEach(g => {
      g.style.cursor = 'grab';
      g.addEventListener('pointerdown', ev => {
        ev.preventDefault(); ev.stopPropagation();
        const t = g.getAttribute('transform').match(/translate\(([-\d.]+),([-\d.]+)\)/);
        prise = { g, id: g.dataset.id, x0: ev.clientX, y0: ev.clientY, bx: +t[1], by: +t[2], c0: coord(ev), bouge: false };
        g.setPointerCapture(ev.pointerId);
      });
      g.addEventListener('pointermove', ev => {
        if (!prise || prise.g !== g) return;
        if (!prise.bouge && Math.hypot(ev.clientX - prise.x0, ev.clientY - prise.y0) < 8) return;
        if (!prise.bouge) { prise.bouge = true; g.parentNode.appendChild(g); s.closest('.plan-cadre').classList.add('glisse'); }
        const c = coord(ev);
        prise.nx = prise.bx + c.x - prise.c0.x; prise.ny = prise.by + c.y - prise.c0.y;
        g.setAttribute('transform', 'translate(' + prise.nx.toFixed(1) + ',' + prise.ny.toFixed(1) + ') scale(1.08)');
        const [x, y] = versPlan(prise.nx, prise.ny);
        s.querySelectorAll('.piece-iso').forEach(pg => { const pc = piece(pg.dataset.piece); pg.classList.toggle('survol', !!(pc && pc.plan && x >= pc.plan.x && x <= pc.plan.x + pc.plan.w && y >= pc.plan.y && y <= pc.plan.y + pc.plan.h)); });
      });
      const fin = () => {
        if (!prise || prise.g !== g) return;
        const p = plante(prise.id), bouge = prise.bouge;
        if (bouge && p) {
          const [x, y] = versPlan(prise.nx, prise.ny);
          const pc = E.pieces.find(o => o.plan && x >= o.plan.x && x <= o.plan.x + o.plan.w && y >= o.plan.y && y <= o.plan.y + o.plan.h);
          if (pc) {
            const zs = zonesIso(pc), rp = repere(pc);
            let best = null, bd = 1e9, br = 0.5;
            Object.keys(zs).forEach(z => {
              const v = zs[z];
              [0, 0.25, 0.5, 0.75, 1].forEach(t => {
                const u = v.u1 + (v.u2 - v.u1) * t;
                const [zx, zy] = rp.pt(u, v.v);
                const d = Math.hypot(zx - x, zy - y);
                if (d < bd) { bd = d; best = z; br = t; }
              });
            });
            const ancien = lieu(p);
            p.piece = pc.id; p.zone = best; p.px = Math.max(0.08, Math.min(0.92, br));
            if (ancien !== lieu(p)) journaliser(p.id, 'deplacement', lieu(p));
            sauver();
            const e = evalPlante(p);
            toast(e.k === 0 ? p.surnom + ' : ' + lieu(p).toLowerCase() + ', bien placée' : p.surnom + ' : ' + lieu(p).toLowerCase() + ' (' + e.raisons.join(', ') + ')');
          }
        }
        prise = null;
        if (bouge) apresChangement(); else if (p) feuillePlante(p);
      };
      g.addEventListener('pointerup', fin);
      g.addEventListener('pointercancel', () => { prise = null; apresChangement(); });
    });
    s.querySelectorAll('.piece-iso .sol').forEach(el => el.addEventListener('click', () => {
      const id = el.closest('[data-piece]').dataset.piece;
      location.hash = '#/piece/' + id;
    }));
  }

  /* ---------- Éditeur de plan (vue de dessus) ---------- */
  const CASE = 30;
  function editeur() {
    const pieces = E.pieces.filter(p => p.plan);
    const largeur = Math.max(10, ...pieces.map(p => p.plan.x + p.plan.w)) + 2;
    const hauteur = Math.max(8, ...pieces.map(p => p.plan.y + p.plan.h)) + 2;
    let g = '';
    for (let x = 0; x <= largeur; x++) g += '<line x1="' + x * CASE + '" y1="0" x2="' + x * CASE + '" y2="' + hauteur * CASE + '"/>';
    for (let y = 0; y <= hauteur; y++) g += '<line x1="0" y1="' + y * CASE + '" x2="' + largeur * CASE + '" y2="' + y * CASE + '"/>';
    const fen = pc => {
      const r = pc.plan, o = pc.orient;
      if (o === 'X') return '';
      const horiz = o === 'N' || o === 'S', len = horiz ? r.w : r.h, f = Math.min(2.2, len - 0.8), c = len / 2;
      if (o === 'N') return '<line x1="' + (r.x + c - f / 2) * CASE + '" y1="' + r.y * CASE + '" x2="' + (r.x + c + f / 2) * CASE + '" y2="' + r.y * CASE + '"/>';
      if (o === 'S') return '<line x1="' + (r.x + c - f / 2) * CASE + '" y1="' + (r.y + r.h) * CASE + '" x2="' + (r.x + c + f / 2) * CASE + '" y2="' + (r.y + r.h) * CASE + '"/>';
      if (o === 'E') return '<line x1="' + (r.x + r.w) * CASE + '" y1="' + (r.y + c - f / 2) * CASE + '" x2="' + (r.x + r.w) * CASE + '" y2="' + (r.y + c + f / 2) * CASE + '"/>';
      return '<line x1="' + r.x * CASE + '" y1="' + (r.y + c - f / 2) * CASE + '" x2="' + r.x * CASE + '" y2="' + (r.y + c + f / 2) * CASE + '"/>';
    };
    const rects = pieces.map(pc => {
      const r = pc.plan, sol = SOLS[pc.type] || SOLS.salon;
      return '<g class="ed-piece" data-pid="' + pc.id + '"><rect class="corps" x="' + r.x * CASE + '" y="' + r.y * CASE + '" width="' + r.w * CASE + '" height="' + r.h * CASE + '" fill="' + sol.f + '" fill-opacity=".85" stroke="#5B4A33" stroke-width="2.5" rx="2"/>' +
        '<g stroke="#5FB3CB" stroke-width="5" stroke-linecap="round">' + fen(pc) + '</g>' +
        '<text x="' + (r.x + r.w / 2) * CASE + '" y="' + ((r.y + r.h / 2) * CASE + 4) + '" text-anchor="middle" font-size="12" font-weight="600" fill="#26382E" pointer-events="none">' + esc(pc.nom) + '</text>' +
        '<text x="' + (r.x + r.w / 2) * CASE + '" y="' + ((r.y + r.h / 2) * CASE + 19) + '" text-anchor="middle" font-size="10" fill="#5B4A33" pointer-events="none">' + r.w + ' × ' + r.h + '</text>' +
        '<circle class="poignee" cx="' + (r.x + r.w) * CASE + '" cy="' + (r.y + r.h) * CASE + '" r="11" fill="#2F5A43" stroke="#FFFDF6" stroke-width="2.5"/></g>';
    }).join('');
    return '<div class="editeur-plan"><svg viewBox="-8 -8 ' + (largeur * CASE + 16) + ' ' + (hauteur * CASE + 16) + '" style="width:' + (largeur * CASE + 16) + 'px;max-width:none"><g stroke="#E3DCC8" stroke-width="1">' + g + '</g>' + rects + '</svg></div>';
  }

  function animerEditeur(root, apres) {
    const s = root.querySelector('.editeur-plan svg'); if (!s) return;
    const coord = ev => { const q = s.createSVGPoint(); q.x = ev.clientX; q.y = ev.clientY; return q.matrixTransform(s.getScreenCTM().inverse()); };
    s.querySelectorAll('.ed-piece').forEach(g => {
      const pc = piece(g.dataset.pid);
      const debut = (ev, mode) => {
        ev.preventDefault(); ev.stopPropagation();
        const c = coord(ev), r0 = Object.assign({}, pc.plan);
        const cible = ev.currentTarget; cible.setPointerCapture(ev.pointerId);
        const corps = g.querySelector('.corps'), poignee = g.querySelector('.poignee');
        let r = r0;
        const bouge = e => {
          const d = coord(e), dx = Math.round((d.x - c.x) / CASE), dy = Math.round((d.y - c.y) / CASE);
          r = mode === 'deplacer' ? { x: Math.max(0, r0.x + dx), y: Math.max(0, r0.y + dy), w: r0.w, h: r0.h } : { x: r0.x, y: r0.y, w: Math.max(2, Math.min(12, r0.w + dx)), h: Math.max(2, Math.min(12, r0.h + dy)) };
          const conflit = E.pieces.some(o => o !== pc && o.plan && chevauche(o.plan, r));
          corps.setAttribute('x', r.x * CASE); corps.setAttribute('y', r.y * CASE); corps.setAttribute('width', r.w * CASE); corps.setAttribute('height', r.h * CASE);
          corps.setAttribute('stroke', conflit ? '#C96D5B' : '#5B4A33');
          poignee.setAttribute('cx', (r.x + r.w) * CASE); poignee.setAttribute('cy', (r.y + r.h) * CASE);
          g.querySelectorAll('text, line').forEach(t => t.style.opacity = '.25');
        };
        const fin = () => {
          cible.removeEventListener('pointermove', bouge); cible.removeEventListener('pointerup', fin); cible.removeEventListener('pointercancel', fin);
          if (E.pieces.some(o => o !== pc && o.plan && chevauche(o.plan, r))) toast('Les pièces ne peuvent pas se chevaucher');
          else { pc.plan = r; sauver(); }
          apres();
        };
        cible.addEventListener('pointermove', bouge); cible.addEventListener('pointerup', fin); cible.addEventListener('pointercancel', fin);
      };
      g.querySelector('.corps').addEventListener('pointerdown', ev => debut(ev, 'deplacer'));
      g.querySelector('.poignee').addEventListener('pointerdown', ev => debut(ev, 'taille'));
    });
  }

  return { placerAuto, svg, animer, editeur, animerEditeur, zonesIso, repere, versPlan, P };
})();
