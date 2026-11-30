"""L'aide explicite (ce qu'il faut faire, pourquoi, montré sur la grille), l'avertissement quand l'enfant est bloqué,
l'animal mal placé qui reste, et la voix au toucher."""
import asyncio,json,os
from pathlib import Path
from playwright.async_api import async_playwright
URL=os.environ.get('ENCLOS_URL','http://localhost:7374/')
KEY='les-petits-enclos.v1'
OUT=Path(__file__).resolve().parent/'captures';OUT.mkdir(exist_ok=True)
ETAT='''()=>({faire:aidePhrase.textContent,pourquoi:aidePourquoi.hidden?'':aidePourquoi.textContent,avant:aideAvant.hidden?'':aideAvant.textContent,ouvert:aide.open,
 alerte:aide.classList.contains('alerte'),zone:document.querySelectorAll('.aide-zone').length,cibles:[...document.querySelectorAll('.aide-cible')].map(c=>+c.dataset.cell),
 montre:document.querySelectorAll('.aide-croix,.aide-animal,.aide-effacer').length,etoiles:document.querySelectorAll('#stars,.star,#winStars').length,dit:[...window.__dit]})'''
async def ouvrir(browser,level,size=(390,844),records=None):
 ctx=await browser.new_context(viewport={'width':size[0],'height':size[1]},locale='fr-FR')
 data={'version':2,'lang':'fr','current':level,'introSeen':True,'completed':list(range(1,level)),'records':records or {}}
 await ctx.add_init_script("localStorage.setItem('%s',%s);window.__dit=[];window.speechSynthesis&&(speechSynthesis.speak=u=>__dit.push(u.text))"%(KEY,json.dumps(json.dumps(data))))
 page=await ctx.new_page();page.set_default_timeout(8000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 await page.goto(URL+f'?level={level}');await page.locator('#board').wait_for()
 return ctx,page,errors
async def poser(page,cell):
 await page.locator(f'[data-cell="{cell}"]').press('Enter');await page.wait_for_timeout(250)
async def croix(page,cell):
 await page.locator(f'[data-cell="{cell}"]').press(' ');await page.wait_for_timeout(120)
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(args=['--mute-audio']);bilan=[]
  # 1. Le bouton d'aide : ce qu'il faut faire, pourquoi, et la case montrée tout de suite. Plus d'étoiles.
  ctx,page,errors=await ouvrir(browser,55)
  e=await page.evaluate(ETAT);assert e['etoiles']==0,e
  await page.locator('#hint').click();e=await page.evaluate(ETAT)
  assert e['ouvert'] and e['faire'] and e['pourquoi'] and e['montre']>0 and e['zone']>0,e
  assert e['dit']==[],'rien ne se lit tout seul'
  await page.screenshot(path=str(OUT/'aide-1-indice.png'))
  await page.locator('#aideTexte').click();e=await page.evaluate(ETAT)
  assert e['dit']==[f"{e['faire']} {e['pourquoi']}"],e
  for c in e['cibles']:
   if 'Pose' in e['faire']:await poser(page,c)
   else:await croix(page,c)
  e=await page.evaluate(ETAT);assert not e['ouvert'] and e['zone']==0,e
  assert 'Bravo' not in await page.locator('#feedback').inner_text() and 'Bien' not in await page.locator('#feedback').inner_text()
  assert not errors,errors;bilan.append('indice explicite, voix au toucher, fermé une fois fait, rien de validé');await ctx.close()
  # 2. Les croix automatiques ; un animal posé contre un autre est refusé sans fenêtre : l'animal qui gêne s'éclaire, une ligne dit pourquoi.
  ctx,page,errors=await ouvrir(browser,2)
  sol=await page.evaluate('PUZZLES.levels[1].solution');n=await page.evaluate('PUZZLES.levels[1].size')
  a=n*1+sol[1];await poser(page,a);voisin=a-n+(1 if sol[1]<n-1 else -1)
  autos=await page.locator('#board .cross.auto').count();assert autos>=5,autos
  assert 'Bien' not in await page.locator('#feedback').inner_text()
  await croix(page,voisin);assert await page.locator(f'[data-cell="{voisin}"] .cross:not(.auto)').count()==0,'une croix automatique ne se change pas'
  await poser(page,voisin);e=await page.evaluate(ETAT)
  assert not e['ouvert'] and await page.locator(f'[data-cell="{voisin}"] img').count()==0,e
  assert (await page.locator('#feedback').inner_text()).startswith('Pas ici : cette case touche une luciole'),await page.locator('#feedback').inner_text()
  assert await page.locator(f'[data-cell="{a}"].gene').count()==1
  await page.screenshot(path=str(OUT/'aide-2-pas-ici.png'))
  await poser(page,a);assert await page.locator('#board .cross.auto').count()==0,'retirer l’animal libère ses croix'
  assert not errors,errors;bilan.append('croix automatiques, animal refusé sans fenêtre');await ctx.close()
  # 3. Une ligne toute barrée : l'avertissement s'ouvre tout seul et montre la croix de trop.
  ctx,page,errors=await ouvrir(browser,2)
  for c in range(n):await croix(page,2*n+c)
  e=await page.evaluate(ETAT)
  assert e['ouvert'] and e['alerte'] and e['avant']=='Attention, tu es bloqué !' and e['faire'].startswith('Efface') and 2*n+sol[2] in e['cibles'] and all(c//n==2 for c in e['cibles']),e
  await croix(page,2*n+sol[2]);e=await page.evaluate(ETAT);assert not e['ouvert'],e
  assert not errors,errors;await ctx.close()
  # 3 bis. Une grille du niveau 2 bloquée en haut : deux animaux, la ligne du haut barrée. Seules les deux croix qu'aucun animal n'interdit sont montrées.
  marks=[0]*16;heads=[-1]*16;marks[4]=1;heads[4]=0;marks[13]=1;heads[13]=1
  for i in [0,1,2,3,5,6,7,8,9,12,14,15]:marks[i]=2
  ctx,page,errors=await ouvrir(browser,2,records={'2':{'marks':marks,'heads':heads,'selected':2,'errors':0}})
  await page.wait_for_timeout(300)
  e=await page.evaluate(ETAT)
  assert e['ouvert'] and e['alerte'] and e['faire']=='Efface ces deux croix.' and e['cibles']==[2,3] and 'interdit' in e['pourquoi'],e
  await page.screenshot(path=str(OUT/'aide-3-bloque-croix.png'))
  # Fermé une fois, l'avertissement ne revient pas pour le même problème : les marques restent sur la grille.
  await page.locator('#aideOk').click()
  await croix(page,3);await page.wait_for_timeout(450);e=await page.evaluate(ETAT)
  assert not e['ouvert'] and await page.locator('[data-cell="2"].probleme').count()==1,e
  await croix(page,2);await page.wait_for_timeout(450);e=await page.evaluate(ETAT)
  assert not e['ouvert'] and await page.locator('.probleme').count()==0,e
  assert not errors,errors;bilan.append('croix pas sûres montrées, pas la croix fausse ; pas rouvert ; marques gardées');await ctx.close()
  # 4. Un animal permis mais mal placé reste sur la grille ; l'aide dit de le retirer.
  ctx,page,errors=await ouvrir(browser,55)
  sol=await page.evaluate('PUZZLES.levels[54].solution');n=await page.evaluate('PUZZLES.levels[54].size')
  faux=await page.evaluate('''()=>{const l=PUZZLES.levels[54],n=l.size;for(let c=0;c<n*n;c++){if(l.solution[Math.floor(c/n)]===c%n)continue;const m=Array(n*n).fill(0);m[c]=1;if(!EnclosAide.impasse(l,m))return c;}return -1}''')
  await poser(page,faux);assert await page.locator(f'[data-cell="{faux}"] img').count()==1
  e=await page.evaluate(ETAT);assert not e['ouvert'],e
  await page.locator('#hint').click();e=await page.evaluate(ETAT)
  assert e['ouvert'] and e['faire'] and e['cibles'],e
  await page.screenshot(path=str(OUT/'aide-4-animal-mal-place.png'))
  assert not errors,errors;bilan.append('animal mal placé gardé');await ctx.close()
  # 5. Un animal mal placé qui vide un groupe : l'avertissement s'ouvre tout seul.
  ctx,page,errors=await ouvrir(browser,55)
  cas=await page.evaluate('''()=>{const l=PUZZLES.levels[54],n=l.size;for(let c=0;c<n*n;c++){if(l.solution[Math.floor(c/n)]===c%n)continue;const m=Array(n*n).fill(0);m[c]=1;if(EnclosAide.impasse(l,m))return c;}return -1}''')
  if cas>=0:
   await poser(page,cas);e=await page.evaluate(ETAT)
   assert e['alerte'] and e['faire']=='Retire ce hibou.' and e['cibles']==[cas],e
   await page.screenshot(path=str(OUT/'aide-5-bloque-animal.png'));bilan.append('animal qui bloque signalé')
  assert not errors,errors;await ctx.close()
  # 6. En anglais, sur tablette.
  ctx,page,errors=await ouvrir(browser,55,(1180,820))
  await page.evaluate("document.getElementById('language').click()");  # le bouton de langue est caché pendant une grille (Julien, 25 novembre)
  await page.locator('#hint').click()
  e=await page.evaluate(ETAT);assert e['faire'].isascii() and e['pourquoi'] and await page.locator('#aideOk').get_attribute('aria-label')=='Got it',e
  box=await page.locator('#board').bounding_box();panel=await page.locator('#aide').bounding_box()
  assert box['x']+box['width']<=panel['x']+1 or box['y']+box['height']<=panel['y']+1,(box,panel)
  await page.screenshot(path=str(OUT/'aide-6-tablette-en.png'))
  assert not errors,errors;bilan.append('anglais, tablette');await ctx.close()
  # 7. Une partie de l'ancien jeu (200 grilles) : les grilles finies qui restent dans le jeu restent finies.
  ctx=await browser.new_context(viewport={'width':390,'height':844},locale='fr-FR')
  await ctx.add_init_script("localStorage.getItem('%s')||localStorage.setItem('%s',JSON.stringify({version:1,lang:'fr',introSeen:true,completed:[1,2,3,61,190],current:62,bestStars:{1:3}}))"%(KEY,KEY))
  page=await ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  await page.goto(URL);await page.locator('#home').wait_for()
  nouveau=await page.evaluate("PUZZLES.levels.find(l=>l.ancien===61).id")
  assert await page.locator('#total').inner_text()=='4 / 100',await page.locator('#total').inner_text()
  await page.locator('#map').count()
  await page.evaluate("document.getElementById('continue').click()")
  if await page.locator('#recit').is_visible():await page.locator('.recit-passer').click()  # l'arrivée dans le monde, une fois
  await page.locator('#board').wait_for()
  d=json.loads(await page.evaluate(f'localStorage.getItem("{KEY}")'))
  assert d['version']==2 and sorted(d['completed'])==sorted([1,2,3,nouveau]) and 'bestStars' not in d,d
  assert not errors,errors;bilan.append('ancienne partie reprise');await ctx.close()
  print(json.dumps({'resultat':'aide OK','details':bilan},ensure_ascii=False))
  await browser.close()
asyncio.run(main())
