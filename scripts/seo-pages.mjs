import { portfolioMedia } from '../src/portfolio-media.js';
import { parseFragment } from 'parse5';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { renderPage } from '../.seo-ssr/entry-server.js';
import { posts, guides, pageMetadata, routePath } from '../src/page-content.js';
import { serviceEstimatePath, servicePages } from '../src/service-pages.js';

const base = 'https://learnify.dpdns.org';
// GitHub Pages serves static HTML. Only policies supported by meta belong here.
const template = readFileSync('dist/index.html', 'utf8').replace('<head>', `<head>
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <meta http-equiv="Content-Security-Policy" content="base-uri 'self'; object-src 'none'; form-action 'self' https://formspree.io; upgrade-insecure-requests">`);
const pages = Object.entries(pageMetadata);
const escapeHtml = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function setMetadata(source, { title, description }, url) {
  return source
    .replace(/<title>[^<]*<\/title>/, () => '<title>' + escapeHtml(title) + '</title>')
    .replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*(")/g, (_, prefix, suffix) => prefix + escapeHtml(description) + suffix)
    .replace(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*(")/g, (_, prefix, suffix) => prefix + escapeHtml(title) + suffix)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, (_, prefix, suffix) => prefix + url + suffix)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, (_, prefix, suffix) => prefix + url + suffix);
}

const schemaMatch = template.match(/<script[^>]*id="learnify-structured-data"[^>]*>([\s\S]*?)<\/script>/);
if (!schemaMatch) throw Error('Missing Learnify structured data');
const schema = JSON.parse(schemaMatch[1]);
const website = schema['@graph'].find(node => node['@type'] === 'WebSite');
const organization = schema['@graph'].find(node => node['@type'] === 'Organization');
if (website?.name !== 'Learnify' || website.url !== base + '/' || organization?.url !== base + '/' || !organization.logo?.url || !organization.founder?.name) {
  throw Error('Invalid Learnify branding schema');
}
console.log('Learnify branding schema checks passed');

const entries = Object.entries(posts).sort(([,a],[,b])=>b.published.localeCompare(a.published));
mkdirSync('dist/blog', {recursive:true});
const items = entries.map(([slug, post])=>{
  const url=base+routePath(slug);
  return '<item><title>'+escapeHtml(post.heading)+'</title><link>'+url+'</link><guid>'+url+'</guid><description>'+escapeHtml(post.description)+'</description><pubDate>'+new Date(post.published).toUTCString()+'</pubDate></item>';
});
writeFileSync('dist/blog/feed.xml','<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Learnify Video Editing Guides</title><link>'+base+'/blog/</link><description>Practical guides for YouTube creators</description><language>en-US</language>'+items.join('')+'</channel></rss>');
const rendered = new Map();
for (const [path, metadata] of pages) {
  const markup = renderPage(path);
  if ((markup.match(/<h1\b/g) ?? []).length !== 1) throw Error('Expected one H1: ' + path);
  if (!markup.includes('href="/services/"')) throw Error('Missing services link: ' + path);
  const url = base + path;
  // Use the rendered FAQ as the single source of truth.
  const questions = [];
  if (path === '/') {
    const textOf = node => node.nodeName === '#text' ? node.value :
      (node.childNodes || []).map(textOf).join('');
    const walk = node => {
      if (node.tagName === 'details' && node.attrs.some(a => a.name === 'name' && a.value === 'learnify-faq')) {
        const summary = node.childNodes.find(n => n.tagName === 'summary');
        const answer = node.childNodes.find(n => n.tagName === 'div')?.childNodes.find(n => n.tagName === 'p');
        if (!summary || !answer) throw Error('Review FAQ markup before publishing');
        questions.push({question: textOf(summary).trim(), answer: textOf(answer).trim()});
      }
      node.childNodes?.forEach(walk);
    };
    walk(parseFragment(markup));
    if (!questions.length) throw Error('FAQ markup missing');
  }
  const pageSchema = path === '/' ? {
    '@type': 'FAQPage', '@id': url + '#faq', url,
    mainEntity: questions.map(({question, answer}) => ({
      '@type': 'Question', name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer }
    }))
  } : {
    '@type': 'BreadcrumbList', '@id': url + '#breadcrumb',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: base + '/' },
      { '@type': 'ListItem', position: 2, name: metadata.title.split(' | ')[0], item: url }
    ]
  };
  const graph = { ...schema, '@graph': [...schema['@graph'], pageSchema] };
  const post = posts[path.slice(1,-1)];
  if (post) {
    pageSchema.itemListElement.splice(1,0,{'@type':'ListItem',position:2,name:'Blog',item:base+'/blog/'});
    pageSchema.itemListElement[2].position = 3;
    if (!post.lesson?.id || !post.lesson.brief || !post.lesson.scene) throw Error('Missing video or brief '+url);
    graph['@graph'].push({'@type':'BlogPosting',keywords:post.tags,articleSection:post.category,mentions:{'@type':'CreativeWork',name:post.lesson.title,url:portfolioMedia(post.lesson).url},url,headline:post.heading,description:post.description,
      mainEntityOfPage:url,author:{'@type':'Organization',name:'Learnify',url:base+'/about/'},
      ...(post.sources ? {citation:post.sources.map(([url])=>url)} : {}),image:base+post.image,datePublished:post.published,isPartOf:{'@id':base+'/blog/#blog'}});
  }
  if (path === '/blog/') {
    graph['@graph'].push({'@type':'Blog','@id':url+'#blog',url,name:metadata.title,
      blogPost:Object.keys(posts).map(slug=>({'@type':'BlogPosting',url:base+routePath(slug),headline:posts[slug].heading,image:base+posts[slug].image,datePublished:posts[slug].published}))});
  }
  if (post && !existsSync('dist'+post.image)) throw Error('Missing preview '+post.image);
  const source = (post ? template.replaceAll('/learnify-share-v2.jpg',post.image)
    .replace('property="og:image:type" content="image/jpeg"','property="og:image:type" content="image/webp"')
    .replace('og:image:width" content="800"', 'og:image:width" content="1200"')
    .replace('og:image:height" content="800"', 'og:image:height" content="630"')
    .replace('twitter:card" content="summary"', 'twitter:card" content="summary_large_image"')
    .replace(/<meta property="og:image:alt"[^>]*>/,'<meta property="og:image:alt" content="'+escapeHtml(post.heading)+'" />')
    .replace('property="og:type" content="website"', 'property="og:type" content="article"') : template).replace(schemaMatch[1], () => JSON.stringify(graph).replaceAll('<', '\\u003c'));
  const html = setMetadata(source, metadata, url).replace('</head>', '<link rel="alternate" type="application/rss+xml" title="Learnify guides" href="/blog/feed.xml"></head>').replace('<div id="root"></div>', () => '<div id="root">' + markup + '</div>');
  if (!html.includes('<title>' + escapeHtml(metadata.title) + '</title>') || !html.includes('name="description" content="' + escapeHtml(metadata.description) + '"') || !html.includes('rel="canonical" href="' + url + '"') || !html.includes('property="og:url" content="' + url + '"')) {
    throw Error('Missing or inconsistent page metadata: ' + path);
  }
  rendered.set(path, html);
  mkdirSync('dist' + path, { recursive: true });
  writeFileSync('dist' + path + 'index.html', html);
}
for (const field of ['title', 'description']) {
  if (new Set(pages.map(([, page]) => page[field])).size !== pages.length) throw Error('Duplicate page ' + field);
}
writeFileSync('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + pages.map(([path]) => '<url><loc>' + base + path + '</loc></url>').join('\n') + '\n</urlset>\n');

const missing = new Set();
const external = new Set();
for (const [path, source] of rendered) {
  for (const match of source.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
    const href = match[1].replaceAll('&amp;', '&');
    if (href.startsWith('//')) continue;
    const target = new URL(href, base + path);
    if (target.origin !== base) {
      if (target.protocol === 'https:' || target.protocol === 'http:') external.add(href);
      continue;
    }
    const targetPath = decodeURIComponent(target.pathname);
    if (!existsSync('dist' + targetPath) && !existsSync('dist' + targetPath + '/index.html')) {
      missing.add(path + ' → ' + href);
    }
    const targetDocument = rendered.get(targetPath);
    if (target.hash && targetDocument && !targetDocument.includes('id="' + decodeURIComponent(target.hash.slice(1)) + '"')) {
      missing.add(path + ' → ' + href);
    }
  }
}

const hub = rendered.get('/services/');
for (const [slug, page] of Object.entries(servicePages)) {
  const path = routePath(slug);
  const html = rendered.get(path);
  if (!hub.includes('href="' + path + '"')) throw Error('Service page missing from hub: ' + path);
  const links = [page.quotePath, serviceEstimatePath(page), '/portfolio/#documentary-samples', ...page.related.map(routePath), ...page.resources.map(([href]) => href)];
  for (const href of links) {
    if (!html.includes('href="' + href + '"')) throw Error('Missing contextual service link: ' + path + ' → ' + href);
  }
}
for (const [slug, guide] of Object.entries(guides)) {
  const path = routePath(slug);
  if (!hub.includes('href="' + path + '"')) throw Error('Guide missing from services hub: ' + path);
  for (const [href] of guide.links) {
    if (!rendered.get(path).includes('href="' + href + '"')) throw Error('Missing guide link: ' + path + ' → ' + href);
  }
}
if (missing.size) throw Error('Broken internal links:\n' + [...missing].join('\n'));
console.log('Internal link audit: all ' + rendered.size + ' published pages and their anchors passed');

// Check share payloads locally. A build should never open a compose window.
const shareTargets = new Map([
  ['api.whatsapp.com/send', 'text'],
  ['www.facebook.com/sharer/sharer.php', 'u'],
  ['www.linkedin.com/sharing/share-offsite/', 'url']
]);
const publicLinks = [...external].filter(href => {
  const url = new URL(href);
  const key = shareTargets.get(url.hostname + url.pathname);
  if (key) {
    const target = new URL(url.searchParams.get(key));
    if (target.origin !== base || !rendered.has(target.pathname)) throw Error('Invalid article share URL');
    return false;
  }
  return !['wa.me','api.whatsapp.com','web.whatsapp.com'].includes(url.hostname);
});
const results = await Promise.all(publicLinks.map(async url => {
  try {
    const response = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(12000) });
    await response.body?.cancel();
    return [response.status, url];
  } catch {
    return ['UNVERIFIED', url];
  }
}));
for (const [status, url] of results) console.log('External link audit:', status, url);
const broken = results.filter(([status]) => status === 404 || status === 410);
const unverified = results.filter(([status]) => typeof status !== 'number' || status >= 400 && status !== 404 && status !== 410);
console.log('External link audit summary:', results.length, 'checked;', broken.length, '404/410;', unverified.length, 'other failures or unverified');
