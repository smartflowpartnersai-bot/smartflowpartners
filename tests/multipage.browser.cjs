const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 try{
 const context=await browser.newContext({viewport:{width:1440,height:900}});
 await context.route('https://**',route=>route.abort()); // local-only, no calls to Google, Payhip or Turnstile
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const url=(s)=>pathToFileURL(path.resolve(__dirname,'../dist',s)).href;
 const routes=['pl/index.html','pl/produkty/index.html','pl/portfolio/index.html','pl/uslugi/index.html','pl/branze/index.html','pl/academy/index.html','pl/focus/index.html','pl/proces/index.html','pl/o-nas/index.html','pl/kontakt/index.html','en/index.html','en/products/index.html','en/portfolio/index.html','en/services/index.html','en/industries/index.html','en/academy/index.html','en/focus/index.html','en/process/index.html','en/about/index.html','en/contact/index.html'];
 for(const width of [1440,390]){
  await page.setViewportSize({width,height:900});
  for(const r of routes){
   await page.goto(url(r));
   assert.ok(await page.locator('main h1').isVisible(),r);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),r+' overflow '+width);
   const mainTop=await page.locator('main h1').boundingBox();
   assert.ok(mainTop.y>=65,r+' heading under menu');
   assert.equal(await page.locator('#sfpConsent').isVisible(),false,r+' local consent');
  }
 }
 await page.goto(url('pl/index.html'));await page.locator('.nav-toggle').click();await page.locator('#main-navigation a').first().click();
 await page.waitForURL('**/pl/produkty/index.html');
 await page.locator('[data-finance-inquiry]').click();await page.waitForURL('**/pl/kontakt/index.html#inquiry=finance');
 assert.match(await page.locator('#contactForm textarea[name=message]').inputValue(),/Finance Control/);
 await page.goto(url('pl/branze/index.html'));await page.locator('[data-section-inquiry="beauty.essential"]').click();await page.waitForURL('**/pl/kontakt/index.html#inquiry=beauty.essential');
 assert.match(await page.locator('#contactForm textarea[name=message]').inputValue(),/Essential/);
 assert.equal(await page.locator('#contactForm select[name=service]').inputValue(),'beauty');
 await page.goto(url('pl/academy/index.html'));await page.locator('.locale-switcher a[lang="en"]').click();await page.waitForURL('**/en/academy/index.html');
 assert.match(await page.locator('.academy-buy').getAttribute('href'),/EO3hG/);
 await page.locator('#solutionLauncher').click();assert.ok(await page.locator('#solutionModal').evaluate(el=>el.classList.contains('open')));
 await page.goto(url('pl/index.html')+'#finance-control');await page.waitForURL('**/pl/produkty/index.html#finance-control');
 await page.setViewportSize({width:1440,height:900});await page.goto(url('pl/index.html'));
 if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/home.png'});
 await page.locator('#main-navigation a').first().click();await page.waitForURL('**/pl/produkty/index.html');
 if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/products.png'});
 await page.setViewportSize({width:390,height:844});if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/mobile.png'});
 assert.deepEqual(errors,[]);
 console.log('PASS: 20 pages at desktop/mobile, no horizontal overflow or JS errors, mobile menu, cross-page inquiry, language switch, wizard, legacy anchors');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
