"""L'histoire : intro en grandes images au premier départ, arrivée et merci des pandas, fin quand les 100 enclos sont rangés, marque « Fini »."""
import asyncio,json,os
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parent
OUT=ROOT/'captures'/'histoire';OUT.mkdir(parents=True,exist_ok=True)
URL=os.environ.get('ENCLOS_URL','http://localhost:7374/')
KEY='les-petits-enclos.v1'
SEED="const seed=sessionStorage.getItem('testseed');if(seed){localStorage.setItem('les-petits-enclos.v1',seed);sessionStorage.removeItem('testseed');}"
async def solve(page,level):
    # Pose les animaux de la solution (case = ligne * taille + colonne).
    sol=await page.evaluate(f'PUZZLES.levels[{level-1}].solution')
    n=len(sol)
    for r,c in enumerate(sol):
        await page.locator(f'[data-cell="{r*n+c}"]').dblclick(delay=60);await page.wait_for_timeout(380)
async def main():
    async with async_playwright() as p:
        browser=await p.chromium.launch(args=['--mute-audio'])
        for name,view in [('telephone',{'width':390,'height':844}),('tablette',{'width':1024,'height':768})]:
            ctx=await browser.new_context(viewport=view,locale='fr-FR',has_touch=True)
            await ctx.add_init_script(SEED)
            page=await ctx.new_page();errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
            # 1. Premier départ : l'histoire en grandes images (tour 75), deux pages, puis la grille 1.
            await page.goto(URL);await page.locator('#continue').click()
            recit=page.locator('#recit');await recit.wait_for(state='visible');cine=page.locator('#cine')
            # La petite vidéo d'abord (tour 78), sans légende ; à la fin elle passe d'elle-même à l'image 1.
            await page.wait_for_function("document.querySelector('#recit video')?.currentTime>1.5")
            assert await page.locator('.recit-texte').inner_text()==''
            await page.screenshot(path=str(OUT/f'{name}-intro-video.png'))
            await page.wait_for_function("!document.querySelector('#recit').dataset.film&&document.querySelector('#recit').dataset.page==='1'",timeout=25000)
            assert await page.locator('#recit video').count()==0
            assert await page.locator('#fini').is_hidden()
            assert 'échappés' in await page.locator('.recit-texte').inner_text()
            assert await page.locator('.recit-qui').inner_text()==''
            await page.wait_for_timeout(700);await page.screenshot(path=str(OUT/f'{name}-intro-1.png'))
            await page.locator('.recit-suite').click(force=True)
            assert 'berger' in await page.locator('.recit-qui').inner_text()
            await page.wait_for_timeout(700);await page.screenshot(path=str(OUT/f'{name}-intro-2.png'))
            await page.locator('.recit-suite').click(force=True)
            # Puis l'arrivée chez les lucioles (tour 79), une page, et la grille 1.
            await page.wait_for_function("document.querySelector('#recit').dataset.histoire==='arrivee-lucioles'")
            await page.wait_for_timeout(700);await page.screenshot(path=str(OUT/f'{name}-arrivee-lucioles.png'))
            await page.locator('.recit-suite').click(force=True);await page.locator('#play').wait_for(state='visible')
            assert await recit.is_hidden() and await cine.is_hidden()
            assert json.loads(await page.evaluate(f'localStorage.getItem("{KEY}")'))['introSeen'] is True
            # 2. Pas d'intro la deuxième fois ; « Revoir le début de l'histoire » la remontre, « Passer » la ferme.
            await page.locator('#map').click();await page.locator('#carteRetour').click();await page.locator('#home .story').click();await recit.wait_for(state='visible')
            await page.locator('.recit-passer').click();assert await recit.is_hidden() and await page.locator('#home').is_visible()
            await page.locator('#continue').click()
            await page.locator('#play').wait_for(state='visible');assert await recit.is_hidden()
            # 2 bis. L'arrivée chez les pandas (une fois), puis le merci quand les vingt parcs sont remplis.
            seed={'version':2,'lang':'fr','current':21,'completed':list(range(1,21)),'introSeen':True}
            await page.evaluate(f"sessionStorage.setItem('testseed',{json.dumps(json.dumps(seed))})")
            await page.goto(URL);await page.locator('#homeMondes').click()
            await recit.wait_for(state='visible');assert await page.locator('#recit').get_attribute('data-histoire')=='arrivee-pandas'
            await page.wait_for_timeout(700);await page.screenshot(path=str(OUT/f'{name}-arrivee-pandas.png'))
            await page.locator('.recit-suite').click(force=True);await page.locator('.recit-suite').click(force=True)
            assert await recit.is_hidden() and await page.locator('#carte').is_visible()
            await page.locator('#carteRetour').click();await page.locator('#homeMondes').click()
            await page.wait_for_timeout(300);assert await recit.is_hidden()
            await page.locator('#carteRetour').click();await page.locator('#home').wait_for(state='visible')
            assert await page.locator('.titre-objet[data-objet=pandas]').count()==0  # pas encore de mangeoire : les pandas ne sont pas rangés
            assert await page.locator('.titre-objet[data-objet=lucioles]').count()==1  # la lanterne : les lucioles sont rangées
            seed={'version':2,'lang':'fr','current':40,'completed':list(range(1,40)),'introSeen':True,'recits':['arrivee-pandas']}
            await page.evaluate(f"sessionStorage.setItem('testseed',{json.dumps(json.dumps(seed))})")
            await page.goto(URL+'?level=40');await page.locator('#play').wait_for(state='visible')
            await solve(page,40)
            await page.locator('#carte').wait_for(state='visible',timeout=5000)
            await recit.wait_for(state='visible',timeout=5000);assert await page.locator('#recit').get_attribute('data-histoire')=='merci-pandas'
            await page.wait_for_timeout(700);await page.screenshot(path=str(OUT/f'{name}-merci-pandas.png'))
            await page.locator('.recit-suite').click(force=True)
            assert 'Panda' in await page.locator('.recit-qui').inner_text()
            await page.locator('.recit-suite').click(force=True);assert await recit.is_hidden() and await page.locator('#carte').is_visible()
            assert 'merci-pandas' in json.loads(await page.evaluate(f'localStorage.getItem("{KEY}")'))['recits']
            # La récompense qui reste (tour 77) : la mangeoire sur la table de l'écran titre.
            await page.locator('#carteRetour').click();await page.locator('#home').wait_for(state='visible')
            await page.locator('.titre-objet[data-objet=pandas]').wait_for(state='visible')
            await page.wait_for_timeout(500);await page.screenshot(path=str(OUT/f'{name}-mangeoire.png'))
            # 3. La fin : 99 enclos déjà rangés, on range le 100e.
            seed={'version':2,'lang':'fr','current':100,'completed':list(range(1,100)),'introSeen':True}
            await page.evaluate(f"sessionStorage.setItem('testseed',{json.dumps(json.dumps(seed))})")
            await page.goto(URL+'?level=100');await page.locator('#play').wait_for(state='visible')
            await solve(page,100)
            # Le merci du dernier monde (les chats), puis la fin.
            await recit.wait_for(state='visible',timeout=8000);assert await page.locator('#recit').get_attribute('data-histoire')=='merci-chats'
            await page.wait_for_timeout(700);await page.screenshot(path=str(OUT/f'{name}-merci-chats.png'))
            await page.locator('.recit-suite').click(force=True);await page.locator('.recit-suite').click(force=True)
            await cine.wait_for(state='visible')
            await page.wait_for_timeout(2500)
            await page.screenshot(path=str(OUT/f'{name}-fin-video.png'))
            await page.wait_for_function("document.querySelector('#cine').classList.contains('texte')",timeout=15000)
            await page.wait_for_timeout(1000)
            assert await page.locator('#cine h2').inner_text()=='Fin'
            await page.screenshot(path=str(OUT/f'{name}-fin-texte.png'))
            await page.locator('#cine .go').click()
            await page.locator('#victory').wait_for(state='visible')
            assert 'cinq mondes' in await page.locator('#winTitle').inner_text()
            await page.locator('#winMap').click()
            # 4. La marque « Fini » sur l'accueil (plus d'étoiles), et le kit le sait.
            await page.locator('#fini').wait_for(state='visible')
            assert 'Fini' in await page.locator('#finiBadge').inner_text()
            assert await page.locator('#complet').count()==0
            await page.screenshot(path=str(OUT/f'{name}-accueil-fini.png'))
            etat=await page.evaluate("JSON.parse(localStorage.getItem('ludi.v1.les-petits-enclos')||'{}').etat")
            assert etat and etat['fini'] is True,etat
            # 5. Revoir la fin depuis la marque.
            await page.locator('#finiBadge').click();await cine.wait_for(state='visible')
            await page.evaluate("document.querySelector('#cine .passer').click()")
            await page.wait_for_function("document.querySelector('#cine').classList.contains('texte')")
            await page.locator('#cine .go').click();assert await cine.is_hidden()
            assert not errors,errors
            await ctx.close()
        # 6. Mouvement réduit, en anglais : l'histoire s'ouvre aussi avant l'entraînement.
        ctx=await browser.new_context(viewport={'width':390,'height':844},locale='en-US',reduced_motion='reduce')
        page=await ctx.new_page();await page.goto(URL);await page.locator('#training').click()
        await page.locator('#recit').wait_for(state='visible')
        assert 'ran away' in await page.locator('.recit-texte').inner_text()
        await page.locator('.recit-passer').click();await page.locator('#trainingCard').wait_for(state='visible')
        await ctx.close();await browser.close()
    print('histoire : intro, fin, Fini, mouvement réduit : ok')
asyncio.run(main())
