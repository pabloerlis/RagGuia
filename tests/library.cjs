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
a.ok(html.includes("id:'novica-monja'"));
a.ok(html.includes('ragguia-progress-novica-monja-v1'));
a.ok(!html.includes('deepsun260.chatgpt.site'));
