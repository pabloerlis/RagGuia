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
  a.equal(await p.getByRole('link',{name:'Abrir guia'}).count(),1);
  a.equal(await p.getByRole('link',{name:'Buscar atualização'}).getAttribute('href'),'/__ragguia_update');
  await p.getByRole('link',{name:'Abrir guia'}).click();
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
    a.ok(dims[2]<=dims[3]);if(await p.locator('#next').isDisabled())break;
    await p.locator('#next').click();
   }while(true);
   return all.join('\n');
  }
  await p.locator('#open-levels').click();
  await p.locator('#phase').selectOption('6');
  const shuraRoute=p.getByRole('tab',{name:'Rota',exact:true});
  await shuraRoute.click();
  a.match(await p.locator('#screen-title').textContent(),/Rota F2P/);
  a.match(await p.locator('#flow').innerText(),/Agora · Ruína 3/);
  a.equal(await p.locator('#flow select').count(),0);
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
  const attrs=p.getByRole('tab',{name:'Atributos',exact:true});
  await attrs.click();const shuraStats=await verifyPages();
  for(const label of ['FOR · Força','AGI · Agilidade','VIT · Vitalidade','INT · Inteligência','DES · Destreza','SOR · Sorte'])a.ok(shuraStats.includes(label),label);
  a.match(shuraStats,/AGI · Agilidade[^]*combo mais fluido/);
  a.match(shuraStats,/VIT · Vitalidade[^]*dano de Garra de Tigre/);
  a.match(shuraStats,/SOR 60 é só da variante/);
  await p.locator('#open-levels').click();await p.locator('#phase').selectOption('7');await edit('#job','10');
  await p.getByRole('tab',{name:'Agora'}).click();a.match(await p.locator('#flow').innerText(),/Inquisidor de Fogueira/);
  for(const name of ['Agora','Atributos','Habilidades','Rota']){await p.getByRole('tab',{name,exact:true}).click();await verifyPages()}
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
  await p.getByRole('link',{name:'Booster',exact:true}).click();
  await p.getByRole('tab',{name:'Início',exact:true}).waitFor();
  a.match(await verifyPages(),/17.03 a 13.04.2026/);
  await p.locator('#open-levels').click();
  await edit('#boosterBase','100');
  await p.getByRole('tab',{name:'Caixas',exact:true}).click();
  const boxes=await p.locator('#flow').innerText();
  a.match(boxes,/Última caixa liberada: 100/);
  a.match(await verifyPages(),/Recompensa de Apoio 2026/);
  await p.getByRole('tab',{name:'Caçadas',exact:true}).click();
  a.match(await p.locator('#flow').innerText(),/base 99/);
  a.match(await verifyPages(),/Geodoliant/);
  const trade=p.getByRole('tab',{name:'Trocas',exact:true});
  for(const [category,match] of [['coins',/20 moedas/],['zento',/Rabo-de-Gato/],['class',/Soqueira de Apoio Espiritual/],['illusion',/sp_cor 98\/136/],['cosmetic',/1.000.000/]]){
   await trade.click();
   await p.locator('#booster-category').selectOption(category);
   a.match(await verifyPages(),match);
  }
  await p.locator('#library-home').click();
  await p.getByRole('link',{name:'Abrir guia'}).click();
  await p.getByRole('tab',{name:'Agora',exact:true}).waitFor();
  a.equal(await p.locator('#level-pill').textContent(),'200 / 10');
  a.equal(net.filter(x=>!x.startsWith(url)).length,0);
  a.deepEqual(errors,[]);console.log(width+'x'+height+': nível, Job, rota F2P e opções separadas, retrato, páginas, migração, backup e Booster offline OK');
  await p.close();
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
