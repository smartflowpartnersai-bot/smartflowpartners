import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const read=(f)=>fs.readFileSync(path.join(root,f),'utf8');
const cfg=JSON.parse(read('data/site.json'));
const locales=fs.readdirSync(path.join(root,'locales')).filter(x=>x.endsWith('.json')).map(f=>({code:f.slice(0,-5),...JSON.parse(read('locales/'+f))})).filter(l=>l.published).sort((a,b)=>a.code===cfg.defaultLanguage?-1:b.code===cfg.defaultLanguage?1:a.code.localeCompare(b.code));
if(!locales.some(l=>l.code===cfg.defaultLanguage))throw Error('Missing default locale');
const out=path.join(root,'dist');fs.rmSync(out,{force:true,recursive:true});fs.mkdirSync(out,{recursive:true});fs.cpSync(path.join(root,'assets'),path.join(out,'assets'),{recursive:true,filter:src=>!['academy-ebook-pl.png','kinga-lewandowska.png','radoslaw-lewandowski.png'].includes(path.basename(src))});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeJson=o=>JSON.stringify(o).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
const base=JSON.parse(read('locales/'+cfg.defaultLanguage+'.json')).messages;
// Navigation, filenames and language alternates share one route table.
const pages={
  start:{pl:'',en:'',label:'html.000',desc:'seo.description'},
  produkty:{pl:'produkty',en:'products',label:'html.003',desc:'html.025'},
  portfolio:{pl:'portfolio',en:'portfolio',label:'html.004',desc:'html.071'},
  uslugi:{pl:'uslugi',en:'services',label:'html.005',desc:'html.032'},
  branze:{pl:'branze',en:'industries',label:'industries.nav',desc:'industries.intro'},
  academy:{pl:'academy',en:'academy',label:'academy.nav',desc:'academy.intro'},
  focus:{pl:'focus',en:'focus',label:'focus.title',desc:'focus.desc'},
  proces:{pl:'proces',en:'process',label:'html.006',desc:'html.058'},
  onas:{pl:'o-nas',en:'about',label:'html.076',desc:'html.078'},
  kontakt:{pl:'kontakt',en:'contact',label:'html.008',desc:'html.087'}
};
const slug=(l,id)=>pages[id][l.code] ?? pages[id].pl;
const relativePage=(l,id)=>l.code+'/'+(slug(l,id)?slug(l,id)+'/':'')+'index.html';
const url=(l,id='start')=>cfg.domain+'/'+l.code+'/'+(slug(l,id)?slug(l,id)+'/':'');
const title=(l,id)=>id==='start'?l.messages['html.000']:l.messages[pages[id].label]+' | SmartFlowPartners';
const description=(l,id)=>l.messages[pages[id].desc];
const seo=(l,id)=>`<link rel="canonical" href="${esc(url(l,id))}">
${locales.length>1?locales.map(other=>`<link rel="alternate" hreflang="${esc(other.locale)}" href="${esc(url(other,id))}">`).join('\n')+'\n'+`<link rel="alternate" hreflang="x-default" href="${esc(url(locales.find(x=>x.code===cfg.defaultLanguage),id))}">`:''}
<meta property="og:type" content="website"><meta property="og:url" content="${esc(url(l,id))}"><meta property="og:title" content="${esc(title(l,id))}"><meta property="og:description" content="${esc(description(l,id))}">`;
// Consistent entity identifiers across language pages; only publicly visible facts.
if(cfg.analytics?.measurementId && !/^G-[A-Z0-9]{6,20}$/.test(cfg.analytics.measurementId))throw Error('Invalid GA4 measurement ID');
if(cfg.searchConsoleVerification && !/^[A-Za-z0-9_-]+$/.test(cfg.searchConsoleVerification))throw Error('Invalid Search Console token');
const organizationId=cfg.domain+'/#organization';
const websiteId=cfg.domain+'/#website';
const structuredData=(l,id)=>{
  const org={"@type":"Organization","@id":organizationId,name:"SmartFlowPartners",url:cfg.domain+"/",logo:cfg.domain+"/assets/logo.png",email:cfg.email};
  const web={"@type":"WebSite","@id":websiteId,url:cfg.domain+"/",name:"SmartFlowPartners",publisher:{"@id":organizationId},inLanguage:locales.map(o=>o.locale)};
  const page={"@type":"WebPage","@id":url(l,id)+"#webpage",url:url(l,id),name:title(l,id),description:description(l,id),inLanguage:l.locale,isPartOf:{"@id":websiteId},about:{"@id":organizationId}};
  const services=[['033','034'],['039','040'],['045','046'],['051','052']].map(([n,d])=>({"@type":"Service","@id":url(l,"uslugi")+"#service-"+n,name:l.messages['html.'+n],description:l.messages['html.'+d],provider:{"@id":organizationId},url:url(l,"uslugi")}));
  const book={"@type":["Product","Book"],"@id":url(l,"academy")+"#academy-book",name:l.messages['academy.product.title'],description:l.messages['academy.product.desc'],image:cfg.domain+"/assets/academy-ebook-pl.webp",inLanguage:"pl",bookFormat:"https://schema.org/EBook",brand:{"@type":"Brand",name:"SmartFlow Academy"},url:url(l,"academy"),offers:{"@type":"Offer",price:"19.00",priceCurrency:"PLN",url:"https://payhip.com/b/EO3hG"}};
  return '<script type="application/ld+json">'+safeJson({"@context":"https://schema.org","@graph":[org,web,page,...(id==="uslugi"?services:[]),...(id==="academy"?[book]:[])]})+'</script>';
};
const verification=cfg.searchConsoleVerification?'<meta name="google-site-verification" content="'+esc(cfg.searchConsoleVerification)+'">':'';
const template=read('src/index.template.html');
const main=template.match(/<main>([\s\S]*?)<\/main>/)[1];
const blocks=Object.fromEntries([...main.matchAll(/<section\b[^>]*?\bid="([^"]+)"[^>]*>[\s\S]*?<\/section>/g)].map(m=>[m[1],m[0]]));
if(Object.keys(blocks).length!==11 || !Object.keys(pages).every(id=>blocks[id]) || !blocks.beauty)throw Error('Missing main section');
const sectionTargets={...Object.fromEntries(Object.keys(pages).map(id=>[id,id])),beauty:'branze','finance-control':'produkty'};
const homeCards=['produkty','uslugi','branze','academy','portfolio','onas'];
const homeFocus=`<article class="focus-home"><img src="@@BASE@@assets/focus-hero.webp" alt="" width="1440" height="810" loading="lazy"><div class="focus-home-copy"><div class="eyebrow">@@focus.eyebrow@@</div><h2>@@focus.home.title@@</h2><p>@@focus.home.desc@@</p><a class="button" href="#focus">@@focus.home.cta@@ ↗</a></div></article>`;
const homeSummary=`<section class="section home-overview"><div class="container"><h2>@@home.overview@@</h2><div class="home-card-grid">${homeCards.map(id=>`<a class="home-card" href="#${id}"><h3>@@${pages[id].label}@@</h3><p>@@${pages[id].desc}@@</p><span class="text-link">@@home.explore@@ ↗</span></a>`).join('')}</div>${homeFocus}<div class="home-contact"><div><h2>@@html.087@@</h2><p>@@html.088@@</p></div><a class="button" href="#kontakt">@@html.008@@ ↗</a></div></div></section>`;
for(const l of locales){
  const missing=Object.keys(base).filter(k=>typeof l.messages[k]!=='string'||!l.messages[k].trim());if(missing.length)throw Error(`${l.code}: missing translations ${missing.join(', ')}`);
  const dir=path.join(out,l.code);fs.mkdirSync(dir,{recursive:true});
  for(const id of Object.keys(pages)){
    const file=relativePage(l,id), parent=path.posix.dirname(file);
    const rel=f=>path.posix.relative(parent,f);
    const linkTo=(target,fragment='')=>rel(relativePage(l,target))+fragment;
    const legalLink=kind=>rel(l.code+'/'+kind+'.html');
    const pageMain=id==='start'?blocks.start+homeSummary:blocks[id]+(id==='branze'?blocks.beauty:'');
    // Main pages contain only the selected topic, with cross-page navigation.
    let pageTemplate=template.replace(/<main>[\s\S]*?<\/main>/,()=>'<main id="main-content">'+pageMain+'</main>')
      .replace('<body>','<body data-page="'+id+'">')
      .replace('@@seo.description@@',()=>esc(description(l,id)))
      .replace('@@html.000@@',()=>esc(title(l,id)));
    if(id!=='start'){
      pageTemplate=pageTemplate.replace(/(<main id="main-content">[\s\S]*?)<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/,(_,before,attrs,heading)=>before+'<h1'+(attrs||'')+'>'+heading+'</h1>');
    }
    pageTemplate=pageTemplate.replace(/<a\b[^>]*href="#([^"]+)"[^>]*>/g,(tag,anchor)=>{
      const target=sectionTargets[anchor];if(!target)return tag;
      let fragment=anchor===target?'':'#'+anchor;
      if(tag.includes('data-finance-inquiry'))fragment='#inquiry=finance';
      const inquiry=tag.match(/data-section-inquiry="([^"]+)"/);
      if(inquiry)fragment='#inquiry='+inquiry[1];
      const href=target===id&&fragment.startsWith('#')&&!fragment.startsWith('#inquiry=')?fragment:linkTo(target,fragment);
      return tag.replace('href="#'+anchor+'"','href="'+href+'"');
    });
    pageTemplate=pageTemplate.replace(/href="(terms|privacy)\.html"/g,(_,kind)=>'href="'+legalLink(kind)+'"');
    // Identify current navigation item, including the contact button.
    pageTemplate=pageTemplate.replace(/(<nav class="nav-links"[^>]*>)([\s\S]*?)(<\/nav>)/,(_,a,nav,c)=>a+nav.replace(/<a\b[^>]*>/g,tag=>tag.includes('href="'+linkTo(id)+'"')?tag.replace('<a ','<a aria-current="page" '):tag)+c);
    const oldRoutes=Object.fromEntries(Object.entries(sectionTargets).filter(([a])=>a!=='start').map(([a,target])=>[a,linkTo(target,a===target?'':'#'+a)]));
    const legacy=id==='start'?'<script>(()=>{const routes='+safeJson(oldRoutes)+';const key=location.hash.slice(1);if(Object.hasOwn(routes,key))location.replace(routes[key]);})();</script>':'';
    const vals={FOCUS_CHANNEL:esc(cfg.focus.channel),FOCUS_GOLDEN:esc(cfg.focus.golden),FOCUS_NEURAL:esc(cfg.focus.neural),FOCUS_SHORTS:esc(cfg.focus.shorts),LANG:l.locale,BASE:rel('assets').replace(/assets$/,''),SEO:seo(l,id)+'\n'+structuredData(l,id)+'\n'+verification+legacy,EMAIL:esc(cfg.email),CONFIG:safeJson({...cfg,locale:l.locale,page:id}),MESSAGES:safeJson(l.messages),LANG_LINKS:locales.map(o=>`<a href="${esc(rel(relativePage(o,id)))}" lang="${esc(o.locale)}" ${o.code===l.code?'aria-current="page"':''}>${esc(o.label)}</a>`).join('')};
    const html=pageTemplate.replace(/@@([\w.]+)@@/g,(_,k)=>{if(k in vals)return vals[k];if(k in l.messages)return esc(l.messages[k]);throw Error('Unknown template key '+k);});
    const dest=path.join(out,file);fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,html);
  }
  const legal=JSON.parse(read('legal/'+l.code+'.json'));
  for(const [kind,doc] of Object.entries(legal)){
    const page=kind+'.html';
    const sections=doc.sections.map(([heading,...paras])=>`<section class="legal-section"><h2>${esc(heading)}</h2>${paras.map(para=>`<p>${esc(para)}</p>`).join('')}</section>`).join('');
    const links=kind==='terms'?'<a href="https://payhip.com/terms/end-user">Payhip – End User Licence</a> · <a href="https://prawakonsumenta.uokik.gov.pl/">UOKiK</a> · <a href="https://konsument.gov.pl/">ECC Poland</a>':'<a href="https://payhip.com/privacy">Payhip</a> · <a href="https://stripe.com/privacy">Stripe</a> · <a href="https://policies.google.com/privacy">Google</a> · <a href="https://uodo.gov.pl/">UODO</a>';
    fs.writeFileSync(path.join(dir,page),`<!doctype html><html lang="${esc(l.locale)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(doc.title)} | SmartFlowPartners</title><link rel="stylesheet" href="../assets/styles.css"><link rel="icon" href="../assets/favicon.png"><link rel="canonical" href="${esc(cfg.domain+'/'+l.code+'/'+page)}"><meta name="robots" content="noindex,follow"></head><body><header class="site-header"><div class="container nav"><a href="index.html" class="logo"><img class="brand-symbol" src="../assets/logo.png" alt=""><span class="brand-name">SmartFlow<span>Partners</span></span></a><div class="legal-languages">${locales.map(o=>`<a href="../${esc(o.code)}/${page}" lang="${esc(o.locale)}" ${o.code===l.code?'aria-current="page"':''}>${esc(o.label)}</a>`).join(' · ')}</div></div></header><main class="container privacy-page legal-page"><a class="text-link" href="index.html">← ${esc(l.messages['privacy.back'])}</a><h1>${esc(doc.title)}</h1>${sections}<p class="legal-external">${links}</p><p><a class="text-link" href="${kind==='terms'?'privacy.html':'terms.html'}">${esc(legal[kind==='terms'?'privacy':'terms'].title)}</a></p></main></body></html>`);
  }
}
const home=`${cfg.defaultLanguage}/index.html`;fs.writeFileSync(path.join(out,'index.html'),`<!doctype html><html lang="${esc(cfg.defaultLanguage)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url=${home}"><link rel="canonical" href="${esc(cfg.domain+'/'+cfg.defaultLanguage+'/')}"><title>SmartFlowPartners</title></head><body><a href="${home}">SmartFlowPartners</a></body></html>`);
fs.writeFileSync(path.join(out,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locales.flatMap(l=>Object.keys(pages).map(id=>`<url><loc>${esc(url(l,id))}</loc></url>`)).join('')}</urlset>`);
fs.writeFileSync(path.join(out,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${cfg.domain}/sitemap.xml\n`);
console.log('Built: '+locales.map(l=>l.code).join(', '));
