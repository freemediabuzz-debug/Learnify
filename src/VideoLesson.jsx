import { portfolioMedia } from './portfolio-media.js';
import { useState,useEffect } from 'react';
import { PlayCircle, Clipboard, Check, ArrowUpRight } from 'lucide-react';

const chapters=['watch','example','guide','faq','brief','checklist','estimate'];
export function ChapterMenu() {
  const [current,setCurrent]=useState('watch');
  useEffect(()=>{
    const sections=chapters.map(id=>document.getElementById(id));
    const update=()=>setCurrent(sections.filter(el=>el && el.getBoundingClientRect().top<window.innerHeight*.28).pop()?.id||'watch');
    update();
    window.addEventListener('scroll',update,{passive:true});
    window.addEventListener('resize',update);
    return ()=>{window.removeEventListener('scroll',update);window.removeEventListener('resize',update)};
  },[]);
  return <nav aria-label="In this guide" className="self-start lg:sticky lg:top-6">
    <p className="mb-4 text-xs font-bold uppercase tracking-widest text-[#925011]">In this guide</p>
    <ol className="grid grid-cols-2 gap-2 text-sm font-semibold sm:grid-cols-3 lg:grid-cols-1">
      {['Video','Worked example','Editing guide','FAQ','Project brief','Checklist','Estimate'].map((name,i)=>
        <li key={name}><a href={'#'+chapters[i]} aria-current={current===chapters[i]?'location':undefined} className="chapter-link flex h-full items-center gap-3 rounded-xl px-3 py-2">
          <span className="hidden text-xs text-[#925011] lg:inline">0{i+1}</span>{name}</a></li>)}
    </ol>
    <a href="/portfolio/" className="mt-6 hidden items-center gap-2 border-t border-stone-300 pt-5 font-bold lg:flex">See our work <ArrowUpRight size={17}/></a>
  </nav>
}

export function VideoLesson({lesson}) {
  const {url,embed,platform}=portfolioMedia(lesson);
  const {title,channel,watch,heading,scene,review}=lesson;
  return <>
    <section id="watch" className="scroll-mt-6 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5 text-sm font-bold">
        <h2 className="flex items-center gap-2"><PlayCircle className="text-orange-700"/> Portfolio sample</h2>
        <a aria-label={'Watch '+title+' on '+platform+' in a new tab'} data-guide-action={platform.toLowerCase()} className="action paper" target="_blank" rel="noopener noreferrer" href={url}>{platform} <ArrowUpRight size={16}/></a>
      </div>
      <iframe className="aspect-video w-full bg-black" width="800" height="450" style={{height:'auto'}} loading="lazy" src={embed} title={title+' — '+channel} referrerPolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
      <div className="p-5 sm:p-7">
        <p className="text-sm font-bold text-[#854300]">{channel==='Beyond Discovery'?'Previous client':'Media project'} · {channel}</p>
        <h3 className="mt-2 break-words text-lg font-bold">{title}</h3>
        <p className="mt-4 border-l-4 border-orange-400 pl-4 leading-relaxed text-slate-700"><strong>Viewing tip · </strong>{watch}</p>
      </div>
    </section>
    <section id="example" className="scroll-mt-6">
      <p className="mb-3 text-xs font-bold uppercase tracking-widest text-[#894000]">Worked example / Learnify</p>
      <h2 className="font-heading text-2xl font-extrabold sm:text-3xl">{heading}</h2>
      <p className="mt-4 text-lg leading-8 text-slate-700">{scene}</p>
      <div className="mt-6 rounded-xl bg-[#dff1eb] p-6 text-[#103e36]">
        <h3 className="mb-2 flex items-center gap-2 font-bold"><Check size={20}/> What to check</h3>
        <p className="leading-7">{review}</p>
      </div>
    </section>
  </>;
}

export function Brief({text}) {
  const [notice,setNotice]=useState('');
  return <section id="brief" className="scroll-mt-6 rounded-2xl border border-[#b5cacc] bg-[#eff6f8] p-6">
    <h2 className="font-heading text-2xl font-bold">A brief you can adapt</h2>
    <blockquote className="my-5 select-all text-lg leading-8">{text}</blockquote>
    <button type="button" className="action ink" onClick={async()=>{
      try {await navigator.clipboard.writeText(text);setNotice('Copied');}
      catch {setNotice('Select the text above to copy it manually.');}
    }}>{notice==='Copied'?<Check/>:<Clipboard/>} Copy brief</button>
    <span className="ml-3 text-sm" role="status">{notice}</span>
  </section>
}
