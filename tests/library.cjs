const vm=require('node:vm'), fs=require('node:fs'), a=require('node:assert/strict');
const html=fs.readFileSync('web/index.html','utf8');
for(const [,code] of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(code);
const model=html.match(/<script id="model">([\s\S]*?)<\/script>/)[1];
const rina=html.match(/<script id="rina-guide">([\s\S]*?)<\/script>/)[1];
vm.runInNewContext(model+rina+`
const same=(a1,b1)=>a.equal(JSON.stringify(a1),JSON.stringify(b1));
same(RINA.stats.map(x=>x[1]),[[40,1,1,30,69,1],[90,1,1,66,80,1],[70,80,35,20,70,1],[70,30,83,32,70,1],[125,79,130,80,100,1],[125,69,125,80,100,60],[125,79,130,80,100,1]]);
same(RINA.talents,[100,0,0,0,11,0]);
same(['noviceBeginner','noviceAdvanced','monkSpheres','monkCombo','noviciateFinal','master','shura','inquisitor'].map(k=>RINA.trees[k].reduce((s,[_,n])=>s+n,0)),[49,49,49,49,66,52,56,44]);
same(RINA.shuraOrder,[['Ruína',3],['Dragão Ascendente',10],['Absorção Espiritual',1],['Garra de Tigre',6],['Combo Rápido',5],['Chakra do Vigor',5],['Garra de Tigre',10],['Ruína',10]]);
same(RINA.inquisitorCore,[['Técnica da Mão Explosiva',1],['Auréola das Chamas',5]]);
a.equal(Object.fromEntries(RINA.trees.inquisitor)['Fogueira Espiritual'],5);
a.equal(RINA.sets.length,12);
a.equal(RINA.sets.find(s=>s.id==='gsinqatual').items.find(([slot])=>slot==='arma')[1][0].name,'Soqueira Primordial-LT [2]');
a.equal(RINA.booster.find(x=>x[0]==='Arma')[3],'+13 Punho de Apoio Corporal');
a.equal(RINA.booster.length,12);
a.ok(RINA.source.includes('1p9yx6jMuNCpRbFrpk8J'));
`,{a});
console.log('OK: atributos, talentos, árvores, prioridades, sets e planilha do RinaQuests.');
a.ok(html.includes('<meta name="ragguia-content" content="1">'));
a.ok(html.includes("id:'aprendiz-inquisidor'"));
a.ok(html.includes('ragguia-progress-novica-monja-v1'));
a.ok(!html.includes('deepsun260.chatgpt.site'));
a.ok(html.includes("location.hash==='#novica-monja'")); // Links antigos continuam válidos.
const progress=html.match(/<script id="progress">([\s\S]*?)<\/script>/)[1];
vm.runInNewContext(model+progress+`
const legacy={phase:5,bases:[99,98],jobs:[10,50,50,10,50,67],actual:[null,[80,60,39,40,62,1]]};
const migrated=normalizeProgress(legacy);
const encode=x=>'RG1.'+btoa(JSON.stringify(x));
a.equal(JSON.stringify(migrated.bases),'[99,98,99,200]');
a.equal(migrated.jobs[5],67);a.equal(migrated.actual[1][1],60);
a.equal(JSON.stringify(decodeBackup(encode(legacy))),JSON.stringify(migrated));
a.equal(JSON.stringify(decodeBackup(encode(migrated))),JSON.stringify(migrated));
for(const invalid of [{...legacy,phase:7},{...legacy,jobs:[1,1,1,1,1,71]},{...legacy,bases:[1,2,3,4]},{...legacy,bases:[1,'2']},{...legacy,actual:[null,{}]}]){
 a.equal(decodeBackup(encode(invalid)),null);
}
a.equal(decodeBackup('RG1.not-a-code'),null);a.equal(readProgress({getItem(){return '{broken'}}).phase,0);
a.equal(writeProgress({setItem(){throw Error('disk full')}},migrated),false);
a.equal(levelValue('base','',6),null);a.equal(levelValue('base','250',6),200);
a.equal(levelValue('job','0',7),1);a.equal(levelValue('job','999',7),50);
`,{a,btoa,atob});
console.log('OK: migração, validação do backup, falha de armazenamento e limites por classe.');
const booster=html.match(/<script id="booster-data">([\s\S]*?)<\/script>/)[1];
vm.runInNewContext(booster+`
const levels=x=>x.map(row=>row[0]).join(',');
a.equal(levels(BOOSTER.boxes),'1,15,30,45,60,75,90,100,115,130,145,160,175,190,200');
a.equal(levels(BOOSTER.hunts),'1,11,20,35,50,65,80,85,99,115,130,145,160,175,190');
a.equal(boosterUnlocked(BOOSTER.hunts,100)[0],99);
a.equal(boosterNext(BOOSTER.hunts,100)[0],115);
a.ok(boosterUnlocked(BOOSTER.boxes,100)[1].includes('Ticket de Armas de Apoio'));
a.equal(boosterNext(BOOSTER.boxes,200),undefined);
a.equal(BOOSTER.coins.length,16);a.equal(BOOSTER.gear.length,13);
a.equal(BOOSTER.illusion.length,5);a.equal(BOOSTER.resets.at(-1),1000000);
`,{a});
console.log('OK: caixas, caçadas, custos e equipamentos da edição arquivada do Booster.');

const cardinal=html.match(/const CARDINAL=(.*);\n/);
a.ok(cardinal,'Cardeal presente na biblioteca');
const stages=JSON.parse(cardinal[1]);
a.equal(stages.length,8);
a.deepEqual(stages.map(x=>x.values),[[1,40,1,75,30,1],[1,60,70,99,30,1],[1,60,70,117,30,1],[1,60,70,128,30,1],[1,106,70,130,30,1],[1,120,70,130,30,76],[1,120,108,130,30,80],[5,120,120,130,30,85]]);
a.deepEqual(stages.filter(x=>x.budget).map(x=>{const b=x.budget,total=b.prev+b.boxes+b.missions;return [total,b.spend?total-b.spend.reduce((s,x)=>s+x[1],0):null]}),[[90,0],[40,0],[90,30],[80,20],[72,null]]);
a.ok(html.includes("ragguia-cardeal-v1"));
a.ok(html.includes("S7VOW0TEfns?t="));
console.log('OK: marcos, atributos e balanços do Cardeal do Tezone Joga.');
const scientist=html.match(/<script id="scientist-data">([\s\S]*?)<\/script>/)[1];
vm.runInNewContext(scientist+`
 a.equal(SCIENTIST.length,12);
 a.equal(SCIENTIST[0].title,'Aprendiz T.');
 a.match(SCIENTIST[3].goal,/99 \\/ Job 70/);
 a.match(SCIENTIST[8].goal,/200 \\/ Job 70/);
 a.match(SCIENTIST[11].level,/240–250/);
 for(const s of SCIENTIST){
  a.ok(scientistSources[s.key].length);
  if(s.order)a.ok(scientistOrders[s.order].length);
 }
 a.equal(JSON.stringify(scientistOrders.bio.slice(0,2)),JSON.stringify([['Aprimorar Carrinho',2],['Canhão de Prótons',5]]));
 
 const finalRanks=order=>Object.fromEntries(scientistOrders[order]);
 const total=order=>Object.values(finalRanks(order)).reduce((s,n)=>s+n,0);
 a.deepEqual(['merch','creator','bio','scientist'].map(total),[49,69,69,49]);
 a.equal(finalRanks('creator')['Pesquisa de Poções'],10);
 a.equal(finalRanks('bio')['Farmacologia Avançada'],5);
 a.equal(finalRanks('scientist')['Pólen Explosivo'],5);
 a.equal(finalRanks('scientist')['Espinhos Furiosos'],10);
 a.equal(finalRanks('scientist')['Eureka'],1);
 a.equal(SCIENTIST_STATS.length,4);
 a.equal(Object.keys(SCIENTIST_EXTRAS).length,6);
 a.ok(SCIENTIST_EXTRAS.pet.cards.some(([_,text])=>text.includes('job3_gen01 12/44')));
 a.ok(SCIENTIST_EXTRAS.patch.cards.some(([_,text])=>text.includes('Mystery Powder')));

`,{a});
console.log('OK: Cientista do Aprendiz T. ao 250, rotas e pré-requisitos.');


const dec=html.match(/const BOOSTER_DEC=([\s\S]*?);\n\nconst boosterTabs/);
a.ok(dec,'dados de dezembro');
const b=JSON.parse(dec[1]);
a.deepEqual(b.boxes.map(x=>x[0]),[1,15,30,45,60,75,90,100,110,120,130,140,150,160,170,180,190,200,210,220,230,240,250]);
for(let i=0;i<b.boxes.length-1;i++){
 const next=b.boxes[i+1][0];
 a.ok(b.boxes[i][2].some(([q,s])=>q===1&&s.toLowerCase()==='caixa evolutiva (nv.'+next+')'));
}
a.equal(b.boxes.find(x=>x[0]===100)[1],108841);
a.ok(b.boxes.find(x=>x[0]===100)[2].some(([q,s])=>q===40&&s==='Moeda de Apoio'));
a.deepEqual(b.boxes.at(-1)[2],[[3,'Ticket de Missão do Booster']]);
a.equal(b.hunts.length,7);a.equal(b.challenges.length,22);
a.deepEqual(b.milestones.map(x=>x[0]),[130,160,180,210,230,250]);
a.equal(b.gear.length,19);a.deepEqual(b.coins.map(x=>x[0]),[5,5,15,10,150,300]);
console.log('OK: progressão de dezembro da base 1 à 250.');
