import { workshops } from './buyer-workshops.js';
import { BlogHeader,Estimate } from './BlogControls.jsx';
import { ArrowRight,Play,Calculator,Facebook,Linkedin,MessageCircle,Link2,Check,ArrowUp } from 'lucide-react';
import { Brief, VideoLesson, ChapterMenu } from './VideoLesson.jsx';
import { minutes } from './Blog.jsx';
import { paths } from './guide-paths.js';
import { useState } from 'react';
import { posts, guides, routePath } from './page-content.js';

export const EditorialLinks = ({ links }) => (
  <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
    {links.map(([href, text]) => (
      <li key={href}>
        <a href={href} className="inline-block py-1.5 font-bold text-[#994500] underline underline-offset-4 focus-visible:outline focus-visible:outline-2">
          {text}
        </a>
      </li>
    ))}
  </ul>
);

export const EditorialSection = ({ heading, children, links, id }) => (
  <section id={id} className="scroll-mt-32 bg-[#F7F7F7] px-5 py-10 text-[#121212]">
    <div className="mx-auto max-w-4xl">
      <h2 className="font-heading text-2xl font-bold">{heading}</h2>
      <div className="mt-3 max-w-3xl space-y-3 leading-relaxed text-[#404040]">{children}</div>
      {links && <EditorialLinks links={links} />}
    </div>
  </section>
);

export function GuideLinks() {
  return <EditorialLinks links={Object.entries(guides).map(([slug, guide]) => [routePath(slug), guide.heading])} />;
}

function ShareGuide({guide}) {
  const [notice,setNotice] = useState('');
  const slug = Object.keys(posts).find(key=>posts[key]===guide);
  const url = 'https://learnify.dpdns.org'+routePath(slug);
  const link = encodeURIComponent(url);
  return <div className="border-y border-slate-200 py-6">
    <h2 className="mb-4 text-xl font-bold">Share this guide</h2>
    <div className="share-actions flex flex-wrap gap-3">
    {[['Facebook','https://www.facebook.com/sharer/sharer.php?u='+link],
      ['LinkedIn','https://www.linkedin.com/sharing/share-offsite/?url='+link],
      ['WhatsApp','https://api.whatsapp.com/send?text='+link]].map(([name,href])=>
      <a key={name} data-guide-share={name} href={href} target="_blank" rel="noopener noreferrer" className="action paper">{name==="Facebook"?<Facebook/>:name==="LinkedIn"?<Linkedin/>:<MessageCircle/>}{name}</a>)}
    <button data-guide-share="copy" className="action ink" onClick={async()=>{
      try { await navigator.clipboard.writeText(url); setNotice('Link copied'); }
      catch { setNotice(url); }
    }}>{notice==="Link copied"?<Check/>:<Link2/>} Copy link</button>
    </div>
    <span role="status" className="block select-all break-all text-sm font-semibold text-teal-800">{notice}</span>
  </div>;
}

