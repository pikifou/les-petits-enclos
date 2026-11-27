const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const Aide=require('../src/aide.js');
const scope={window:{}};vm.runInNewContext(fs.readFileSync(__dirname+'/../src/levels.js','utf8'),scope);
const levels=JSON.parse(JSON.stringify(scope.window.PUZZLES.levels));
const reponse=level=>new Set(level.solution.map((c,r)=>r*level.size+c));
const gagne=(level,marks)=>level.solution.every((c,r)=>marks[r*level.size+c]===1);

// Suit l'aide jusqu'au bout. Sans erreur au départ, chaque étape doit être juste.
function suivre(level,marks,{limite=400,juste=true,vus=null,ordre=null}={}){
  const bon=reponse(level),types={};let pas=0;ordre=ordre||marks.flatMap((m,i)=>m===1?[i]:[]);
  while(!gagne(level,marks)){
    assert.ok(pas++<limite,`trop d'étapes, grille ${level.id}`);
    const e=Aide.etape(level,marks,ordre);
    assert.ok(e&&e.type!=='aucune',`aucune étape trouvée, grille ${level.id}`);
    assert.ok(e.cibles.length>0&&e.zone.length>0);
    const auto=Aide.interdites(level,marks);
    for(const i of e.cibles){
      if(e.action==='animal'){assert.equal(marks[i],0);assert.ok(!auto[i],'jamais sur une croix automatique');if(juste)assert.ok(bon.has(i),`animal hors solution, grille ${level.id}`);}
      if(e.action==='croix'){assert.ok(marks[i]===0&&!auto[i],'une croix déjà là ne se redemande pas');if(juste)assert.ok(!bon.has(i),`croix sur la solution, grille ${level.id}`);}
      if(e.action==='effacer')assert.equal(marks[i],2,'on n’efface qu’une croix du joueur');
      if(e.action==='retirer'||e.action==='retirerUn')assert.equal(marks[i],1,'on ne retire qu’un animal');
    }
    const cle=e.type+(e.cause?'-'+e.cause:'');types[cle]=(types[cle]||0)+1;
    if(vus)vus.push(e);
    const avant=marks;marks=Aide.appliquer(marks,e);
    marks.forEach((m,i)=>{if(m===1&&avant[i]!==1)ordre.push(i);if(m!==1&&avant[i]===1)ordre=ordre.filter(x=>x!==i);});
  }
  return types;
}

test('l’aide résout les 100 grilles pas à pas, sans jamais une étape fausse ; les croix autour d’un animal sont automatiques',()=>{
  const total={};
  for(const level of levels){
    const types=suivre(level,Array(level.size**2).fill(0));
    for(const [k,v] of Object.entries(types))total[k]=(total[k]||0)+v;
  }
  assert.ok(total.seule>0&&total.bloque>0);
  assert.ok(!total.autour,'plus jamais « mets des croix autour » : elles sont automatiques');
  assert.ok(!Object.keys(total).some(k=>k.startsWith('impasse')),'sans erreur, jamais bloqué');
  console.log('étapes par type sur les 100 grilles :',total);
});

test('les croix automatiques : toutes les cases qu’un animal interdit, libérées quand on le retire',()=>{
  const level=levels[0],n=level.size,m=Array(n*n).fill(0);
  m[5]=1;const auto=Aide.interdites(level,m);
  for(let i=0;i<n*n;i++){
    const r=Math.floor(i/n),c=i%n,touche=Math.abs(r-1)<=1&&Math.abs(c-1)<=1;
    const attendu=i!==5&&(touche||r===1||c===1||level.regions[i]===level.regions[5]);
    assert.equal(auto[i],attendu,`case ${i}`);
  }
  m[5]=0;assert.ok(Aide.interdites(level,m).every(x=>!x));
});

