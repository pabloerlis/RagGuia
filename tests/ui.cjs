const {chromium}=require('playwright');
const a=require('node:assert/strict'),fs=require('node:fs');
const html=fs.readFileSync('web/index.html','utf8');
const url='https://appassets.androidplatform.net/';
const key='ragguia-progress-novica-monja-v1';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 for(const [width,height] of [[320,460],[360,640],[412,892],[480,700],[740,360],[1280,720]]){
  const p=await browser.newPage({viewport:{width,height}});const errors=[];const net=[];
  p.on('pageerror',x=>errors.push(x.message));p.on('request',r=>net.push(r.url()));
  await p.route(url,r=>r.fulfill({contentType:'text/html',body:html}));
  await p.addInitScript(k=>{if(!localStorage[k])localStorage[k]=JSON.stringify({phase:5,bases:[99,98],jobs:[10,50,50,10,50,67],actual:[null,null]})},key);
  await p.goto(url);
  await p.evaluate(()=>{document.body.setAttribute('data-native-update','');render()});
  a.equal(await p.evaluate(()=>GUIDES.length),3);
  a.equal(await p.getByRole('link',{name:'Buscar atualização'}).getAttribute('href'),'/__ragguia_update');
  await p.locator('a[href="#aprendiz-inquisidor"]').click();
  a.equal(await p.locator('#level-pill').textContent(),'98 / 67');
  await p.locator('.avatar').waitFor({state:'visible',timeout:2500});
  async function edit(selector,value){
   let el=p.locator(selector);
   while(!await el.count())await p.locator('#next').click({timeout:1000});
   await el.fill(value);await el.press('Tab');
  }
  async function verifyPages(){
   const all=[];
   do{
    const dims=await p.evaluate(()=>{const v=document.querySelector('#viewport');const f=document.querySelector('#flow');return [f.offsetHeight,v.clientHeight,document.documentElement.scrollHeight,innerHeight]});
    a.ok(dims[0]<=dims[1]+1,`${width}x${height} ${dims} ${await p.locator('#flow').innerText()}`);
    all.push(await p.locator('#flow').innerText());
    a.ok(dims[2]<=dims[3]);
    a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(await p.locator('#quick-base').isVisible())a.ok(await p.locator('#quick-base').evaluate(x=>x.getBoundingClientRect().right<=innerWidth));if(await p.locator('#next').isDisabled())break;
    await p.locator('#next').click();
   }while(true);
   return all.join('\n');
  }
  const details=p.getByRole('button',{name:'Ver detalhes',exact:true});
  const attrsTab=p.getByRole('tab',{name:'Atributos',exact:true});
  const now=p.getByRole('tab',{name:'Agora',exact:true});
  a.equal(await p.locator('#flow .card').count(),1);
  a.equal(await p.locator('#paging').isVisible(),false);
  await details.click();
  a.match(await p.locator('#screen-title').innerText(),/Observações do Rina/);
  a.match(await verifyPages(),/O que muda com Zen/);
  await p.keyboard.press('Escape');
  a.equal(await details.evaluate(x=>x===document.activeElement),true);
  a.equal(await p.locator('#level-pill').textContent(),'98 / 67');
  await p.locator('#open-levels').click();
  await p.locator('#phase').selectOption('6');
  const shuraRoute=p.getByRole('tab',{name:'Rota',exact:true});
  await shuraRoute.click();
  a.match(await p.locator('#screen-title').textContent(),/Rota F2P/);
  a.match(await p.locator('#flow').innerText(),/Agora · Ruína 3/);
  a.equal(await p.locator('#flow select').count(),0);
  await details.click();
  const routeNotes=await verifyPages();
  a.match(routeNotes,/Cupom Inicial/);
  a.match(routeNotes,/Nobre ao Grácil/);
  await p.getByRole('button',{name:'Voltar',exact:true}).click();
  a.match(await p.locator('#screen-title').innerText(),/Rota F2P/);
  a.match(await p.locator('#flow').innerText(),/Agora · Ruína 3/);
  const startRoute=await verifyPages();
  a.ok(startRoute.indexOf('Base 100 · Caixa Inicial')<startRoute.indexOf('Base 110 · Arma +7'));
  a.ok(startRoute.indexOf('Base 110 · Arma +7')<startRoute.indexOf('Base 120 · Sombrios iniciais'));
  a.match(startRoute,/Set Grácil/);
  a.doesNotMatch(startRoute,/Soqueira Primordial|Set do guia|Posição do equipamento/);
  await p.getByRole('button',{name:'Opções da rota'}).click();
  a.match(await p.locator('#screen-title').textContent(),/Opções do Rina/);
  const select=p.locator('#rina-optional-set');
  while(!await select.count())await p.locator('#next').click({timeout:1000});
  a.equal(await select.inputValue(),'');
  await select.selectOption('gsinqatual');
  a.match(await verifyPages(),/Soqueira Primordial-LT/);
  a.equal(await p.locator('#level-pill').textContent(),'99 / 1');
  await p.getByRole('button',{name:'Voltar à rota F2P'}).click();
  a.match(await p.locator('#flow').innerText(),/Agora · Ruína 3/);
  a.equal(await p.locator('#flow select').count(),0);
  await p.getByRole('button',{name:'Opções da rota'}).click();
  while(!await select.count())await p.locator('#next').click({timeout:1000});
  a.equal(await select.inputValue(),'');
  await select.selectOption('gscatshura');
  const position=p.locator('#rina-optional-position');
  while(!await position.count())await p.locator('#next').click({timeout:1000});
  await position.selectOption('arma');
  a.match(await verifyPages(),/Combo Ilusional/);
  await p.getByRole('tab',{name:'Agora'}).click();
  await shuraRoute.click();
  a.match(await p.locator('#screen-title').textContent(),/Rota F2P/);
  a.equal(await p.locator('#flow select').count(),0);

  await p.locator('#open-levels').click();
  await p.locator('#journey').selectOption('booster');
  await edit('#base','129');
  await shuraRoute.click();a.match(await verifyPages(),/Booster F2P · até 129/);
  await p.locator('#open-levels').click();await edit('#base','130');
  await shuraRoute.click();const improved=await verifyPages();
  a.match(improved,/Booster F2P · 130\+/);a.match(improved,/\+9 Punho de Apoio Corporal/);
  await p.locator('#open-levels').click();await p.locator('#journey').selectOption('normal');
  await edit('#base','200');
  await p.locator('#job').fill('69');
  await p.getByRole('tab',{name:'Agora'}).click();
  a.equal(await p.locator('#level-pill').textContent(),'200 / 69');
  a.match(await p.locator('#flow').innerText(),/Ruína 3, Dragão Ascendente 10/);
  await p.locator('#open-levels').click();await edit('#job','70');
  await p.getByRole('tab',{name:'Agora'}).click();
  a.match(await p.locator('#flow').innerText(),/Absorção Espiritual/);
  for(const name of ['Agora','Atributos','Habilidades','Rota']){await p.getByRole('tab',{name,exact:true}).click();await verifyPages()}
  const attrs=attrsTab;
  await now.click();
  a.doesNotMatch(await p.locator('#flow').innerText(),/Como cadenciar/);
  await details.click();const shuraNotes=await verifyPages();
  a.match(shuraNotes,/Como cadenciar o combo/);
  a.match(shuraNotes,/AGI, não ASPD/);
  await attrs.click();const shuraStats=await verifyPages();
  for(const label of ['FOR · Força','AGI · Agilidade','VIT · Vitalidade','INT · Inteligência','DES · Destreza','SOR · Sorte'])a.ok(shuraStats.includes(label),label);
  a.match(shuraStats,/AGI · Agilidade[^]*AGI em si que agiliza o combo/);
  a.match(shuraStats,/VIT · Vitalidade[^]*dano de Garra de Tigre/);
  a.match(shuraStats,/SOR 60 é só da variante/);
  await p.locator('#open-levels').click();await p.locator('#phase').selectOption('7');await edit('#job','10');
  await p.getByRole('tab',{name:'Agora'}).click();a.match(await p.locator('#flow').innerText(),/Inquisidor de Fogueira/);
  for(const name of ['Agora','Atributos','Habilidades','Rota']){await p.getByRole('tab',{name,exact:true}).click();await verifyPages()}
  await now.click();await details.click();const inqNotes=await verifyPages();
  a.match(inqNotes,/Na Fogueira, indique o alvo com cada um dos três golpes/);
  a.match(inqNotes,/Um mantra por vez/);
  await attrs.click();const inqStats=await verifyPages();
  a.match(inqStats,/POD · Poder[^]*fórmula da Fogueira Espiritual/);
  a.match(inqStats,/CON · Concentração[^]*melhora a precisão/);
  a.match(inqStats,/POD 100 e CON 97/);
  const skills=p.getByRole('tab',{name:'Habilidades',exact:true});
  await skills.click();const inq=await verifyPages();
  a.match(inq,/Técnica da Mão Explosiva\s*Nv. 1/);
  a.match(inq,/Fogueira Espiritual\s*Nv. 5/);
  const route=p.getByRole('tab',{name:'Rota',exact:true});
  await route.click();
  const endRoute=await verifyPages();a.match(endRoute,/Equipamentos F2P/);
  a.doesNotMatch(endRoute,/Soqueira Primordial|Set do guia|Posição do equipamento/);
  await p.reload();a.equal(await p.locator('#level-pill').textContent(),'200 / 10');
  await p.goto(url+'#novica-monja');a.equal(await p.locator('#level-pill').textContent(),'200 / 10');
  const code=await p.evaluate(()=>backupCode());await p.evaluate(k=>localStorage.removeItem(k),key);
  a.equal(await p.evaluate(v=>restoreCode(v),code),true);
  a.equal(await p.evaluate(()=>restoreCode('junk')),false);
  a.equal(await p.evaluate(()=>{
   const backup=backupCode();
   const parsed=JSON.parse(atob(backup.slice(4)));parsed.phase=5;
   const hide=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new Error('Save unavailable')};
   try{return !restoreCode('RG1.'+btoa(JSON.stringify(parsed)))&&backupCode()===backup}
   finally{Storage.prototype.setItem=hide}
  }),true);
  a.equal(JSON.parse(await p.evaluate(k=>localStorage.getItem(k),key)).phase,7);
  await p.context().setOffline(true);
  await p.locator('#library-home').click();
  await p.getByRole('link',{name:'Mega Booster',exact:true}).click();
  await p.getByRole('tab',{name:'Agora',exact:true}).waitFor();
  a.match(await verifyPages(),/04\/01\/2027/);
  await p.locator('#open-levels').click();
  await edit('#boosterBase','99');
  await p.getByRole('button',{name:'Concluir',exact:true}).click();
  await p.locator('#quick-base').click();
  a.equal(await p.locator('#level-pill').textContent(),'100');
  await p.getByRole('tab',{name:'Caixas',exact:true}).click();
  a.match(await p.locator('#flow').innerText(),/Última caixa liberada: 100/);
  a.match(await verifyPages(),/Refinador de Apoio \+13/);
  await p.getByRole('tab',{name:'Caixas',exact:true}).click();
  while(!await p.locator('#booster-box').count())await p.locator('#next').click();
  await p.locator('#booster-box').selectOption('230');
  a.match(await verifyPages(),/Saltador de Níveis \(230~239\)/);
  await p.getByRole('tab',{name:'Missões',exact:true}).click();
  a.match(await p.locator('#flow').innerText(),/Base 100/);
  a.match(await verifyPages(),/Memórias de Sarah/);
  for(const [category,match] of [['hunt',/10 Fabre/],['challenge',/Torre da Constelação/],['marks',/110 Vales Varmida/]]){
   await p.getByRole('tab',{name:'Missões',exact:true}).click();
   while(!await p.locator('#booster-missions').count())await p.locator('#next').click();
   await p.locator('#booster-missions').selectOption(category);
   a.match(await verifyPages(),match);
  }
  const trade=p.getByRole('tab',{name:'Trocas',exact:true});
  for(const [category,match] of [['center',/prt_in 37\/95/],['shop',/Certificados de Missão/],['class',/Soqueira de Apoio Espiritual/],['sets',/Automatron \+11/],['enhance',/sp_cor 98\/136/],['premium',/150 MiauMiau/]]){
   await trade.click();
   await p.locator('#booster-category').selectOption(category);
   a.match(await verifyPages(),match);
  }
  a.equal(await p.evaluate(()=>localStorage.getItem('ragguia-megabooster-dec26-base')),'100');
  await p.locator('#library-home').click();
  await p.locator('a[href="#aprendiz-inquisidor"]').click();
  await p.getByRole('tab',{name:'Agora',exact:true}).waitFor();
  a.equal(await p.locator('#level-pill').textContent(),'200 / 10');
  await details.click();a.match(await verifyPages(),/Skill Snap/);
  await p.goto(url+'#cardeal-booster');
  await p.getByRole('tab',{name:'Agora',exact:true}).waitFor();
  a.match(await verifyPages(),/Noviço|ataque básico/i);
  await p.locator('#open-levels').click();
  await p.locator('#player-class').selectOption('2');
  await edit('#base','174');
  await p.getByRole('button',{name:'Aumentar nível base em um'}).click();
  a.equal(await p.locator('#level-pill').textContent(),'175 / 1');
  await p.getByRole('tab',{name:'Atributos',exact:true}).click();
  a.match(await verifyPages(),/SOR\s*76/);
  await p.getByRole('tab',{name:'Habilidades',exact:true}).click();
  a.match(await verifyPages(),/Job estimado 60/);
  await p.getByRole('tab',{name:'Rota',exact:true}).click();
  const cardinalRoute=await verifyPages();
  a.match(cardinalRoute,/Total: 90/);
  a.match(cardinalRoute,/30 moedas/);
  await p.getByRole('button',{name:'Mega Booster',exact:true}).click();
  a.match(await verifyPages(),/Colete Automatron/);
  await p.getByRole('button',{name:'Voltar F2P',exact:true}).click();
  await p.reload();
  a.equal(await p.locator('#level-pill').textContent(),'175 / 1');
  await p.goto(url+'#aprendiz-inquisidor');
  a.equal(await p.locator('#level-pill').textContent(),'200 / 10');
  // The new guide operates offline and does not reuse or overwrite other progress.
  const cardinalState=await p.evaluate(()=>localStorage.getItem('ragguia-cardeal-v1'));
  await p.goto(url+'#aprendiz-cientista');
  a.equal(await p.locator('#level-pill').textContent(),'1 / 1');
  await p.getByRole('button',{name:'Aumentar nível de classe em um'}).click();
  a.equal(await p.locator('#level-pill').textContent(),'1 / 2');
  const milestones=[[0,1,1],[1,30,1],[1,40,35],[2,99,1],[3,99,7],[3,130,1],[3,160,1],[3,175,1],[3,190,1],[4,200,1],[4,215,1],[4,240,1]];
  for(const [stage,[clazz,base,job]] of milestones.entries()){
   await p.locator('#open-levels').click();
   await p.locator('#player-class').selectOption(String(clazz));
   await edit('#base',String(base));await edit('#job',String(job));
   await now.click();
   const nowText=await verifyPages();
   if(stage===4)a.match(nowText,/Canhão de Prótons 5/);
   if(stage===9)a.match(nowText,/Botânica 3 no Job 4/);
   for(const name of ['Atributos','Habilidades','Rota']){
    await p.getByRole('tab',{name,exact:true}).click();
    const body=await verifyPages();
    if(name==='Habilidades'&&stage===4){
     a.match(body,/Canhão de Prótons 5\s*Job 8/);
     a.match(body,/cabe até 4/);
     await p.getByRole('button',{name:'Aumentar nível de classe em um'}).click();
     a.equal(await p.locator('#level-pill').textContent(),'99 / 8');
     a.match(await p.locator('#flow').innerText(),/Aprimorar Carrinho 5 no Job 11/);
    }
    if(name==='Habilidades'&&stage===9)a.match(body,/Pólen Explosivo 5\s*Job 9/);
    if(name==='Rota'&&stage===8)a.match(body,/verus04 157\/165/);
   }
  }
  for(const [clazz,base,job,expected] of [
   [3,130,8,/Canhão de Prótons 5.*Aprimorar Carrinho 5 no Job 11/],
   [3,130,11,/Aprimorar Carrinho 5.*Propulsão do Carrinho 5 no Job 16/],
   [3,130,16,/Use Canhão 5.*Farmacologia Avançada 5 no Job 21/],
   [4,200,9,/Use Pólen ou Canhão.*Botânica 5 no Job 11/],
   [4,200,21,/Use Espinhos ou Canhão.*Manipular Poção 5 no Job 26/],
   [4,200,35,/Use Espinhos ou Canhão.*Cultivar Vinha 3 no Job 38/]
  ]){
   await p.locator('#open-levels').click();await p.locator('#player-class').selectOption(String(clazz));
   await edit('#base',String(base));await edit('#job',String(job));await now.click();
   a.match(await p.locator('#flow .priority').innerText(),expected);
   await verifyPages();
  }
  await p.locator('#open-levels').click();await edit('#base','240');await edit('#job','1');await route.click();
  await p.getByRole('button',{name:'Opções',exact:true}).click();
  const topics=[['booster',/Aprendiz comum/],['pet',/Dieter.*230/],['gear',/Clava de Apoio Químico/],['solo',/Dor Máxima/],['patch',/Mystery Powder/],['legacy',/Bárbaro 1 \(Job 10\)/]];
  for(const [id,phrase] of topics){
   const button=p.locator('[data-scientist-section="'+id+'"]');
   for(let i=0;i<6&&!await button.count();i++)await p.locator('#next').click();
   await button.click();
   a.match(await verifyPages(),phrase);
   await p.getByRole('button',{name:'Voltar',exact:true}).click();
  }
  await p.getByRole('button',{name:'Voltar à rota',exact:true}).click();
  a.doesNotMatch(await verifyPages(),/Mystery Powder/);
  await p.getByRole('tab',{name:'Agora',exact:true}).click();
  const check=p.locator('[data-scientist-check="11"]');
  while(!await check.count())await p.locator('#next').click({timeout:1000});
  await check.check();
  await p.reload();
  a.equal(await p.locator('#level-pill').textContent(),'240 / 1');
  while(!await check.count())await p.locator('#next').click({timeout:1000});
  a.equal(await check.isChecked(),true);
  a.equal(await p.evaluate(()=>localStorage.getItem('ragguia-cardeal-v1')),cardinalState);
  await p.goto(url+'#aprendiz-inquisidor');
  a.equal(await p.locator('#level-pill').textContent(),'200 / 10');
  if(width===360){
   await p.evaluate(()=>{localStorage.setItem('ragguia-cientista-v1',JSON.stringify({stage:2,checks:{2:true}}));localStorage.setItem('ragguia-cardeal-v1',JSON.stringify({stage:5,checks:{'5:0':true}}))});
   await p.goto(url+'#aprendiz-cientista');await p.reload();
   a.equal(await p.locator('#level-pill').textContent(),'1 / 35');
   a.match(await verifyPages(),/Cavalo-de-Pau em grupos/);
   await p.goto(url+'#cardeal-booster');
   a.equal(await p.locator('#level-pill').textContent(),'175 / 1');
   await p.locator('#open-levels').click();await p.locator('#player-class').selectOption('2');
   await edit('#base','189');await route.click();
   await p.getByRole('button',{name:'Aumentar nível base em um'}).click();
   a.equal(await p.locator('#level-pill').textContent(),'190 / 1');
   a.match(await p.locator('#screen-title').innerText(),/190/);
  }
  a.equal(net.filter(x=>!x.startsWith(url)).length,0);
  a.deepEqual(errors,[]);console.log(width+'x'+height+': nível, Job, rota F2P e opções separadas, retrato, páginas, migração, backup e três guias offline OK');
  await p.close();
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
