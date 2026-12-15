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
  return <div className="flex flex-wrap items-center gap-4 text-sm font-semibold">
    <span>Share this guide</span>
    {[['Facebook','https://www.facebook.com/sharer/sharer.php?u='+link],
      ['LinkedIn','https://www.linkedin.com/sharing/share-offsite/?url='+link],
      ['WhatsApp','https://api.whatsapp.com/send?text='+link]].map(([name,href])=>
      <a key={name} data-guide-share={name} href={href} target="_blank" rel="noopener noreferrer" className="py-3 underline">{name}</a>)}
    <button data-guide-share="copy" className="rounded-lg bg-black px-4 py-3 text-white" onClick={async()=>{
      try { await navigator.clipboard.writeText(url); setNotice('Link copied'); }
      catch { setNotice(url); }
    }}>Copy link</button>
    <span role="status" className="break-all">{notice}</span>
  </div>;
}

export function GuidePage({ guide, logo, analytics }) {
  const slug = Object.keys(posts).find(key=>posts[key]===guide);
  const plan = paths[slug];
  const [first, second] = plan?.next || Object.keys(posts).filter(k=>k!==slug).slice(0,2);
  const quote = (service) => '/contact/?'+new URLSearchParams({
    service, minutes:plan?.minutes || 20, videos:plan?.videos || 1, guide:slug.split('/').pop()
  })+'#quote-request';
  return (
    <div className="min-h-screen bg-white text-[#121212]">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-white focus:p-3">Skip to main content</a>
      <header className="bg-[#121212] text-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <a href="/" aria-label="Learnify Home" className="rounded-lg bg-white px-3 py-2">{logo}</a>
          <nav aria-label="Guide navigation" className="flex flex-wrap gap-4 text-sm font-semibold">
            <a href="/services/" className="hover:underline">Services</a>
            <a href="/portfolio/" className="hover:underline">Portfolio</a>
            <a href="/pricing/" className="hover:underline">Pricing</a>
            <a href="/blog/" className="hover:underline">Blog</a>
            <a href="/contact/" className="hover:underline">Contact</a>
          </nav>
        </div>
      </header>
      <main id="main-content">
        <article>
          {guide.series ? <header className="bg-[#082635] px-5 py-10 text-white lg:py-16">
            <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-2">
              <div>
                <a href="/blog/" className="text-sm font-bold uppercase tracking-wider text-orange-300 hover:underline">← Studio series / {guide.series} · {guide.category}</a>
                <h1 className="mt-5 font-heading text-3xl font-extrabold tracking-tight sm:text-5xl">{guide.heading}</h1>
                <p className="mt-5 text-lg leading-relaxed text-slate-200">{guide.intro}</p>
                <p className="mt-5 text-sm"><a className="underline" href="/about/">Learnify production team</a> · <time dateTime={guide.published}>{new Date(guide.published).toLocaleDateString('en-US',{dateStyle:'long',timeZone:'UTC'})}</time></p>
                <a className="mt-6 inline-block rounded-xl bg-orange-400 px-4 py-3 font-bold text-black" href="#estimate">Estimate my edit ↓</a>
              </div>
              <img className="w-full rounded-2xl" width="1200" height="630" src={guide.image} alt={guide.alt}/>
            </div>
          </header> : <header className="bg-[#FFF6EC] px-5 py-12">
            <div className="mx-auto max-w-3xl">
              <a href="/blog/" className="mb-4 inline-block font-bold underline">← All guides</a>
              <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-5xl">{guide.heading}</h1>
              <p className="mt-4 text-lg leading-relaxed text-[#404040]">{guide.intro}</p>
              <a href="/about/" className="mt-4 inline-block text-sm font-semibold text-[#994500] underline">Learnify production team</a>
              <p className="mt-2 text-sm">Blog edition published <time dateTime={guide.published}>{new Date(guide.published).toLocaleDateString('en-US',{dateStyle:'long',timeZone:'UTC'})}</time></p>
              <img className="mt-6 w-full rounded-xl" width="1200" height="630" src={guide.image} alt={guide.alt}/>
            </div>
          </header>}
          <div className="mx-auto max-w-3xl space-y-8 px-5 py-10">
            {guide.sections.map(([heading, copy],index) => (
              <section key={heading}>
                <h2 className="font-heading text-xl font-bold">{heading}</h2>
                {copy.split('\n\n').map((line,i)=><p key={i} className="mt-3 leading-relaxed text-[#404040]">{line}</p>)}
                {index===1 && <p className="mt-4 text-sm font-semibold text-[#894000]">Related guide · <a data-guide-action="context" className="underline underline-offset-4" href={routePath(first)}>{posts[first].heading}</a></p>}
              </section>
            ))}
            {guide.studioNote && <section className="rounded-xl border-l-4 border-orange-400 bg-[#082635] p-6 text-white">
              <h2 className="font-heading text-xl font-bold text-orange-300">Working with Learnify</h2>
              <p className="mt-3 leading-relaxed">{guide.studioNote}</p>
              <a data-guide-action="resource" href="/portfolio/" className="mt-4 inline-block font-semibold underline underline-offset-4">Explore the portfolio →</a>
            </section>}
            {guide.grid && <div className="overflow-x-auto rounded-xl border border-neutral-200">
              <table className="w-full text-left text-sm leading-relaxed">
                <caption className="p-4 text-left text-lg font-bold">{guide.caption}</caption>
                <thead className="bg-neutral-900 text-white"><tr>{guide.grid[0].map(h=><th key={h} scope="col" className="p-2 sm:p-4">{h}</th>)}</tr></thead>
                <tbody>{guide.grid.slice(1).map(row=><tr key={row[0]} className="even:bg-orange-50">{row.map((value,i)=><td className="p-2 sm:p-4" key={i}>{value}</td>)}</tr>)}</tbody>
              </table>
            </div>}
            <section className="rounded-xl border border-orange-200 bg-[#FFF6EC] p-5">
              <h2 className="font-heading text-xl font-bold">Checklist for your handoff</h2>
              <ul className="mt-3 list-disc space-y-2 pl-5">{guide.template.map(item => <li key={item}>{item}</li>)}</ul>
            </section>
            {guide.sources && <section data-sources="true">
              <h2 className="text-xl font-bold">Research and references</h2>
              <ul className="mt-3 space-y-3">{guide.sources.map(([url,label])=><li key={url}><a className="font-semibold text-[#854000] underline underline-offset-4" href={url}>{label} ↗</a></li>)}</ul>
            </section>}
            <div data-guide-action="resource"><EditorialLinks links={guide.links.filter(([url])=>!guide.grid || (!url.startsWith('/contact/') && url!==routePath(first)))} /></div>
            <aside id="estimate" className="rounded-2xl bg-[#191919] p-6 text-white">
              <h2 className="text-2xl font-bold">{plan?.note || 'Plan your next video.'}</h2>
              <p className="my-3 text-sm leading-relaxed text-neutral-200">Choose a starting point for {plan?.videos || 1} {(plan?.videos || 1)===1?'video':'videos'} of {plan?.minutes || 20} minutes each. You can change these details before sending your request.</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {(plan?.service==='production'?['production','editing']:['editing','production']).map((service,i)=>
                  <a key={service} data-guide-action={'quote_'+service} href={quote(service)} className={'rounded-xl p-4 hover:underline '+(i?'border border-white/40':'bg-[#ff982c] text-black')}>
                    <span className="block text-sm">{service==='editing'?'I have a script and voice-over':'I have a topic'}</span>
                    <strong className="mt-2 block">{service==='editing'?'Editing':'Production'} quote · from ${(plan?.minutes || 20)*(plan?.videos || 1)*(service==='editing'?1:2)} →</strong>
                  </a>)}
              </div>
              <p className="mt-4 text-sm text-neutral-300">Starting estimates in USD. We confirm the scope and final cost with you.{guide.series && ' Ask us to price any additional versions, custom animations or archive licenses.'}</p>
            </aside>
            <ShareGuide guide={guide} />
            <h2 className="text-xl font-bold">Continue reading</h2>
            <div data-guide-action="related"><EditorialLinks links={[second, ...Object.keys(posts).filter(k=>k!==slug && k!==first && k!==second && posts[k].category===guide.category)].slice(0,2).map(k=>[routePath(k),posts[k].heading])} /></div>
          </div>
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