export function GuidePage({ guide, logo, analytics, buildWhatsAppLink }) {
  const slug = Object.keys(posts).find(key=>posts[key]===guide);
  const plan = paths[slug];
  const [first, second] = plan?.next || Object.keys(posts).filter(k=>k!==slug).slice(0,2);
  return (
    <div className="studio-ui min-h-screen bg-white text-[#121212]">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:p-3">Skip to main content</a>
      <BlogHeader logo={logo}/>
      <main id="main-content">
        <article>
          <header className="studio-banner px-5 py-8 text-white lg:py-14">
            <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-2">
              <div>
                <a href="/blog/" className="inline-flex min-h-11 items-center text-xs font-bold uppercase tracking-wider text-orange-300 hover:underline">← Blog / {guide.category} · {minutes(guide)} min read</a>
                <h1 className="mt-2 font-heading text-3xl font-extrabold tracking-tight sm:text-5xl">{guide.heading}</h1>
                <p className="mt-5 text-lg leading-relaxed text-slate-200">{guide.intro}</p>
                <p className="mt-2 text-sm"><a className="inline-flex min-h-11 items-center underline" href="/about/">Learnify production team</a> · <time dateTime={guide.published}>{new Date(guide.published).toLocaleDateString('en-US',{dateStyle:'long',timeZone:'UTC'})}</time></p>
                <div className="mt-3 flex flex-wrap gap-2" aria-label="Topics">
                  {guide.tags?.map(tag=><a key={tag} className="rounded-full border border-teal-200/40 px-4 py-2 text-sm font-semibold text-teal-100 hover:bg-white hover:text-teal-950" href={'/blog/?topic='+encodeURIComponent(tag)+'#articles'}>{tag}</a>)}
                </div>
                <div className="hero-actions">
                  <a className="action primary" href="#watch"><Play fill="currentColor"/> Watch video</a>
                  <a className="action ghost" href="#estimate"><Calculator/> Get estimate</a>
                </div>
              </div>
              <img className="hero-art w-full rounded-2xl" width="1200" height="630" src={guide.image} alt={guide.alt}/>
            </div>
          </header>
          <div className="bg-[#faf9f6]">
          <div className="mx-auto grid max-w-6xl gap-7 px-4 py-8 sm:px-6 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-14 lg:py-12">
            <ChapterMenu guide={guide}/>
            <div className="min-w-0 space-y-10">
            <details className="rounded-2xl border border-stone-200 bg-white px-5 shadow-sm">
              <summary className="cursor-pointer py-4 font-bold text-teal-950">Jump to a section · {guide.sections.length} topics</summary>
              <ol className="divide-y divide-stone-100 pb-3">
                {guide.sections.map(([title],i)=><li key={title}><a className="flex gap-4 py-3 font-semibold hover:underline" href={'#topic-'+(i+1)}><span className="text-orange-800">{String(i+1).padStart(2,'0')}</span>{title}</a></li>)}
              </ol>
            </details>
            <VideoLesson lesson={guide.lesson}/>
            <div id="guide" className="scroll-mt-6 space-y-8 border-t border-stone-300 pt-8">
            {guide.sections.map(([heading, copy],index) => (
              <section key={heading} id={'topic-'+(index+1)} className="max-w-[68ch] scroll-mt-24 [overflow-wrap:anywhere]">
                <h2 className="font-heading text-2xl font-bold">{heading}</h2>
                {copy.split('\n\n').map((line,i)=><p key={i} className="mt-3 text-lg leading-8 text-slate-700">{line}</p>)}
                {index===1 && <p className="mt-4 text-sm font-semibold text-[#894000]">Related guide · <a data-guide-action="context" className="underline underline-offset-4" href={routePath(first)}>{posts[first].heading}</a></p>}
              </section>
            ))}
            </div>
            {guide.studioNote && <section className="rounded-xl border-l-4 border-orange-400 bg-[#082635] p-6 text-white">
              <h2 className="font-heading text-xl font-bold text-orange-300">Working with Learnify</h2>
              <p className="mt-3 leading-relaxed">{guide.studioNote}</p>
              <a data-guide-action="resource" href="/portfolio/" className="action ghost mt-4">Explore the portfolio →</a>
            </section>}
            {guide.grid && <div tabIndex={0} role="region" aria-label={guide.caption} className="overflow-x-auto rounded-xl border border-neutral-200">
              <table className="w-full text-left text-sm leading-relaxed">
                <caption className="p-4 text-left text-lg font-bold">{guide.caption}</caption>
                <thead className="bg-neutral-900 text-white"><tr>{guide.grid[0].map(h=><th key={h} scope="col" className="p-2 sm:p-4">{h}</th>)}</tr></thead>
                <tbody>{guide.grid.slice(1).map(row=><tr key={row[0]} className="even:bg-orange-50">{row.map((value,i)=><td className="p-2 sm:p-4" key={i}>{value}</td>)}</tr>)}</tbody>
              </table>
            </div>}
            {guide.worksheet && <details className="rounded-2xl border border-teal-700/30 bg-[#e4f3ef] px-5 py-4 sm:p-7">
              <summary className="cursor-pointer text-lg font-bold text-[#0d443d]">
                <span className="text-sm font-semibold uppercase tracking-wider">Practical exercise</span>
                <span className="mt-2 block text-2xl">{workshops[guide.worksheet].title}</span>
              </summary>
              {workshops[guide.worksheet].steps.map(([h,body],i)=><section className="mt-6" key={h}>
                <h3 className="text-lg font-bold">{h}</h3>
                <p className="mt-2 leading-7">{body}</p>
              </section>)}
            </details>}
            {guide.faq && <section id="faq" className="scroll-mt-24 space-y-3 rounded-2xl bg-[#e4f3ef] p-4 sm:p-7">
              <h2 className="font-heading text-2xl font-bold">Frequently asked questions</h2>
              {guide.faq.map(([q,a])=><details className="rounded-xl border border-slate-200 bg-white px-5" key={q}>
                <summary className="cursor-pointer py-4 text-lg font-bold marker:text-teal-800">{q}</summary>
                <p className="pb-5 leading-7 text-slate-700">{a}</p>
              </details>)}
            </section>}
            <Brief text={guide.lesson.brief}/>
            <section id="checklist" className="scroll-mt-6 rounded-xl border border-orange-200 bg-[#FFF6EC] p-5">
              <h2 className="font-heading text-xl font-bold">Checklist for your handoff</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5">{guide.template.map(item => <li key={item}>{item}</li>)}</ul>
            </section>
            {!guide.sources && <section className="rounded-xl border border-stone-200 bg-white p-5">
              <h2 className="text-xl font-bold">Learnify service references</h2>
              <p className="mt-2 leading-7">Check <a className="font-semibold underline" href="/pricing/">starting rates and estimates</a> and <a className="font-semibold underline" href="/services/">what each package includes</a>. Confirm any extra deliverables in your project quote.</p>
            </section>}
            {guide.sources && <section data-sources="true">
              <h2 className="text-xl font-bold">Research and references</h2>
              <ul className="mt-3 space-y-3">{guide.sources.map(([url,label])=><li key={url}><a className="font-semibold text-[#854000] underline underline-offset-4" href={url}>{label} ↗</a></li>)}</ul>
            </section>}
            <div data-guide-action="resource"><EditorialLinks links={guide.links.filter(([url])=>!guide.grid || (!url.startsWith('/contact/') && url!==routePath(first)))} /></div>
            <Estimate plan={plan} guideUrl={'https://learnify.dpdns.org'+routePath(slug)} buildWhatsAppLink={buildWhatsAppLink}/>
            <ShareGuide guide={guide} />
            <section data-guide-action="related">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-heading text-2xl font-bold">Continue reading</h2>
                <a href="#main-content" className="action paper"><ArrowUp/>Back to top</a>
              </div>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {[second,...Object.keys(posts).filter(k=>k!==slug && k!==first && k!==second).sort((a,b)=>Number(posts[b].category===guide.category)-Number(posts[a].category===guide.category))].slice(0,2).map(k=>
                  <a key={k} className="story-card flex flex-col overflow-hidden rounded-2xl bg-white" href={routePath(k)}>
                    <img src={posts[k].image} alt={posts[k].alt} loading="lazy" width="1200" height="630" className="w-full"/>
                    <strong className="p-5 text-lg">{posts[k].heading}</strong>
                    <span className="action read-link ink mx-5 mb-5 mt-auto self-start">Read guide <ArrowRight/></span>
                  </a>)}
              </div>
            </section>
          </div>
          </div></div>
        </article>
      </main>
      <footer className="bg-[#121212] px-5 py-6 text-sm text-[#D4D4D4]">
        <div className="mx-auto flex max-w-3xl flex-wrap justify-between gap-4">
          <a href="/">Learnify</a>
          {analytics}
        </div>
      </footer>
    </div>
  );
}
