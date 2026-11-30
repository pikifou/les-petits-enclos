(() => {
  'use strict';
  const $ = id => document.getElementById(id), S = EnclosState, Logic = PlacementLogic, Training = EnclosTraining;
  const worlds = [
    {id:'lucioles',bg:'lucioles',fr:'Le Bois des Lucioles',en:'Firefly Woods',
     plateau:{img:'plateau-lucioles',w:4034,h:3025,sol:[.3944,.2393,.6061,.4864],cadre:[.3826,.2195,.6177,.5101],fond:'#928556'}},
    {id:'pandas',bg:'bambou',fr:'La Vallée des Pandas',en:'Panda Valley',
     // Le plateau peint (tour 68) : taille de l'image, fond du plateau (sol) et plateau avec son rebord (cadre), en fractions.
     plateau:{img:'plateau-pandas',w:4047,h:3035,sol:[.3741,.2112,.6271,.5354],cadre:[.364,.1771,.6373,.5761],fond:'#966238'}},
    {id:'hiboux',bg:'nuages',fr:'Les Îles des Hiboux',en:'Owl Islands',
     plateau:{img:'plateau-hiboux',w:4027,h:3020,sol:[.3725,.241,.6273,.5675],cadre:[.3607,.213,.6364,.5975],fond:'#6f6a9c'}},
    {id:'moutons',bg:'prairie',fr:'La Prairie des Moutons',en:'Sheep Meadow',
     plateau:{img:'plateau-moutons',w:4034,h:3025,sol:[.3712,.2117,.629,.5265],cadre:[.3613,.1944,.637,.5483],fond:'#d9a56f'}},
    {id:'chats',bg:'jardin',fr:'Le Jardin des Chats',en:'Cat Garden',
     plateau:{img:'plateau-chats',w:4027,h:3020,sol:[.3817,.2576,.625,.547],cadre:[.3637,.2284,.6368,.5693],fond:'#b08a5c'}}
  ];
  const texts = {
    fr:{title:'Les Petits<br>Enclos',eyebrow:'Une aventure de logique',story:'Viens avec moi ! On traverse cinq mondes pour aider chaque animal à trouver sa place.',quiet:'100 énigmes, à ton rythme.',level:'Niveau',row:'1 par ligne',column:'1 par colonne',region:'1 par enclos',apart:'Sans se toucher, même par un coin.',gesture:'Appui : × · Double appui : animal · Glisse : ×',undo:'Annuler',reset:'Recommencer',hint:'Indice',mondes:'Mondes',keeper:'À chacun sa petite place.',ok:'D’accord',next:'Continuer',worlds:'Les cinq mondes',pause:'Petite pause',paused:'Ta grille est gardée.',start:'C’est parti !',resume:'Reprendre le niveau',solved:'enclos rangés',locked:'Termine le monde précédent',levels:'Niveaux',help:'Comment jouer',rules:['Un animal dans chaque ligne.','Un animal dans chaque colonne.','Un animal dans chaque enclos de couleur.','Deux animaux ne se touchent pas, même par un coin.'],controls:'Un appui marque une croix. Garde le doigt posé et glisse pour en tracer plusieurs. Un double appui pose automatiquement un animal disponible. Un autre double appui le retire. Appuie sur une croix pour l’effacer.',keyboard:'Au clavier : flèches pour se déplacer, Espace pour une croix, Entrée pour un animal.',hintNote:'L’indice donne une règle. À toi de trouver où elle s’applique. Tes croix sont des hypothèses : tu peux revenir dessus.',ruleTitle:'Une règle pour réfléchir',won:'Chacun a sa place !',winText:'Tous les animaux sont bien installés.',chapter:'Un nouveau monde t’attend !',finished:'Les cinq mondes sont rangés !',finishedText:'Tu as trouvé une place pour chacun. Tu peux revenir jouer dans tes mondes préférés.',allUsed:'Tous les animaux sont placés. Un double appui en retire un.',resetTitle:'Recommencer cette grille ?',resetText:'Les marques de cette grille seront effacées. Les enclos déjà terminés restent dans ton voyage.',confirm:'Oui, recommencer',saveError:'La sauvegarde est indisponible sur cet appareil.',musicOn:'Couper la musique',musicOff:'Remettre la musique',sfxOn:'Couper les bruitages',sfxOff:'Remettre les bruitages',map:'Choisir un monde',close:'Fermer',cell:'Ligne {r}, colonne {c}, enclos {z}',empty:'vide',cross:'croix',animal:'animal',lessons:{row:'Chaque ligne accueille un seul animal.',column:'Chaque colonne accueille un seul animal.',region:'Chaque enclos de couleur accueille un seul animal.',touch:'Deux animaux ne peuvent pas se toucher, même par un coin.',single:'Quand il ne reste qu’une place possible dans une ligne, une colonne ou un enclos, l’animal doit y aller.',blocked:'Une case peut être écartée si y poser un animal bloquerait toutes les places d’une ligne, d’une colonne ou d’un enclos.',hypothesis:'Si une hypothèse conduit, après plusieurs déductions, à bloquer toutes les places d’une ligne, d’une colonne ou d’un enclos, cette hypothèse peut être écartée.',possible:'Chaque ligne, chaque colonne et chaque enclos doivent garder au moins une place possible. Une croix peut parfois devoir être effacée.',won:'Chaque ligne, colonne et enclos accueille un animal, et aucun ne touche son voisin.',stuck:'Compare les places encore possibles dans les lignes, les colonnes et les enclos. Quand un groupe ne peut être rempli que dans une même ligne ou colonne, cela limite les autres groupes.'}},
    en:{title:'Little<br>Enclosures',eyebrow:'A logic adventure',story:'Come with me! Let’s travel through five worlds and help every animal find a place.',quiet:'100 puzzles, at your own pace.',level:'Level',row:'1 per row',column:'1 per column',region:'1 per enclosure',apart:'No touching, even at a corner.',gesture:'Tap: × · Double tap: animal · Drag: ×',undo:'Undo',reset:'Restart',hint:'Hint',mondes:'Worlds',keeper:'A little place for everyone.',ok:'Got it',next:'Continue',worlds:'The five worlds',pause:'A little break',paused:'Your puzzle is saved.',start:'Let’s go!',resume:'Resume level',solved:'puzzles completed',locked:'Finish the previous world',levels:'Levels',help:'How to play',rules:['One animal in every row.','One animal in every column.','One animal in every colored enclosure.','Animals cannot touch, even at a corner.'],controls:'Tap to mark a cross. Hold and drag to mark several. Double tap to automatically place an available animal. Double tap again to remove it. Tap a cross to erase it.',keyboard:'Keyboard: arrows to move, Space for a cross, Enter for an animal.',hintNote:'The hint gives a rule. Find where it applies. Your crosses are assumptions: you can change them.',ruleTitle:'A rule to think about',won:'Everyone has a place!',winText:'All the animals are settled in.',chapter:'A new world is waiting!',finished:'All five worlds are settled!',finishedText:'You found a place for everyone. You can play again in your favorite worlds.',allUsed:'All animals are placed. Double tap one to remove it.',resetTitle:'Restart this puzzle?',resetText:'This puzzle’s marks will be cleared. Completed puzzles stay in your journey.',confirm:'Yes, restart',saveError:'Saving is unavailable on this device.',musicOn:'Mute music',musicOff:'Turn music on',sfxOn:'Mute sound effects',sfxOff:'Turn sound effects on',map:'Choose a world',close:'Close',cell:'Row {r}, column {c}, enclosure {z}',empty:'empty',cross:'cross',animal:'animal',lessons:{row:'Every row has exactly one animal.',column:'Every column has exactly one animal.',region:'Every colored enclosure has exactly one animal.',touch:'Animals cannot touch, even at a corner.',single:'When only one possible place remains in a row, column or enclosure, its animal must go there.',blocked:'A square can be ruled out if placing an animal there would block every possible place in a row, column or enclosure.',hypothesis:'If an assumption leads, after several deductions, to blocking every place in a row, column or enclosure, that assumption can be ruled out.',possible:'Every row, column and enclosure must keep at least one possible place. Sometimes a cross needs to be erased.',won:'Every row, column and enclosure has one animal, and no animals touch.',stuck:'Compare the remaining places in rows, columns and enclosures. When a group can only be filled in one row or column, that limits the other groups.'}}
  };
  Object.assign(texts.fr, {
    gesture:'Double appui : animal · Un appui : × · Glisse : ×',
    controls:'Un appui marque ou efface une croix. Glisse pour en tracer plusieurs. Deux appuis rapides sur une case posent automatiquement un animal disponible. Deux nouveaux appuis le retirent.',
    errors:'erreurs',error:'erreur',stars:'étoiles',starTitle:'Tes étoiles',
    starRules:'3 étoiles : aucune erreur. 2 étoiles : une ou deux erreurs. 1 étoile : trois erreurs ou plus.',
    starNote:'Les croix sont tes notes et ne comptent pas comme des erreurs. Tu peux toujours terminer la grille. Reprendre commence un nouvel essai ; ton meilleur résultat est gardé.',
    placed:'Bien placé !',removed:'Animal retiré.',wrong:'Cette place ne convient pas. Essaie une autre case.',
    errorRow:'Il y a déjà un animal sur cette ligne.',errorColumn:'Il y a déjà un animal dans cette colonne.',errorRegion:'Il y a déjà un animal dans cet enclos.',errorTouch:'Ces animaux se toucheraient, même par un coin.',
    scoreSaved:'Meilleur résultat gardé',rulesIntro:'Chaque dessin montre une règle.',touchTitle:'Un peu d’espace',
    gestureTitle:'Les gestes',gestureShort:'Un appui',gestureHold:'Deux appuis',gestureDrag:'Glisse',gestureAnimal:'Animal',gestureCross:'Croix'
  });
  Object.assign(texts.fr, {
    errorTitle:'Regarde la règle',errorOK:'J’ai compris',
    training:'Entraînement',trainingIntro:'Regarde, puis essaie à ton tour',trainingResume:'Reprendre les petites missions',trainingReplay:'Refaire les petites missions',mission:'Mission',missionDone:'Mission réussie !',bravo:'Bravo !',nextMission:'Mission suivante',startAdventure:'Commencer l’aventure',yourTurn:'À toi',trainingFinished:'Tu connais les bases !',trainingFinishedText:'Les cinq mondes t’attendent.',
    watch:'Regarde',watchFirst:'Le geste se termine, puis tu pourras essayer.',playNow:'Essaie',notesHelp:'Marque les cases où un autre animal ne peut plus aller. Garde les autres libres.',reviewDemo:'Recommencer',followArrow:'Suis la flèche : cette fois, utilise la case montrée.',doubleTarget:'Fais deux appuis rapides sur la case de la flèche.',oneTarget:'Un seul appui sur la case de la flèche.',dragTarget:'Garde le doigt posé et glisse dans le sens de la flèche.',pressUndo:'La flèche montre le bouton Annuler. Appuie dessus.',tryRules:'Prends ton temps : utilise les règles que tu viens d’apprendre.',
    errorAllRules:'Un animal par ligne, par colonne et par enclos. Les animaux ne se touchent pas, même par un coin.',
    errorNoFinish:'Cette place empêcherait de ranger tous les animaux en respectant les règles.'
  });
  Object.assign(texts.en, {
    gesture:'Double tap: animal · Tap: × · Drag: ×',
    controls:'Tap to mark or erase a cross. Drag to mark several. Two quick taps on a square automatically place an available animal. Two more taps remove it.',
    errors:'mistakes',error:'mistake',stars:'stars',starTitle:'Your stars',
    starRules:'3 stars: no mistakes. 2 stars: one or two mistakes. 1 star: three or more mistakes.',
    starNote:'Crosses are your notes and do not count as mistakes. You can always finish the puzzle. Restart begins a new attempt; your best result is kept.',
    placed:'Nicely placed!',removed:'Animal removed.',wrong:'This place does not work. Try another square.',
    errorRow:'There is already an animal in this row.',errorColumn:'There is already an animal in this column.',errorRegion:'There is already an animal in this enclosure.',errorTouch:'These animals would touch, even at a corner.',
    scoreSaved:'Best result saved',rulesIntro:'Each drawing shows one rule.',touchTitle:'A little space',
    gestureTitle:'The gestures',gestureShort:'One tap',gestureHold:'Two taps',gestureDrag:'Drag',gestureAnimal:'Animal',gestureCross:'Cross'
  });
  Object.assign(texts.en, {
    errorTitle:'Look at the rule',errorOK:'I understand',
    training:'Practice',trainingIntro:'Watch, then try it yourself',trainingResume:'Resume the little missions',trainingReplay:'Replay the little missions',mission:'Mission',missionDone:'Mission complete!',bravo:'Well done!',nextMission:'Next mission',startAdventure:'Start the adventure',yourTurn:'Your turn',trainingFinished:'You know the basics!',trainingFinishedText:'The five worlds are waiting.',
    watch:'Watch',watchFirst:'The gesture will finish, then you can try.',playNow:'Try it',notesHelp:'Mark the squares where another animal cannot go. Leave the others free.',reviewDemo:'Restart',followArrow:'Follow the arrow: use the pointed square this time.',doubleTarget:'Tap the square under the arrow twice quickly.',oneTarget:'Tap the square under the arrow once.',dragTarget:'Keep your finger down and drag along the arrow.',pressUndo:'The arrow points to Undo. Press that button.',tryRules:'Take your time: use the rules you have just learned.',
    errorAllRules:'One animal per row, column and enclosure. Animals cannot touch, even at a corner.',
    errorNoFinish:'This place would stop you settling all the animals while following the rules.'
  });
  // L'histoire : les animaux se sont échappés, le berger les ramène ; la fin quand les cinq mondes sont rangés.
  Object.assign(texts.fr, {
    story:'Viens avec moi ! Les animaux se sont échappés. On traverse cinq mondes pour aider chacun à retrouver sa place.',
    intro1:'Oh non ! Les barrières se sont ouvertes : les animaux des cinq mondes se sont échappés !',intro2:'Aide le petit berger à ramener chaque animal dans son enclos.',introGo:'C’est parti !',
    end1:'Tous les animaux sont rentrés !',end2:'Dans les cinq mondes, chacun a retrouvé sa place. Merci de ton aide !',endTitle:'Fin',endGo:'Continuer',skip:'Passer',
    titrePhrase:'Les animaux se sont échappés ! Aide le petit berger à les ramener.',finiMark:'Fini',finiReplay:'Revoir la fin',complet:'{n} / 600 étoiles',storyReplay:'Revoir le début de l’histoire',lesMondes:'Les mondes',histoire:'L’histoire',accueil:'Accueil'
  });
  Object.assign(texts.en, {
    story:'Come with me! The animals ran away. Let’s travel through five worlds and help each one find its place again.',
    intro1:'Oh no! The gates came open: the animals of the five worlds ran away!',intro2:'Help the little shepherd bring every animal back to its enclosure.',introGo:'Let’s go!',
    end1:'All the animals are home!',end2:'In all five worlds, everyone has found their place again. Thank you for your help!',endTitle:'The End',endGo:'Continue',skip:'Skip',
    titrePhrase:'The animals ran away! Help the little shepherd bring them back.',finiMark:'Finished',finiReplay:'Watch the ending again',complet:'{n} / 600 stars',storyReplay:'Watch the start of the story again',lesMondes:'Worlds',histoire:'The story',accueil:'Home'
  });
  // L'aide : ce qu'il faut faire, dit très simplement, puis pourquoi, en citant la règle.
  const ANIMAUX = {
    fr:{lucioles:['une luciole','cette luciole','la luciole'],pandas:['un panda','ce panda','le panda'],hiboux:['un hibou','ce hibou','le hibou'],moutons:['un mouton','ce mouton','le mouton'],chats:['un chat','ce chat','le chat']},
    en:{lucioles:['a firefly','this firefly','the firefly'],pandas:['a panda','this panda','the panda'],hiboux:['an owl','this owl','the owl'],moutons:['a sheep','this sheep','the sheep'],chats:['a cat','this cat','the cat']}
  };
  // Le nom d'un enclos dit sa couleur, en plus de la zone qui s'éclaire sur la grille.
  const COULEURS = {fr:['jaune','vert','violet','orange','bleu','beige','rose','turquoise'],en:['yellow','green','purple','orange','blue','beige','pink','teal']};
  Object.assign(texts.fr, {aide:{
    faire:{
      seule:'Pose {un} ici.',
      bloque:{memeLigne:'Mets des croix sur le reste de cette ligne.',memeColonne:'Mets des croix sur le reste de cette colonne.',memeEnclos:'Mets des croix sur les autres cases de {enclos}.',touche:'Mets des croix sur ces cases.',mixte:'Mets des croix sur ces cases.'},
      hypothese:'Mets une croix ici.',
      impasse:{croix1:'Efface cette croix.',croix:'Efface ces {n} croix.',croixAmont1:'Efface cette croix.',croixAmont:'Efface ces {n} croix.',animal1:'Retire {ce}.',animal:'Retire ces {n} animaux.'},
      doute:{croix1:'Efface cette croix.'},
      aucune:'Cherche une ligne, une colonne ou un enclos où il reste peu de places.'
    },
    pourquoi:{
      seule:'C’est la seule case libre {du}, et il faut {un} par {par}.',
      bloque:{memeLigne:'Les cases libres {du} sont toutes sur cette ligne : {le} {du} sera sur cette ligne. Et il n’y a qu’{un} par ligne : le reste de la ligne reste vide.',memeColonne:'Les cases libres {du} sont toutes dans cette colonne : {le} {du} sera dans cette colonne. Et il n’y a qu’{un} par colonne : le reste de la colonne reste vide.',memeEnclos:'Les cases libres {du} sont toutes dans {enclos} : {le} {du} sera dans {enclos}. Et il n’y a qu’{un} par enclos : les autres cases de {enclos} restent vides.',touche:'Les cases libres {du} touchent toutes ces cases : {le} {du} les touchera forcément. Et deux animaux ne se touchent jamais : elles restent vides.',mixte:'Où que soit {le} {du}, il empêchera ces cases : un seul animal par ligne, par colonne et par enclos, et jamais deux qui se touchent.'},
      hypothese:'Si {un} était ici, il n’y aurait plus aucune case libre {dans}. Or il faut {un} par {par}.',
      impasse:{croix1:'Tout est barré {dans}, alors qu’il faut {un} par {par}. Aucun animal posé n’interdit cette case : tu ne pouvais pas être sûr qu’elle était vide.',croix:'Tout est barré {dans}, alors qu’il faut {un} par {par}. Aucun animal posé n’interdit ces {n} cases : tu ne pouvais pas être sûr qu’elles étaient vides.',croixAmont1:'Tout est barré {dans}, alors qu’il faut {un} par {par}. Ça vient de cette croix : aucun animal posé n’interdit sa case, tu ne pouvais pas être sûr qu’elle était vide.',croixAmont:'Tout est barré {dans}, alors qu’il faut {un} par {par}. Ça vient de ces {n} croix : aucun animal posé n’interdit leurs cases, tu ne pouvais pas être sûr qu’elles étaient vides.',animal1:'Tout est barré {dans}, alors qu’il faut {un} par {par}. Rien ne permettait d’être sûr de la place de cet animal.',animal:'Tout est barré {dans}, alors qu’il faut {un} par {par}. Rien ne permettait d’être sûr de la place de ces {n} animaux.'},
      doute:{croix1:'C’est la seule case libre {du} quand on ne garde que ce qui est sûr, et il faut {un} par {par}. Aucun animal posé n’interdit cette case : tu ne pouvais pas être sûr qu’elle était vide.'}
    },
    groupe:{row:['cette ligne','de cette ligne','dans cette ligne'],column:['cette colonne','de cette colonne','dans cette colonne'],region:['l’enclos {c}','de l’enclos {c}','dans l’enclos {c}']},
    par:{row:'ligne',column:'colonne',region:'enclos'},
    refus:{touch:'Pas ici : cette case touche {un}.',row:'Pas ici : il y a déjà {un} sur cette ligne.',column:'Pas ici : il y a déjà {un} dans cette colonne.',region:'Pas ici : il y a déjà {un} dans cet enclos.'},
    avant:{impasse:'Attention, tu es bloqué !'},nombres:['','','deux','trois','quatre','cinq','six','sept','huit'],
    ok:'D’accord'
  }});
  Object.assign(texts.en, {aide:{
    faire:{
      seule:'Put {un} here.',
      bloque:{memeLigne:'Put crosses on the rest of this row.',memeColonne:'Put crosses on the rest of this column.',memeEnclos:'Put crosses on the other squares of {enclos}.',touche:'Put crosses on these squares.',mixte:'Put crosses on these squares.'},
      hypothese:'Put a cross here.',
      impasse:{croix1:'Erase this cross.',croix:'Erase these {n} crosses.',croixAmont1:'Erase this cross.',croixAmont:'Erase these {n} crosses.',animal1:'Remove {ce}.',animal:'Remove these {n} animals.'},
      doute:{croix1:'Erase this cross.'},
      aucune:'Look for a row, a column or an enclosure with few places left.'
    },
    pourquoi:{
      seule:'It is the only free square {du}, and each {par} needs {un}.',
      bloque:{memeLigne:'The free squares {du} are all in this row: {le} {du} will be in this row. And there is only one animal per row: the rest of the row stays empty.',memeColonne:'The free squares {du} are all in this column: {le} {du} will be in this column. And there is only one animal per column: the rest of the column stays empty.',memeEnclos:'The free squares {du} are all in {enclos}: {le} {du} will be in {enclos}. And there is only one animal per enclosure: the other squares of {enclos} stay empty.',touche:'The free squares {du} all touch these squares: {le} {du} will touch them. And two animals never touch: they stay empty.',mixte:'Wherever {le} {du} goes, it will block these squares: one animal per row, per column and per enclosure, and never two touching.'},
      hypothese:'If {un} were here, there would be no free square left {dans}. But each {par} needs {un}.',
      impasse:{croix1:'Everything is crossed out {dans}, but each {par} needs {un}. No animal on the grid forbids this square: you could not be sure it was empty.',croix:'Everything is crossed out {dans}, but each {par} needs {un}. No animal on the grid forbids these {n} squares: you could not be sure they were empty.',croixAmont1:'Everything is crossed out {dans}, but each {par} needs {un}. It comes from this cross: no animal on the grid forbids its square, you could not be sure it was empty.',croixAmont:'Everything is crossed out {dans}, but each {par} needs {un}. It comes from these {n} crosses: no animal on the grid forbids their squares, you could not be sure they were empty.',animal1:'Everything is crossed out {dans}, but each {par} needs {un}. Nothing told you for sure where this animal goes.',animal:'Everything is crossed out {dans}, but each {par} needs {un}. Nothing told you for sure where these {n} animals go.'},
      doute:{croix1:'It is the only free square {du} when you keep only what is sure, and each {par} needs {un}. No animal on the grid forbids this square: you could not be sure it was empty.'}
    },
    groupe:{row:['this row','of this row','in this row'],column:['this column','of this column','in this column'],region:['the {c} enclosure','of the {c} enclosure','in the {c} enclosure']},
    par:{row:'row',column:'column',region:'enclosure'},
    refus:{touch:'Not here: this square touches {un}.',row:'Not here: there is already {un} in this row.',column:'Not here: there is already {un} in this column.',region:'Not here: there is already {un} in this enclosure.'},
    avant:{impasse:'Careful, you are stuck!'},nombres:['','','two','three','four','five','six','seven','eight'],
    ok:'Got it'
  }});
  const KEY = 'les-petits-enclos.v1';
  let saved;
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { saved = {}; }
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) saved = {};
  // La langue : plus de bouton (Julien, 30 novembre) ; celle de l'appareil, ou ?lang=fr / ?lang=en dans l'adresse.
  const langAdresse=new URLSearchParams(location.search).get('lang');
  let lang = ['fr','en'].includes(langAdresse) ? langAdresse : ['fr','en'].includes(saved.lang) ? saved.lang : navigator.language.startsWith('fr') ? 'fr' : 'en';
  // Le son se règle dans Ludiworld (kit 0.5) : musique et bruitages allumés au départ. L'ancien « sound » de la sauvegarde ne compte plus.
  let son = {musique:true,bruitages:true,voix:true}, current = 1, state, level, world, history = [], gesture = null, pendingTap = null;
  // 100 grilles (5 mondes de 20). Une partie de l'ancien jeu (200 grilles, sauvegarde version 1) garde les grilles
  // finies qui sont restées : chaque grille reprise porte son ancien numéro (« ancien »).
  const TOTAL = PUZZLES.levels.length, PAR_MONDE = TOTAL / 5;
  if (saved.version !== 2 && (Array.isArray(saved.completed) || saved.records || saved.current)) {
    const nouveau = new Map(PUZZLES.levels.filter(l => l.ancien).map(l => [l.ancien, l.id]));
    saved.completed = (Array.isArray(saved.completed) ? saved.completed : []).map(n => nouveau.get(n)).filter(Boolean);
    const anciens = saved.records && typeof saved.records === 'object' ? saved.records : {};
    saved.records = Object.fromEntries(Object.entries(anciens).filter(([k]) => nouveau.has(Number(k))).map(([k, v]) => [String(nouveau.get(Number(k))), v]));
    saved.current = nouveau.get(saved.current) || null;
    delete saved.bestStars;
  }
  let adventureCurrent=Number.isInteger(saved.current)&&saved.current>=1&&saved.current<=TOTAL?saved.current:1;
  let records = saved.records && typeof saved.records === 'object' && !Array.isArray(saved.records) ? saved.records : {};
  const completed = new Set((Array.isArray(saved.completed) ? saved.completed : []).filter(n => Number.isInteger(n) && n >= 1 && n <= TOTAL));
  let paused = false, wrapping = false, won = false, mode = 'home', shownWorld = 0, audio;
  let training = null, introSeen = saved.introSeen === true;
  const storedTraining=Training.migrate(saved.training);
  const trainingProgress={version:Training.version,completed:[...new Set((Array.isArray(storedTraining.completed)?storedTraining.completed:[]).filter(n=>Number.isInteger(n)&&n>=0&&n<Training.steps.length))],session:storedTraining.session||null};
  let notice = null, noticeTimer, effectTimers = [], lastCount = -1, lastStars = -1;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let demoTimers=[];
  const rows=()=>level.rows||level.size,cols=()=>level.cols||level.size,tokens=()=>level.animals||level.size;
  const inspect=()=>training?Training.inspect(level,state):Logic.inspect(level,state.marks);
  const t = key => texts[lang][key];
  const unlocked = () => { let id = 1; while (id < TOTAL && completed.has(id)) id++; return id; };
  const kit = window.Ludi?.init({game:'les-petits-enclos'});
  if (kit?.inLauncher()) document.body.classList.add('embedded');
  // L'habillage des enclos et des boutons : les petites barrières (tour 69, choisi par Julien, ADR-014).
  document.body.dataset.habillage='barrieres';
  // Les icônes dessinées : la planche A, les pictos en bois peint (tour 70, ADR-015).
  document.querySelectorAll('img[data-icone]').forEach(i=>i.src=`assets/icones/a-${i.dataset.icone}.webp`);
  const headFile = (w, head, id=training?1:current) => `assets/${w.id}-${(head + (id-1)%8)%8}.webp`;
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({version:2,lang,current:adventureCurrent,completed:[...completed],records,training:trainingProgress,introSeen,recits:[...vus]})); }
    catch { $('feedback').textContent = t('saveError'); }
  }
  function remember() {
    if(training)trainingProgress.session={index:training.index,revision:Training.steps[training.index].revision||1,stage:training.stage,done:training.done,state:S.clone(state),history:history.map(S.clone)};
    else records[current]=S.clone(state);
    save();
  }
  function clearTap() { pendingTap = null; }
  // Fini quand tous les enclos (les cinq mondes) sont rangés. Rien d'autre à compléter après la fin.
  function reportState() {
    if (completed.size===TOTAL) kit?.fini();
  }
  // L'histoire : une petite vidéo si elle est là, puis l'image fixe avec le texte et un bouton.
  // Sans vidéo (hors ligne, mouvement réduit, fichier manquant) : directement l'image et le texte.
  const CINE = {
    intro:{video:'assets/cine/intro.mp4',image:'assets/histoire-debut.webp',title:null,l1:'intro1',l2:'intro2',go:'introGo'},
    fin:{video:'assets/cine/fin.mp4',image:'assets/histoire-fin.webp',title:'endTitle',l1:'end1',l2:'end2',go:'endGo'}
  };
  function cinematic(name, then) {
    const c=CINE[name], box=$('cine'), video=box.querySelector('video'), img=box.querySelector('img'), h2=box.querySelector('h2');
    cancelGesture(); clearTap(); closeDialogs();
    h2.textContent=c.title?t(c.title):''; h2.hidden=!c.title;
    box.querySelector('.l1').textContent=t(c.l1); box.querySelector('.l2').textContent=t(c.l2);
    box.querySelector('.go').textContent=t(c.go); box.querySelector('.passer').textContent=t('skip');
    img.src=c.image; box.classList.remove('texte'); box.dataset.scene=name; box.hidden=false; music();
    const showText=()=>{video.pause();box.classList.add('texte');box.querySelector('.go').focus({preventScroll:true});};
    video.onended=showText; video.onerror=showText;
    if(c.video&&!reducedMotion&&navigator.onLine!==false){video.hidden=false;video.src=c.video;const p=video.play();if(p&&p.catch)p.catch(showText);}
    else {video.hidden=true;video.removeAttribute('src');showText();}
    box.querySelector('.go').onclick=()=>{video.onerror=null;video.onended=null;video.pause();video.removeAttribute('src');video.load();box.hidden=true;music();if(then)then();};
    box.querySelector('.passer').onclick=showText;
  }
  // L'histoire en grandes images (recit.js) : l'intro, l'arrivée dans un monde, le merci de fin de monde.
  let vus=new Set(Array.isArray(saved.recits)?saved.recits:[]);
  function raconter(nom,puis){
    cancelGesture();clearTap();closeDialogs();
    if(!window.EnclosRecit?.montrer(nom,{lang,dire,son:()=>tone('mark'),film:!reducedMotion&&navigator.onLine!==false,sonFilm:filmSonore(),change:music,puis:()=>{music();if(puis)puis();}})){if(puis)puis();return;}
    music();
  }
  // Une histoire qu'on ne voit qu'une fois (l'arrivée, le merci), revue ensuite seulement sur demande.
  function raconterUneFois(nom,puis){if(vus.has(nom)||!window.EnclosRecit?.a(nom)){if(puis)puis();return false;}vus.add(nom);save();raconter(nom,puis);return true;}
  function withIntro(action) {
    if(introSeen){action();return;}
    introSeen=true;save();raconter('intro',action);
  }
  function tone(kind='place') {
    if (!son.bruitages) return;
    window.__sonsJoues?.push(kind); // pour les tests : les bruitages joués
    try {
      audio = window.EnclosMusique?.contexte(); if (!audio) return;
      const now = audio.currentTime;
      (kind==='win' ? [523,659,784] : kind==='error' ? [220,174] : kind==='mark' ? [540] : [587,784]).forEach((freq, i) => {
        const oscillator = audio.createOscillator(), gain = audio.createGain();
        oscillator.type='sine'; oscillator.frequency.value=freq; gain.gain.setValueAtTime(.0001,now+i*.06); gain.gain.exponentialRampToValueAtTime(kind==='mark'?.025:.065,now+i*.06+.008); gain.gain.exponentialRampToValueAtTime(.0001,now+i*.06+.14);
        oscillator.connect(gain).connect(audio.destination); oscillator.start(now+i*.1); oscillator.stop(now+i*.1+.21);
      });
    } catch { /* Audio remains optional. */ }
  }
  function feedback(type,text) {
    clearTimeout(noticeTimer); notice={type,text}; renderStatus();
    noticeTimer=setTimeout(()=>{notice=null;renderStatus();},type==='error'?7000:type==='guide'?6000:1400);
  }
  function renderStatus() {
    if(!state)return;
    const result=inspect(), text=notice?.text || (result.rule?t('lessons')[result.rule]:'');
    $('feedback').textContent=text; $('feedback').dataset.tone=notice?.type || (result.rule?'error':'neutral');
    $('counter').dataset.complete=String(result.count===tokens());
  }
  function clearEffects() {
    effectTimers.forEach(clearTimeout);effectTimers=[];$('effects').replaceChildren();
    $('board').querySelectorAll('.error-attempt,.holding').forEach(b=>b.classList.remove('error-attempt','holding'));
  }
  function effect(cell,kind,head) {
    const button=$('board').children[cell], rect=button.getBoundingClientRect(), parent=$('effects').getBoundingClientRect(), node=document.createElement('div');
    node.className=`cell-effect ${kind}`;Object.assign(node.style,{left:`${rect.left-parent.left}px`,top:`${rect.top-parent.top}px`,width:`${rect.width}px`,height:`${rect.height}px`});
    if(kind==='error') {
      node.innerHTML=`<img class="ghost-head" src="${headFile(world,head>=0?head:0)}" alt=""><span class="error-badge">!</span>`;
      button.classList.add('error-attempt');effectTimers.push(setTimeout(()=>button.classList.remove('error-attempt'),700));
    } else node.innerHTML='<span class="success-ring"></span>'+Array.from({length:8},(_,i)=>`<i class="spark" style="--angle:${i*45}deg;--distance:${rect.width*.45}px"></i>`).join('');
    $('effects').append(node);effectTimers.push(setTimeout(()=>node.remove(),kind==='error'?700:600));
  }
  // Juiciness (tour 79) : un animal posé, et tout son enclos s'illumine un instant.
  function enclosContent(cell){
    if(reducedMotion)return;const z=level.regions[cell];
    $('board').querySelectorAll('.cell').forEach((b,i)=>{if(level.regions[i]===z){b.classList.remove('enclos-joie');void b.offsetWidth;b.classList.add('enclos-joie');effectTimers.push(setTimeout(()=>b.classList.remove('enclos-joie'),700));}});
  }
  function performAnimal(cell,before,length) {
    if(training&&!trainingGate('animal',cell))return;
    const head=state.selected,result=training?Training.place(training.index,level,state,cell,S):S.place(level,state,cell,Logic);
    if(training&&(result.kind==='error'||result.kind==='blocked'||result.kind==='full')){trainingFeedback(result.rule);return;}
    finishAction(before,length);
    if(result.kind==='error') {
      effect(cell,'error',head);tone('error');
      try { navigator.vibrate?.(35); } catch { /* Haptics are optional. */ }
      refuser(cell,result.rule);
    } else if(result.kind==='placed') {if(!won&&!training?.done)tone();enclosContent(cell);}
    else if(result.kind==='removed') {tone('mark');}
    else if(result.kind==='full')feedback('neutral',t('allUsed'));
    if(result.kind!=='error')apresGeste();
  }
  function ruleIcon(kind) {
    return `<svg viewBox="0 0 30 30" fill="none">${Array.from({length:9},(_,i)=>{const active=kind==='row'?Math.floor(i/3)===1:kind==='column'?i%3===1:[0,1,3,4].includes(i);return `<rect x="${i%3*9+2}" y="${Math.floor(i/3)*9+2}" width="8" height="8" rx="2" fill="${active?'#dca948':'#edf3eb'}" stroke="#fff" stroke-width="1.2"/>`;}).join('')}<circle cx="15" cy="15" r="2.5" fill="#365c47"/></svg>`;
  }
  function translate() {
    document.documentElement.lang=lang; document.title=lang==='fr'?'Les Petits Enclos · Ludiworld':'Little Enclosures · Ludiworld';
    document.querySelectorAll('[data-t]').forEach(node => { node.innerHTML=t(node.dataset.t); });
    $('winMap').setAttribute('aria-label',t('worlds'));$('replay').setAttribute('aria-label',t('reset'));
    $('titreLogo').src=`assets/recit/titre-${lang}.webp`;$('titreLogo').alt=lang==='fr'?'Les Petits Enclos':'Little Enclosures';
    $('language').textContent=lang==='fr'?'EN':'FR'; showSound(); $('help').setAttribute('aria-label',t('help')); $('map').setAttribute('aria-label',t('map'));
    document.querySelectorAll('[data-close]').forEach(button=>button.setAttribute('aria-label',t('close')));
    document.querySelectorAll('[data-rule]').forEach(button=>{button.querySelector('.mini-rule').innerHTML=ruleIcon(button.dataset.rule);button.setAttribute('aria-label',`${t(button.dataset.rule)}. ${t('help')}`);});
  }
  // Les deux boutons du son : l'icône est barrée quand c'est coupé (une forme, pas seulement une couleur).
  function showSound() {
    [['music',son.musique,'musicOn','musicOff'],['sfx',son.bruitages,'sfxOn','sfxOff']].forEach(([id,on,a,b])=>{
      const button=$(id);button.classList.toggle('off',!on);button.setAttribute('aria-pressed',String(on));button.setAttribute('aria-label',t(on?a:b));button.title=t(on?a:b);
    });
  }
  // Une musique par écran : la maison pour l'accueil, la carte et l'histoire ; un monde qui a sa musique (les pandas, tour 76) la joue ;
  // chaque monde a la sienne (tours 76 et 79) ; l'entraînement garde le bois.
  const MUSIQUE_MONDE={lucioles:'lucioles',pandas:'pandas',hiboux:'hiboux',moutons:'moutons',chats:'chats'};
  // La vidéo de l'intro a son propre son (musique et bruitages) : elle sonne si l'un des deux est allumé, et la musique se tait pendant.
  function filmSonore(){return !!(son.musique||son.bruitages);}
  function music() {
    if(window.EnclosRecit?.film()&&filmSonore()){window.EnclosMusique?.jouer(null);return;}
    const tune=!$('cine').hidden||window.EnclosRecit?.ouvert()||mode!=='play'?'maison':(!training&&MUSIQUE_MONDE[world.id])||'bois';
    window.EnclosMusique?.jouer(tune);
  }
  function backdrop(w) {
    const p=document.body.classList.contains('en-jeu')&&w.plateau;
    document.body.style.backgroundImage=`url('assets/${p?p.img:w.bg}.webp')`; caler(w);
  }
  // Pendant une grille, dans un monde qui a son plateau peint : la grille se pose sur le fond du plateau, aussi grande
  // que possible sur un téléphone (en portrait, le fond du plateau prend toute la largeur ; le rebord des côtés peut être coupé),
  // mais le dessin n'est jamais agrandi au-delà de ZOOM_MAX (un pixel de l'image pour un demi-pixel d'écran, la taille de l'image sur
  // un écran fin) : sur une tablette ou un ordinateur, le dessin garde la même échelle dans tous les mondes et on voit le décor autour.
  // L'image (élargie, tour 68 sexies) couvre toujours tout l'écran ; elle se cale autour du plateau, centré en largeur et posé
  // juste sous la barre du haut. Les boutons vont sous le plateau (à sa droite en paysage).
  const CALE=['position','left','top','width','height','margin','right','bottom','flexDirection'], ZOOM_MAX=.5;
  function caler(w=world) {
    const p=mode==='play'&&document.body.classList.contains('en-jeu')&&w?.plateau, body=document.body.style;
    const cadre=$('board').closest('.board-frame'), boutons=document.querySelector('#play .actions'), ligne=$('feedback'), hud=document.querySelector('#play .hud');
    document.body.classList.toggle('plateau',!!p);
    if(!p){for(const e of [cadre,boutons,ligne,hud])for(const k of CALE)e.style[k]='';body.backgroundSize=body.backgroundPosition=body.backgroundColor='';return;}
    const W=innerWidth,H=innerHeight,[x0,y0,x1,y1]=p.sol,[c0,d0,c1,d1]=p.cadre,paysage=W>H*1.1;
    // En paysage, le bouton des mondes passe à gauche, sous le logo : le plateau prend toute la hauteur sous la barre du haut.
    const barre=document.querySelector('#app>.topbar,.topbar').getBoundingClientRect().bottom;
    if(paysage)Object.assign(hud.style,{position:'fixed',margin:'0',left:'12px',top:barre+4+'px'});
    else for(const k of CALE)hud.style[k]='';
    // L'entraînement : sa carte de mission reste au-dessus du plateau (en portrait) ou à gauche (en paysage), jamais dessus.
    const carte=training&&!$('trainingCard').hidden?$('trainingCard'):null;
    if(carte){for(const k of CALE)carte.style[k]='';if(paysage)Object.assign(carte.style,{position:'fixed',margin:'0',left:'12px',top:barre+60+'px',width:Math.min(320,W/2-Math.min(W,H)*.45)+'px'});}
    const haut=paysage?barre+4:Math.max($('map').getBoundingClientRect().bottom,carte?carte.getBoundingClientRect().bottom:0)+8,bas=8,ecart=12,bh=(boutons.querySelector("button")||boutons).offsetHeight||56;
    const cw=(c1-c0)*p.w,ch=(d1-d0)*p.h;
    let k=paysage?Math.min((H-haut-bas)/ch,(W-2*(64+2*ecart))/cw):Math.min((W-8)/((x1-x0)*p.w),(H-haut-bas-ecart-bh)/ch);
    k=Math.min(k,ZOOM_MAX);
    k=Math.max(k,W/p.w,H/p.h);
    const iw=p.w*k,ih=p.h*k,pile=ch*k+(paysage?0:ecart+bh);
    // Téléphone en paysage, panneau d'aide ouvert (il prend la moitié droite) : le plateau passe dans la moitié gauche
    // (les boutons sont alors cachés, voir body.rule-visible).
    const panneau=paysage&&H<=600&&W>=600&&document.querySelector('dialog.rule-sheet[open]');
    const centre=panneau?(W-Math.min(430,W/2-22)-10)/2:W/2;
    const ox=Math.min(0,Math.max(W-iw,centre-(c0+c1)/2*iw));
    // Le plateau se pose un peu sous la barre du haut (un tiers de la place libre au-dessus, deux tiers en dessous,
    // pour le berger et la rivière ; Julien : « un tout petit peu plus au milieu »).
    const haut0=haut+Math.max(0,H-bas-pile-haut)/3;
    const oy=Math.min(0,Math.max(H-ih,haut0-d0*ih));
    body.backgroundSize=`${iw}px ${ih}px`; body.backgroundPosition=`${ox}px ${oy}px`; body.backgroundColor=p.fond;
    const L=ox+x0*iw,T=oy+y0*ih,R=ox+x1*iw,B=oy+y1*ih,m=Math.min(R-L,B-T)*.97;
    // Les grilles de l'aventure sont carrées ; celles de l'entraînement (1 x 4, 2 x 4…) se centrent sur le fond du plateau.
    const ratio=cols()/rows(),gw=ratio>=1?m:m*ratio,gh=ratio>=1?m/ratio:m;
    Object.assign(cadre.style,{position:'fixed',margin:'0',width:gw+'px',left:(L+R)/2-gw/2+'px',top:(T+B)/2-gh/2+'px'});
    const bord=oy+d1*ih,droite=ox+c1*iw;
    if(paysage)Object.assign(boutons.style,{position:'fixed',margin:'0',left:droite+ecart+'px',top:H/2-(3*bh+36)/2+'px',flexDirection:'column'});
    else Object.assign(boutons.style,{position:'fixed',margin:'0',left:'0',right:'0',top:bord+ecart+'px',flexDirection:''});
    const sous=paysage?H/2+(3*bh+36)/2+8:bord+ecart+bh+6;
    Object.assign(ligne.style,{position:'fixed',margin:'0',left:paysage?droite+ecart+'px':'8px',right:'8px',top:(sous+40<H?sous:Math.max(4,oy+d0*ih-40))+'px'});
  }
  // Les récompenses qui restent (ADR-015, tour 77) : à la fin d'un monde, un objet pour la ferme-jouet, posé sur la table de
  // l'écran titre. Coordonnées en pixels de l'image titre (1000 x 1792), à une place libre ; l calcule sa largeur.
  // ?objets=tous les montre tous (pour regarder sans finir le monde).
  // Les récompenses de chaque monde (tours 77 et 79), posées sur la table de l'écran titre, en coordonnées de l'image titre :
