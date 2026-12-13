import { servicePages } from '../src/service-pages.js';
import {renderPage} from '../.seo-ssr/entry-server.js';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
const base='https://learnify.dpdns.org/';
const pages=[["about","About Learnify | Video Editing Agency","Meet Learnify, a dedicated creative team providing professional video editing and production."],["services","Video Editing & Production Packages | Learnify","Compare editing-only and complete YouTube production packages, including what to send, what you receive and starting rates."],["portfolio","Video Editing Portfolio | Learnify","Explore selected video editing projects and channel showcases from Learnify."],["pricing","YouTube Video Editing Pricing per Minute | Learnify","Estimate your YouTube video cost. Editing starts at $1 and complete production starts at $2 per finished minute."],["team","Meet Our Creative Video Editing Team | Learnify","Meet the creative professionals behind Learnify video editing and production."],["contact","Request a Video Editing Project Quote | Learnify","Contact Learnify to discuss your video editing or production project and request a quote."]];
for (const [slug, page] of Object.entries(servicePages)) {
  pages.push([slug, page.heading + ' | Learnify', page.description]);
}
const html=readFileSync('dist/index.html','utf8');
function render(html,path){const body=renderPage(path);if((body.match(/<h1\b/g)||[]).length!==1)throw Error('Expected one H1: '+path);if(!body.includes('href="/services/"'))throw Error('Missing services link: '+path);return html.replace('<div id="root"></div>',()=>'<div id="root">'+body+'</div>');}
const schemaMatch=html.match(/<script[^>]*id="learnify-structured-data"[^>]*>([\s\S]*?)<\/script>/);
if(!schemaMatch)throw Error('Missing Learnify structured data');
const schema=JSON.parse(schemaMatch[1]);
const website=schema['@graph'].find(n=>n['@type']==='WebSite');
const organization=schema['@graph'].find(n=>n['@type']==='Organization');
if(website?.name!=='Learnify'||website.url!==base||organization?.url!==base||!organization.logo?.url||!organization.founder?.name)throw Error('Invalid branding schema');
console.log('Learnify branding schema checks passed');
writeFileSync('dist/index.html',render(html,'/'));
for(const [slug,title,description] of pages){
 const url=base+slug+'/';
 let page=html.replace(/<title>[^<]*<\/title>/, '<title>'+title+'</title>').replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*(")/g,'$1'+description+'$2').replace(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*(")/g,'$1'+title+'$2').replace(/(<link rel="canonical" href=")[^"]*(")/,'$1'+url+'$2').replace(/(<meta property="og:url" content=")[^"]*(")/,'$1'+url+'$2');
 mkdirSync('dist/'+slug,{recursive:true});writeFileSync('dist/'+slug+'/index.html',render(page,'/'+slug+'/'));
}
writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['',...pages.map(p=>p[0]+'/')].map(p=>'<url><loc>'+base+p+'</loc></url>').join('')+'</urlset>\n');

const missing=new Set();
for(const slug of ['',...pages.map(p=>p[0]+'/')]){
 const source=readFileSync('dist/'+slug+'index.html','utf8');
 for(const match of source.matchAll(/\bhref="([^"]+)"/g)){
  const href=match[1].replaceAll('&amp;','&');
  if(!href.startsWith('/') && !href.startsWith(base))continue;
  if(href.startsWith('//'))continue;
  const url=new URL(href,base);
  const path=decodeURIComponent(url.pathname);
  if(!existsSync('dist'+path) && !existsSync('dist'+path+'/index.html'))missing.add(path);
 }
}
const servicesHub = readFileSync('dist/services/index.html', 'utf8');
for (const [slug, page] of Object.entries(servicePages)) {
  const source = readFileSync('dist/' + slug + '/index.html', 'utf8');
  if (!servicesHub.includes('href="/' + slug + '/"')) throw Error('Service page missing from hub: ' + slug);
  for (const target of ['contact', 'pricing', 'portfolio', ...page.related]) {
    if (!source.includes('href="/' + target + '/"')) throw Error('Missing service link: ' + slug + ' → ' + target);
  }
  if (missing.has('/' + slug + '/')) throw Error('Missing service page output: ' + slug);
}
console.log('Internal link audit:',missing.size ? [...missing].join(', ') : 'No missing local link targets');
if(missing.size)console.warn('Review missing local link targets before next release.');

const external=new Set();
for(const slug of ['',...pages.map(p=>p[0]+'/')]){
 const source=readFileSync('dist/'+slug+'index.html','utf8');
 for(const m of source.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)){
  const href=m[1].replaceAll('&amp;','&');
  if(/^https?:\/\//.test(href)&&new URL(href).hostname!==new URL(base).hostname)external.add(href);
 }
}
const results=await Promise.all([...external].map(async url=>{
 try{const response=await fetch(url,{method:'GET',redirect:'follow',signal:AbortSignal.timeout(12000)});await response.body?.cancel();return [response.status,url];}
 catch{return ['UNVERIFIED',url];}
}));
for(const [status,url] of results)console.log('External link audit:',status,url);
console.log('External link audit summary:',results.length,'checked;',results.filter(([s])=>s===404||s===410).length,'404/410;',results.filter(([s])=>typeof s!=='number'||s>=400&&s!==404&&s!==410).length,'other failures or unverified');
