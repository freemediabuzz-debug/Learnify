import React, { useState } from 'react';
import { posts, routePath } from './page-content.js';
import { Film, ClipboardList, AudioLines, ArrowUpRight } from 'lucide-react';

export const minutes = post => Math.max(1, Math.ceil([post.intro, ...post.sections.flat(), ...post.template].join(' ').split(/\s+/).length / 200));

export default function Blog({logo, analytics}) {
  const [query,setQuery] = useState('');
  const [category,setCategory] = useState('All');
  const entries = Object.entries(posts);
  const results = entries.filter(([,p]) => (category === 'All' || p.category === category) &&
    [p.heading,p.description,p.category,p.intro,...p.sections.flat()].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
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
      <div className="bg-[#151515] text-white">
        <div className="mx-auto max-w-6xl px-5 py-12 sm:py-16">
          <p className="text-xs font-bold uppercase tracking-widest text-orange-400">Learnify / Blog</p>
          <h1 className="mt-4 font-heading text-4xl font-extrabold tracking-tight sm:text-6xl">The creator’s edit<span className="text-orange-400">.</span></h1>
          <p className="mt-4 max-w-xl text-lg text-neutral-300">Plan your YouTube budget, brief your editor and review the final cut with practical guides from our production team.</p>
        </div>
      </div>
      <section id="articles" aria-label="Articles" className="mx-auto max-w-6xl px-5 py-9">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">{['All',...new Set(entries.map(([,p])=>p.category))].map(c=>
            <button key={c} aria-pressed={category===c} onClick={()=>setCategory(c)} className="rounded-full border border-neutral-300 bg-white px-4 py-3 text-sm font-semibold aria-pressed:border-black aria-pressed:bg-black aria-pressed:text-white">{c}</button>)}</div>
          <input type="search" aria-label="Search articles" placeholder="Search articles…" value={query} onChange={e=>setQuery(e.target.value)} className="w-full rounded-xl border border-neutral-300 px-4 py-3 placeholder:text-neutral-600 sm:w-64"/>
        </div>
        <p role="status" className="my-5 text-sm text-neutral-600">{results.length ? results.length + (results.length===1?' guide':' guides') : 'No matches. Try another keyword or category.'}</p>
        <div className="grid gap-6 md:grid-cols-3">
          {results.map(([slug,p])=>{
            const Icon = {Pricing:AudioLines,Planning:ClipboardList,Production:Film}[p.category] || Film;
            return <a key={slug} href={routePath(slug)} className="group flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm hover:shadow-lg">
              <div aria-hidden="true" className={'flex h-36 items-center justify-center '+(p.category==='Pricing'?'bg-[#ff9020]':p.category==='Planning'?'bg-stone-200':'bg-neutral-800 text-orange-400')}>
                <Icon size={84} strokeWidth={1.25}/>
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-xs font-bold uppercase tracking-wider text-[#914200]">{p.category} · {minutes(p)} min read</p>
                <h2 className="my-3 font-heading text-2xl font-bold leading-tight group-hover:underline">{p.heading}</h2>
                <p className="mb-6 leading-relaxed text-neutral-600">{p.description}</p>
                <span className="mt-auto flex items-center gap-2 font-semibold">Read guide <ArrowUpRight size={18}/></span>
              </div>
            </a>
          })}
        </div>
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
