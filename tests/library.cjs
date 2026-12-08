const vm=require('node:vm'), fs=require('node:fs'), a=require('node:assert/strict');
const html=fs.readFileSync('web/index.html','utf8');
for(const [,code] of html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))new vm.Script(code);
const model=html.match(/<script id="model">([\s\S]*?)<\/script>/)[1];
vm.runInNewContext(model+`
const match=(x,y)=>a.equal(JSON.stringify(x),JSON.stringify(y));
const req={
 'Aumentar Agilidade':{'Curar':3},'Medicar':{'Curar':2},'Bênção':{'Proteção Divina':5},'Flagelo do Mal':{'Proteção Divina':3},
 'Invocar Esfera Espiritual':{'Punhos de Ferro':2},'Cair das Pétalas':{'Punhos de Ferro':5,'Invocar Esfera Espiritual':5},'Combo Triplo':{'Cair das Pétalas':5},
 'Combo Quádruplo':{'Combo Triplo':5},'O Último Dragão':{'Combo Quádruplo':3},'Absorver Esferas Espirituais':{'Invocar Esfera Espiritual':5},
 'Fúria Interior':{'Absorver Esferas Espirituais':1},'Zen':{'Fúria Interior':5},'Corpo Fechado':{'O Último Dragão':3},'Dilema':{'Cair das Pétalas':5},
 'Meditação':{'Dilema':2},'Impacto Psíquico':{'Invocar Esfera Espiritual':5},'Disparo de Esferas Espirituais':{'Impacto Psíquico':3},
 'Punho Supremo de Asura':{'Fúria Interior':3,'Disparo de Esferas Espirituais':3},'Passo Etéreo':{'Corpo Fechado':3,'Meditação':2,'Punho Supremo de Asura':3},
 'Punho do Tigre':{'O Último Dragão':3},'Combo Esmagador':{'Punho do Tigre':2}};
for(const guide of [SEQ,SPHERE_SEQ]){
 match(guide.map(q=>q.length),[9,49,49,9,49,69]);
 for(const seq of guide){const ranks={};for(const item of seq){for(const [name,rank] of Object.entries(req[item.name]||{}))a.ok(ranks[name]>=rank,item.name+' requires '+name);a.equal(item.rank,(ranks[item.name]||0)+1);ranks[item.name]=item.rank;}}
 for(const p of [2,5])a.equal(guide[p].filter(x=>x.name==='Combo Triplo').length,10);
}
for(const p of [2,5]){
 match(SPHERE_SEQ[p][10],{name:'Disparo de Esferas Espirituais',rank:1});
 match(SPHERE_SEQ[p][14],{name:'Disparo de Esferas Espirituais',rank:5});
 match(SPHERE_SEQ[p][15],{name:'Absorver Esferas Espirituais',rank:1});
}
match(SPHERE_SEQ[5][21],{name:'Zen',rank:1});a.equal(skillRanks(5,70,'esferas')['Passo Etéreo'],1);
match([budget(1,false),budget(1,true),budget(99,false),budget(99,true)],[48,100,1273,1325]);
for(const style of ['esferas','combo'])for(const t of [false,true]){
 match(allocate(99,t,ZERO(),style).a,final(t,style));
 for(let l=1;l<=99;l++){
  const r=allocate(l,t,ZERO(),style), p=l===1?ZERO():allocate(l-1,t,ZERO(),style).a;
  a.ok(r.a.every((x,i)=>x>=p[i])); a.equal(spend(r.a)+r.remaining,r.max); a.ok(r.remaining>=0);
  match(allocate(l,t,p,style).a,r.a);if(r.next)a.ok(r.next.cost>r.remaining);
 }
 const actual=[20,5,5,1,10,2];a.ok(allocate(30,t,actual,style).a.every((x,i)=>x>=actual[i]));
}
console.log('OK: 396 combinações de orçamento; ambos os modos e requisitos; Disparo 5 job 16, Zen job 23.');
`,{a,console});
a.ok(html.includes('<meta name="ragguia-content" content="1">'));
a.ok(html.includes("id:'aprendiz-inquisidor'"));
a.ok(html.includes('ragguia-progress-novica-monja-v1'));
a.ok(!html.includes('deepsun260.chatgpt.site'));
a.ok(html.includes("location.hash==='#novica-monja'")); // Links antigos continuam válidos.
vm.runInNewContext(model+`
const shura=LATE[0].seq, inq=LATE[1].seq;
a.equal(shura[11].name,'Garra de Tigre');a.equal(shura[11].rank,6);
a.equal(shura[15].rank,10);a.equal(inq[8].name,'Técnica da Mão Explosiva');a.equal(inq[8].rank,5);
a.equal(inq[22].name,'Punho Labareda');a.equal(inq[22].rank,10);
a.ok(SPHERE_SEQ[5].some(x=>x.name==='Combo Triplo'&&x.rank===5));
a.ok(SEQ[4].some(x=>x.name==='Aqua Benedicta'));
for(let b=99;b<=200;b++){const [lo,hi]=routeBand(b);a.ok(lo<=b&&hi>=b)}
a.equal(routeBand(175)[2],'Noggroad 3');a.equal(routeBand(190)[2],'Lago do Abismo 4');
a.equal(priorityLate(6,200,69)[0],'Falta completar o Job');
a.equal(priorityLate(6,199,70)[0],'Falta completar o nível base');
a.equal(priorityLate(6,200,70)[0],'Pronto para virar Inquisidor');
`,{a});
console.log('OK: pré-requisitos da progressão nova, todos os mapas de 99 a 200 e marcos 200/70.');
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
