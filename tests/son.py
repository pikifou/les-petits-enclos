"""Le son réglé par Ludiworld (kit 0.5) : python tests/son.py

Vérifie sur le jeu construit (docs/) : au premier lancement, musique et bruitages allumés ; la musique démarre au premier
geste et joue sur chaque écran (accueil, histoire, entraînement, chaque monde, fin) ; chaque bouton ne coupe que sa part ;
le réglage envoyé par Ludiworld (ludi:welcome, ludi:son) est suivi et le bouton du jeu le renvoie ; une vieille sauvegarde
avec sound: false ne rend pas le jeu muet ; caché ou en pause, la musique s'arrête ; hors ligne, la musique est en cache.
Navigateur muet (--mute-audio) : on lit l'état du contexte audio, on n'écoute pas. Serveur sur le port 7360 (jamais 8000).
"""
import json
import os
import pathlib
import subprocess
import sys
import tempfile
import time
import urllib.request

from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')
RACINE = pathlib.Path(__file__).resolve().parent.parent
PORT = 7360
URL = os.environ.get('ENCLOS_URL', f'http://localhost:{PORT}/')
LANCEUR = 'http://127.0.0.1:7361/lanceur.html'
CLE = 'les-petits-enclos.v1'
echecs = []


def verifier(cond, message):
    print(('  ok  ' if cond else '  ÉCHEC  ') + message)
    if not cond:
        echecs.append(message)


def attendre(cible, test, ms=8000):
    fin = time.time() + ms / 1000
    while time.time() < fin:
        etat = cible.evaluate('__musique()')
        if test(etat):
            return True
        time.sleep(0.1)
    print('     état :', cible.evaluate('__musique()'))
    return False


def joue(cible, nom, ms=8000):
    return attendre(cible, lambda e: e['joue'] and e['nom'] == nom, ms)


def muette(cible, ms=4000):
    return attendre(cible, lambda e: not e['joue'], ms)


def geste(page, selecteur='h1'):
    page.locator(selecteur).filter(visible=True).first.click()


def sauvegarde(fini):
    # Les arrivées dans les mondes déjà vues : ce test écoute la musique, pas l'histoire.
    return {'version': 2, 'lang': 'fr', 'introSeen': True, 'completed': list(range(1, fini + 1)), 'current': min(fini + 1, 100),
            'recits': ['arrivee-' + m for m in ('lucioles', 'pandas', 'hiboux', 'moutons', 'chats')]}


serveur = None
serveurs = []
if 'ENCLOS_URL' not in os.environ:
    serveur = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'], cwd=RACINE / 'docs',
                               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    URL = f'http://127.0.0.1:{PORT}/'
    for _ in range(50):
        try:
            urllib.request.urlopen(URL, timeout=1)
            break
        except Exception:
            time.sleep(0.1)
