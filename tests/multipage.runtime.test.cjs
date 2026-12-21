const vm=require('node:vm');const fs=require('node:fs');const path=require('node:path');const assert=require('node:assert/strict');
const root=path.join(__dirname,'..');const script=fs.readFileSync(path.join(root,'assets/script.js'),'utf8');
const read=f=>fs.readFileSync(path.join(root,'dist',f),'utf8');
function execute(file,hash=''){
 const html=read(file);
 const el=()=>({textContent:'',value:'',classList:{add(){},remove(){},toggle(){},contains(){return false}},style:{},dataset:{step:'1'},addEventListener(){},setAttribute(){}});
 const elements=new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],el()]));
 for(const k of ['sfp-config','sfp-i18n'])elements.get(k).textContent=html.match(new RegExp('<script id="'+k+'"[^>]*>([^]*?)<\\/script>'))[1];
 const form=elements.get('contactForm');
 if(form)form.elements={message:{value:''},service:{value:''}};
 const document={getElementById:id=>elements.get(id)||null,querySelector:()=>el(),querySelectorAll:s=>s==='.wizard-step'?Array.from({length:6},el):[],addEventListener(){},body:el()};
 vm.runInNewContext(script,{document,location:{hash},IntersectionObserver:class{observe(){}},console});
 return form;
}
for(const lang of ['pl','en'])for(const page of fs.readdirSync(path.join(root,'dist',lang),{withFileTypes:true}).filter(x=>x.isDirectory()))execute(lang+'/'+page.name+'/index.html');
execute('pl/index.html');execute('en/index.html');
let f=execute('pl/kontakt/index.html','#inquiry=finance');assert.match(f.elements.message.value,/Finance Control/);assert.equal(f.elements.service.value,'other');
f=execute('en/contact/index.html','#inquiry=beauty.essential');assert.match(f.elements.message.value,/Essential/);assert.equal(f.elements.service.value,'beauty');
f=execute('pl/kontakt/index.html','#inquiry=unknown');assert.equal(f.elements.message.value,'');
let target;
const legacy=read('pl/index.html').match(/<script>\(\(\)=>\{const routes=([^]*?)<\/script>/)[0].slice(8,-9);
vm.runInNewContext(legacy,{location:{hash:'#finance-control',replace:v=>target=v}});
assert.equal(target,'produkty/index.html#finance-control');
console.log('PASS: simulated JS startup on all pages, contact prefill allowlist, legacy hash migration');
