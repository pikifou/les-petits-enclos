"""L'histoire : intro au premier départ (vidéo puis image et texte), fin quand les 200 enclos sont rangés, marque « Fini »."""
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
            # 1. Premier départ : la vidéo d'intro, « Passer », puis l'image et le texte.
            await page.goto(URL);await page.locator('#continue').click()
            cine=page.locator('#cine');await cine.wait_for(state='visible')
            assert await page.locator('#fini').is_hidden()
            await page.wait_for_timeout(1500)
            playing=await page.evaluate("(()=>{const v=document.querySelector('#cine video');return !v.hidden&&v.currentTime>0})()")
            await page.screenshot(path=str(OUT/f'{name}-intro-video.png'))
            if playing: await page.locator('#cine .passer').click()
            await page.wait_for_function("document.querySelector('#cine').classList.contains('texte')")
            await page.wait_for_timeout(1000)
            assert 'échappés' in await page.locator('#cine .l1').inner_text()
            await page.screenshot(path=str(OUT/f'{name}-intro-texte.png'))
            await page.locator('#cine .go').click();await page.locator('#play').wait_for(state='visible')
            assert await cine.is_hidden()
            assert json.loads(await page.evaluate(f'localStorage.getItem("{KEY}")'))['introSeen'] is True
            # 2. Pas d'intro la deuxième fois.
            await page.locator('#map').click();await page.locator('#continue').click()
            await page.locator('#play').wait_for(state='visible');assert await cine.is_hidden()
            # 3. La fin : 199 enclos déjà rangés, on range le 200e.
            seed={'version':1,'lang':'fr','current':200,'completed':list(range(1,200)),'bestStars':{str(i):(3 if i%2 else 2) for i in range(1,200)},'introSeen':True}
            await page.evaluate(f"sessionStorage.setItem('testseed',{json.dumps(json.dumps(seed))})")
            await page.goto(URL+'?level=200');await page.locator('#play').wait_for(state='visible')
            await solve(page,200)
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
            # 4. La marque « Fini » et les étoiles sur l'accueil, et le kit le sait.
            await page.locator('#fini').wait_for(state='visible')
            assert 'Fini' in await page.locator('#finiBadge').inner_text()
            assert '/ 600' in await page.locator('#complet').inner_text()
            await page.screenshot(path=str(OUT/f'{name}-accueil-fini.png'))
            etat=await page.evaluate("JSON.parse(localStorage.getItem('ludi.v1.les-petits-enclos')||'{}').etat")
            assert etat and etat['fini'] is True and 0<etat['complet']<=1,etat
            # 5. Revoir la fin depuis la marque.
            await page.locator('#finiBadge').click();await cine.wait_for(state='visible')
            await page.evaluate("document.querySelector('#cine .passer').click()")
            await page.wait_for_function("document.querySelector('#cine').classList.contains('texte')")
            await page.locator('#cine .go').click();assert await cine.is_hidden()
            assert not errors,errors
            await ctx.close()
        # 6. Mouvement réduit : directement l'image et le texte, sans vidéo.
        ctx=await browser.new_context(viewport={'width':390,'height':844},locale='en-US',reduced_motion='reduce')
        page=await ctx.new_page();await page.goto(URL);await page.locator('#training').click()
        await page.wait_for_function("document.querySelector('#cine').classList.contains('texte')")
        assert await page.locator('#cine video').is_hidden()
        assert 'ran away' in await page.locator('#cine .l1').inner_text()
        await page.locator('#cine .go').click();await page.locator('#trainingCard').wait_for(state='visible')
        await ctx.close();await browser.close()
    print('histoire : intro, fin, Fini, mouvement réduit : ok')
asyncio.run(main())
