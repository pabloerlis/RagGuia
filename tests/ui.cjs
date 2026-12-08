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
   do{
    const dims=await p.evaluate(()=>{const v=document.querySelector('#viewport');const f=document.querySelector('#flow');return [f.offsetHeight,v.clientHeight,document.documentElement.scrollHeight,innerHeight]});
    a.ok(dims[0]<=dims[1]+1,`${width}x${height} ${dims} ${await p.locator('#flow').innerText()}`);
    a.ok(dims[2]<=dims[3]);if(await p.locator('#next').isDisabled())break;
    await p.locator('#next').click();
   }while(true);
  }
  await p.locator('#open-levels').click();
  await p.locator('#phase').selectOption('6');
  await edit('#base','200');
  await p.locator('#job').fill('69');
  await p.getByRole('tab',{name:'Agora'}).click();
  a.equal(await p.locator('#level-pill').textContent(),'200 / 69');
  a.match(await p.locator('#flow').innerText(),/Falta completar o Job/);
  await p.locator('#open-levels').click();await edit('#job','70');
  await p.getByRole('tab',{name:'Agora'}).click();
  a.match(await p.locator('#flow').innerText(),/Pronto para virar Inquisidor/);
  for(const name of ['Agora','Atributos','Habilidades','Rota']){await p.getByRole('tab',{name,exact:true}).click();await verifyPages()}
  await p.locator('#open-levels').click();await p.locator('#phase').selectOption('7');await edit('#job','10');
  await p.getByRole('tab',{name:'Agora'}).click();a.match(await p.locator('#flow').innerText(),/Use Técnica/);
  for(const name of ['Agora','Atributos','Habilidades','Rota']){await p.getByRole('tab',{name,exact:true}).click();await verifyPages()}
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
  a.equal(net.filter(x=>!x.startsWith(url)).length,0);
  a.deepEqual(errors,[]);console.log(width+'x'+height+': nível, Job, guia único, retrato, páginas, migração e backup OK');
  await p.close();
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
