const { chromium } = require('playwright'); const path=require('path');
module.exports = async (w,h) => {
  const b = await chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport:{width:w,height:h} });
  await p.addInitScript({path:path.join(__dirname,'hook.js')});
  await p.goto('https://vrusmartmap.github.io/?r=15-1203',{waitUntil:'networkidle'});
  await p.getByText('เส้นทางไปที่นี่').click({timeout:8000}); await p.waitForTimeout(500);
  await p.getByText('ประตูทางเข้าด้านหน้ามหาวิทยาลัย').first().click({timeout:8000}); await p.waitForTimeout(800);
  await p.locator('#tView').click(); 
  await p.waitForFunction(()=>window.__ren&&window.__scene&&document.querySelector('#loader.done'),null,{timeout:30000});
  await p.waitForTimeout(3500);
  await p.evaluate(()=>{ window.requestAnimationFrame=()=>0; }); // หยุดลูปของเว็บ
  await p.waitForTimeout(600);
  return {b,p};
};
