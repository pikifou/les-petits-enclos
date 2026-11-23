# Les Petits Enclos

Un petit jeu de logique bilingue, autonome et compatible Ludiworld. 200 grilles à solution unique dans cinq mondes : lucioles, pandas, hiboux, moutons, chats. Chaque monde propose huit visages distincts.

Un animal par ligne, colonne et enclos de couleur. Deux animaux ne se touchent pas, même par un coin.

L’entrée « Entraînement » de l’accueil propose quinze exercices dédiés, directement jouables avec une flèche. Après le placement, on apprend à annuler, sans exercice de retrait d’animal. Seuls les deux glissements montrent une brève main animée, puis laissent essayer automatiquement. Les premières grilles ont une seule ligne de quatre cases. Une colonne, deux lignes puis trois lignes introduisent progressivement les gestes et les règles. Quatre travaux pratiques sur 5 × 5 montrent comment marquer les cases interdites autour d’un chat au centre : sa ligne jusqu’aux deux bords, sa colonne jusqu’en haut et en bas, les coins, puis l’ensemble. Deux cases de chaque côté permettent de distinguer les voisines des cases plus éloignées sur la ligne ou la colonne. Le dernier exercice demande de résoudre une grille 4 × 4 sans flèche, avec les règles illustrées accessibles par l’aide. Les cibles de chaque exercice sont contrôlées, et seules les règles déjà expliquées s’appliquent. L’entraînement se reprend en cours et garde une progression séparée des 200 niveaux. Un maintien ne pose jamais d’animal ; le double appui est le seul geste tactile de placement.

- Appui simple : marquer ou effacer une croix.
- Appui maintenu et glissement : tracer plusieurs croix, ou les effacer en partant d’une croix.
- Double appui : placer automatiquement un animal disponible, ou retirer celui de la case. Aucun choix d’animal à faire.
- Clavier : flèches, Espace pour une croix, Entrée pour un animal.

Dans l’entraînement, la mission des lignes utilise quatre colonnes et deux lignes ; celle des colonnes utilise deux colonnes et quatre lignes.

Les indices donnent une règle générale. La progression reste sur l’appareil. Chaque grille terminée offre une pause naturelle. Le classement de difficulté repose sur un solveur logique ; la difficulté ressentie peut varier.

Un placement incorrect est signalé immédiatement et ne reste pas sur la grille. Trois étoiles sans erreur, deux avec une ou deux erreurs, une à partir de trois erreurs. Les croix restent des notes libres. L’annulation conserve le nombre d’erreurs de l’essai ; Reprendre commence un nouvel essai. Le meilleur résultat de chaque niveau est conservé.

Dans le premier monde (niveaux 1 à 40), une erreur affiche la règle dans un panneau en bas, à confirmer avec « J’ai compris ». Le plateau reste net et visible, avec la tentative et la ligne, colonne ou zone concernée. Les indices s’affichent aussi sous le plateau. Ensuite, les erreurs restent visibles sept secondes. Rester appuyé ne pose aucun animal : ce geste sert seulement à tracer des croix en glissant.

## Histoire

Au premier départ (aventure ou entraînement), une courte intro : les barrières se sont ouvertes et les animaux des cinq mondes se sont échappés ; le petit berger va les ramener. Quand les 200 enclos sont rangés, la fin : tous les animaux sont rentrés. Chaque scène montre une petite vidéo (`assets/cine/`, lue au réseau, jamais mise en cache), puis une image fixe avec le texte et un bouton ; « Passer » arrête la vidéo. Hors ligne ou avec le mouvement réduit, l’image et le texte s’affichent directement. L’accueil montre alors la marque « Fini » (un sceau coché, qui rejoue la fin) et les étoiles gagnées sur 600. Le kit Ludiworld reçoit `fini()` et `complet(étoiles / 600)`. Toucher le berger de l’accueil rejoue l’intro.

## Son

Le son se règle dans Ludiworld, pour toute la maison (kit 0.5, `Ludi.onSon`) : la musique et les bruitages sont allumés au départ. Les deux boutons en haut (une note, un haut-parleur) coupent ou remettent chacun sa part, pour tout Ludiworld ; coupé, l’icône est barrée. Ouvert seul, le réglage reste sur l’appareil. Le jeu n’a pas de voix : le réglage « voix » n’a rien à piloter ici.

Trois musiques douces en boucle (`assets/musique/`, faites avec ElevenLabs Music, sans voix) : `maison` pour l’accueil et l’histoire, `bois` pour les mondes 1 et 2 et l’entraînement, `prairie` pour les mondes 3 à 5. `src/musique.js` les lit par Web Audio : la boucle fond ses quatre premières secondes dans sa fin. La musique démarre au premier geste, s’arrête quand le jeu est caché ou mis en pause par Ludiworld, et reprend quand il revient. Elle est dans le cache hors ligne. Les bruitages (animal posé, erreur, croix, grille finie) sont fabriqués par le navigateur.

## Développement

`python build.py` construit `docs/`, publié par GitHub Pages. Servir ce dossier avec un serveur HTTP pour tester le service worker. Le jeu fonctionne seul et dans Ludiworld. Aucun service extérieur, aucune dépendance JavaScript.

`node --test tests/*.test.cjs` vérifie la logique, les identités et les placements. `python tests/navigateur.py` vérifie les gestes et le mode hors ligne sur un serveur local. `python tests/retours.py` vérifie les retours d’erreur, les étoiles, l’appui long souris/tactile et les dispositions portrait/paysage. Ces scripts visent par défaut le port 7374 ; `ENCLOS_URL` permet de viser une autre adresse.

`python tests/entrainement.py` parcourt les quinze exercices avec les vrais gestes, les démonstrations automatiques, les cibles contrôlées, les croix d’élimination, la reprise et la sauvegarde séparée de l’aventure. `python tests/regles-visibles.py` vérifie que règle et plateau sont visibles ensemble sur cinq formats d’écran. `python tests/histoire.py` vérifie l’intro, la fin au 200e enclos, la marque « Fini » et le mode sans vidéo. `python tests/son.py` vérifie le son : allumé au premier lancement, une musique sur chaque écran, chaque bouton ne coupe que sa part, le réglage venu de Ludiworld, une vieille sauvegarde muette qui ne coupe plus rien, la pause, et la musique hors ligne (il lance son propre serveur sur le port 7360, et un faux launcher sur 7361). Tous les navigateurs de test sont muets (`--mute-audio`).

Illustrations créées avec l’outil intégré de génération d’images, dans la direction artistique de Ludiworld. Images et vidéos de l’histoire faites avec Higgsfield (Nano Banana Pro, Seedance 2.5), sans son.
