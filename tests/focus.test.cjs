const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
const root=path.resolve(__dirname,'..'),dist=path.join(root,'dist');
const cfg=JSON.parse(fs.readFileSync(path.join(root,'data/site.json'),'utf8'));
for(const lang of ['pl','en']){
 const home=fs.readFileSync(path.join(dist,lang,'index.html'),'utf8');
 const page=fs.readFileSync(path.join(dist,lang,'focus','index.html'),'utf8');
 assert.match(home,/<article class="focus-home">/);
 assert.match(home,/href="focus\/index\.html"/);
 assert.match(page,/<h1 id="focus-title">SmartFlow Focus<\/h1>/);
 for(const url of Object.values(cfg.focus)){
  assert.ok(page.includes('href="'+url+'"'),url);
 }
 assert.equal((page.match(/class="focus-card"/g)||[]).length,2);
 assert.ok(page.includes('class="focus-short"'));
 assert.ok(!/<iframe[^>]+(?:youtube|youtu\.be)/i.test(page),'Unexpected YouTube embed');
 assert.ok(page.includes('href="../../'+(lang==='pl'?'en':'pl')+'/focus/index.html"'));
 for(const img of ['focus-hero.webp','focus-golden.webp','focus-neural.webp','focus-short.webp'])assert.ok(fs.existsSync(path.join(dist,'assets',img)));
}
console.log('PASS: SmartFlow Focus PL/EN, channel and video links, local artwork, no YouTube iframe, language switch');
