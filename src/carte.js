// La carte d'un monde (ADR-016, tour 72) : un grand enclos peint, vingt parcs, un par grille du monde.
// Quand une grille est finie, ses pandas (peints) rentrent dans leur parc et la barrière se ferme ; tous les parcs
// remplis, les animaux dessinent la tête de l'animal du monde. Les places sont calculées une fois pour toutes
// (window.CARTES, écrit par factory/direction-artistique/tour72-carte/donnees_carte.py).
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  let carte = null, opts = null, imgs = [];

  function construire(c) {
    const couche = $('carteAnimaux'); couche.replaceChildren();
    imgs = c.animaux.map(([x, y, parc, s, f]) => {
      const im = document.createElement('img');
      im.src = c.sprite + String(s).padStart(2, '0') + '.webp'; im.alt = ''; im.draggable = false;
      im.style.left = x * 100 + '%'; im.style.top = y * 100 + '%'; im.style.zIndex = Math.round(y * 1000);
      im.style.setProperty('--k', c.larg[s] / 143); im.style.setProperty('--f', f); im.hidden = true; im.dataset.parc = parc;
      couche.append(im); return im;
    });
  }

  // Le fond couvre l'écran ; le pré prend presque toute la largeur (90 %), sous le titre, sans dépasser 74 % de la hauteur.
  function caler() {
    if (!carte || $('carte').hidden) return;
    const c = carte, FW = innerWidth, FH = innerHeight, pw = (c.pre[2] - c.pre[0]) * c.w, ph = (c.pre[3] - c.pre[1]) * c.h;
    // Sous le pré, la place de la barrière peinte et de sa porte (7 % de la hauteur).
    const haut = $('carteTitre').getBoundingClientRect().bottom + 10, place = FH - haut - Math.max(12, FH * .07);
    let k = Math.min(FW * .92 / pw, place / ph);
    k = Math.max(k, FH / c.h, FW / c.w);
    const iw = c.w * k, ih = c.h * k;
    let L = FW / 2 - (c.pre[0] + c.pre[2]) / 2 * iw, T = haut - c.pre[1] * ih;
    L = Math.min(0, Math.max(FW - iw, L)); T = Math.min(0, Math.max(FH - ih, T));
    const fond = $('carte').style;
    fond.backgroundImage = `url('${c.fond}')`; fond.backgroundSize = `${iw}px ${ih}px`; fond.backgroundPosition = `${L}px ${T}px`;
    const parc = $('carteParc');
    Object.assign(parc.style, { left: L + c.pre[0] * iw + 'px', top: T + c.pre[1] * ih + 'px', width: pw * k + 'px', height: ph * k + 'px' });
    parc.style.setProperty('--t', Math.max(8, pw * k * c.pas * 1.45) + 'px');
    // Le petit berger fait signe à côté du pré, seulement s'il y a la place (tablette, paysage) : jamais sur les parcs.
    const b = $('carteBerger'), bh = Math.min(FH * .3, 240), bw = bh * .53, libre = L + c.pre[0] * iw;
    b.hidden = libre < bw + 16;
    if (!b.hidden) Object.assign(b.style, { height: bh + 'px', left: Math.max(8, (libre - bw) / 2) + 'px', top: Math.min(FH - bh - 10, T + c.pre[3] * ih - bh) + 'px' });
    dessiner();
  }

  // Les barrières des parcs (le tour du pré est peint) : fermées autour d'un parc fini, porte ouverte sinon ;
  // sur un parc pas fini, le numéro de sa grille (un bouton, s'il est ouvert).
  function dessiner() {
    const c = carte, parc = $('carteParc'), Wp = parc.clientWidth, Hp = parc.clientHeight, e = Math.max(3, Wp * .014);
    const fini = p => opts.faits.has(c.ordre.indexOf(p));
    let out = '';
    const postes = {};
    const trait = (x1, y1, x2, y2, ouvert) => {
      if (ouvert) { out += `<path class="ouvert" stroke-width="${e * .35}" d="M${x1} ${y1}L${x2} ${y2}"/>`; return; }
      const h = y1 === y2, d = h ? `M${x1} ${y1 - e * .3}H${x2}M${x1} ${y1 + e * .3}H${x2}` : `M${x1} ${y1}V${y2}`;
      out += `<path class="lisse-dessous" stroke-width="${e * (h ? .46 : .34)}" transform="translate(${h ? 0 : e * .07} ${h ? e * .14 : 0})" d="${d}"/>`;
      out += `<path class="lisse" stroke-width="${e * (h ? .38 : .26)}" d="${d}"/>`;
      postes[x1 + ',' + y1] = [x1, y1]; postes[x2 + ',' + y2] = [x2, y2];
    };
    const boutons = $('carteBoutons'); boutons.replaceChildren();
    for (let cy = 0; cy < c.rows; cy++) for (let cx = 0; cx < c.cols; cx++) {
      const p = cy * c.cols + cx, ok = fini(p), k = c.ordre.indexOf(p);
      const x1 = c.xs[cx] * Wp, x2 = c.xs[cx + 1] * Wp, y1 = c.ys[cy] * Hp, y2 = c.ys[cy + 1] * Hp;
      if (cy > 0) trait(x1, y1, x2, y1, !(ok || fini(p - c.cols)));
      if (cx > 0) trait(x1, y1, x1, y2, !(ok || fini(p - 1)));
      const b = document.createElement('button'), id = opts.premier + k;
      b.type = 'button'; b.className = 'carte-parc' + (ok ? ' fait' : '') + (k === opts.courant ? ' courant' : '');
      Object.assign(b.style, { left: x1 + 'px', top: y1 + 'px', width: x2 - x1 + 'px', height: y2 - y1 + 'px' });
      b.disabled = k > opts.courant; b.setAttribute('aria-label', `${opts.mot} ${id}${ok ? ' ✓' : ''}`);
      if (!ok) b.innerHTML = `<span class="pastille">${id}</span>`;
      b.onclick = () => opts.jouer(id);
      boutons.append(b);
    }
    Object.values(postes).forEach(([x, y]) => {
      out += `<rect class="poteau" x="${x - e * .55}" y="${y - e * .6}" width="${e * 1.1}" height="${e * 1.1}" rx="${e * .3}"/>`;
      out += `<rect class="poteau-dessus" x="${x - e * .35}" y="${y - e * .45}" width="${e * .7}" height="${e * .45}" rx="${e * .2}"/>`;
    });
    const svg = $('carteBarrieres'); svg.setAttribute('viewBox', `0 0 ${Wp} ${Hp}`); svg.innerHTML = out;
  }

  function montrer() {
    const c = carte, nouveau = opts.nouveau >= 0 ? c.ordre[opts.nouveau] : -1, calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
    imgs.forEach(im => {
      const p = +im.dataset.parc, k = c.ordre.indexOf(p);
      im.hidden = !opts.faits.has(k);
      im.classList.remove('arrive');
      if (p === nouveau && !calme) { void im.offsetWidth; im.style.animationDelay = Math.round(250 + Math.random() * 500) + 'ms'; im.classList.add('arrive'); }
    });
  }

  window.EnclosCarte = {
    // Un monde a-t-il sa carte peinte ?
    a: monde => !!(window.CARTES && window.CARTES[monde]),
    // opts : monde, titre, mot (« Niveau »), premier (numéro de sa 1re grille), faits (Set des rangs 0 à 19 finis),
    // courant (rang de la grille ouverte), nouveau (rang qui vient d'être fini, -1 sinon), jouer(id).
    ouvrir(o) {
      opts = o;
      if (carte !== window.CARTES[o.monde]) { carte = window.CARTES[o.monde]; construire(carte); }
      $('carteTitre').textContent = o.titre; $('carte').hidden = false; document.body.classList.add('sur-carte');
      caler(); montrer();
    },
    fermer() { $('carte').hidden = true; document.body.classList.remove('sur-carte'); },
    caler,
  };
  addEventListener('resize', () => requestAnimationFrame(caler));
})();