// x = milieu, y = haut, l = largeur.
const OBJETS=[{monde:'pandas',img:'assets/recit/mangeoire.webp',x:460,y:1230,l:170},{monde:'lucioles',img:'assets/recit/lanterne.webp',x:640,y:1290,l:70},
    {monde:'hiboux',img:'assets/recit/nichoir.webp',x:455,y:1385,l:80},{monde:'moutons',img:'assets/recit/moulin.webp',x:630,y:1385,l:85},{monde:'chats',img:'assets/recit/panier.webp',x:800,y:1278,l:100}];
  let objetsVus;try{objetsVus=new Set(JSON.parse(localStorage.getItem(KEY+'.objets')||'[]'));}catch{objetsVus=new Set();}
const tousLesObjets=new URLSearchParams(location.search).get('objets')==='tous';
  function poserObjets() {
    const fond=document.querySelector('.titre-fond');if(!fond||$('home').hidden)return;
    const W=fond.offsetWidth,H=fond.offsetHeight,paysage=matchMedia('(orientation:landscape) and (min-aspect-ratio:5/4)').matches;
    // Le même calage que le fond dans style.css : cover centré à 62 % en portrait ; à droite, 56 % de la largeur, à 66 % en paysage.
    const k=paysage?W*.56/1000:Math.max(W/1000,H/1792),ox=paysage?W-1000*k:(W-1000*k)/2,oy=(H-1792*k)*(paysage?.66:.62);
    OBJETS.forEach(o=>{
      const i=worlds.findIndex(w=>w.id===o.monde),gagne=tousLesObjets||Array.from({length:PAR_MONDE},(_,n)=>i*PAR_MONDE+n+1).every(id=>completed.has(id));
      let im=fond.querySelector(`[data-objet="${o.monde}"]`);
      if(!gagne){if(im)im.remove();return;}
      if(!im){im=document.createElement('img');im.className='titre-objet';im.dataset.objet=o.monde;im.src=o.img;im.alt='';fond.append(im);
          // Une récompense qu'on voit pour la première fois tombe sur la table (une fois).
          if(!tousLesObjets&&!objetsVus.has(o.monde)){objetsVus.add(o.monde);try{localStorage.setItem(KEY+'.objets',JSON.stringify([...objetsVus]));}catch{/* rien */}if(!reducedMotion)im.classList.add('nouveau');}}
      Object.assign(im.style,{left:ox+(o.x-o.l/2)*k+'px',top:oy+o.y*k+'px',width:o.l*k+'px'});
    });
  }
  function showHome() {
    document.body.classList.remove('en-jeu');
    cancelGesture();clearDemo();if(training)remember();training=null;document.body.classList.remove('training-mode','training-basics');$('trainingCard').hidden=true;clearTap(); clearEffects(); mode='home'; closeDialogs(); window.EnclosCarte?.fermer(); $('play').hidden=true; $('home').hidden=false;
    backdrop(worlds[0]); translate(); music();
    const resume = Number.isInteger(saved.current) && saved.current>=1 && saved.current<=unlocked() && !completed.has(saved.current) ? saved.current : unlocked();
    $('continue').textContent=completed.size===TOTAL?t('worlds'):completed.size || records[resume] ? `${t('resume')} ${resume}`:t('start');
    $('continue').onclick=()=>completed.size===TOTAL?openWorld(4):withIntro(()=>avantMonde(resume,()=>loadLevel(resume)));
    $('total').textContent=`${completed.size} / ${TOTAL}`;$('total').setAttribute('aria-label',`${completed.size} / ${TOTAL} ${t('solved')}`);
    requestAnimationFrame(poserObjets);
    $('fini').hidden=completed.size!==TOTAL;
    $('finiBadge').setAttribute('aria-label',`${t('finiMark')}. ${t('finiReplay')}`);$('finiBadge').title=t('finiReplay');
    $('trainingCount').textContent=`${trainingProgress.completed.length} / ${Training.steps.length}`;
    // « Les mondes » : la carte du monde où l'on en est (les enclos qui se rangent) ; on y change de monde.
    $('homeMondes').onclick=()=>openWorld(Math.min(worlds.length-1,Math.floor((resume-1)/PAR_MONDE)));
  }
  // Les cinq mondes en bas de la carte : on passe de l'un à l'autre ; un monde pas encore ouvert reste fermé.
  function mondesCarte(i) {
    const nav=$('carteMondes');nav.replaceChildren();
    worlds.forEach((w,j)=>{
      const b=document.createElement('button'),count=[...completed].filter(id=>Math.floor((id-1)/PAR_MONDE)===j).length;
      b.type='button';b.className='monde-jeton'+(j===i?' ici':'')+(count===PAR_MONDE?' range':'');b.disabled=unlocked()<j*PAR_MONDE+1;
      b.innerHTML=`<img src="${headFile(w,0,j*PAR_MONDE+1)}" alt="">${b.disabled?'<img class="jeton-cadenas" src="assets/icones/a-cadenas.webp" alt="">':`<small>${count===PAR_MONDE?'✓':`${count}/${PAR_MONDE}`}</small>`}`;
      b.setAttribute('aria-label',`${w[lang]}, ${b.disabled?t('locked'):`${count} / ${PAR_MONDE}`}`);
      if(j===i)b.setAttribute('aria-current','true');
      b.onclick=()=>{if(j!==i)openWorld(j);};nav.append(b);
    });
  }
  // Un monde qui a sa carte peinte (le grand enclos, tour 72) l'ouvre à la place de la liste des niveaux.
  // nouveau : le rang (0 à 19) de la grille qui vient d'être finie, dont les animaux rentrent dans leur parc.
  function ouvrirCarte(i,nouveau=-1) {
    cancelGesture();clearTap();clearEffects();closeDialogs();mode='carte';shownWorld=i;
    document.body.classList.remove('en-jeu','plateau');$('home').hidden=true;$('play').hidden=true;
    const premier=i*PAR_MONDE+1,faits=new Set();for(let k=0;k<PAR_MONDE;k++)if(completed.has(premier+k))faits.add(k);
    EnclosCarte.ouvrir({monde:worlds[i].id,titre:worlds[i][lang],mot:t('level'),premier,faits,courant:unlocked()-premier,nouveau,jouer:id=>withIntro(()=>loadLevel(id))});
    translate();backdrop(worlds[i]);music();mondesCarte(i);
    // En arrivant dans un monde, son image (une fois) ; quand ses vingt parcs sont remplis, le merci (une fois),
    // après que les derniers animaux sont rentrés.
    const id=worlds[i].id;
    if(!faits.size)withIntro(()=>raconterUneFois('arrivee-'+id));
    else if(nouveau>=0&&faits.size===PAR_MONDE&&!vus.has('merci-'+id))setTimeout(()=>{if(mode==='carte'&&shownWorld===i)raconterUneFois('merci-'+id);},reducedMotion?400:2600);
  }
  // Avant la première grille d'un monde ouverte sans passer par sa carte (« Continuer ») : l'image d'arrivée.
  function avantMonde(id,action){const w=worlds[Math.floor((id-1)/PAR_MONDE)];raconterUneFois('arrivee-'+w.id,action);}
  function openWorld(i) {
    if(window.EnclosCarte?.a(worlds[i].id)){ouvrirCarte(i);return;}
    clearTap(); shownWorld=i; $('levelTitle').textContent=worlds[i][lang]; $('levelList').replaceChildren();
    for(let id=i*PAR_MONDE+1;id<=i*PAR_MONDE+PAR_MONDE;id++) {
      const b=document.createElement('button'); b.innerHTML=`<strong>${id}</strong>${completed.has(id)?'<small>✓</small>':''}`; b.disabled=id>unlocked(); b.className=(completed.has(id)?'done ':'')+(id===unlocked()?'current':''); b.setAttribute('aria-label',`${t('level')} ${id}${completed.has(id)?' ✓':''}`); b.onclick=()=>loadLevel(id); $('levelList').append(b);
    }
    $('levels').showModal();
  }
  function closeDialogs() { document.querySelectorAll('dialog[open]').forEach(d=>d.close()); }
  function loadLevel(id, practice=false) {
    probleme=null;finJoie();
    cancelGesture();clearDemo();
    if(!practice){training=null;document.body.classList.remove('training-mode','training-basics');$('trainingCard').hidden=true;$('play').querySelector('.hud h1 small').textContent=`/ ${TOTAL}`;}
    cancelGesture(); clearTap(); clearEffects(); clearTimeout(noticeTimer); notice=null; closeDialogs();
    if(!practice){current=Math.max(1,Math.min(TOTAL,id));adventureCurrent=current;saved.current=current;}
    if(practice){level=training.level;world=worlds.find(w=>w.id===Training.steps[training.index].species)||worlds[0];state=training.state;}else{level=PUZZLES.levels[current-1]; world=worlds[Math.floor((current-1)/PAR_MONDE)]; state=S.restore(level,records[current]);}
    history=practice?(training.history||[]):[];lastCount=-1;lastStars=-1; won=!training&&Logic.inspect(level,state.marks).won; mode='play'; window.EnclosCarte?.fermer(); $('home').hidden=true; $('play').hidden=false;
    document.body.classList.add('en-jeu');
    backdrop(world); translate(); music(); $('worldName').textContent=world[lang]; $('number').textContent=current;
    $('board').style.setProperty('--n',cols());$('board').style.setProperty('--rows',rows());$('board').closest('.board-frame').style.setProperty('--ratio',cols()/rows()); $('board').setAttribute('aria-rowcount',rows()); $('board').setAttribute('aria-colcount',cols()); $('board').replaceChildren();
    level.regions.forEach((region,cell)=>{
      const b=document.createElement('button'); b.className='cell'; b.dataset.cell=cell; b.setAttribute('role','gridcell'); b.tabIndex=cell===0?0:-1;
      b.style.setProperty('--color',S.palette[region]);b.dataset.enclos=region%8;
      // Les bords de l'enclos autour de cette case (1 = un autre enclos ou le bord de la grille) : l'habillage s'en sert.
      const n=cols(),x=cell%n,y=Math.floor(cell/n),z=level.regions;
      b.style.setProperty('--bh',+(y===0||z[cell-n]!==region));b.style.setProperty('--bb',+(y===rows()-1||z[cell+n]!==region));
      b.style.setProperty('--bg',+(x===0||z[cell-1]!==region));b.style.setProperty('--bd',+(x===n-1||z[cell+1]!==region));
      $('board').append(b);
    });
    render(); remember(); requestAnimationFrame(dessinerClotures);
    if(won) celebrate(false);
    else apresGeste(); // une grille reprise déjà bloquée : l'avertissement s'ouvre tout de suite
    const url=new URL(location.href); url.searchParams.set('level',current);if(!practice)url.searchParams.delete('practice'); window.history.replaceState(null,'',url);
  }
  function startTraining(index=0,resume=true) {
    cancelGesture();index=Math.max(0,Math.min(Training.steps.length-1,index));
    const exercise=Training.create(index,S),session=trainingProgress.session;
    training={index,stage:Training.steps[index].kind==='drag'?'watch':'try',done:false,level:exercise.level,state:exercise.state,history:exercise.history};
    if(resume&&session?.index===index&&(session.revision||1)===(Training.steps[index].revision||1)&&Array.isArray(session.state?.marks)&&session.state.marks.length===exercise.state.marks.length){
      training.state=S.restore(exercise.level,session.state);training.stage=Training.steps[index].kind==='drag'&&session.stage!=='try'?'watch':'try';
      training.done=session.done===true&&trainingProgress.completed.includes(index);
      training.history=(Array.isArray(session.history)?session.history:[]).slice(-100).map(snapshot=>S.restore(exercise.level,snapshot));
      if(Training.steps[index].id==='undo'&&!training.done&&!training.history.length)training.history=exercise.history;
    }
    document.body.classList.add('training-mode');document.body.classList.toggle('training-basics',index<6);
    $('trainingCard').hidden=false;loadLevel(current,true);
    const url=new URL(location.href);url.searchParams.delete('level');url.searchParams.set('practice',index+1);window.history.replaceState(null,'',url);
    renderTraining();remember();if(training.stage==='watch'&&!training.done)runDemo();
  }
  let hauteurCarte=0;
  function renderTraining() {
    if(!training)return;
    const copy=Training.text(training.index,training.stage,lang),step=Training.steps[training.index];
    document.body.dataset.lessonKind=step.kind;document.body.dataset.lessonId=step.id;
    $('reset').querySelector('[data-t="reset"]').textContent=t('reviewDemo');
    $('worldName').textContent=t('training');$('play').querySelector('.hud [data-t="level"]').textContent=t('mission');$('number').textContent=training.index+1;$('play').querySelector('.hud h1 small').textContent=`/ ${Training.steps.length}`;
    $('counter').textContent=training.done?'✓':step.kind==='notes'?`${step.targets.filter(cell=>state.marks[cell]===2).length} / ${step.targets.length}`:t(training.stage==='watch'?'watch':'playNow');
    $('trainingProgress').textContent=`${t('mission')} ${training.index+1} / ${Training.steps.length}${training.stage==='watch'?' · '+t('watch'):''}`;
    $('trainingTitle').textContent=copy.title;$('trainingInstruction').textContent=copy.instruction;
    $('trainingInstruction').hidden=training.done;$('trainingValidated').hidden=!training.done;
    $('trainingCard').classList.toggle('done',training.done);$('trainingNext').querySelector('span').textContent=t(training.index===Training.steps.length-1?'startAdventure':'nextMission');$('trainingNext').hidden=wrapping;
    // Les petites pastilles des quinze missions : faites, celle en cours, à venir.
    const points=$('trainingDots');if(points.children.length!==Training.steps.length)points.replaceChildren(...Training.steps.map(()=>document.createElement('li')));
    [...points.children].forEach((li,i)=>li.className=trainingProgress.completed.includes(i)?'fait':i===training.index?'ici':'');
    const focus=step.guided===false?[]:training.stage==='watch'?[step.demo]:(step.targets||[]);
    [...$('board').children].forEach((button,cell)=>{button.classList.toggle('training-focus',!training.done&&step.kind!=='undo'&&focus.includes(cell));button.setAttribute('aria-disabled',String(training.done||training.stage==='watch'||step.targets!==null&&!step.targets.includes(cell)));});
    $('undo').disabled=training.done||training.stage==='watch'||!history.length||!['undo','finish'].includes(step.id);
    $('undo').classList.toggle('guide-undo',!training.done&&step.kind==='undo');
    // La carte de mission change de hauteur (mission réussie) : le plateau se recale dessous.
    const hc=$('trainingCard').offsetHeight;if(hc!==hauteurCarte){hauteurCarte=hc;caler();}
    positionGuide();
  }
  function checkTraining(before,action) {
    if(!training||training.done||training.stage!=='try')return;
    if(Training.check(training.index,before,state,action)){
      training.done=true;if(!trainingProgress.completed.includes(training.index))trainingProgress.completed.push(training.index);
      kit?.progress('missions_entrainement',trainingProgress.completed.length);kit?.checkpoint('fin-mission');tone('win');feteMission();
      clearTimeout(noticeTimer);notice=null;
      clearDemo();
    }
    remember();render();
  }
  // Mission réussie (Julien, 30 novembre : « ça manque gravement de juiciness ») : les animaux sautent, chaque case
  // jette ses étincelles l'une après l'autre, le berger lève les bras sur un bandeau « Bravo ! », la bulle rebondit.
  function feteMission(){
    if(reducedMotion)return;finJoie();
    const cases=[...$('board').children];
    cases.forEach((b,i)=>{effectTimers.push(setTimeout(()=>{if(training?.done){effect(i,'success');b.classList.remove('enclos-joie');void b.offsetWidth;b.classList.add('enclos-joie');}},i*45));});
    [...$('board').querySelectorAll('.cell img')].forEach((im,k)=>im.style.setProperty('--d',k*90+'ms'));
    $('board').classList.add('en-joie');$('joie').querySelector('span').textContent=t('bravo');$('joie').hidden=false;
    $('trainingCard').classList.remove('rebond');void $('trainingCard').offsetWidth;$('trainingCard').classList.add('rebond');
    joieMinuteur=setTimeout(finJoie,1700);
  }
  function trainingFeedback(rule) {
    const step=Training.steps[training.index];
    let message=rule?t('lessons')[rule]:t(step.kind==='notes'?'notesHelp':step.id==='finish'?'tryRules':step.kind==='undo'?'pressUndo':step.kind==='animal'?'doubleTarget':step.kind==='drag'?'dragTarget':'oneTarget');
    if(step.kind==='notes'&&step.nudge)message=step.nudge[lang];
    if(training.stage==='watch')message=t('watchFirst');
    if(rule==='column')message=lang==='fr'?'Il y a déjà une luciole dans cette colonne. Choisis une autre colonne.':'There is already a firefly in this column. Choose another column.';
    feedback('guide',message);positionGuide();
    const arrow=$('guideArrow');if(arrow&&!reducedMotion)arrow.animate([{transform:'translateY(-6px)'},{transform:'translateY(0)'}],{duration:260,iterations:2});
  }
  function trainingGate(action,cell) {
    if(!training)return true;
    if(training.done||training.stage!=='try'||!Training.allows(training.index,action,cell)){clearTap();trainingFeedback();return false;}
    return true;
  }
  function clearDemo() {
    demoTimers.forEach(clearTimeout);demoTimers=[];$('guideLayer').replaceChildren();
    $('board').querySelectorAll('.demo-muted').forEach(cell=>cell.classList.remove('demo-muted'));
    $('undo').classList.remove('guide-undo');
  }
  function guidePosition(node,target,above=false) {
    const a=target.getBoundingClientRect(),b=$('guideLayer').getBoundingClientRect();
    node.style.left=`${a.left-b.left+(above?a.width/2-25:0)}px`;node.style.top=`${a.top-b.top+(above?-51:0)}px`;
    if(!above){node.style.width=`${a.width}px`;node.style.height=`${a.height}px`;}
  }
  function positionGuide() {
    if(!training||training.done){$('guideLayer').replaceChildren();return;}
    const step=Training.steps[training.index];
    if(!$('guideArrow'))$('guideLayer').innerHTML='<div id="guideArrow" class="guide-arrow"><svg viewBox="0 0 50 70"><path d="M15 4H35V33H46L25 65L4 33H15Z" fill="#e9b84d" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg></div><span id="guideHand" class="guide-hand">👇</span><div id="guideResults"></div>';
    const arrow=$('guideArrow'),target=step.kind==='undo'?$('undo'):$('board').children[step.demo];
    arrow.hidden=step.guided===false||training.stage==='try'&&step.id==='finish';guidePosition(arrow,target,true);
    $('guideHand').hidden=training.stage!=='watch';
    const handTarget=step.kind==='undo'?$('undo'):$('board').children[training.demoCell??step.demo];
    guidePosition($('guideHand'),handTarget);
  }
  function demoResult(cell,kind) {
    if(!training||!$('guideResults'))return;
    const target=$('board').children[cell];
    if(kind==='remove') {target.classList.add('demo-muted');return;}
    const node=document.createElement('div');node.className='guide-result';
    node.innerHTML=kind==='animal'?`<img src="${headFile(world,Math.max(0,state.selected))}" alt="">`:'<span>×</span>';
    guidePosition(node,target);$('guideResults').append(node);
  }
  function runDemo() {
    const instance=training,step=Training.steps[training.index];positionGuide();
    const later=(ms,fn)=>demoTimers.push(setTimeout(()=>{if(training===instance&&training.stage==='watch'&&!paused)fn();},ms));
    const tap=()=>{const hand=$('guideHand');if(hand&&!reducedMotion)hand.animate([{transform:'translateY(-8px) scale(1.07)'},{transform:'translateY(5px) scale(.85)'},{transform:'translateY(0)'}],{duration:260});};
    if(step.kind==='drag')step.path.forEach((cell,i)=>later(250+i*230,()=>{training.demoCell=cell;positionGuide();demoResult(cell,'cross');tap();}));
    else {
      later(350,tap);if(step.kind==='animal')later(670,tap);
      later(950,()=>demoResult(step.demo,['erase','undo'].includes(step.id)?'remove':step.kind==='animal'?'animal':'cross'));
    }
    later(1300,()=>{clearDemo();clearTap();clearTimeout(noticeTimer);notice=null;training.stage='try';training.demoCell=undefined;render();remember();});
  }
  // Les clôtures : un trait entre deux cases de deux enclos différents, pour voir les enclos à la forme et pas
  // seulement à la couleur. Dessinées par le code au-dessus de la grille, dans les espaces entre les cases.
  function dessinerClotures() {
    const svg=$('clotures'),board=$('board');if(!level||!svg)return;
    const n=cols(),m=rows(),r=board.getBoundingClientRect(),f=board.closest('.board-frame').getBoundingClientRect();
    const gap=parseFloat(getComputedStyle(board).columnGap)||0,w=(r.width-gap*(n-1))/n,h=(r.height-gap*(m-1))/m;
    svg.setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);svg.setAttribute('preserveAspectRatio','none');
    // En pourcentages du cadre : au changement de taille, le calque suit tout de suite, sans déborder.
    Object.assign(svg.style,{left:`${(r.left-f.left)/f.width*100}%`,top:`${(r.top-f.top)/f.height*100}%`,width:`${r.width/f.width*100}%`,height:`${r.height/f.height*100}%`});
    const traits=[],z=level.regions;
    for(let y=0;y<m;y++)for(let x=0;x<n;x++){
      const i=y*n+x;
      const borne=(v,max)=>Math.max(0,Math.min(max,v));
      if(x<n-1&&z[i]!==z[i+1]){const X=(x+1)*w+x*gap+gap/2;traits.push(`M${X} ${borne(y*(h+gap)-gap/2,r.height)}V${borne(y*(h+gap)+h+gap/2,r.height)}`);}
      if(y<m-1&&z[i]!==z[i+n]){const Y=(y+1)*h+y*gap+gap/2;traits.push(`M${borne(x*(w+gap)-gap/2,r.width)} ${Y}H${borne(x*(w+gap)+w+gap/2,r.width)}`);}
    }
    const d=traits.join('');
    if(document.body.dataset.habillage==='barrieres'){svg.innerHTML=barrieres(n,m,w,h,gap,r.width,r.height);return;}
    svg.innerHTML=document.body.dataset.habillage?'':`<path class="cloture-ombre" d="${d}"/><path class="cloture" d="${d}"/>`;
  }
  // L'habillage « barrières » : de petites barrières en bois (deux lisses et des piquets) sur chaque limite d'enclos,
  // le tour de la grille compris, dessinées à la taille des cases.
  function barrieres(n,m,w,h,gap,W,H) {
    const z=level.regions,e=Math.max(5,Math.min(w,h)*.13),segs=[],poteaux=new Map();
    // La place prise par les barrières : les cases s'en écartent pour garder animal et croix au centre (padding, voir style.css).
    $('board').style.setProperty('--e',e+'px');
    const pas=(px,py)=>{const k=Math.round(px)+','+Math.round(py);if(!poteaux.has(k))poteaux.set(k,[px,py]);};
    const X=x=>x===n?W:x*(w+gap)-(x>0?gap/2:0),Y=y=>y===m?H:y*(h+gap)-(y>0?gap/2:0);
    for(let y=0;y<=m;y++)for(let x=0;x<n;x++){const a=y>0?z[(y-1)*n+x]:-1,b=y<m?z[y*n+x]:-1;if(a!==b)segs.push([X(x),Y(y),X(x+1),Y(y),'h']);}
    for(let x=0;x<=n;x++)for(let y=0;y<m;y++){const a=x>0?z[y*n+x-1]:-1,b=x<n?z[y*n+x]:-1;if(a!==b)segs.push([X(x),Y(y),X(x),Y(y+1),'v']);}
    // Vue d'en haut : une barrière horizontale montre ses deux lisses l'une au-dessus de l'autre ; une barrière verticale
    // ne montre que le dessus d'une lisse, un trait fin (Julien : les verticales étaient trop épaisses).
    let ombre='',ombreV='',lh='',lv='';
    for(const [x1,y1,x2,y2,o] of segs){
      pas(x1,y1);pas(x2,y2);
      if(o==='h'){ombre+=`M${x1} ${y1+e*.9}H${x2}`;lh+=`M${x1} ${y1-e*.3}H${x2}M${x1} ${y1+e*.3}H${x2}`;}
      else{ombreV+=`M${x1+e*.3} ${y1+e*.3}V${y2+e*.3}`;lv+=`M${x1} ${y1}V${y2}`;}
    }
    const p=[...poteaux.values()].map(([x,y])=>`<rect class="poteau-ombre" x="${x-e*.55}" y="${y-e*.35}" width="${e*1.1}" height="${e*1.25}" rx="${e*.3}"/><rect class="poteau" x="${x-e*.55}" y="${y-e*.6}" width="${e*1.1}" height="${e*1.1}" rx="${e*.3}"/><rect class="poteau-dessus" x="${x-e*.35}" y="${y-e*.45}" width="${e*.7}" height="${e*.45}" rx="${e*.2}"/>`).join('');
    return `<path class="barriere-ombre" d="${ombre}" stroke-width="${e*.9}"/><path class="barriere-ombre" d="${ombreV}" stroke-width="${e*.4}"/>`+
      `<path class="lisse-dessous" d="${lv}" stroke-width="${e*.34}" transform="translate(${e*.07} 0)"/><path class="lisse" d="${lv}" stroke-width="${e*.26}"/>`+
      `<path class="lisse-dessous" d="${lh}" stroke-width="${e*.46}" transform="translate(0 ${e*.14})"/><path class="lisse" d="${lh}" stroke-width="${e*.38}"/>${p}`;
  }
  // Les croix automatiques : les cases qu'un animal posé interdit. Elles se libèrent quand on le retire.
  const croixAuto=()=>training||!level?[]:EnclosAide.interdites(level,state.marks);
  function render() {
    if(!state) return;
    const result=inspect();
    const auto=croixAuto();
    [...$('board').children].forEach((b,cell)=>{
      const html=state.marks[cell]===1?`<img src="${headFile(world,state.heads[cell])}" alt="">`:state.marks[cell]===2?'<span class="cross" aria-hidden="true"></span>':auto[cell]?'<span class="cross auto" aria-hidden="true"></span>':'';
      if(b.innerHTML!==html) b.innerHTML=html;
      b.setAttribute('aria-label',t('cell').replace('{r}',Math.floor(cell/cols())+1).replace('{c}',cell%cols()+1).replace('{z}',level.regions[cell]+1)+`, ${t(state.marks[cell]===1?'animal':state.marks[cell]===2||auto[cell]?'cross':'empty')}`);
    });
    if(lastCount!==result.count) {
      $('counter').textContent=`${result.count} / ${tokens()}`;
      if(lastCount>=0&&result.count>lastCount&&!reducedMotion)$('counter').animate([{transform:'scale(1.18)'},{transform:'scale(1)'}],{duration:230});
      lastCount=result.count;
    }
    renderStatus();
    $('undo').disabled=!history.length||won||training?.done; $('reset').disabled=won;
    renderTraining();
  }
  function finishAction(before, previousLength=history.length,action='animal') {
    const changed=before.selected!==state.selected||before.marks.some((mark,i)=>mark!==state.marks[i]||before.heads[i]!==state.heads[i]);
    if(changed) { history.length=previousLength; history.push(before); if(history.length>100)history.shift(); }
    remember(); render();
    if(training)checkTraining(before,action);
    else if(Logic.inspect(level,state.marks).won&&!won){won=true;celebrate(true);}
  }
  function celebrate(report) {
    if(report) {
      const first=!completed.has(current); completed.add(current); remember();
      if(first) { kit?.progress('enclos_termines',completed.size);kit?.progress('dernier_niveau_termine',current);kit?.score('enclos_termines',completed.size,{better:'higher'}); }
      reportState(); kit?.checkpoint('fin-enclos'); tone('win');
      // Les cinq mondes viennent d'être rangés : la fin de l'histoire, puis l'écran de victoire de la grille.
      // La toute dernière grille : le merci du dernier monde (une fois), puis la fin.
      if(first&&completed.size===TOTAL&&!paused){raconterUneFois('merci-'+world.id,()=>cinematic('fin',()=>{if(mode==='play'&&won)showVictory();}));return;}
    }
    if(paused) return;
    showVictory();
  }
  // Un monde qui a sa carte : pas de fenêtre. Les animaux sautent de joie sur la grille, puis la carte s'ouvre
  // et leurs pandas rentrent dans leur parc (plan de la vertical slice, « l'animal rentre dans son enclos »).
  let joieMinuteur=0,joieAller=null;
  function finJoie(){clearTimeout(joieMinuteur);joieMinuteur=0;if(joieAller){removeEventListener('pointerdown',joieAller,true);removeEventListener('keydown',joieAller,true);}joieAller=null;$('board').classList.remove('en-joie');$('joie').hidden=true;}
  function victoireCarte(i) {
    const id=current;finJoie();
    [...$('board').querySelectorAll('.cell img')].forEach((im,k)=>im.style.setProperty('--d',k*90+'ms'));
    $('board').classList.add('en-joie');$('joie').querySelector('span').textContent=t('won');$('joie').hidden=false;render();
    joieAller=e=>{if(e){e.preventDefault();e.stopPropagation();}finJoie();if(mode==='play'&&won&&current===id)ouvrirCarte(i,(id-1)%PAR_MONDE);};
    joieMinuteur=setTimeout(joieAller,reducedMotion?1000:2300);
    setTimeout(()=>{if(joieAller){addEventListener('pointerdown',joieAller,true);addEventListener('keydown',joieAller,true);}},350);
  }
  function showVictory() {
    const all=completed.size===TOTAL, chapter=current%PAR_MONDE===0&&current<TOTAL;
    {const i=carteDe(current);if(i>=0&&!training&&!all){victoireCarte(i);return;}}
    $('winTitle').textContent=t(all?'finished':'won'); $('winText').textContent=t(all?'finishedText':chapter?'chapter':'winText');
    $('winHeads').replaceChildren();
    state.heads.filter(id=>id>=0).sort((a,b)=>a-b).forEach(head=>{const img=document.createElement('img');img.src=headFile(world,head);img.alt='';$('winHeads').append(img);});
    $('next').hidden=wrapping||all||current===TOTAL; $('next').textContent=t('next'); $('victory').showModal(); render();
  }
  function info(title,content,note='') {
    cancelGesture();clearTap();$('infoContent').innerHTML=`<h2>${title}</h2>${content}${note?`<p class="info-note">${note}</p>`:''}`;
    $('info').classList.toggle('rule-sheet',title===t('ruleTitle'));
    $('info').querySelector('.primary').onclick=null; $('info').querySelector('.primary').textContent=t('ok'); $('info').showModal();
    if($('info').classList.contains('rule-sheet'))activateRuleSheet();
  }
  function fitRuleSheet() {
    const sheet=document.querySelector('dialog.rule-sheet[open]');if(!sheet)return;
    document.body.style.setProperty('--rule-height',`${Math.ceil(sheet.getBoundingClientRect().height)}px`);
  }
  function activateRuleSheet() {
    document.body.classList.add('rule-visible');caler();requestAnimationFrame(fitRuleSheet);
  }
  function clearRuleSheet() {
    if(document.querySelector('dialog.rule-sheet[open]'))return;
    document.body.classList.remove('rule-visible');document.body.style.removeProperty('--rule-height');caler();
  }
  // Le panneau d'aide : ce qu'il faut faire (en gros), pourquoi (dessous, en citant la règle), et sur la grille la zone,
  // les cases concernées et, en transparence, les croix ou l'animal à poser.
  // L'avertissement « bloqué » s'ouvre une seule fois par problème ; ensuite, ce qu'il montre reste marqué sur la
  // grille (la croix ou l'animal qui ne peut pas rester), sans que le panneau revienne à chaque geste.
  let aide=null, probleme=null;
  function phrasesAide(e) {
    const A=t('aide'),[un,ce,le]=ANIMAUX[lang][world.id],cap=x=>x[0].toUpperCase()+x.slice(1);
    const nom=(g,forme)=>g?A.groupe[g.kind][forme].replace('{c}',COULEURS[lang][g.index%8]):'';
    const enclos=e.enclos!==undefined?A.groupe.region[0].replace('{c}',COULEURS[lang][e.enclos%8]):'';
    const remplir=x=>(x||'').replace(/\{n\}/g,A.nombres[e.cibles.length]||e.cibles.length).replace(/\{Ce\}/g,cap(ce)).replace(/\{ce\}/g,ce).replace(/\{un\}/g,un).replace(/\{le\}/g,le).replace(/\{groupe\}/g,nom(e.groupe,0)).replace(/\{du\}/g,nom(e.groupe,1)).replace(/\{dans\}/g,nom(e.groupe,2)).replace(/\{enclos\}/g,enclos).replace(/\{par\}/g,e.groupe?A.par[e.groupe.kind]:'');
    const pick=(table)=>e.type==='bloque'?table.bloque[e.raison]:e.type==='impasse'||e.type==='doute'?table[e.type][e.cause+(e.cibles.length>1?'':'1')]:table[e.type];
    return {faire:cap(remplir(pick(A.faire))),pourquoi:e.type==='aucune'?'':cap(remplir(pick(A.pourquoi)))};
  }
  function marquesAide() {
    $('board').classList.remove('aide-active');
    $('board').querySelectorAll('.cell').forEach(b=>{b.classList.remove('aide-zone','aide-source','aide-cible','aide-croix','aide-animal','aide-effacer','probleme');b.style.removeProperty('--aide-tete');});
    const cells=$('board').children;
    // Ce que l'avertissement a montré reste marqué tant que ce n'est pas corrigé.
    if(probleme)probleme.cibles.forEach(i=>{if(cells[i]&&(probleme.action==='effacer'?state.marks[i]===2:state.marks[i]===1))cells[i].classList.add('probleme');});
    if(!aide||aide.etape.type==='aucune')return;
    const e=aide.etape,tete=`url('${headFile(world,Math.max(0,state.selected))}')`;
    $('board').classList.add('aide-active');
    e.zone.forEach(i=>cells[i].classList.add('aide-zone'));
    if(e.source!==undefined)cells[e.source].classList.add('aide-source');
    e.cibles.forEach(i=>{
      cells[i].classList.add('aide-cible');
      if(EnclosAide.faite(level,state.marks,{...e,cibles:[i]}))return;
      cells[i].classList.add(e.action==='animal'?'aide-animal':e.action==='croix'?'aide-croix':'aide-effacer');
      if(e.action==='animal')cells[i].style.setProperty('--aide-tete',tete);
    });
  }
  function ouvrirAide(etape,avant=null) {
    if(!etape||training||mode!=='play')return;
    cancelGesture();clearTap();
    aide={etape,avant};
    if(etape.type==='impasse')probleme=etape;
    const A=t('aide'),p=phrasesAide(etape);
    $('aideAvant').textContent=avant?A.avant[avant]:'';$('aideAvant').hidden=!avant;
    $('aide').classList.toggle('alerte',avant==='impasse');
    $('aidePhrase').textContent=p.faire;$('aidePourquoi').textContent=p.pourquoi;$('aidePourquoi').hidden=!p.pourquoi;
    $('aideOk').setAttribute('aria-label',A.ok);$('aideOk').title=A.ok;
    marquesAide();
    if(!$('aide').open)$('aide').show();
    caler();placerAide();
  }
  // Le panneau se pose par-dessus le bas de l'écran sans rien déplacer : la grille reste où elle est.
  // Il ne dépasse pas la place libre sous la grille (il défile si le texte est long) ; en paysage, il se met à côté.
  function placerAide() {
    const panneau=$('aide');if(!panneau.open)return;
    panneau.style.maxHeight='';
    if(getComputedStyle(panneau).left!=='0px'&&parseFloat(getComputedStyle(panneau).left)>8)return;
    const place=innerHeight-$('board').closest('.board-frame').getBoundingClientRect().bottom-6;
    panneau.style.maxHeight=`${Math.max(112,Math.floor(place))}px`;
  }
  function fermerAide() { aide=null; marquesAide(); if($('aide').open)$('aide').close(); }
  // Après chaque geste : ce que l'aide demandait est-il fait ? L'enfant est-il bloqué ?
  // Rien n'est jamais validé ni félicité : une pose permise peut être fausse, et le jeu ne le dit pas.
  function apresGeste() {
    if(training||won||mode!=='play')return;
    if(aide&&aide.etape.type!=='aucune'&&aide.etape.type!=='impasse'&&EnclosAide.faite(level,state.marks,aide.etape))fermerAide();
    const bloque=EnclosAide.impasse(level,state.marks,state.ordre);
    if(!bloque){probleme=null;if(aide&&aide.etape.type==='impasse')fermerAide();else marquesAide();return;}
    // Le même problème, ou une partie de lui (une croix effacée sur deux) : on ne rouvre pas, on garde les marques.
    const deja=probleme&&bloque.cibles.every(i=>probleme.cibles.includes(i));
    probleme=bloque;
    if(deja){if(aide&&aide.etape.type==='impasse')ouvrirAide(bloque,'impasse');else marquesAide();}
    else ouvrirAide(bloque,'impasse');
  }
  // Un animal refusé (il enfreint une règle visible) : il apparaît, tremble et s'en va ; l'animal qui gêne s'éclaire ;
  // une ligne dit pourquoi. Pas de fenêtre.
  function refuser(cell,rule) {
    const A=t('aide'),un=ANIMAUX[lang][world.id][0];
    if(rule)feedback('error',A.refus[rule].replace('{un}',un));
    const cells=$('board').children;
    const n=cols(),meme=(a,b)=>rule==='row'?Math.floor(a/n)===Math.floor(b/n):rule==='column'?a%n===b%n:rule==='region'?level.regions[a]===level.regions[b]:EnclosAide.lien(level,a,b)==='touch';
    state.marks.forEach((m,a)=>{if(m===1&&a!==cell&&meme(a,cell)){cells[a].classList.add('gene');effectTimers.push(setTimeout(()=>cells[a].classList.remove('gene'),1200));}});
  }
  // Lire une phrase quand l'enfant appuie dessus (jamais d'elle-même), si la voix est permise.
  function dire(texte) {
    if(son.voix===false||!window.speechSynthesis||!texte)return;
    try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(texte);u.lang=lang==='fr'?'fr-FR':'en-GB';u.rate=.95;speechSynthesis.speak(u);}catch{/* La voix reste facultative. */}
  }
  function ruleDrawing(kind) {
    const face=headFile(world||worlds[0],0), chosen=kind==='touch'?[5,10]:[5];
    return `<div class="rule-drawing ${kind}" aria-hidden="true">${Array.from({length:16},(_,i)=>{
      const active=kind==='row'?Math.floor(i/4)===1:kind==='column'?i%4===1:kind==='region'?[0,1,4,5].includes(i):chosen.includes(i);
      return `<i class="${active?'rule-active':''} ${chosen.includes(i)?'rule-animal':''}">${chosen.includes(i)?`<img src="${face}" alt="">`:active?'<span>×</span>':''}</i>`;
    }).join('')}${kind==='touch'?'<b class="touch-no">!</b>':''}</div>`;
  }
  function help() {
    if(training&&Training.steps[training.index].id!=='finish'){info(t('training'),`<p>${Training.text(training.index,training.stage,lang).instruction}</p>`);return;}
    info(t('help'),`<p class="info-note">${t('rulesIntro')}</p><div class="rule-cards">${['row','column','region','touch'].map((kind,i)=>`<section><h3>${t(kind==='touch'?'touchTitle':kind)}</h3>${ruleDrawing(kind)}<p>${t('rules')[i]}</p></section>`).join('')}</div><h3>${t('gestureTitle')}</h3><div class="gesture-drawings"><span><b>×</b>${t('gestureShort')}</span><span><b>••</b>${t('gestureHold')}</span><span><b>× → ×</b>${t('gestureDrag')}</span></div><p>${t('controls')}</p>`,t('keyboard'));
  }
  function cellAt(event) {
    const rect=$('board').getBoundingClientRect(),x=event.clientX-rect.left,y=event.clientY-rect.top;
    if(x<0||y<0||x>=rect.width||y>=rect.height)return -1;
    const style=getComputedStyle($('board')),gapX=parseFloat(style.columnGap)||0,gapY=parseFloat(style.rowGap)||0;
    const w=(rect.width-gapX*(cols()-1))/cols(),h=(rect.height-gapY*(rows()-1))/rows();
    const col=Math.floor(x/(w+gapX)),row=Math.floor(y/(h+gapY));
    if(col>=cols()||row>=rows()||x-col*(w+gapX)>w||y-row*(h+gapY)>h)return -1;
    return row*cols()+col;
  }
  function cancelGesture() {
    if(!gesture)return;
    const g=gesture;
    if(!g.committed){const errors=state.errors;state=S.clone(g.before);state.errors=errors;}
    gesture=null;clearTap();render();
  }
  // Un appui pose une croix, qu'un deuxième appui rapide change en animal : on attend la fin du double appui
  // avant de dire que l'enfant est bloqué, sinon la croix de passage déclencherait l'avertissement.
  let gesteTimer=null;
  $('board').addEventListener('pointerdown',event=>{
    clearTimeout(gesteTimer);
    if(paused||won||training?.done||mode!=='play'||event.button!==0)return;
    if(gesture||!event.isPrimary){cancelGesture();return;}
    const cell=cellAt(event);if(cell<0)return;
    if(training&&Training.steps[training.index].kind==='undo'){trainingFeedback();return;}
    if(training&&!trainingGate(Training.steps[training.index].kind,cell))return;
    event.preventDefault();$('board').setPointerCapture(event.pointerId);
    const double=(!training||Training.steps[training.index].kind==='animal')&&pendingTap&&pendingTap.cell===cell&&event.timeStamp-pendingTap.time<330&&pendingTap.type===event.pointerType;
    const before=double?S.clone(pendingTap.before):S.clone(state),length=double?pendingTap.length:history.length;
    if(double){const errors=state.errors;state=S.clone(before);state.errors=errors;history.length=length;clearTap();}
    const value=state.marks[cell]===2?0:2;
    gesture={pointer:event.pointerId,before,length,cell,last:cell,value,double,committed:false,moved:false,started:event.timeStamp,startX:event.clientX,startY:event.clientY,visited:new Set([cell])};
    if(double){gesture.committed=true;performAnimal(cell,before,length);}
    else {if((!training||Training.steps[training.index].kind!=='animal'||Training.steps[training.index].id==='finish')&&!croixAuto()[cell])S.cross(state,cell,value);render();}
  });
  $('board').addEventListener('pointermove',event=>{
    if(!gesture||gesture.pointer!==event.pointerId||gesture.committed)return;
    const g=gesture,cell=cellAt(event);
    if(Math.hypot(event.clientX-g.startX,event.clientY-g.startY)>9)g.moved=true;
    if(cell<0||g.visited.has(cell))return;
    // Interpolate a fast drag, so a skipped pointer sample cannot leave holes.
    const n=cols(),ar=Math.floor(g.last/n),ac=g.last%n,br=Math.floor(cell/n),bc=cell%n,steps=Math.max(Math.abs(br-ar),Math.abs(bc-ac));
    for(let step=1;step<=steps;step++) {const index=Math.round(ar+(br-ar)*step/steps)*n+Math.round(ac+(bc-ac)*step/steps);if(!g.visited.has(index)){g.visited.add(index);if((!training||Training.allows(training.index,'drag',index))&&!croixAuto()[index])S.cross(state,index,g.value);}}
    g.last=cell;g.moved=true;render();
  });
  $('board').addEventListener('pointerup',event=>{
    if(!gesture||gesture.pointer!==event.pointerId)return;
    const g=gesture;gesture=null;
    if($('board').hasPointerCapture(event.pointerId))$('board').releasePointerCapture(event.pointerId);
    if(!g.committed){
      if(training&&Training.steps[training.index].kind==='drag'&&!g.moved){state=S.clone(g.before);render();trainingFeedback();}
      else {finishAction(g.before,g.length,g.moved?'drag':'cross');if(g.moved)apresGeste();else gesteTimer=setTimeout(apresGeste,360);if(g.before.marks.some((mark,i)=>mark!==state.marks[i]))tone('mark');}
      if(training&&!training.done&&Training.steps[training.index].kind==='animal'&&Training.steps[training.index].id!=='finish')trainingFeedback();
    }
    pendingTap=!g.committed&&!g.moved&&event.timeStamp-g.started<350?{cell:g.cell,time:event.timeStamp,type:event.pointerType,before:g.before,length:g.length}:null;
  });
  $('board').addEventListener('pointercancel',cancelGesture);
  $('board').addEventListener('lostpointercapture',()=>{if(gesture)cancelGesture();});
  $('board').addEventListener('dblclick',event=>event.preventDefault());
  $('board').addEventListener('click',event=>event.preventDefault());
  $('board').addEventListener('contextmenu',event=>event.preventDefault());
  $('board').addEventListener('keydown',event=>{
    const cell=Number(event.target.dataset.cell);if(!Number.isInteger(cell)||paused||won||training?.done)return;
    const directions={ArrowUp:-cols(),ArrowDown:cols(),ArrowLeft:-1,ArrowRight:1};
    if(event.key in directions){event.preventDefault();const next=Math.max(0,Math.min(state.marks.length-1,cell+directions[event.key]));event.target.tabIndex=-1;$('board').children[next].tabIndex=0;$('board').children[next].focus();return;}
    if(event.key===' '||event.key==='Enter') {event.preventDefault();if(event.repeat)return;clearTap();const before=S.clone(state);if(event.key==='Enter')performAnimal(cell,before,history.length);else{if(!trainingGate('cross',cell))return;if(!croixAuto()[cell])S.cross(state,cell,state.marks[cell]===2?0:2);finishAction(before,history.length,'cross');apresGeste();tone('mark');}}
  });
  $('hint').onclick=()=>{clearTap();if(training){help();return;}if(won)return;const pas=EnclosAide.etape(level,state.marks,state.ordre);ouvrirAide(pas,pas&&pas.type==='impasse'?'impasse':null);};
  $('undo').onclick=()=>{if(!trainingGate('undo'))return;cancelGesture();clearTap();if(history.length){const before=S.clone(state),errors=state.errors;state=history.pop();state.errors=errors;notice=null;remember();render();apresGeste();if(training)checkTraining(before,'undo');tone('mark');}};
  $('reset').onclick=()=>{if(training){startTraining(training.index,false);return;}info(t('resetTitle'),`<p>${t('resetText')}</p>`);const button=$('info').querySelector('.primary');button.textContent=t('confirm');button.onclick=()=>{history=[];state=S.fresh(level);notice=null;clearTimeout(noticeTimer);clearEffects();remember();render();};};
  // Depuis une grille, « Mondes » ramène à la carte de son monde (les enclos qui se rangent) ; depuis l'entraînement, à l'accueil.
  $('map').onclick=()=>{if(training||!world)showHome();else openWorld(worlds.indexOf(world));};$('carteRetour').onclick=showHome;$('help').onclick=help;
  document.querySelectorAll('[data-rule]').forEach(button=>button.onclick=help);
  $('language').onclick=()=>{clearTap();lang=lang==='fr'?'en':'fr';save();if(mode==='home')showHome();else if(mode==='carte')ouvrirCarte(shownWorld);else{translate();$('worldName').textContent=world[lang];render();if(won){closeDialogs();celebrate(false);}}};
  // Le bouton du jeu change le réglage de tout Ludiworld (ou de cet appareil, ouvert seul).
  const setSound=change=>{if(kit)kit.reglerSon(change);else{Object.assign(son,change);applySound(son);}};
  $('music').onclick=()=>setSound({musique:!son.musique});
  $('sfx').onclick=()=>{setSound({bruitages:!son.bruitages});tone('mark');};
  $('finiBadge').onclick=()=>cinematic('fin');
  const storyButton=document.querySelector('#home .story');
  storyButton.setAttribute('role','button');storyButton.tabIndex=0;
  storyButton.onclick=()=>raconter('intro');
  
  $('training').onclick=()=>{
    const session=trainingProgress.session,index=Number.isInteger(session?.index)?session.index:0;
    withIntro(()=>startTraining(trainingProgress.completed.length===Training.steps.length?0:session?.done?Math.min(index+1,Training.steps.length-1):index,true));
  };
  $('trainingNext').onclick=()=>{if(!training?.done||wrapping)return;if(training.index===Training.steps.length-1)loadLevel(unlocked());else startTraining(training.index+1,false);};
  // Dans un monde qui a sa carte, « Continuer » retourne à la carte : l'enclos de la grille finie se range (plan-suite, ADR-016).
  const carteDe=id=>{const i=Math.floor((id-1)/PAR_MONDE);return window.EnclosCarte?.a(worlds[i].id)?i:-1;};
  $('next').onclick=()=>{if(wrapping)return;const i=carteDe(current);if(i>=0&&!training)ouvrirCarte(i,(current-1)%PAR_MONDE);else loadLevel(current+1);};
  // Après la toute dernière grille (les cinq mondes rangés), on revient à l'accueil, où la marque « Fini » attend.
  $('winMap').onclick=()=>{const i=carteDe(current);if(i>=0&&!training&&completed.size<TOTAL)ouvrirCarte(i);else showHome();};
  $('replay').onclick=()=>{delete records[current];loadLevel(current);};
  document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelGesture();clearTap();if(state&&mode==='play')remember();}});
  window.addEventListener('blur',()=>{cancelGesture();clearTap();});
  kit?.onPause(()=>{paused=true;clearDemo();cancelGesture();clearTap();if(state&&mode==='play')remember();closeDialogs();$('pause').showModal();window.EnclosMusique?.pause();});
  kit?.onWrapUp(()=>{wrapping=true;if(training?.done){$('trainingNext').hidden=true;kit.checkpoint('fin-mission');}else if(won){$('next').hidden=true;kit.checkpoint('fin-enclos');}});
  $('pause').addEventListener('cancel',event=>event.preventDefault());
  $('aide').addEventListener('close',()=>{aide=null;marquesAide();clearRuleSheet();});$('info').addEventListener('close',clearRuleSheet);
  // La phrase de l'accueil se lit à voix haute quand on la touche (grille commune).
  document.querySelector('#home .titre-phrase').onclick=e=>dire(e.currentTarget.textContent);
  // Toucher la bulle du berger la lit à voix haute, comme sur l'écran titre.
  document.querySelector('#trainingCard .mission-bulle').onclick=e=>{if(e.target.closest('button'))return;dire(`${$('trainingTitle').textContent}. ${training?.done?t('missionDone'):$('trainingInstruction').textContent}`);};
  $('aideOk').onclick=fermerAide;$('aideRegles').onclick=()=>{fermerAide();help();};
  $('aideTexte').onclick=()=>dire([$('aideAvant').hidden?'':$('aideAvant').textContent,$('aidePhrase').textContent,$('aidePourquoi').hidden?'':$('aidePourquoi').textContent].join(' ').trim());
  window.addEventListener('resize',()=>{caler();if(training)requestAnimationFrame(positionGuide);requestAnimationFrame(dessinerClotures);if(document.body.classList.contains('rule-visible'))requestAnimationFrame(fitRuleSheet);requestAnimationFrame(placerAide);requestAnimationFrame(poserObjets);});
  // La voix (réglage « voix » de Ludiworld) ne lit que les phrases de l'aide, quand l'enfant appuie dessus.
  function applySound(s) {son={...s};window.EnclosMusique?.activer(son.musique);showSound();}
  if(kit)kit.onSon(applySound);
  showHome();
  reportState();
  const requested=Number(new URLSearchParams(location.search).get('level'));
  let practice=Number(new URLSearchParams(location.search).get('practice'));
  if(saved.training?.version===3&&practice===saved.training.session?.index+1&&practice>2)practice--;
  // ?aller=N ouvre directement la grille N, même verrouillée : un lien pour essayer un passage précis (rien n'est débloqué).
  const aller=Number(new URLSearchParams(location.search).get('aller'));
  if(Number.isInteger(practice)&&practice>=1&&practice<=Training.steps.length)startTraining(practice-1,true);
  else if(Number.isInteger(aller)&&aller>=1&&aller<=TOTAL)withIntro(()=>loadLevel(aller));
  // ?carte=pandas ouvre directement la carte de ce monde (le grand enclos, tour 72).
  else if(worlds.some(w=>w.id===new URLSearchParams(location.search).get('carte')&&window.EnclosCarte?.a(w.id)))ouvrirCarte(worlds.findIndex(w=>w.id===new URLSearchParams(location.search).get('carte')));
  else if(Number.isInteger(requested)&&requested>=1&&requested<=unlocked())loadLevel(requested);
  // ?histoire=intro (ou arrivee-pandas, merci-pandas) montre cette histoire en grandes images, pour l'essayer.
  {const h=new URLSearchParams(location.search).get('histoire');if(h&&window.EnclosRecit?.a(h))raconter(h);}
  if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();
