import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const base='https://learnify.dpdns.org/';
const pages=[["about","About Learnify | Video Editing Agency","Meet Learnify, a dedicated creative team providing professional video editing and production."],["services","Video Editing & Production Services | Learnify","Explore professional video editing and complete video production services from Learnify."],["portfolio","Video Editing Portfolio | Learnify","Explore selected video editing projects and channel showcases from Learnify."],["pricing","Video Editing Pricing | Learnify","Compare per-minute video editing and complete production packages from Learnify."],["team","Our Creative Team | Learnify","Meet the creative professionals behind Learnify video editing and production."],["contact","Project Inquiry | Learnify","Contact Learnify to discuss your video editing or production project and request a quote."]];
const html=readFileSync('dist/index.html','utf8');
for(const [slug,title,description] of pages){
 const url=base+slug+'/';
 let page=html.replace(/<title>[^<]*<\/title>/, '<title>'+title+'</title>').replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*(")/g,'$1'+description+'$2').replace(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*(")/g,'$1'+title+'$2').replace(/(<link rel="canonical" href=")[^"]*(")/,'$1'+url+'$2').replace(/(<meta property="og:url" content=")[^"]*(")/,'$1'+url+'$2');
 mkdirSync('dist/'+slug,{recursive:true});writeFileSync('dist/'+slug+'/index.html',page);
}
writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+['',...pages.map(p=>p[0]+'/')].map(p=>'<url><loc>'+base+p+'</loc></url>').join('')+'</urlset>\n');
