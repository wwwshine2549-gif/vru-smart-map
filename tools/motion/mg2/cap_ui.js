const { chromium, devices } = require('playwright'); const fs=require('fs'); const U='https://vrusmartmap.github.io/';
const which=process.argv[2];
(async()=>{ const b=await chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] }); const box={};
 const bx=async(k,l)=>{const r=await l.first().boundingBox().catch(()=>null); box[k]=r&&[r.x,r.y,r.width,r.height].map(v=>+v.toFixed(1));};
 if(which==='m'){ const p=await(await b.newContext({...devices['iPhone 13'],viewport:{width:390,height:844},deviceScaleFactor:4})).newPage();
  const S=async(n,w=900)=>{await p.waitForTimeout(w);await p.screenshot({path:`mg2/a/m_${n}.jpg`,type:'jpeg',quality:92})};
  await p.goto(U,{waitUntil:'networkidle'}); await S('home',1500);
  const q=p.locator('input').first(); await bx('bar',p.locator('#top .left, .search').first()); await bx('input',q); await q.click(); await S('k0');
  const s='15-1203'; for(let i=1;i<=7;i++){await q.fill(s.slice(0,i));await S('k'+i,350);} 
  await bx('results',p.locator('#results')); await bx('row',p.locator('#results .res').first());
  await p.locator('#results .res').first().click(); await S('card',1600); await bx('panel',p.locator('#panel')); await bx('pNav',p.locator('#pNav'));
  for(const [k,v] of [['c1','1203'],['c2','จ่ายค่าเทอม'],['c3','IT803']]){ await p.goto(U,{waitUntil:'networkidle'}); await q.click(); await q.fill(v); await S(k,600); await bx(k,p.locator('#results')); }
  await p.goto(U,{waitUntil:'networkidle'}); await p.waitForTimeout(800); await p.mouse.click(36,36); await S('menu',900); await bx('rate',p.locator('a.mi',{hasText:'แบบประเมิน'}));
 } else { const p=await(await b.newContext({viewport:{width:1440,height:810},deviceScaleFactor:2})).newPage();
  const S=async(n,w=900)=>{await p.waitForTimeout(w);await p.screenshot({path:`mg2/a/d_${n}.jpg`,type:'jpeg',quality:92})};
  await p.goto(U,{waitUntil:'networkidle'}); await S('home',1200); const q=p.locator('input').first(); await bx('input',q); await bx('rate',p.locator('a.rate',{hasText:'แบบประเมิน'})); await bx('view',p.locator('#tView'));
  await q.click(); await q.fill('15-1203'); await S('typed',600); await q.press('Enter'); await S('card',1600); await bx('panel',p.locator('#panel'));
  await p.locator('#tView').click(); await p.waitForTimeout(8000); await S('3d',10);
 }
 fs.writeFileSync(`mg2/a/box_${which}.json`,JSON.stringify(box)); console.log(which,JSON.stringify(box)); await b.close(); })().catch(e=>{console.log(which,String(e).slice(0,500));process.exit(1)});
