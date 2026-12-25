const assert=require('node:assert/strict');
const fs=require('node:fs');const path=require('node:path');
const routes={pl:['','produkty','portfolio','uslugi','branze','academy','focus','proces','o-nas','kontakt'],en:['','products','portfolio','services','industries','academy','focus','process','about','contact']};
const dist=path.resolve(__dirname,'../dist');
let count=0;
for(const [lang,pages] of Object.entries(routes))for(const page of pages){
 const file=path.join(dist,lang,page,'index.html');
 const html=fs.readFileSync(file,'utf8');
 assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1,file);
 assert.ok(html.includes('G-LT3RSB30FQ'),file);
 assert.ok(!html.includes('@@'),file);
 const canonical='https://smartflowpartners.ai/'+lang+'/'+(page?page+'/':'');
 assert.ok(html.includes('rel="canonical" href="'+canonical+'"'),file);
 for(const m of html.matchAll(/(?:href|src)="([^"]+)"/g)){
  const [ref,frag]=m[1].split('#');
  if(!ref||/^(?:https?:|mailto:|data:|\/)/.test(ref)) continue;
  const target=path.resolve(path.dirname(file),ref);
  assert.ok(fs.existsSync(target),file+': '+ref);
  if(frag&&!frag.startsWith('inquiry=')&&target.endsWith('.html'))assert.ok(fs.readFileSync(target,'utf8').includes('id="'+frag+'"'),target+': '+frag);
 }
 assert.equal(html.includes('id="contactForm"'),['kontakt','contact'].includes(page),file);
 const json=html.match(/<script type="application\/ld\+json">([^]*?)<\/script>/);
 assert.ok(json,file);JSON.parse(json[1]);
 count++;
}
const sitemap=fs.readFileSync(path.join(dist,'sitemap.xml'),'utf8');
assert.equal((sitemap.match(/<loc>/g)||[]).length,count);
console.log('PASS: '+count+' pages, single H1, canonicals, asset links, anchors, GA4 config and sitemap');
