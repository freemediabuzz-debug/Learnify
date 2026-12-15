import { validQuoteDuration, validQuoteQuantity } from './quote.js';
import {useState,useRef} from 'react';
import {Menu,X,ArrowRight,Scissors,Clapperboard,Calculator,MessageCircle} from 'lucide-react';
import './blog.css';

export function BlogHeader({logo}) {
  const [open,setOpen] = useState(false);
  const toggle=useRef(null);
  return <header className="bg-[#061d29] text-white border-b border-white/15" onKeyDown={e=>{
    if(open && e.key==='Escape'){setOpen(false);toggle.current.focus()}
  }}>
    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4">
      <a href="/" aria-label="Learnify home" className="flex min-h-11 items-center rounded-xl bg-white px-3 py-2">{logo}</a>
      <button type="button" className="lg:hidden" ref={toggle} aria-controls="studio-menu" aria-expanded={open} onClick={()=>setOpen(!open)}>
        <span className="action ghost">{open?<X/>:<Menu/>} Menu</span>
      </button>
      <nav id="studio-menu" aria-label="Main navigation" className={(open?'grid':'hidden')+' w-full grid-cols-2 items-center gap-2 text-sm font-semibold lg:flex lg:w-auto'}>
        {['Home','About','Services','Portfolio','Pricing','Blog','Team','Contact'].map(label=>
          <a key={label} href={label==='Home'?'/':'/'+label.toLowerCase()+'/'} className={'action '+(label==='Contact'?'primary':label==='Blog'?'ghost':'navitem')}>{label}{label==='Contact'&&<ArrowRight/>}</a>)}
      </nav>
    </div>
  </header>
}

export function Estimate({plan,guideUrl,buildWhatsAppLink}) {
  const [duration,setDuration]=useState(String(plan?.minutes||20));
  const [count,setCount]=useState(String(plan?.videos||1));
  const valid=validQuoteDuration(Number(duration)) && validQuoteQuantity(Number(count));
  const totalMinutes=Number((Number(duration)*Number(count)).toFixed(2));
  return <aside id="estimate" className="studio-banner scroll-mt-6 rounded-3xl p-5 text-white sm:p-8">
    <p className="mb-3 flex items-center gap-2 text-sm font-bold text-orange-300"><Calculator size={19}/> Project estimate · USD</p>
    <h2 className="font-heading text-2xl font-bold">{plan?.note || 'Plan your next video.'}</h2>
    <div className="my-5 grid grid-cols-2 gap-3 text-sm font-semibold">
      <label>Minutes per video<input className="estimate-input" type="number" min="0.5" max="600" step="0.01" value={duration} onChange={e=>setDuration(e.target.value)}/></label>
      <label>Videos<input className="estimate-input" type="number" min="1" max="100" step="1" value={count} onChange={e=>setCount(e.target.value)}/></label>
    </div>
    <div aria-live="polite" className="grid gap-4 sm:grid-cols-2">
      {!valid ? <p className="col-span-full text-orange-200">Enter 0.5–600 minutes with up to two decimal places and 1–100 whole videos.</p> :
        (plan?.service==='production'?['production','editing']:['editing','production']).map((service,i)=>{
          const edit=service==='editing';
          const rate=edit?1:2;
          const total=totalMinutes*rate;
          const price='$'+(Number.isInteger(total)?total:total.toFixed(2));
          const message=[
            "Hi Learnify! I'd like a quote for "+(edit?'Professional Video Editing':'Complete Video Production')+'.',
            '',
            'Videos: '+Number(count),
            'Minutes per video: '+Number(duration),
            'Total finished minutes: '+totalMinutes,
            'Starting rate: $'+rate+' per finished minute',
            'Estimated total: from '+price+' USD',
            '',
            'Guide: '+guideUrl,
            'Could you confirm the final price and delivery time?'
          ].join('\n');
          return <a key={service} href={buildWhatsAppLink(message)} target="_blank" rel="noopener noreferrer"  data-guide-action={'quote_'+service} className={'package '+(i?'ghost':'primary')}>
            <span className="flex items-center gap-2 font-bold">{edit?<Scissors size={20}/>:<Clapperboard size={20}/>}{edit?'Editing':'Full production'}</span>
            <span className="my-2 text-sm">{edit?'I have a script and voice-over':'I have a topic'}</span>
            <span className="mb-5 text-sm">From <strong className="text-3xl">{price}</strong></span>
            <span className="mt-auto flex items-center justify-between gap-2 border-t border-current/30 pt-3 text-sm font-bold"><MessageCircle size={19}/> Get quote on WhatsApp <ArrowRight size={18}/></span>
          </a>
        })}
    </div>
    <p className="mt-5 text-sm leading-6 text-slate-200">WhatsApp opens with your estimate ready to review. Tap Send to request a quote. We confirm pricing for extra versions, custom graphics and archive licensing before work begins.</p>
  </aside>
}
