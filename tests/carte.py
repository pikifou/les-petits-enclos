"""La carte du monde des pandas (tour 72, ADR-016) : le grand enclos remplace la liste des niveaux,
une grille finie fait rentrer ses pandas dans leur parc, « Continuer » ramène à la carte."""
import asyncio,json,os
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parent
OUT=ROOT/'captures';OUT.mkdir(exist_ok=True)
URL=os.environ.get('ENCLOS_URL','http://localhost:7374/')
KEY='les-petits-enclos.v1'
async def main():
    async with async_playwright() as p:
        browser=await p.chromium.launch(args=['--mute-audio'])
        for nom,vue in (('telephone',{'width':390,'height':844}),('tablette',{'width':1024,'height':768})):
            ctx=await browser.new_context(viewport=vue,locale='fr-FR',has_touch=True)
            # Le premier monde fini et cinq grilles des pandas (21 à 25) : la grille 26 est ouverte.
            graine={'version':2,'introSeen':True,'completed':list(range(1,26)),'current':26}
            await ctx.add_init_script(f"if(!sessionStorage.getItem('fait')){{localStorage.setItem('{KEY}',JSON.stringify({json.dumps(graine)}));sessionStorage.setItem('fait','1')}}")
            page=await ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            page.set_default_timeout(8000)
            await page.goto(URL)
            await page.locator('#homeMondes').click()
            assert await page.locator('#carte').is_visible() and not await page.locator('#levels').is_visible()
            assert 'Pandas' in await page.locator('#carteTitre').inner_text()
            assert await page.locator('.carte-parc').count()==20
            assert await page.locator('.carte-parc.fait').count()==5
            assert await page.locator('.carte-parc:disabled').count()==14
            courant=page.locator('.carte-parc.courant');assert await courant.inner_text()=='26'
            vus=await page.evaluate("[...document.querySelectorAll('#carteAnimaux img')].filter(i=>!i.hidden).length")
            assert vus>=15,vus
            # Le pré tient dans l'écran.
            r=await page.locator('#carteParc').bounding_box()
            assert r['x']>=0 and r['y']>0 and r['x']+r['width']<=vue['width'] and r['y']+r['height']<=vue['height'],r
            await page.wait_for_timeout(400);await page.screenshot(path=str(OUT/f'carte-{nom}.png'))
            await courant.click()
            assert await page.locator('#play').is_visible() and not await page.locator('#carte').is_visible()
            assert await page.locator('#number').inner_text()=='26'
            lv=await page.evaluate('PUZZLES.levels[25]')
            for row,col in enumerate(lv['solution']):await page.locator(f'[data-cell="{row*lv["size"]+col}"]').press('Enter')
            # Pas de fenêtre : les animaux sautent de joie, un bandeau, puis la carte s'ouvre seule.
            assert await page.locator('#joie').is_visible() and not await page.locator('#victory').is_visible()
            await page.wait_for_timeout(500);await page.screenshot(path=str(OUT/f'carte-{nom}-joie.png'))
            await page.locator('#carte').wait_for(state='visible',timeout=4000)
            assert not await page.locator('#joie').is_visible()
            assert await page.locator('.carte-parc.fait').count()==6
            assert await page.locator('.carte-parc.courant').inner_text()=='27'
            assert await page.locator('#carteAnimaux img.arrive').count()>=3
            await page.wait_for_timeout(1300);await page.screenshot(path=str(OUT/f'carte-{nom}-apres.png'))
            # La langue suit sur la carte ; « Mondes » ramène à l'accueil.
            await page.evaluate("document.getElementById('language').click()")
            assert 'Panda Valley' in await page.locator('#carteTitre').inner_text()
            await page.evaluate("document.getElementById('language').click()")
            await page.locator('#carteRetour').click()
            assert await page.locator('#home').is_visible() and not await page.locator('#carte').is_visible()
            # Les cinq mondes en bas de la carte : on passe de l'un à l'autre ; ceux qui ne sont pas ouverts restent fermés.
            await page.locator('#homeMondes').click()
            assert await page.locator('.monde-jeton').count()==5 and await page.locator('.monde-jeton.ici').count()==1
            assert await page.locator('.monde-jeton:disabled').count()==3
            await page.locator('.monde-jeton').nth(0).click()
            assert 'Lucioles' in await page.locator('#carteTitre').inner_text()
            assert await page.locator('.carte-parc.fait').count()==20
            assert not errors,errors
            await ctx.close()
        await browser.close()
    print('carte ok')
asyncio.run(main())
