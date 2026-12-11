const { chromium }=require('playwright');
const fs=require('node:fs');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
for(const [width,height] of [[320,460],[360,640],[412,892],[480,700],[740,360],[1280,720]]){
 const p=await browser.newPage({viewport:{width,height}});
 const pageErrors=[];
 p.on('pageerror',e=>pageErrors.push(String(e)));
 const html=fs.readFileSync('web/index.html','utf8');
 await p.route('https://appassets.androidplatform.net/',r=>r.fulfill({contentType:'text/html',body:html}));
 await p.goto('https://appassets.androidplatform.net/#booster');
 await p.context().setOffline(true);
 const check=await p.evaluate(()=>{
 const thresholds=[1,15,30,45,60,75,90,100,110,120,130,140,150,160,170,180,190,200,210,220,230,240,250];
 const challengeLv=[80,90,100,120,130,150,160,170,180,210,220,240];
 const huntLv=[1,11,20,35,50,65,80];
 const marksLv=[130,160,180,210,230,250];
 const require=(x,msg)=>{if(!x)throw Error(msg)};
 const old=localStorage.getItem('ragguia-cientista-v1');
 const mk=()=>document.createElement('template');
 function checkPages(){
  for(page=0;page<pages.length;){
   showPage();
   require($('flow').offsetHeight<=$('viewport').clientHeight+1,'overflow '+[view,boosterBase(),page,$('flow').innerText]);
   require(document.documentElement.scrollWidth<=innerWidth && document.documentElement.scrollHeight<=innerHeight,'overflow root');
   page++;
  }
 }
 for(let b=1;b<=250;b++){
  setBoosterLevel(b);
  const last=thresholds.findLast(n=>n<=b),next=thresholds.find(n=>n>b);
  const ch=challengeLv.findLast(n=>n<=b);
  const hu=huntLv.findLast(n=>n<=b);
  const ma=marksLv.findLast(n=>n<=b);
  const text=(cards)=>{const t=mk();t.innerHTML=cards.join(' ');return t.content.textContent};
  view='now';
  require(text(content()).includes('Seu próximo passo · base '+b),'Agora '+b);
  if(next)require(text(content()).includes('Caixa '+next),'Próxima '+b);
  view='stats';
  const mission=boosterMissions(b);
  require(mission.filter(n=>/Como fazer/.test(n)).length===BOOSTER_DEC.challenges.filter(x=>x[0]===ch).length,'Desafios '+b);
  if(b<=80)require(text(mission).includes('Base '+hu+' · Caçada'),'Caçada '+b);
  if(ma)require(text(mission).includes('Base '+ma+' · '),'Marco '+b);
  view='skills';
  require(text(content()).includes('Última caixa liberada: '+last+'.'),'Caixa '+b);
  if(thresholds.includes(b)){
   render(true);
   checkPages();
   const expected=BOOSTER_DEC.boxes.find(x=>x[0]===b)[2];
   const rendered=boosterBoxes(b).filter(x=>x.includes('skill-row')).map(x=>{const t=mk();t.innerHTML=x;return [Number(t.content.querySelector('b').textContent.replace('×','')),t.content.querySelector('span').textContent]});
   require(JSON.stringify(rendered)===JSON.stringify(expected),'Itens da caixa '+b);
  }
 }
 for(const [id] of boosterMissionSections){
  boosterMission=id;view='stats';render(true);checkPages();
 }
 for(const [id] of boosterSections){
  boosterSection=id;view='route';render(true);checkPages();
 }
 view='now';render(true);checkPages();
 require(localStorage.getItem('ragguia-cientista-v1')===old,'modificou outro guia');
 return {boxes:thresholds.length,levels:250,highest:boosterBase()};
 });
 assert.deepEqual(check,{boxes:23,levels:250,highest:250});
 assert.deepEqual(pageErrors,[]);
 console.log(width+'x'+height+': 250 níveis, 23 caixas completas, páginas das missões e trocas sem corte.');
 await p.close();
}
await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
