import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const read=(f)=>fs.readFileSync(path.join(root,f),'utf8');
const cfg=JSON.parse(read('data/site.json'));
const locales=fs.readdirSync(path.join(root,'locales')).filter(x=>x.endsWith('.json')).map(f=>({code:f.slice(0,-5),...JSON.parse(read('locales/'+f))})).filter(l=>l.published);
if(!locales.some(l=>l.code===cfg.defaultLanguage))throw Error('Missing default locale');
const out=path.join(root,'dist');fs.rmSync(out,{force:true,recursive:true});fs.mkdirSync(out,{recursive:true});fs.cpSync(path.join(root,'assets'),path.join(out,'assets'),{recursive:true});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeJson=o=>JSON.stringify(o).replace(/</g,'\\u003c').replace(/>/g,'\\u003e').replace(/&/g,'\\u0026');
const base=JSON.parse(read('locales/'+cfg.defaultLanguage+'.json')).messages;
const url=(l,page='')=>`${cfg.domain}/${l.code}/${page}`;
const seo=(l,page='')=>`<link rel="canonical" href="${esc(url(l,page))}">\n${locales.length>1?locales.map(other=>`<link rel="alternate" hreflang="${esc(other.locale)}" href="${esc(url(other,page))}">`).join('\n')+`\n<link rel="alternate" hreflang="x-default" href="${esc(url(locales.find(x=>x.code===cfg.defaultLanguage),page))}">`:''}\n<meta property="og:type" content="website"><meta property="og:url" content="${esc(url(l,page))}"><meta property="og:title" content="${esc(page?l.messages['privacy.title']:l.messages['html.000'])}"><meta property="og:description" content="${esc(page?l.messages['privacy.lead']:l.messages['seo.description'])}">`;
const template=read('src/index.template.html');
for(const l of locales){
  const missing=Object.keys(base).filter(k=>typeof l.messages[k]!=='string'||!l.messages[k].trim());if(missing.length)throw Error(`${l.code}: missing translations ${missing.join(', ')}`);
  const dir=path.join(out,l.code);fs.mkdirSync(dir,{recursive:true});
  const vals={LANG:l.locale,BASE:'../',SEO:seo(l),EMAIL:esc(cfg.email),CONFIG:safeJson({...cfg,locale:l.locale}),MESSAGES:safeJson(l.messages),LANG_LINKS:locales.map(o=>`<a href="../${esc(o.code)}/index.html" lang="${esc(o.locale)}" ${o.code===l.code?'aria-current="page"':''}>${esc(o.label)}</a>`).join('')};
  const html=template.replace(/@@([\w.]+)@@/g,(_,k)=>{if(k in vals)return vals[k];if(k in l.messages)return esc(l.messages[k]);throw Error('Unknown template key '+k);});
  fs.writeFileSync(path.join(dir,'index.html'),html);
  fs.writeFileSync(path.join(dir,'privacy.html'),`<!doctype html><html lang="${esc(l.locale)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(l.messages['privacy.title'])} | SmartFlowPartners</title><link rel="stylesheet" href="../assets/styles.css"><link rel="icon" href="../assets/favicon.png">${seo(l,'privacy.html')}<meta name="robots" content="noindex,follow"></head><body><header class="site-header"><div class="container nav"><a href="index.html" class="logo"><img class="brand-symbol" src="../assets/logo.png" alt=""><span class="brand-name">SmartFlow<span>Partners</span></span></a></div></header><main class="container privacy-page"><h1>${esc(l.messages['privacy.title'])}</h1><p>${esc(l.messages['privacy.lead'])}</p><p>${esc(l.messages['privacy.note'])}</p><a class="text-link" href="index.html">${esc(l.messages['privacy.back'])} ↗</a></main></body></html>`);
}
const home=`${cfg.defaultLanguage}/index.html`;fs.writeFileSync(path.join(out,'index.html'),`<!doctype html><html lang="${esc(cfg.defaultLanguage)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="0;url=${home}"><link rel="canonical" href="${esc(cfg.domain+'/'+cfg.defaultLanguage+'/')}"><title>SmartFlowPartners</title></head><body><a href="${home}">SmartFlowPartners</a></body></html>`);
fs.writeFileSync(path.join(out,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locales.map(l=>`<url><loc>${esc(url(l))}</loc></url>`).join('')}</urlset>`);
fs.writeFileSync(path.join(out,'robots.txt'),`User-agent: *\nAllow: /\nSitemap: ${cfg.domain}/sitemap.xml\n`);
console.log('Built: '+locales.map(l=>l.code).join(', '));