test('une grille du niveau 2 bloquée en haut : les deux croix jaunes en haut à droite, pas sûres',()=>{
  const level=levels[1],n=level.size,m=Array(n*n).fill(0);
  m[4]=1;m[13]=1;[0,1,2,3,5,6,7,8,9,12,14,15].forEach(i=>m[i]=2);
  const e=Aide.etape(level,m);
  assert.equal(e.type,'impasse');assert.equal(e.cause,'croix');assert.deepEqual(e.groupe,{kind:'row',index:0});assert.deepEqual(e.cibles,[2,3]);
});

test('une ligne toute barrée sans animal : on montre ses croix pas sûres, dont celle de la place de l’animal',()=>{
  const level=levels[1],n=level.size,bon=reponse(level),marks=Array(n*n).fill(0);
  for(let c=0;c<n;c++)marks[2*n+c]=2;
  const e=Aide.impasse(level,marks);
  assert.equal(e.type,'impasse');assert.equal(e.cause,'croix');
  assert.ok(e.cibles.every(i=>Math.floor(i/n)===2));assert.ok(e.cibles.some(i=>bon.has(i)));
});

test('l’aide ne trahit jamais un animal mal placé tant que rien n’est bloqué',()=>{
  let essais=0;
  for(const level of levels.slice(0,80)){
    const n=level.size,bon=reponse(level);
    for(let faux=0;faux<n*n;faux++){
      if(bon.has(faux))continue;
      const marks=Array(n*n).fill(0);marks[faux]=1;
      if(Aide.impasse(level,marks))continue;
      const e=Aide.etape(level,marks);
      assert.ok(!(e.action||'').startsWith('retirer'),`l’aide a montré l’animal mal placé, grille ${level.id}`);
      essais++;
    }
  }
  assert.ok(essais>100);
});

test('un animal mal placé : en suivant l’aide, on finit bloqué, l’animal est montré, puis la grille se finit',()=>{
  let montres=0;
  for(const level of levels.slice(0,60)){
    const n=level.size,bon=reponse(level);
    const faux=[...Array(n*n).keys()].find(i=>!bon.has(i));
    const marks=Array(n*n).fill(0);marks[faux]=1;const vus=[];
    suivre(level,marks,{juste:false,vus});
    if(vus.some(e=>e.type==='impasse'&&e.cibles.includes(faux)))montres++;
  }
  assert.equal(montres,60);
});

test('une croix posée à tort : en suivant l’aide, elle finit montrée parmi les croix pas sûres, puis la grille se finit',()=>{
  for(const level of levels.slice(0,60)){
    const bon=[...reponse(level)],marks=Array(level.size**2).fill(0),vus=[];
    marks[bon[1]]=2;
    suivre(level,marks,{juste:false,vus});
    assert.ok(vus.some(e=>e.action==='effacer'&&e.cibles.includes(bon[1])),`croix de trop jamais montrée, grille ${level.id}`);
  }
});

test('un animal qui bloque un groupe à lui seul : l’avertissement le montre',()=>{
  let trouves=0;
  for(const level of levels){
    const n=level.size,bon=reponse(level);
    for(let faux=0;faux<n*n;faux++){
      if(bon.has(faux))continue;
      const marks=Array(n*n).fill(0);marks[faux]=1;
      const e=Aide.impasse(level,marks);
      if(!e)continue;
      assert.equal(e.cause,'animal');assert.deepEqual(e.cibles,[faux]);trouves++;
    }
  }
  assert.ok(trouves>0);
});

test('une grille sur cinq, six départs avec une erreur (trois animaux, trois croix) : en suivant l’aide, la grille se finit toujours',()=>{
  for(const level of levels.filter((_,i)=>i%5===0)){
    const n=level.size,bon=reponse(level),faux=[...Array(n*n).keys()].filter(i=>!bon.has(i)),bons=[...bon];
    for(const a of [faux[0],faux[Math.floor(faux.length/2)],faux[faux.length-1]]){const m=Array(n*n).fill(0);m[a]=1;suivre(level,m,{juste:false,limite:500});}
    for(const c of [bons[0],bons[Math.floor(n/2)],bons[n-1]]){const m=Array(n*n).fill(0);m[c]=2;suivre(level,m,{juste:false,limite:500});}
  }
});
