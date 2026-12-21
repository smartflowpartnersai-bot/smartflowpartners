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
const url=(l,page='')=>`${cfg.domain}/${l.code}/${page}`;
const seo=(l,page='')=>`<link rel="canonical" href="${esc(url(l,page))}">\n${locales.length>1?locales.map(other=>`<link rel="alternate" hreflang="${esc(other.locale)}" href="${esc(url(other,page))}">`).join('\n')+`\n<link rel="alternate" hreflang="x-default" href="${esc(url(locales.find(x=>x.code===cfg.defaultLanguage),page))}">`:''}\n<meta property="og:type" content="website"><meta property="og:url" content="${esc(url(l,page))}"><meta property="og:title" content="${esc(page?l.messages['privacy.title']:l.messages['html.000'])}"><meta property="og:description" content="${esc(page?l.messages['privacy.lead']:l.messages['seo.description'])}">`;
// Consistent entity identifiers across language pages; only publicly visible facts.
if(cfg.analytics?.measurementId && !/^G-[A-Z0-9]{6,20}$/.test(cfg.analytics.measurementId))throw Error('Invalid GA4 measurement ID');
if(cfg.searchConsoleVerification && !/^[A-Za-z0-9_-]+$/.test(cfg.searchConsoleVerification))throw Error('Invalid Search Console token');
const organizationId=cfg.domain+'/#organization';
const websiteId=cfg.domain+'/#website';
const structuredData=l=>{
  const org={"@type":"Organization","@id":organizationId,name:"SmartFlowPartners",url:cfg.domain+"/",logo:cfg.domain+"/assets/logo.png",email:cfg.email};
  const web={"@type":"WebSite","@id":websiteId,url:cfg.domain+"/",name:"SmartFlowPartners",publisher:{"@id":organizationId},inLanguage:locales.map(o=>o.locale)};
  const page={"@type":"WebPage","@id":url(l)+"#webpage",url:url(l),name:l.messages['html.000'],description:l.messages['seo.description'],inLanguage:l.locale,isPartOf:{"@id":websiteId},about:{"@id":organizationId}};
  const services=[['033','034'],['039','040'],['045','046'],['051','052']].map(([n,d])=>({"@type":"Service","@id":url(l)+"#service-"+n,name:l.messages['html.'+n],description:l.messages['html.'+d],provider:{"@id":organizationId},url:url(l)+"#uslugi"}));
  const book={"@type":["Product","Book"],"@id":url(l)+"#academy-book",name:l.messages['academy.product.title'],description:l.messages['academy.product.desc'],image:cfg.domain+"/assets/academy-ebook-pl.webp",inLanguage:"pl",bookFormat:"https://schema.org/EBook",brand:{"@type":"Brand",name:"SmartFlow Academy"},url:url(l)+"#academy",offers:{"@type":"Offer",price:"19.00",priceCurrency:"PLN",url:"https://payhip.com/b/EO3hG"}};
  return '<script type="application/ld+json">'+safeJson({"@context":"https://schema.org","@graph":[org,web,page,...services,book]})+'</script>';
};
const verification=cfg.searchConsoleVerification?'<meta name="google-site-verification" content="'+esc(cfg.searchConsoleVerification)+'">':'';
const template=read('src/index.template.html');
for(const l of locales){
  const missing=Object.keys(base).filter(k=>typeof l.messages[k]!=='string'||!l.messages[k].trim());if(missing.length)throw Error(`${l.code}: missing translations ${missing.join(', ')}`);
  const dir=path.join(out,l.code);fs.mkdirSync(dir,{recursive:true});
  const vals={LANG:l.locale,BASE:'../',SEO:seo(l)+'\n'+structuredData(l)+'\n'+verification,EMAIL:esc(cfg.email),CONFIG:safeJson({...cfg,locale:l.locale}),MESSAGES:safeJson(l.messages),LANG_LINKS:locales.map(o=>`<a href="../${esc(o.code)}/index.html" lang="${esc(o.locale)}" ${o.code===l.code?'aria-current="page"':''}>${esc(o.label)}</a>`).join('')};
  const html=template.replace(/@@([\w.]+)@@/g,(_,k)=>{if(k in vals)return vals[k];if(k in l.messages)return esc(l.messages[k]);throw Error('Unknown template key '+k);});
  fs.writeFileSync(path.join(dir,'index.html'),html);
  const legal=JSON.parse(read('legal/'+l.code+'.json'));
  for(const [kind,doc] of Object.entries(legal)){
    const page=kind+'.html';
    const sections=doc.sections.map(([heading,...paras])=>`<section class="legal-section"><h2>${esc(heading)}</h2>${paras.map(para=>`<p>${esc(para)}</p>`).join('')}</section>`).join('');
    const links=kind==='terms'?'<a href="https://payhip.com/terms/end-user">Payhip – End User Licence</a> · <a href="https://prawakonsumenta.uokik.gov.pl/">UOKiK</a> · <a href="https://konsument.gov.pl/">ECC Poland</a>':'<a href="https://payhip.com/privacy">Payhip</a> · <a href="https://stripe.com/privacy">Stripe</a> · <a href="https://policies.google.com/privacy">Google</a> · <a href="https://uodo.gov.pl/">UODO</a>';
    fs.writeFileSync(path.join(dir,page),`<!doctype html><html lang="${esc(l.locale)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(doc.title)} | SmartFlowPartners</title><link rel="stylesheet" href="../assets/styles.css"><link rel="icon" href="../assets/favicon.png"><link rel="canonical" href="${esc(url(l,page))}"><meta name="robots" content="noindex,follow"></head><body><header class="site-header"><div class="container nav"><a href="index.html" class="logo"><img class="brand-symbol" src="../assets/logo.png" alt=""><span class="brand-name">SmartFlow<span>Partners</span></span></a><div class="legal-languages">${locales.map(o=>`<a href="../${esc(o.code)}/${page}" lang="${esc(o.locale)}" ${o.code===l.code?'aria-current="page"':''}>${esc(o.label)}</a>`).join(' · ')}</div></div></header><main class="container privacy-page legal-page"><a class="text-link" href="index.html">← ${esc(l.messages['privacy.back'])}</a><h1>${esc(doc.title)}</h1>${sections}<p class="legal-external">${links}</p><p><a class="text-link" href="${kind==='terms'?'privacy.html':'terms.html'}">${esc(legal[kind==='terms'?'privacy':'terms'].title)}</a></p></main></body></html>`);
  }
}
const home=`${cfg.defaultLanguage}/index.html`;fs.writeFileSync(path.join(out,'index.html'),`<!doctype html><html lang="${esc(cfg.defaultLanguage)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url=${home}"><link rel="canonical" href="${esc(cfg.domain+'/'+cfg.defaultLanguage+'/')}"><title>SmartFlowPartners</title></head><body><a href="${home}">SmartFlowPartners</a></body></html>`);
fs.writeFileSync(path.join(out,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locales.map(l=>`<url><loc>${esc(url(l))}</loc></url>`).join('')}</urlset>`);
fs.writeFileSync(path.join(out,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${cfg.domain}/sitemap.xml\n`);
console.log('Built: '+locales.map(l=>l.code).join(', '));
