// L'aide : ce qu'il faut faire maintenant, dit très simplement et montré sur la grille.
// Elle raisonne seulement sur ce que voit le joueur : ses animaux, les croix automatiques (les cases qu'un
// animal posé interdit) et ses propres croix. Elle ne se sert jamais de la solution : ni pour dire qu'une
// croix ou un animal est faux, ni pour choisir quoi proposer. Sinon, poser des têtes partout puis demander
// l'aide suffirait à gagner.
(function (root) {
  'use strict';

  function grille(level) {
    const n = level.size, groupes = [];
    for (let r = 0; r < n; r++) groupes.push({ kind: 'row', index: r, cells: Array.from({ length: n }, (_, c) => r * n + c) });
    for (let c = 0; c < n; c++) groupes.push({ kind: 'column', index: c, cells: Array.from({ length: n }, (_, r) => r * n + c) });
    for (let z = 0; z < n; z++) groupes.push({ kind: 'region', index: z, cells: level.regions.flatMap((zone, i) => zone === z ? [i] : []) });
    return { n, groupes };
  }
  const nomGroupe = groupe => ({ kind: groupe.kind, index: groupe.index });
  // Ce que deux cases partagent : elles se touchent, ou la même ligne, colonne, enclos.
  function lien(level, a, b) {
    const n = level.size, ar = Math.floor(a / n), ac = a % n, br = Math.floor(b / n), bc = b % n;
    if (a === b) return null;
    if (Math.abs(ar - br) <= 1 && Math.abs(ac - bc) <= 1) return 'touch';
    if (ar === br) return 'row';
    if (ac === bc) return 'column';
    if (level.regions[a] === level.regions[b]) return 'region';
    return null;
  }
  const animauxDe = marks => marks.flatMap((m, i) => m === 1 ? [i] : []);
  // Les cases qu'un animal posé interdit : elles portent une croix automatique.
  function interdites(level, marks) {
    const animaux = animauxDe(marks);
    return marks.map((m, i) => m !== 1 && animaux.some(a => lien(level, a, i)));
  }
  // Ce que voit le joueur : 1 animal, 2 croix (la sienne ou l'automatique), 0 libre.
  function vue(level, marks) {
    const ex = interdites(level, marks);
    return marks.map((m, i) => m === 1 ? 1 : m === 2 || ex[i] ? 2 : 0);
  }
  const libres = (groupe, k) => groupe.cells.filter(i => k[i] === 0);
  const aUnAnimal = (groupe, k) => groupe.cells.some(i => k[i] === 1);

  // Une ligne, une colonne ou un enclos sans animal où il ne reste qu'une place : y poser l'animal.
  function seule(level, k, g) {
    for (const groupe of g.groupes) {
      if (aUnAnimal(groupe, k)) continue;
      const places = libres(groupe, k);
      if (places.length === 1) return { type: 'seule', groupe: nomGroupe(groupe), zone: groupe.cells, cibles: places, action: 'animal' };
    }
    return null;
  }
  // Où que soit l'animal d'un groupe, il interdit ces cases-là. Une étape par raison, pour qu'une phrase suffise :
  // toutes ses places sont sur une ligne (une colonne, dans un enclos), ou elles touchent toutes ces cases.
  const ORDRE_RAISONS = ['memeLigne', 'memeColonne', 'memeEnclos', 'touche', 'mixte'];
  function blocages(level, k, g, marks = null) {
    const n = level.size, trouves = [];
    for (const groupe of g.groupes) {
      if (aUnAnimal(groupe, k)) continue;
      const places = libres(groupe, k);
      if (places.length < 2) continue;
      const cibles = k.flatMap((m, i) => m === 0 && !(marks && marks[i] === 2) && !groupe.cells.includes(i) && places.every(p => lien(level, p, i)) ? [i] : []);
      if (!cibles.length) continue;
      const tous = (f, i) => places.every(p => f(p) === f(i));
      const ligne = i => Math.floor(i / n), colonne = i => i % n, enclos = i => level.regions[i];
      const parRaison = {};
      for (const c of cibles) {
        const raison = groupe.kind !== 'row' && tous(ligne, c) ? 'memeLigne'
          : groupe.kind !== 'column' && tous(colonne, c) ? 'memeColonne'
          : groupe.kind !== 'region' && tous(enclos, c) ? 'memeEnclos'
          : places.every(p => lien(level, p, c) === 'touch') ? 'touche' : 'mixte';
        (parRaison[raison] = parRaison[raison] || []).push(c);
      }
      for (const raison of ORDRE_RAISONS) if (parRaison[raison]) {
        const pas = { type: 'bloque', groupe: nomGroupe(groupe), raison, places, zone: [...groupe.cells, ...parRaison[raison]], cibles: parRaison[raison], action: 'croix' };
        if (raison === 'memeEnclos') pas.enclos = level.regions[places[0]];
        trouves.push(pas);
      }
    }
    trouves.sort((a, b) => a.places.length - b.places.length || ORDRE_RAISONS.indexOf(a.raison) - ORDRE_RAISONS.indexOf(b.raison) || b.cibles.length - a.cibles.length);
    return trouves;
  }
  const bloque = (level, k, g, marks = null) => blocages(level, k, g, marks)[0] || null;
  // Ce qu'on déduit sans hypothèse à partir d'une grille vue : croix automatiques, blocages, et (si permis) places seules.
  // Rend la grille déduite, et le groupe vidé s'il y en a un.
  function propager(level, k, g, { placer = true, limite = 200 } = {}) {
    k = [...k];
    let etapes = 0;
    while (etapes < limite) {
      for (let a = 0; a < k.length; a++) if (k[a] === 1) for (let i = 0; i < k.length; i++) if (k[i] === 0 && lien(level, a, i)) k[i] = 2;
      const vide = g.groupes.find(groupe => !aUnAnimal(groupe, k) && !libres(groupe, k).length);
      if (vide) return { vide, etapes, k };
      const s = placer && g.groupes.find(groupe => !aUnAnimal(groupe, k) && libres(groupe, k).length === 1);
      if (s) { k[libres(s, k)[0]] = 1; etapes++; continue; }
      const b = bloque(level, k, g);
      if (b) { b.cibles.forEach(i => { k[i] = 2; }); etapes++; continue; }
      return { vide: null, etapes, k };
    }
    return { vide: null, etapes, k };
  }
  // Une hypothèse : un animal ici ne laisserait plus aucune case libre dans un groupe.
  function hypothese(level, k, g, marks = null) {
    let meilleur = null;
    for (let cell = 0; cell < k.length; cell++) {
      if (k[cell] !== 0 || marks && marks[cell] === 2) continue;
      const t = [...k]; t[cell] = 1;
      const r = propager(level, t, g);
      if (r.vide && (!meilleur || r.etapes < meilleur.etapes)) meilleur = { cell, ...r };
    }
    if (!meilleur) return null;
    return { type: 'hypothese', source: meilleur.cell, groupe: nomGroupe(meilleur.vide), profondeur: meilleur.etapes, zone: [meilleur.cell, ...meilleur.vide.cells], cibles: [meilleur.cell], action: 'croix' };
  }

  // Les croix justifiées : ce que les animaux posés imposent, par leurs croix automatiques, les blocages et les
  // hypothèses, sans poser d'animal. Gardé en mémoire pour la dernière grille (calcul appelé à chaque geste).
  // Deux mesures : « directes » (croix automatiques et blocages simples), pour dire au joueur ce dont il ne pouvait pas
  // être sûr en regardant sa grille ; « avec hypothèses », pour ce que l'aide elle-même s'autorise à proposer.
  const memoire = {};
  function justifiees(level, marks, g, { hypotheses = true } = {}) {
    const animaux = marks.map(m => m === 1 ? 1 : 0), cle = level.id + ':' + hypotheses + ':' + animaux.join('');
    if (memoire.cle === cle) return memoire.k;
    let k = propager(level, vue(level, animaux), g, { placer: false }).k;
    for (let tour = 0; hypotheses && tour < 100; tour++) {
      const h = hypothese(level, k, g);
      if (!h) break;
      k[h.source] = 2;
      k = propager(level, k, g, { placer: false }).k;
    }
    memoire.cle = cle; memoire.k = k;
    return k;
  }
  // Bloqué : un groupe sans animal où chaque case est barrée (par le joueur ou automatiquement).
  // On montre ce dont le joueur ne pouvait pas être sûr, sans jamais regarder la solution.
  // « ordre » donne l'ordre où les animaux ont été posés. Un animal est sûr quand les animaux sûrs posés avant lui
  // suffisent à l'imposer. On remonte de ce qui barre le groupe jusqu'à la première chose pas sûre :
  //  1. ses croix de ce groupe que rien ne justifie (ni un animal posé, ni un blocage tiré des animaux posés) ;
  //  2. sinon, des croix que rien ne justifiait et qui ont fait poser un animal : ces croix ;
  //  3. sinon, le premier animal posé sans certitude, et tous les animaux pas sûrs posés après lui
  //     (ils en découlent : à partir de là, rien n'était sûr).
  function impasse(level, marks, ordre = []) {
    const g = grille(level), k = vue(level, marks), animaux = animauxDe(marks);
    const rang = a => ordre.indexOf(a);
    const parOrdre = [...animaux].sort((a, b) => rang(a) - rang(b) || a - b);
    const surs = new Set();
    for (const a of parOrdre) {
      const base0 = marks.map((m, i) => surs.has(i) ? 1 : 0);
      if (propager(level, vue(level, base0), g).k[a] === 1) surs.add(a);
    }
    const avant = a => marks.map((m, i) => m === 1 && i !== a && (rang(i) < rang(a) || rang(i) === rang(a) && i < a) ? 1 : 0);
    const justif = justifiees(level, marks, g, { hypotheses: false });
    const forcePar = a => {
      const sans = vue(level, marks.map((m, i) => m === 2 ? 2 : avant(a)[i]));
      return g.groupes.filter(groupe => groupe.cells.includes(a) && libres(groupe, sans).length === 1);
    };
    for (const groupe of g.groupes) {
      if (aUnAnimal(groupe, k) || libres(groupe, k).length) continue;
      const base = { type: 'impasse', groupe: nomGroupe(groupe), zone: [...groupe.cells] };
      const auto = interdites(level, marks);
      const croix = groupe.cells.filter(i => marks[i] === 2 && justif[i] !== 2 && !auto[i]);
      if (croix.length) return { ...base, cause: 'croix', cibles: croix, action: 'effacer' };
      const genants = animaux.filter(a => groupe.cells.some(i => lien(level, a, i)));
      const vus = new Set(), aRemonter = genants.filter(a => !surs.has(a)), racines = [];
      while (aRemonter.length) {
        const a = aRemonter.shift();
        if (vus.has(a)) continue;
        vus.add(a);
        const forces = forcePar(a);
        if (!forces.length) { racines.push(a); continue; }
        for (const amont of forces) {
          const enAmont = amont.cells.filter(i => marks[i] === 2 && justif[i] !== 2);
          if (enAmont.length) return { ...base, zone: [...groupe.cells, a, ...enAmont], cause: 'croixAmont', source: a, cibles: enAmont, action: 'effacer' };
          animaux.filter(b => !surs.has(b) && avant(a)[b] === 1 && amont.cells.some(i => i !== a && lien(level, b, i))).forEach(b => aRemonter.push(b));
        }
      }
      racines.sort((a, b) => rang(a) - rang(b) || a - b);
      const premiere = racines[0];
      const cibles = premiere === undefined ? genants : parOrdre.filter(a => !surs.has(a) && (a === premiere || rang(a) > rang(premiere)));
      return { ...base, zone: [...groupe.cells, ...cibles], cause: 'animal', cibles, action: 'retirer' };
    }
    return null;
  }

  // Ce qu'il faut faire maintenant, vu par le joueur. null quand la grille est finie (un animal dans chaque groupe).
  // L'aide ne s'appuie que sur ce qui est sûr : les animaux posés et ce qu'ils imposent. Les croix que le joueur a
  // posées sans que rien ne les justifie ne lui servent pas ; si l'une d'elles barre la place à donner, on dit de l'effacer.
  function etape(level, marks, ordre = []) {
    const g = grille(level), k = vue(level, marks);
    if (g.groupes.every(groupe => aUnAnimal(groupe, k))) return null;
    const bloqueJoueur = impasse(level, marks, ordre);
    if (bloqueJoueur) return bloqueJoueur;
    const justif = justifiees(level, marks, g);
    const sure = vue(level, marks.map((m, i) => m === 1 ? 1 : m === 2 && justif[i] === 2 ? 2 : 0));
    const place = seule(level, sure, g);
    if (place && marks[place.cibles[0]] === 2) return { type: 'doute', cause: 'croix', groupe: place.groupe, zone: place.zone, cibles: place.cibles, action: 'effacer' };
    return place || bloque(level, sure, g, marks) || hypothese(level, sure, g, marks) || { type: 'aucune', zone: [], cibles: [], action: null };
  }
  // Ce que l'étape attend sur chaque case pour être faite.
  const attendu = pas => pas.action === 'animal' ? 1 : pas.action === 'croix' ? 2 : 0;
  // Fait l'étape comme le ferait le joueur (pour les tests). « Retirer un de ces animaux » : le premier.
  function appliquer(marks, pas) {
    const m = [...marks];
    for (const i of (pas.action === 'retirerUn' ? pas.cibles.slice(0, 1) : pas.cibles)) m[i] = attendu(pas);
    return m;
  }
  // L'étape est-elle faite ? Une croix automatique compte comme une croix.
  function faite(level, marks, pas) {
    const k = vue(level, marks);
    const ok = i => pas.action === 'croix' ? k[i] === 2 : pas.action === 'animal' ? marks[i] === 1 : marks[i] === 0;
    return pas.action === 'retirerUn' ? pas.cibles.some(ok) : pas.cibles.every(ok);
  }

  const api = { etape, impasse, interdites, lien, appliquer, attendu, faite };
  if (typeof module !== 'undefined') module.exports = api;
  else root.EnclosAide = api;
})(typeof window !== 'undefined' ? window : globalThis);
