// La musique du jeu, et le contexte audio partagé avec les bruitages.
// Une musique par écran (maison : l'accueil, la carte et l'histoire ; pandas : la Vallée des Pandas ; bois : le monde 1 et l'entraînement ; prairie : les mondes 3 à 5).
// Elle tourne en boucle sans couture : les premières secondes du morceau se fondent dans sa fin.
// Elle démarre au premier geste (règle des navigateurs), s'arrête quand le jeu est caché ou en pause, et reprend après.
(function (root) {
  'use strict';
  const VOLUME = 0.5, FONDU = 1.5, RACCORD = 4;
  let ctx = null, voulue = null, active = true, enPause = false, courante = null;
  const octets = new Map(), tampons = new Map();
  const cache = () => !!root.document?.hidden;

  // Le contexte audio, créé au premier geste seulement : avant, le navigateur le garderait muet.
  function debloquer() {
    if (enPause) return;
    if (!ctx) {
      const A = root.AudioContext || root.webkitAudioContext;
      if (!A) return;
      try { ctx = new A(); } catch { return; }
    }
    if (ctx.state !== 'running' && !cache()) ctx.resume().then(maj, () => {});
    maj();
  }
  ['pointerdown', 'pointerup', 'touchend', 'keydown', 'click'].forEach(type => root.addEventListener?.(type, debloquer, true));

  function lire(nom) {
    if (!octets.has(nom)) octets.set(nom, fetch(`assets/musique/${nom}.mp3`).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .catch(() => { octets.delete(nom); return null; }));
    return octets.get(nom);
  }
  function charger(nom) {
    if (!tampons.has(nom)) tampons.set(nom, lire(nom).then(b => b && new Promise((ok, ko) => ctx.decodeAudioData(b.slice(0), ok, ko))).then(b => b && bouclable(b))
      .catch(() => { tampons.delete(nom); return null; }));
    return tampons.get(nom);
  }

  // Le morceau sans ses RACCORD premières secondes, et sa fin fondue avec elles : la boucle ne s'entend pas.
  function bouclable(buf) {
    const x = Math.min(Math.floor(RACCORD * buf.sampleRate), Math.floor(buf.length / 4));
    const n = buf.length - x, out = ctx.createBuffer(buf.numberOfChannels, n, buf.sampleRate);
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const src = buf.getChannelData(c), dst = out.getChannelData(c);
      dst.set(src.subarray(x));
      for (let i = 0; i < x; i++) {
        const t = i / x, k = n - x + i;
        dst[k] = src[x + k] * Math.cos(t * Math.PI / 2) + src[i] * Math.sin(t * Math.PI / 2);
      }
    }
    return out;
  }

  function eteindre(m) {
    if (!m) return;
    const t = ctx.currentTime;
    m.gain.gain.cancelScheduledValues(t);
    m.gain.gain.setValueAtTime(m.gain.gain.value, t);
    m.gain.gain.linearRampToValueAtTime(0, t + FONDU);
    setTimeout(() => { try { m.src.stop(); } catch { /* déjà arrêtée */ } }, FONDU * 1000 + 100);
    if (m.nom !== voulue) tampons.delete(m.nom); // un seul morceau décodé à la fois : la mémoire d'un téléphone est petite
  }

  function maj() {
    if (voulue) lire(voulue);
    if (!ctx) return;
    if (enPause || cache()) { if (ctx.state === 'running') ctx.suspend().catch(() => {}); }
    else if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (!active || !voulue || enPause) { eteindre(courante); courante = null; return; }
    if (courante?.nom === voulue) return;
    const nom = voulue;
    charger(nom).then(buf => {
      if (!buf || voulue !== nom || !active || enPause || courante?.nom === nom) return;
      eteindre(courante);
      const src = ctx.createBufferSource(), gain = ctx.createGain();
      src.buffer = buf; src.loop = true;
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(VOLUME, ctx.currentTime + FONDU);
      src.connect(gain).connect(ctx.destination);
      src.start();
      courante = { nom, src, gain };
    });
  }
  root.document?.addEventListener('visibilitychange', maj);

  root.EnclosMusique = {
    // Le morceau de l'écran : 'maison', 'bois' (l'entraînement) ou celui d'un monde ('lucioles', 'pandas', 'hiboux', 'moutons', 'chats').
    jouer(nom) { voulue = nom; maj(); },
    // Le réglage « musique » de Ludiworld.
    activer(oui) { active = !!oui; maj(); },
    // La pause de Ludiworld : plus rien ne sonne.
    pause() { enPause = true; maj(); },
    // Le contexte audio pour les bruitages, une fois débloqué par un geste.
    contexte() { if (ctx && ctx.state === 'suspended' && !enPause && !cache()) ctx.resume().catch(() => {}); return enPause ? null : ctx; }
  };
  // Pour les tests : ce qu'on entend en ce moment.
  root.__musique = () => ({ voulue, nom: courante?.nom ?? null, joue: !!courante && ctx?.state === 'running' && !cache() && !enPause, contexte: ctx?.state ?? null });
})(typeof window !== 'undefined' ? window : globalThis);
