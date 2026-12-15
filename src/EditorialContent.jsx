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
      <a key={name} href={href} target="_blank" rel="noopener noreferrer" className="py-3 underline">{name}</a>)}
    <button className="rounded-lg bg-black px-4 py-3 text-white" onClick={async()=>{
      try { await navigator.clipboard.writeText(url); setNotice('Link copied'); }
      catch { setNotice(url); }
    }}>Copy link</button>
    <span role="status" className="break-all">{notice}</span>
  </div>;
}

export function GuidePage({ guide, logo, analytics }) {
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
          <header className="bg-[#FFF6EC] px-5 py-12">
            <div className="mx-auto max-w-3xl">
              <a href="/blog/" className="mb-4 inline-block font-bold underline">← All guides</a>
              <h1 className="font-heading text-3xl font-extrabold tracking-tight sm:text-5xl">{guide.heading}</h1>
              <p className="mt-4 text-lg leading-relaxed text-[#404040]">{guide.intro}</p>
              <a href="/about/" className="mt-4 inline-block text-sm font-semibold text-[#994500] underline">Learnify production team</a>
              <p className="mt-2 text-sm">Blog edition published <time dateTime={guide.published}>{new Date(guide.published).toLocaleDateString('en-US',{dateStyle:'long',timeZone:'UTC'})}</time></p>
              <img className="mt-6 w-full rounded-xl" width="1200" height="630" src={guide.image} alt={guide.alt}/>
            </div>
          </header>
          <div className="mx-auto max-w-3xl space-y-8 px-5 py-10">
            {guide.sections.map(([heading, copy]) => (
              <section key={heading}>
                <h2 className="font-heading text-xl font-bold">{heading}</h2>
                {copy.split('\n\n').map((line,i)=><p key={i} className="mt-3 leading-relaxed text-[#404040]">{line}</p>)}
              </section>
            ))}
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
            {guide.grid ? <div className="flex flex-wrap items-center gap-5">
              <a href={guide.links[0][0]} className="rounded-xl bg-[#ff9020] px-5 py-3 font-bold text-black hover:underline">{guide.links[0][1]} →</a>
              <a className="font-bold text-[#994500] underline" href={guide.links[1][0]}>{guide.links[1][1]}</a>
            </div> : <EditorialLinks links={guide.links} />}
            <ShareGuide guide={guide} />
            <h2 className="text-xl font-bold">More from Learnify</h2>
            <EditorialLinks links={Object.entries(posts).filter(([,p])=>p!==guide).sort(([a],[b])=>Number(b===guide.related)-Number(a===guide.related)).slice(0,2).map(([slug,p])=>[routePath(slug),p.heading])} />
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
