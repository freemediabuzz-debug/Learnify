import { workshops } from './buyer-workshops.js';
import { BlogHeader } from './BlogControls.jsx';
import { Search, ArrowRight, Library, Images, Rss, RotateCcw, CirclePlay } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { posts, routePath } from './page-content.js';
import { ArrowUpRight } from 'lucide-react';

export const minutes = post => Math.max(1, Math.ceil([post.intro, ...post.sections.flat(), ...post.template,...(post.faq||[]).flat(),...(post.worksheet?workshops[post.worksheet].steps.flat():[]),...Object.values(post.lesson || {}),post.studioNote,...(post.grid||[]).flat()].join(' ').split(/\s+/).length / 200));

export default function Blog({logo, analytics}) {
  const [query,setQuery] = useState('');
  const [category,setCategory] = useState('All');
  const [page,setPage] = useState(1);
  useEffect(()=>{
    const tag=new URLSearchParams(window.location.search).get('topic');
    if(tag && Object.values(posts).some(p=>p.tags?.includes(tag))) setQuery(tag);
  },[]);
  const pageSize = 6;
  const entries = Object.entries(posts);
  const [feature, story] = entries.find(([,p])=>p.number===34);
  const results = entries.filter(([,p]) => (category === 'All' || (category==='Buyer guides' && p.number) || (category==='Studio series' && p.series) || p.category === category) &&
    [p.heading,p.description,p.category,p.intro,...(p.tags||[]),...(p.faq||[]).flat(),p.studioNote,...Object.values(p.lesson || {}),...p.sections.flat()].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const pages = Math.ceil(results.length / pageSize);
  return <div className="studio-ui min-h-screen bg-[#f6f5f2] text-[#171717]">
    <a href="#articles" className="sr-only focus:not-sr-only">Skip to articles</a>
    <BlogHeader logo={logo}/>
    <main>
      <div className="studio-banner text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-5 py-10 lg:grid-cols-2 lg:py-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-orange-300">Learnify / {entries.length} guides with video</p>
            <h1 className="mt-4 font-heading text-4xl font-extrabold tracking-tight sm:text-6xl">Inside the Learnify <span className="text-orange-400">editing studio</span></h1>
            <p className="mt-4 max-w-xl text-lg text-slate-200">How do you turn a royal archive, a celebrity interview or an engine diagram into a YouTube story? Watch portfolio samples, explore worked examples and copy a brief for your next production.</p>
            <div className="hero-actions">
              <a href="#articles" className="action primary"><Library/> Browse guides</a>
              <a href="/portfolio/" className="action ghost"><Images/> Portfolio</a>
            </div>
          </div>
          <a className="hero-art story-card overflow-hidden rounded-2xl bg-white text-black hover:underline" href={routePath(feature)}>
            <img src={story.image} alt={story.alt} width="1200" height="630" className="w-full"/>
            <span className="flex items-center justify-between gap-4 px-5 py-4 font-bold">{story.heading} <ArrowRight className="shrink-0"/></span>
          </a>
        </div>
      </div>
      <section id="articles" aria-label="Articles" className="mx-auto max-w-6xl px-5 py-9">
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-heading text-3xl font-extrabold">Explore guides</h2>
            <label className="relative w-full sm:max-w-sm">
              <Search className="absolute left-4 top-4 text-slate-600" size={19}/>
              <input type="search" aria-label="Search articles" placeholder="Search tags, questions or channels" value={query} onChange={e=>{setPage(1);setQuery(e.target.value)}} className="w-full rounded-xl border border-slate-300 py-3 pl-11 pr-3 placeholder:text-slate-600"/>
            </label>
          </div>
          <div className="flex flex-wrap gap-2">{['All','Buyer guides','Studio series',...new Set(entries.map(([,p])=>p.category))].map(c=>
            <button key={c} aria-pressed={category===c} onClick={()=>{setPage(1);setCategory(c)}} className="rounded-full border border-neutral-300 bg-white px-4 py-3 text-sm font-semibold aria-pressed:border-black aria-pressed:bg-black aria-pressed:text-white">{c}</button>)}</div>
        </div>
        <div className="flex items-center justify-between gap-3"><p role="status" className="my-5 text-sm text-neutral-600">{results.length ? results.length + (results.length===1?' guide':' guides') : 'No matches. Try another keyword or category.'}</p>
          {(query || category!=='All') && <button className="action paper shrink-0" onClick={()=>{setQuery('');setCategory('All');setPage(1)}}><RotateCcw/> Reset</button>}
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.slice((page-1)*pageSize,page*pageSize).map(([slug,p])=>{
            return <a data-guide-action="article" key={slug} href={routePath(slug)} className="story-card group flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm hover:shadow-lg">
              <div className="relative overflow-hidden"><img loading="lazy" decoding="async" src={p.image} alt={p.alt} width="1200" height="630" className="w-full"/><span className="absolute bottom-3 left-3 flex items-center gap-1 rounded-full bg-[#062236]/95 px-3 py-1.5 text-xs font-bold text-white"><CirclePlay size={16}/> {p.lesson.channel}</span></div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-[#914200]">{(p.series || p.number) && '#'+(p.series || p.number)+' / '}{p.category} · {minutes(p)} min read · Video</p>
                <h2 className="my-3 font-heading text-2xl font-bold leading-tight group-hover:underline">{p.heading}</h2>
                <p className="mb-6 leading-relaxed text-neutral-600">{p.description}</p>
                <span className="action read-link ink mt-auto self-start">Read guide <ArrowUpRight size={18}/></span>
              </div>
            </a>
          })}
        </div>
        {pages>1 && <nav aria-label="Guide pages" className="my-8 flex flex-wrap justify-center gap-1">
          {Array.from({length:pages},(_,i)=><button key={i} aria-label={'Page '+(i+1)} aria-current={page===i+1?'page':undefined}
            onClick={()=>{setPage(i+1);document.getElementById('articles').scrollIntoView()}}
            className="rounded-lg bg-white px-3 py-3 font-bold aria-[current=page]:bg-orange-400">{i+1}</button>)}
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
          <a href="/portfolio/" className="action ghost">See editing samples</a>
          <a href="/pricing/" className="action primary">Get a quote →</a>
        </aside>
      </section>
    </main>
    <footer className="bg-neutral-900 p-6 text-center text-white"><a className="action ghost mb-3" href="/blog/feed.xml"><Rss/> Subscribe via RSS</a>{analytics}</footer>
  </div>;
}