try:
    with sync_playwright() as pw:
        nav = pw.chromium.launch(args=['--mute-audio'])
        erreurs = []

        def nouvelle(save=None):
            ctx = nav.new_context(viewport={'width': 390, 'height': 844}, locale='fr-FR')
            ctx.add_init_script('window.__sonsJoues = [];')
            if save is not None:
                ctx.add_init_script(f"if (!localStorage.getItem('{CLE}')) localStorage.setItem('{CLE}', {json.dumps(json.dumps(save))});")
            page = ctx.new_page()
            page.on('pageerror', lambda e: erreurs.append(str(e)))
            return ctx, page

        print('Premier lancement')
        ctx, page = nouvelle()
        page.goto(URL)
        page.wait_for_selector('#home:not([hidden])')
        verifier(page.get_attribute('#music', 'aria-pressed') == 'true' and page.get_attribute('#sfx', 'aria-pressed') == 'true',
                 'musique et bruitages allumés au départ (boutons non barrés)')
        e = page.evaluate('__musique()')
        verifier(e['voulue'] == 'maison' and not e['joue'] and e['contexte'] is None, 'avant tout geste : rien ne joue (règle des navigateurs)')
        geste(page, '#home h1')
        verifier(joue(page, 'maison'), 'au premier geste : la musique de la maison sur l\'accueil')
        # L'intro de l'histoire (premier départ), puis l'entraînement.
        page.click('#training')
        page.wait_for_selector('#recit:not([hidden])')
        # La petite vidéo d'abord (tour 78) : elle a son propre son, la musique se tait et la vidéo n'est pas muette.
        page.wait_for_selector('#recit video')
        e = page.evaluate('__musique()')
        verifier(e['voulue'] is None and e['nom'] is None, "vidéo de l'intro : la musique se tait")
        verifier(page.evaluate("!document.querySelector('#recit video').muted"), "vidéo de l'intro : avec son son")
        page.locator('.recit-planche').click()
        page.wait_for_function("document.querySelector('#recit').dataset.page==='1'")
        verifier(joue(page, 'maison'), 'histoire du début, en images : la musique de la maison')
        page.locator('.recit-passer').click()
        page.wait_for_selector('#play:not([hidden])')
        verifier(joue(page, 'bois'), 'entraînement : la musique du bois')
        ctx.close()

        print('Chaque monde, et la fin')
        ctx, page = nouvelle(sauvegarde(99))
        for niveau, nom, monde in [(1, 'lucioles', 'Bois des Lucioles'), (21, 'pandas', 'Vallée des Pandas'), (41, 'hiboux', 'Îles des Hiboux'),
                                   (61, 'moutons', 'Prairie des Moutons'), (81, 'chats', 'Jardin des Chats')]:
            page.goto(URL + f'?level={niveau}')
            page.wait_for_selector('#play:not([hidden])')
            geste(page, '.brand')
            verifier(joue(page, nom), f'niveau {niveau} ({monde}) : la musique « {nom} »')
        page.click('#map')
        verifier(joue(page, 'maison'), 'retour à la carte du monde : la musique de la maison')
        page.click('#carteRetour')
        page.click('#continue')
        if page.locator('#recit').is_visible(): page.click('.recit-passer')  # l'arrivée chez les chats, une fois
        page.wait_for_selector('#play:not([hidden])')
        verifier(joue(page, 'chats'), 'niveau 100 depuis l\'accueil : la musique des chats')
        page.click('#hint'); page.click('#aideRegles')
        page.wait_for_selector('#info[open]')
        verifier(joue(page, 'chats', 1500), 'une fenêtre ouverte (les règles) ne coupe pas la musique')
        page.keyboard.press('Escape')
        ctx.close()
        ctx, page = nouvelle(sauvegarde(100))
        page.goto(URL)
        geste(page, '#home h1')
        page.click('#finiBadge')
        page.wait_for_selector('#cine:not([hidden])')
        verifier(joue(page, 'maison'), 'histoire de la fin : la musique de la maison')
        ctx.close()

        print('Les boutons du jeu')
        ctx, page = nouvelle(sauvegarde(0))
        page.goto(URL + '?level=1')
        page.wait_for_selector('#play:not([hidden])')
        geste(page, '.brand')
        joue(page, 'lucioles')
        page.evaluate('__sonsJoues.splice(0)')
        page.locator('#board .cell').nth(5).click()
        page.wait_for_timeout(300)
        verifier('mark' in page.evaluate('__sonsJoues.splice(0)'), 'une croix : un petit bruitage')
        page.click('#music')
        verifier(muette(page), 'bouton musique : la musique s\'arrête')
        verifier(page.evaluate("document.getElementById('music').classList.contains('off')") and page.get_attribute('#music', 'aria-pressed') == 'false',
                 'bouton musique barré (forme) et aria-pressed="false"')
        page.locator('#board .cell').nth(5).click()
        page.wait_for_timeout(300)
        verifier('mark' in page.evaluate('__sonsJoues.splice(0)'), 'musique coupée : les bruitages restent')
        verifier(page.get_attribute('#sfx', 'aria-pressed') == 'true', 'musique coupée : le bouton des bruitages ne bouge pas')
        page.click('#sfx')
        page.evaluate('__sonsJoues.splice(0)')
        page.locator('#board .cell').nth(5).click()
        page.wait_for_timeout(300)
        verifier(page.evaluate('__sonsJoues.splice(0)') == [], 'bouton bruitages : plus de bruitage')
        page.click('#music')
        verifier(joue(page, 'lucioles'), 'bruitages coupés : la musique revient seule avec son bouton')
        verifier(json.loads(page.evaluate("localStorage.getItem('ludi.v1.son')")) == {'musique': True, 'bruitages': False, 'voix': True},
                 'ouvert seul : le réglage est gardé par le kit sur l\'appareil (ludi.v1.son)')
        page.reload()
        page.wait_for_selector('#play:not([hidden])')
        verifier(page.get_attribute('#sfx', 'aria-pressed') == 'false' and page.get_attribute('#music', 'aria-pressed') == 'true',
                 'après rechargement : le réglage est retrouvé')
        page.click('#sfx')
        print('Jeu caché, puis revenu')
        geste(page, '.brand')
        joue(page, 'lucioles')
        page.evaluate("Object.defineProperty(document, 'hidden', {value: true, configurable: true}); document.dispatchEvent(new Event('visibilitychange'))")
        verifier(muette(page), 'jeu caché : la musique s\'arrête')
        page.evaluate("Object.defineProperty(document, 'hidden', {value: false, configurable: true}); document.dispatchEvent(new Event('visibilitychange'))")
        verifier(joue(page, 'lucioles'), 'jeu revenu : la musique reprend')
        ctx.close()

        print('Une vieille sauvegarde avec sound: false')
        vieille = {**sauvegarde(3), 'sound': False}
        ctx, page = nouvelle(vieille)
        page.goto(URL)
        geste(page, '#home h1')
        verifier(joue(page, 'maison'), 'sound: false dans la sauvegarde : la musique joue quand même')
        verifier(page.get_attribute('#sfx', 'aria-pressed') == 'true', 'et les bruitages sont allumés')
        page.click('#continue')
        page.wait_for_selector('#play:not([hidden])')
        page.wait_for_timeout(200)
        verifier('sound' not in json.loads(page.evaluate(f"localStorage.getItem('{CLE}')")), 'le jeu ne garde plus « sound » dans sa sauvegarde')
        ctx.close()

        print('Dans Ludiworld (un faux launcher)')
        ctx = nav.new_context(viewport={'width': 390, 'height': 844}, locale='fr-FR')
        lanceur = """<!doctype html><meta charset="utf-8"><body style="margin:0">
<iframe id="jeu" src="%s" style="width:390px;height:844px;border:0" allow="autoplay"></iframe>
<script>
window.recus = [];
const jeu = document.getElementById('jeu');
window.envoyer = m => jeu.contentWindow.postMessage(m, '*');
addEventListener('message', e => {
  if (!e.data || typeof e.data !== 'object') return;
  window.recus.push(e.data);
  if (e.data.type === 'ludi:hello') envoyer({type: 'ludi:welcome', player: {name: 'Test'}, save: null, son: {musique: false, bruitages: true, voix: true}});
});
</script>""" % URL
        # Le faux launcher est servi par un vrai serveur, à une autre adresse (port 7361) : le kit lit son origine.
        dossier = tempfile.mkdtemp()
        pathlib.Path(dossier, 'lanceur.html').write_text(lanceur, encoding='utf-8')
        serveurs.append(subprocess.Popen([sys.executable, '-m', 'http.server', '7361', '--bind', '127.0.0.1'], cwd=dossier,
                                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL))
        for _ in range(50):
            try:
                urllib.request.urlopen(LANCEUR, timeout=1)
                break
            except Exception:
                time.sleep(0.1)
        page = ctx.new_page()
        page.on('pageerror', lambda e: erreurs.append(str(e)))
        page.goto(LANCEUR)
        page.wait_for_function("recus.some(m => m.type === 'ludi:hello')")
        jeu = page.frame_locator('#jeu')
        cadre = page.frame(url=lambda u: u.startswith(URL))
        cadre.wait_for_selector('#home:not([hidden])')
        cadre.wait_for_function("document.getElementById('music').getAttribute('aria-pressed') === 'false'")
        jeu.locator('#home h1').click()
        time.sleep(1.5)
        verifier(not cadre.evaluate('__musique()')['joue'], 'ludi:welcome avec musique coupée : pas de musique, même après un geste')
        verifier(cadre.get_attribute('#sfx', 'aria-pressed') == 'true', 'ludi:welcome : les bruitages restent allumés')
        page.evaluate("envoyer({type: 'ludi:son', son: {musique: true, bruitages: true, voix: true}})")
        verifier(joue(cadre, 'maison'), 'ludi:son du launcher (musique rallumée) : la musique joue')
        page.evaluate("envoyer({type: 'ludi:son', son: {musique: true, bruitages: false, voix: true}})")
        cadre.wait_for_timeout(300)
        verifier(cadre.get_attribute('#sfx', 'aria-pressed') == 'false' and cadre.evaluate('__musique()')['joue'],
                 'ludi:son (bruitages coupés) : le bouton est barré, la musique continue')
        page.evaluate('recus.length = 0')
        jeu.locator('#music').click()
        page.wait_for_timeout(300)
        envoi = [m for m in page.evaluate('recus') if m.get('type') == 'ludi:son']
        verifier(len(envoi) == 1 and envoi[0]['son'] == {'musique': False, 'bruitages': False, 'voix': True},
                 f'le bouton du jeu prévient Ludiworld pour toute la maison ({envoi})')
        verifier(muette(cadre), 'et la musique s\'arrête')
        jeu.locator('#music').click()
        joue(cadre, 'maison')
        page.evaluate("envoyer({type: 'ludi:pause', reason: 'temps'})")
        verifier(muette(cadre), 'ludi:pause : la musique s\'arrête')
        ctx.close()

        print('Hors ligne')
        ctx, page = nouvelle(sauvegarde(0))
        page.goto(URL)
        page.evaluate('navigator.serviceWorker.ready')
        page.wait_for_timeout(500)
        en_cache = page.evaluate("""(async () => { const out = [];
          for (const k of await caches.keys()) for (const r of await (await caches.open(k)).keys()) out.push(new URL(r.url).pathname);
          return out; })()""")
        musiques = sorted(p.rsplit('/', 1)[-1] for p in en_cache if '/musique/' in p)
        verifier(musiques == ['bois.mp3', 'chats.mp3', 'hiboux.mp3', 'lucioles.mp3', 'maison.mp3', 'moutons.mp3', 'pandas.mp3'], f'les sept musiques sont dans le cache hors ligne ({musiques})')
        verifier(any(p.endswith('/musique.js') for p in en_cache), 'musique.js est dans le cache')
        ctx.set_offline(True)
        page.reload()
        page.wait_for_selector('#home:not([hidden])')
        geste(page, '#home h1')
        verifier(joue(page, 'maison'), 'hors ligne (page rechargée sans réseau) : la musique joue depuis le cache')
        ctx.close()

        verifier(not erreurs, f'aucune erreur JavaScript ({erreurs[:3]})')
        nav.close()
finally:
    for s in serveurs + ([serveur] if serveur else []):
        s.terminate()
print('ÉCHECS :' if echecs else 'Tout est bon.', *echecs, sep='\n  ')
sys.exit(1 if echecs else 0)
