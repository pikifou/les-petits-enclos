"""Erreurs, étoiles, appui long et lisibilité sur les vraies tailles d'écran."""
import asyncio,json,os
from pathlib import Path
from playwright.async_api import async_playwright
URL=os.environ.get('ENCLOS_URL','http://localhost:7374/')
KEY='les-petits-enclos.v1'
OUT=Path(__file__).resolve().parent/'captures';OUT.mkdir(exist_ok=True)
async def record(page):return json.loads(await page.evaluate(f'localStorage.getItem("{KEY}")'))
async def acknowledge(page):
 if await page.locator('#aide').is_visible():await page.locator('#aideOk').click()
async def hold(page,cell,ms=960):
 b=await page.locator(f'[data-cell="{cell}"]').bounding_box();await page.mouse.move(b['x']+b['width']/2,b['y']+b['height']/2);await page.mouse.down();await page.wait_for_timeout(ms)
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(args=['--mute-audio']);ctx=await browser.new_context(viewport={'width':390,'height':844},locale='fr-FR',has_touch=True)
  page=await ctx.new_page();page.set_default_timeout(8000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  await page.goto(URL+'?level=1');await page.locator('#board').wait_for()
  assert await page.locator('#stars,#winStars,.star').count()==0
  # A long hold never places an animal or shows a clock.
  await hold(page,2,1200);assert await page.locator('.hold-indicator').count()==0
  assert await page.locator('#board img').count()==0
  await page.locator('#board').dispatch_event('pointercancel',{'pointerId':1});await page.mouse.up();await page.wait_for_timeout(250)
  assert await page.locator('.hold-indicator').count()==0
  assert await page.locator('#board img').count()==0
  borders=await page.locator('#board .cell').evaluate_all("cells=>cells.map(c=>[getComputedStyle(c).boxShadow,getComputedStyle(c,'::before').content])")
  assert len(set(style[0] for style in borders))==1
  assert all(style[1]=='none' for style in borders)
  # Legal under the visible rules, but outside the unique solution: the animal stays, no mistake is counted.
  await page.locator('[data-cell="0"]').dblclick(delay=65)
  assert await page.locator('[data-cell="0"] img').count()==1
  assert (await record(page))['records']['1']['errors']==0
  # The help says plainly to remove it, and shows it on the board.
  if await page.locator('#aide').is_hidden():await page.locator('#hint').click()
  assert await page.locator('#aide').is_visible()
  assert (await page.locator('#aidePhrase').inner_text()).startswith('Retire')
  assert await page.locator('[data-cell="0"].aide-cible').count()==1
  assert float(await page.locator('#aidePhrase').evaluate('e=>parseFloat(getComputedStyle(e).fontSize)'))>=16
  await page.locator('#aide').press('Escape');assert await page.locator('#aide').is_visible()
  await page.screenshot(path=str(OUT/'retour-animal-mal-place.png'))
  await page.locator('[data-cell="0"]').dblclick(delay=65);await page.wait_for_timeout(450)
  assert await page.locator('[data-cell="0"] img').count()==0 and await page.locator('#aide').is_hidden()
  # Only a double tap places the animal.
  await page.locator('[data-cell="2"]').dblclick(delay=65)
  assert await page.locator('[data-cell="2"] img').count()==1
  assert await page.locator('[data-cell="2"] .cross').count()==0
  assert await page.locator('#effects .success').count()==0 and 'Bien' not in await page.locator('#feedback').inner_text()
  await page.locator('#undo').click();assert await page.locator('[data-cell="2"] img').count()==0
  assert (await record(page))['records']['1']['errors']==0
  # Two real touchscreen taps, without mouse emulation.
  cdp=await ctx.new_cdp_session(page);box=await page.locator('[data-cell="2"]').bounding_box();point={'x':box['x']+box['width']/2,'y':box['y']+box['height']/2}
  for _ in range(2):
   await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[point]});await page.wait_for_timeout(40)
   await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});await page.wait_for_timeout(60)
  assert await page.locator('[data-cell="2"] img').count()==1
  assert (await record(page))['records']['1']['errors']==0
  # A double tap against a visible rule is refused once, without a panel: the animal in the way lights up, one line says why.
  await page.locator('[data-cell="3"]').dblclick(delay=65);assert (await record(page))['records']['1']['errors']==1
  assert await page.locator('[data-cell="3"] img').count()==0
  assert await page.locator('#aide').is_hidden()
  assert (await page.locator('#feedback').inner_text()).startswith('Pas ici')
  assert await page.locator('[data-cell="2"].gene').count()==1
  await page.screenshot(path=str(OUT/'erreur-regle-ligne.png'))
  await acknowledge(page)
  await page.locator('[data-cell="0"]').press('Enter');assert await page.locator('[data-cell="0"] img').count()==0
  await acknowledge(page)
  await page.reload();assert (await record(page))['records']['1']['errors']==2
  # The count survives undo; a deliberate new attempt resets the board.
  await page.locator('[data-cell="4"]').press('Enter');await page.locator('#undo').click()
  assert (await record(page))['records']['1']['errors']==2
  await page.locator('#reset').click();await page.locator('#info .primary').click();assert await page.locator('#board img').count()==0
  # A moving stroke cancels the long press, including a pause after moving.
  await hold(page,12,50);box=await page.locator('[data-cell="15"]').bounding_box();await page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2,steps=8);await page.wait_for_timeout(1000);assert await page.locator('.hold-indicator').count()==0;await page.mouse.up()
  assert await page.locator('#board .cross').count()==4
  assert await page.locator('#board img').count()==0
  assert (await record(page))['records']['1']['errors']==0
  # The whole row is crossed: the stuck warning opened by itself.
  await acknowledge(page)
  await page.locator('#undo').click();assert await page.locator('#board .cross').count()==0
  # Cancellation before the timer cannot place or penalize later.
  await hold(page,0,80);await page.locator('#board').dispatch_event('pointercancel',{'pointerId':1});await page.mouse.up();await page.wait_for_timeout(500)
  assert (await record(page))['records']['1']['errors']==0
  assert await page.locator('#board .cross').count()==0
  # Finishing: no window, no stars; the animals jump for joy, then the world map opens (tour 79); the grid can be replayed from the map.
  for cell in [2,4,11,13]:await page.locator(f'[data-cell="{cell}"]').press('Enter')
  await page.locator('#joie').wait_for(state='visible');assert not await page.locator('#victory').is_visible() and await page.locator('.star').count()==0
  assert 1 in (await record(page))['completed']
  await page.wait_for_timeout(650)
  await page.screenshot(path=str(OUT/'retour-victoire.png'))
  await page.locator('#carte').wait_for(state='visible',timeout=5000)
  await page.locator('.carte-parc.fait').first.click();assert await page.locator('#number').inner_text()=='1'
  await page.goto(URL+'?level=2');await page.locator('#board').wait_for()
  await page.locator('#hint').click();await page.locator('#aideRegles').click()
  assert await page.locator('.rule-drawing').count()==4
  await page.screenshot(path=str(OUT/'regles-dessinees.png'))
  await page.locator('#info .primary').click()
  # Fit the controls at different portrait/landscape sizes and verify real cell boundaries.
  layouts=[]
  for width,height in [(320,568),(360,640),(390,844),(768,1024),(844,390)]:
   await page.set_viewport_size({'width':width,'height':height})
   # Le plateau peint se recale sur l'événement « resize » : on laisse passer une image.
   await page.wait_for_timeout(120)
   data=await page.evaluate('''()=>({viewport:[innerWidth,innerHeight],scroll:document.documentElement.scrollWidth,actions:document.querySelector('.actions').getBoundingClientRect().toJSON(),board:document.getElementById('board').getBoundingClientRect().toJSON(),cell:getComputedStyle(document.querySelector('.cell')).boxShadow})''')
   assert data['scroll']<=width,data
   assert data['actions']['bottom']<=height,data
   assert data['board']['width']>=min(width-30,240),data
   assert data['cell']=='none';layouts.append(data)
   await page.screenshot(path=str(OUT/f'lecture-{width}-{height}.png'),full_page=True)
  await page.set_viewport_size({'width':390,'height':844});await page.evaluate("document.getElementById('language').click()");await page.locator('#hint').click();await page.locator('#aideRegles').click()
  assert await page.locator('#info h2').inner_text()=='How to play'
  assert await page.locator('.rule-drawing').count()==4
  await page.locator('#info .primary').click()
  # Reduced motion keeps all feedback and the score, without the bounce animations.
  await page.emulate_media(reduced_motion='reduce');await page.locator('#hint').click()
  assert await page.locator('#aide').is_visible() and await page.locator('#aideOk').get_attribute('aria-label')=='Got it'
  await acknowledge(page)
  # Every world explains each mistake on the board.
  other=await browser.new_context(viewport={'width':390,'height':844},locale='fr-FR')
  await other.add_init_script("localStorage.setItem('les-petits-enclos.v1',JSON.stringify({version:2,lang:'fr',completed:Array.from({length:40},(_,i)=>i+1),records:{}}))")
  later=await other.new_page();await later.goto(URL+'?level=41');await later.locator('#board').wait_for()
  a=await later.evaluate('PUZZLES.levels[40].solution[0]');n=await later.evaluate('PUZZLES.levels[40].size')
  await later.locator(f'[data-cell="{a}"]').press('Enter');await later.locator(f'[data-cell="{a+1 if a+1<n else a-1}"]').press('Enter');assert (await later.locator('#feedback').inner_text()).startswith('Pas ici')
  await later.screenshot(path=str(OUT/'erreur-monde-2.png'))
  await later.goto(URL+'?level=40');await later.locator('#board').wait_for()
  a=await later.evaluate('PUZZLES.levels[39].solution[0]');n=await later.evaluate('PUZZLES.levels[39].size')
  await later.locator(f'[data-cell="{a}"]').press('Enter');await later.locator(f'[data-cell="{a+1 if a+1<n else a-1}"]').press('Enter');assert (await later.locator('#feedback').inner_text()).startswith('Pas ici')
  await acknowledge(later);await other.close()
  assert not errors,errors
  print(json.dumps({'resultat':'appui long souris/tactile, animal mal placé gardé, règle visible refusée avec aide, sauvegarde, victoire sans étoiles, annulation, glissement, règles FR/EN et tailles d’écran OK','layouts':layouts},ensure_ascii=True))
  await browser.close()
asyncio.run(main())
