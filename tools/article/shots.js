const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:664},deviceScaleFactor:3,isMobile:true,hasTouch:true,locale:'th-TH'});const p=await c.newPage();
await p.goto('https://vrusmartmap.github.io/',{waitUntil:'networkidle',timeout:40000});await p.waitForTimeout(1500);await p.screenshot({path:'shots/s1.png'});
const i=p.locator('input[type=search],input[type=text],input').first();await i.click();await i.fill('15-1203');await p.waitForTimeout(900);await p.screenshot({path:'shots/s2.png'});
await p.getByText('ชั้น 12').first().click();await p.waitForTimeout(1800);await p.screenshot({path:'shots/s3.png'});
await p.getByText('เส้นทางไปที่นี่').first().click();await p.waitForTimeout(1200);await p.getByText('ประตูทางเข้าด้านหน้ามหาวิทยาลัย').first().click();await p.waitForTimeout(3000);await p.screenshot({path:'shots/s4.png'});
await b.close()})().catch(e=>{console.error(e.message);process.exit(1)})
