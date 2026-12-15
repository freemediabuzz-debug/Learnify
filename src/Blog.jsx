import React, { useState } from 'react';
import { posts, routePath } from './page-content.js';
import { ArrowUpRight } from 'lucide-react';

export const minutes = post => Math.max(1, Math.ceil([post.intro, ...post.sections.flat(), ...post.template,...Object.values(post.lesson || {}),post.studioNote,...(post.grid||[]).flat()].join(' ').split(/\s+/).length / 200));

export default function Blog({logo, analytics}) {
  const [query,setQuery] = useState('');
  const [category,setCategory] = useState('All');
  const [page,setPage] = useState(1);
  const pageSize = 6;
  const entries = Object.entries(posts);
  const [feature, story] = entries.find(([,p])=>p.series==='13');
  const results = entries.filter(([,p]) => (category === 'All' || (category==='Studio series' && p.series) || p.category === category) &&
    [p.heading,p.description,p.category,p.intro,p.studioNote,...Object.values(p.lesson || {}),...p.sections.flat()].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const pages = Math.ceil(results.length / pageSize);
  return <div className="min-h-screen bg-[#f6f5f2] text-[#171717]">
    <a href="#articles" className="sr-only focus:not-sr-only">Skip to articles</a>
    <header className="bg-[#151515] text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5 px-5 py-5">
        <a className="rounded-xl bg-white px-3 py-2" href="/" aria-label="Learnify home">{logo}</a>
        <nav className="flex flex-wrap gap-x-5 gap-y-3 text-sm font-semibold">
          {['Home','Services','Portfolio','Pricing','Blog','Team','Contact'].map(label =>
            <a key={label} aria-current={label==='Blog'?'page':undefined} className="hover:underline aria-[current=page]:text-orange-400" href={label==='Home'?'/':'/'+label.toLowerCase()+'/'}>{label}</a>)}
        </nav>
      </div>
    </header>
    <main>
      <div className="bg-[#082635] text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-10 lg:grid-cols-2 lg:py-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-orange-300">Learnify / 33 guides with video</p>
            <h1 className="mt-4 font-heading text-4xl font-extrabold tracking-tight sm:text-6xl">Inside the Learnify <span className="text-orange-400">editing studio</span></h1>
            <p className="mt-4 max-w-xl text-lg text-slate-200">How do you turn a royal archive, a celebrity interview or an engine diagram into a YouTube story? Watch portfolio samples, explore worked examples and copy a brief for your next production.</p>
            <div className="mt-6 flex flex-wrap items-center gap-5 font-semibold">
              <a href="#articles" className="rounded-xl bg-orange-400 px-4 py-3 text-black">Browse guides ↓</a>
              <a href="/portfolio/" className="underline">Our work</a>
              <a href="/blog/feed.xml" className="underline">RSS</a>
            </div>
          </div>
          <a className="overflow-hidden rounded-2xl bg-white text-black hover:underline" href={routePath(feature)}>
            <img src={story.image} alt={story.alt} width="1200" height="630" className="w-full"/>
            <span className="block px-5 py-4 font-bold">Start here · {story.heading} →</span>
          </a>
        </div>
      </div>
      <section id="articles" aria-label="Articles" className="mx-auto max-w-6xl px-5 py-9">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">{['All','Studio series',...new Set(entries.map(([,p])=>p.category))].map(c=>
            <button key={c} aria-pressed={category===c} onClick={()=>{setPage(1);setCategory(c)}} className="rounded-full border border-neutral-300 bg-white px-4 py-3 text-sm font-semibold aria-pressed:border-black aria-pressed:bg-black aria-pressed:text-white">{c}</button>)}</div>
          <input type="search" aria-label="Search articles" placeholder="Search articles…" value={query} onChange={e=>{setPage(1);setQuery(e.target.value)}} className="w-full rounded-xl border border-neutral-300 px-4 py-3 placeholder:text-neutral-600 sm:w-64"/>
        </div>
        <p role="status" className="my-5 text-sm text-neutral-600">{results.length ? results.length + (results.length===1?' guide':' guides') : 'No matches. Try another keyword or category.'}</p>
        <div className="grid gap-6 md:grid-cols-3">
          {results.slice((page-1)*pageSize,page*pageSize).map(([slug,p])=>{
            return <a data-guide-action="article" key={slug} href={routePath(slug)} className="group flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm hover:shadow-lg">
              <img loading="lazy" decoding="async" src={p.image} alt={p.alt} width="1200" height="630" className="w-full"/>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-[#914200]">{p.series && '#'+p.series+' / '}{p.category} · {minutes(p)} min read · Video</p>
                <h2 className="my-3 font-heading text-2xl font-bold leading-tight group-hover:underline">{p.heading}</h2>
                <p className="mb-6 leading-relaxed text-neutral-600">{p.description}</p>
                <span className="mt-auto flex items-center gap-2 font-semibold">Read guide <ArrowUpRight size={18}/></span>
              </div>
            </a>
          })}
        </div>
        {pages>1 && <nav aria-label="Guide pages" className="my-6 flex flex-wrap justify-center gap-2">
          {Array.from({length:pages},(_,i)=><button key={i} aria-label={'Page '+(i+1)} aria-current={page===i+1?'page':undefined}
            onClick={()=>{setPage(i+1);document.getElementById('articles').scrollIntoView()}}
            className="rounded-lg bg-white px-5 py-3 font-bold aria-[current=page]:bg-orange-400">{i+1}</button>)}
        </nav>}
        <section className="mt-10 rounded-2xl bg-white p-7 leading-relaxed">
          <h2 className="mb-4 text-2xl font-bold">What should you send an editor?</h2>
          <p>If you already have a script and a voice recording, start with the editing brief. Include a link to a video you like and the exact moment that shows the pacing you want. A note like “keep the pauses during the interview at 02:10” helps an editor understand your style.</p>
          <p className="mt-4">If you only have a topic, use the production checklist. Write down the question your video should answer, who will watch it and which sources need to appear on screen. Choose one person to approve the script before recording starts.</p>
          <p className="mt-4">For a series, estimate the finished length of each episode separately. A short introduction and a longer documentary can have very different footage needs. List any maps, archive clips or custom graphics alongside your target delivery dates so the team can quote for the whole series.</p>
        </section>
        <details className="mt-6 rounded-xl bg-white p-5">
          <summary className="cursor-pointer text-lg font-bold">Browse all {entries.length} guides</summary>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">{entries.map(([slug,post])=><li key={slug}><a className="underline underline-offset-4" href={routePath(slug)}>{post.heading}</a></li>)}</ul>
        </details>
        <aside className="mt-10 flex flex-wrap items-center justify-between gap-5 rounded-2xl bg-neutral-900 p-7 text-white">
          <h2 className="text-2xl font-bold">Planning your next video?</h2>
          <a href="/portfolio/" className="underline">See editing samples</a>
          <a href="/pricing/" className="rounded-xl bg-[#ff9020] px-5 py-3 font-bold text-black">Get a quote →</a>
        </aside>
      </section>
    </main>
    <footer className="bg-neutral-900 p-6 text-center text-white">{analytics}</footer>
  </div>;
}
