// L'histoire en grandes images (plan-suite, section 2 ; tour 75), comme Le Chemin du Roi : une grande image peinte,
// une ou deux phrases dessous, qui parle (le petit berger, la grand-mère panda), « Passer » et la flèche pour la suite.
// La phrase n'est lue à voix haute que si l'enfant appuie dessus (réglage « voix » de Ludiworld).
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const QUI = {
    berger: { fr: 'Le petit berger', en: 'The little shepherd', visage: 'assets/recit/visage-berger.webp' },
    mamie: { fr: 'Grand-mère Panda', en: 'Grandma Panda', visage: 'assets/recit/mamie-panda.webp' },
    papi: { fr: 'Grand-père Luciole', en: 'Grandpa Firefly', visage: 'assets/recit/papi-luciole.webp' },
    chouette: { fr: 'Maman Chouette', en: 'Mother Owl', visage: 'assets/recit/maman-chouette.webp' },
    brebis: { fr: 'Maman Brebis', en: 'Mother Ewe', visage: 'assets/recit/maman-brebis.webp' },
    matou: { fr: 'Le vieux Matou', en: 'Old Tomcat', visage: 'assets/recit/vieux-matou.webp' },
  };
  const HISTOIRES = {
    intro: [
      // La petite vidéo (tour 78) : la ferme calme, les barrières qui s'ouvrent ; elle finit sur l'image qui suit.
      { video: 'assets/cine/intro.mp4', image: 'assets/recit/histoire-1.webp' },
      { image: 'assets/recit/histoire-1.webp', fr: 'Oh non ! Les barrières de la petite ferme se sont ouvertes. Tous les animaux se sont échappés !', en: 'Oh no! The gates of the little farm came open. All the animals ran away!' },
      { image: 'assets/recit/histoire-2.webp', qui: 'berger', fr: 'Ils sont partis dans les cinq mondes. Tu m’aides à ramener chacun dans son enclos ?', en: 'They ran off into the five worlds. Will you help me bring each one back to its enclosure?' },
    ],
    // Les quatre autres mondes (tour 79) : l'arrivée (une page pour les lucioles, qui suivent l'intro), puis le merci.
    'arrivee-lucioles': [
      { image: 'assets/recit/lucioles-arrivee.webp', qui: 'berger', fr: 'Les lucioles se sont cachées dans le bois. Trouvons une place pour chacune !', en: 'The fireflies hid in the woods. Let’s find a place for each one!' },
    ],
    'merci-lucioles': [
      { image: 'assets/recit/lucioles-merci.webp', fr: 'Toutes les lucioles sont rentrées dans leur enclos !', en: 'All the fireflies are back in their enclosure!' },
      { image: 'assets/recit/lucioles-merci.webp', qui: 'papi', fr: 'Merci, petit berger ! Voici une lanterne, pour éclairer ta ferme.', en: 'Thank you, little shepherd! Here is a lantern to light up your farm.' },
    ],
    'arrivee-hiboux': [
      { image: 'assets/recit/hiboux-arrivee.webp', fr: 'Les hiboux se sont envolés sur les îles de nuages. Il y en a partout !', en: 'The owls flew off to the cloud islands. They are everywhere!' },
      { image: 'assets/recit/hiboux-arrivee.webp', qui: 'berger', fr: 'Trouvons une place pour chaque hibou. Chaque grille finie en ramène dans le grand enclos.', en: 'Let’s find a place for every owl. Each puzzle you finish brings some back to the big enclosure.' },
    ],
    'merci-hiboux': [
      { image: 'assets/recit/hiboux-merci.webp', fr: 'Tous les hiboux sont rentrés dans leur enclos !', en: 'All the owls are back in their enclosure!' },
      { image: 'assets/recit/hiboux-merci.webp', qui: 'chouette', fr: 'Merci, petit berger ! Voici un nichoir, pour ta ferme.', en: 'Thank you, little shepherd! Here is a birdhouse for your farm.' },
    ],
    'arrivee-moutons': [
      { image: 'assets/recit/moutons-arrivee.webp', fr: 'Les moutons se sont dispersés dans la prairie. Il y en a partout !', en: 'The sheep wandered all over the meadow. They are everywhere!' },
      { image: 'assets/recit/moutons-arrivee.webp', qui: 'berger', fr: 'Trouvons une place pour chaque mouton. Chaque grille finie en ramène dans le grand enclos.', en: 'Let’s find a place for every sheep. Each puzzle you finish brings some back to the big enclosure.' },
    ],
    'merci-moutons': [
      { image: 'assets/recit/moutons-merci.webp', fr: 'Tous les moutons sont rentrés dans leur enclos !', en: 'All the sheep are back in their enclosure!' },
      { image: 'assets/recit/moutons-merci.webp', qui: 'brebis', fr: 'Merci, petit berger ! Voici un petit moulin, pour ta ferme.', en: 'Thank you, little shepherd! Here is a little windmill for your farm.' },
    ],
    'arrivee-chats': [
      { image: 'assets/recit/chats-arrivee.webp', fr: 'Les chats se sont cachés dans le jardin. Il y en a partout !', en: 'The cats hid in the garden. They are everywhere!' },
      { image: 'assets/recit/chats-arrivee.webp', qui: 'berger', fr: 'Trouvons une place pour chaque chat. Chaque grille finie en ramène dans le grand enclos.', en: 'Let’s find a place for every cat. Each puzzle you finish brings some back to the big enclosure.' },
    ],
    'merci-chats': [
      { image: 'assets/recit/chats-merci.webp', fr: 'Tous les chats sont rentrés dans leur enclos !', en: 'All the cats are back in their enclosure!' },
      { image: 'assets/recit/chats-merci.webp', qui: 'matou', fr: 'Merci, petit berger ! Voici un panier tout doux, pour ta ferme.', en: 'Thank you, little shepherd! Here is a soft basket for your farm.' },
    ],
    'arrivee-pandas': [
      { image: 'assets/recit/pandas-arrivee.webp', fr: 'Les pandas se sont sauvés dans la vallée des bambous. Il y en a partout !', en: 'The pandas ran off into the bamboo valley. They are everywhere!' },
      { image: 'assets/recit/pandas-arrivee.webp', qui: 'berger', fr: 'Trouvons une place pour chaque panda. Chaque grille finie en ramène dans le grand enclos.', en: 'Let’s find a place for every panda. Each puzzle you finish brings some back to the big enclosure.' },
    ],
    'merci-pandas': [
      { image: 'assets/recit/pandas-merci.webp', fr: 'Tous les pandas sont rentrés dans leur enclos !', en: 'All the pandas are back in their enclosure!' },
      { image: 'assets/recit/pandas-merci.webp', qui: 'mamie', fr: 'Merci, petit berger ! Voici une mangeoire en bambou, pour ta ferme.', en: 'Thank you, little shepherd! Here is a bamboo feeder for your farm.' },
    ],
  };
  let fini = null;

  function arreterFilm() {
    const v = $('recit').querySelector('video'); if (v) { v.onended = v.onerror = null; v.pause(); v.remove(); }
    delete $('recit').dataset.film;
  }

  function fermer() {
    const f = fini; fini = null; arreterFilm();
    $('recit').hidden = true; document.body.classList.remove('en-recit');
    try { speechSynthesis.cancel(); } catch { /* sans voix */ }
    if (f) f();
  }

  // nom : une clé de HISTOIRES ; o : lang, dire(texte), son(), puis(), film (on peut jouer une vidéo),
  // sonFilm (la vidéo a le son), change() (la page a changé). Renvoie false si l'histoire n'existe pas.
  // Une page vidéo est sautée sans film (mouvement réduit, hors ligne) ; si la vidéo ne se lit pas, on passe à la suite.
  function montrer(nom, o) {
    const pages = (HISTOIRES[nom] || null)?.filter(pg => !pg.video || o.film); if (!pages) return false;
    const box = $('recit'), img = box.querySelector('.recit-image'), leg = box.querySelector('.recit-legende');
    const quiBox = box.querySelector('.recit-qui'), p = box.querySelector('.recit-texte');
    let i = 0; fini = o.puis || null;
    box.dataset.histoire = nom;
    box.querySelector('.recit-passer').textContent = o.lang === 'fr' ? 'Passer' : 'Skip';
    box.querySelector('.recit-suite').setAttribute('aria-label', o.lang === 'fr' ? 'Suite' : 'Next');
    const page = () => {
      const pg = pages[i];
      arreterFilm();
      if (pg.video) {
        box.dataset.film = '1'; box.dataset.page = i;
        const v = document.createElement('video');
        v.className = 'recit-film'; v.playsInline = true; v.muted = !o.sonFilm; v.preload = 'auto'; v.src = pg.video;
        const fin = () => { if (v.isConnected) suite(); };
        v.onended = v.onerror = fin;
        img.dataset.src = ''; img.style.backgroundImage = ''; img.classList.remove('entre'); img.append(v);
        quiBox.innerHTML = ''; p.textContent = '';
        const lancer = v.play(); if (lancer?.catch) lancer.catch(() => { v.muted = true; v.play().catch(fin); });
        o.change?.(); return;
      }
      if (img.dataset.src !== pg.image) {
        img.dataset.src = pg.image; img.style.backgroundImage = `url('${pg.image}')`;
        img.classList.remove('entre'); void img.offsetWidth; img.classList.add('entre');
      }
      leg.classList.remove('arrive'); void leg.offsetWidth; leg.classList.add('arrive');
      leg.classList.toggle('parle', !!pg.qui);
      quiBox.innerHTML = pg.qui ? `<i class="recit-visage" style="background-image:url('${QUI[pg.qui].visage}')"></i><b>${QUI[pg.qui][o.lang]}</b>` : '';
      p.textContent = pg[o.lang] || pg.fr;
      box.dataset.page = i; o.change?.();
    };
    const suite = () => { i++; if (i >= pages.length) fermer(); else { o.son?.(); page(); } };
    box.querySelector('.recit-suite').onclick = e => { e.stopPropagation(); suite(); };
    box.querySelector('.recit-planche').onclick = suite;
    box.querySelector('.recit-passer').onclick = fermer;
    p.onclick = e => { e.stopPropagation(); o.dire?.(p.textContent); };
    box.hidden = false; document.body.classList.add('en-recit');
    page(); box.querySelector('.recit-suite').focus({ preventScroll: true });
    return true;
  }

  window.EnclosRecit = { montrer, fermer, a: nom => !!HISTOIRES[nom], ouvert: () => !$('recit').hidden, film: () => !$('recit').hidden && !!$('recit').dataset.film };
})();
