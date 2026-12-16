import { validQuoteDuration, validQuoteQuantity } from './quote.js';
import React, { useState, useEffect, useRef, useMemo } from 'react';
import ServiceLandingPage, { ServiceLinks } from './ServiceLandingPage.jsx';
import { servicePages } from './service-pages.js';
import { EditorialLinks, EditorialSection, GuideLinks, GuidePage } from './EditorialContent.jsx';
import Blog from './Blog.jsx';
import { posts, pageMetadata, routePath } from './page-content.js';
import {
  Play,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  RefreshCw,
  Users,
  Sparkles,
  Film,
  Layers,
  Award,
  ShieldCheck,
  MessageSquare,
  Mail,
  MapPin,
  ExternalLink,
  ChevronDown,
  Menu,
  X,
  Calculator,
  BookOpen,
  DollarSign,
  Sliders,
  Video,
  Mic,
  FileText,
  Music,
  Wand2,
  Building2,
  Handshake,
  FolderOpen,
  AlertCircle,
  Send,
  ArrowUpRight,
  Lock,
  Scale
} from 'lucide-react';

/**
 * ============================================================================
 * LEARNIFY — SITE CONFIGURATION & VERIFIED BUSINESS DATA
 * ============================================================================
 * Centralized configuration so agency details, domain settings, and optional
 * approved sample video URLs can be updated cleanly in one place.
 */
// Analytics uses cookieless measurement until the visitor allows cookies or disables analytics.
const GA4_ID = 'G-MY9WDN4FBS'; // Set verified Google Analytics measurement ID here.
const trackEvent = (name, params = {}) => { if (typeof window.gtag === 'function' && localStorage.getItem('learnify_analytics') !== 'no') window.gtag('event', name, params); };
const AnalyticsPreferences = () => {
  const [expanded,setExpanded] = useState(false);
  const [choice,setChoice] = useState(()=>typeof window === 'undefined' ? '' : localStorage.getItem('learnify_analytics') || '');
  const pageViewSent = useRef(false);
  useEffect(()=>{
    if (!/^G-[A-Z0-9]+$/.test(GA4_ID)) return;
    window['ga-disable-' + GA4_ID] = choice === 'no';
    if (choice === 'no') {
      if (window.gtag) window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      return;
    }
    if (!window.gtag) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function(){window.dataLayer.push(arguments);};
      window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      window.gtag('js',new Date());
      window.gtag('config',GA4_ID,{allow_google_signals:false,allow_ad_personalization_signals:false,send_page_view:false});
      const script=document.createElement('script');script.async=true;
      script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(GA4_ID);
      document.head.appendChild(script);
    }
    if(choice==='yes') window.gtag('consent','update',{analytics_storage:'granted'});
    // Send one initial page_view. With consent denied, Google Consent Mode limits storage.
    if(!pageViewSent.current) {
      window.gtag('event','page_view',{page_location:window.location.href,page_title:document.title});
      pageViewSent.current = true;
    }
  },[choice]);
  const choose=value=>{
    localStorage.setItem('learnify_analytics',value);
    if(window.gtag) window.gtag('consent','update',{
      analytics_storage:value==='yes'?'granted':'denied',
      ad_storage:'denied',
      ad_user_data:'denied',
      ad_personalization:'denied'
    });
    setChoice(value);
    setExpanded(false);
  };
  return <div><button type="button" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)} className="min-h-[36px] hover:text-[#FF8500]">Privacy &amp; Analytics Preferences</button>{expanded && <div className="mt-2 max-w-xs rounded-lg border border-[#444] p-3"><p>Basic cookieless measurement is automatic. You may allow analytics cookies or disable analytics entirely.</p><div className="mt-2 flex gap-3"><button type="button" onClick={()=>choose('yes')}>Allow cookies</button><button type="button" onClick={()=>choose('no')}>Disable analytics</button></div></div>}</div>;
};
const localToday = () => {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
};
const prefersEditingPackage = () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('service') === 'editing';
const QUOTE_LIMITS = { fullName: 100, email: 254, channelName: 150, channelUrl: 500, projectDescription: 3000 };

const QUOTE_PATH = '/contact/#quote-request';
const QUOTE_NOTES_KEY = 'learnify_quote_calculator_notes';


const buildQuotePath = (params) => {
  const query = new URLSearchParams(params).toString();
  return query ? `/contact/?${query}#quote-request` : QUOTE_PATH;
};

const portfolioQuotePath = project => buildQuotePath({
  service: 'editing',
  ...(project && { sample: project.id })
});

const createQuoteFields = (fromContact = false) => {
  const query = fromContact && typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search)
    : new URLSearchParams();
  const duration = Number(query.get('minutes'));
  const quantity = Number(query.get('videos'));
  const sample = PORTFOLIO_PROJECTS.find(project => project.id === query.get('sample'));
  let projectDescription = sample ? `Editing reference: ${sample.title} (${sample.url})\n\n` : '';
  if (validQuoteDuration(duration) && validQuoteQuantity(quantity)) {
    // Keep free-text requirements out of URLs and analytics.
    try {
      const draft = JSON.parse(sessionStorage.getItem(QUOTE_NOTES_KEY));
      if (draft?.search === window.location.search) projectDescription = draft.notes;
    } catch {
      // The calculator can still pass its package and estimate if storage is unavailable.
    }
  }
  return {
    fullName: '',
    email: '',
    channelName: '',
    channelUrl: '',
    servicePackage: query.get('service') === 'editing' ? 'Professional Video Editing' : 'Complete Video Production',
    duration: validQuoteDuration(duration) ? String(duration) : '20',
    numberOfVideos: validQuoteQuantity(quantity) ? String(quantity) : '1',
    projectDescription,
    preferredDeliveryDate: ''
  };
};

const QuoteHoneypot = () => (
  <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off"
    aria-hidden="true" style={{display:'none'}} />
);

const QuoteTrustLinks = () => (
  <nav aria-label="Learnify credentials" className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm font-semibold">
    <a className="inline-flex min-h-[44px] items-center underline underline-offset-4" href="/team/">Meet the team</a>
    <a className="inline-flex min-h-[44px] items-center underline underline-offset-4" href="/#credentials">Trade license</a>
    <a className="inline-flex min-h-[44px] items-center underline underline-offset-4" href="/portfolio/#documentary-samples">View work samples</a>
  </nav>
);
const SITE_CONFIG = {
  brandName: 'Learnify',
  registeredName: 'Learnify Computer Center',
  tagline: 'Your Vision. Our Editing.',
  founderName: 'Md Shiam Ahmed',
  founderExperienceYears: 5,
  teamSize: 5,
  dailyCapacity: 'Up to 3 Projects Per Day',
  turnaroundStandard: 'One-Day Delivery for 10–20 Minute Videos',
  locationShort: 'Narayanganj, Bangladesh',
  locationFull: 'Kusiyara, Sutarpara, Nobiganj, Bandar, Narayanganj, Bangladesh',
  email: 'contact@learnify.dpdns.org',
  whatsappDisplay: '+8801305007169',
  whatsappNumber: '8801305007169',
  whatsappBaseUrl: 'https://wa.me/8801305007169',
  drivePortfolioUrl:
    'https://drive.google.com/drive/folders/1dlvZXQHXsf5KgV2yI0tnV0aIrjg5ZcWQ?usp=drive_link',
  domainPlaceholder: 'https://your-configured-learnify-domain.com'
};

/**
 * ============================================================================
 * LEARNIFY AUTHENTIC WORDMARK LOGO COMPONENT
 * ============================================================================
 * Preserves the exact typography, proportions, and color treatment of the
 * original Learnify logo ("Learn" in #303030 on light / #FFFFFF on dark,
 * and "ify" in #FF8500 with the signature curved ascender on 'f').
 */
const LearnifyLogo = ({ variant = 'light', className = 'h-8 w-auto' }) => {
  const primaryFill = variant === 'dark' ? '#FFFFFF' : '#303030';
  const accentFill = '#FF8500';

  return (
    <svg
      viewBox="0 0 218 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Learnify Logo"
    >
      {/* "L" */}
      <path d="M8 11H14.6V37.6H28.4V43H8V11Z" fill={primaryFill} />
      {/* "e" */}
      <path
        d="M42.2 43.5C35.2 43.5 30.4 38.6 30.4 31.6C30.4 24.5 35.2 19.6 42.1 19.6C49.1 19.6 53.5 24.5 53.5 31.2C53.5 31.9 53.4 32.7 53.3 33.3H36.8C37.2 36.6 39.4 38.4 42.4 38.4C44.9 38.4 46.6 37.3 47.4 35.6H53.1C51.9 40.4 47.8 43.5 42.2 43.5ZM36.9 29.1H47.1C46.8 26.2 44.8 24.5 42.1 24.5C39.3 24.5 37.4 26.2 36.9 29.1Z"
        fill={primaryFill}
      />
      {/* "a" */}
      <path
        d="M66.5 43.5C60.4 43.5 56.1 38.5 56.1 31.5C56.1 24.5 60.4 19.6 66.5 19.6C70.1 19.6 72.8 21.2 74.2 23.4V20.1H80.5V43H74.2V39.6C72.7 41.9 70.1 43.5 66.5 43.5ZM68.4 38.1C71.9 38.1 74.3 35.4 74.3 31.5C74.3 27.6 71.9 25 68.4 25C64.9 25 62.5 27.6 62.5 31.5C62.5 35.4 64.9 38.1 68.4 38.1Z"
        fill={primaryFill}
      />
      {/* "r" */}
      <path
        d="M85.6 20.1H91.9V23.8C93.2 21.1 95.8 19.6 99.1 19.6H100.3V25.9H98.6C94.3 25.9 91.9 27.8 91.9 32.5V43H85.6V20.1Z"
        fill={primaryFill}
      />
      {/* "n" */}
      <path
        d="M103.6 20.1H109.9V23.2C111.4 20.9 114.1 19.6 117.3 19.6C122.9 19.6 126.6 23.4 126.6 29.6V43H120.3V30.5C120.3 26.9 118.3 24.9 115.2 24.9C112 24.9 109.9 26.9 109.9 30.5V43H103.6V20.1Z"
        fill={primaryFill}
      />
      {/* "i" (Orange #FF8500) */}
      <circle cx="136.3" cy="13.2" r="3.7" fill={accentFill} />
      <path d="M133.1 20.1H139.5V43H133.1V20.1Z" fill={accentFill} />
      {/* "f" (Signature curved ascender in Orange #FF8500) */}
      <path
        d="M147.6 25.2H144V20.1H147.6V18.3C147.6 11.7 151.6 8.2 158.3 8.2C159.8 8.2 161.2 8.4 162.1 8.6V13.8C161.3 13.6 160.3 13.4 159.1 13.4C155.6 13.4 153.9 15.1 153.9 18.5V20.1H160.2V25.2H153.9V43H147.6V25.2Z"
        fill={accentFill}
      />
      {/* "y" (Orange #FF8500) */}
      <path
        d="M172.2 41.9L162.7 20.1H169.7L175.7 35.1L181.5 20.1H188.2L174.3 52.2H167.6L172.2 41.9Z"
        fill={accentFill}
      />
    </svg>
  );
};

/**
 * ============================================================================
 * VERIFIED PORTFOLIO DATA (NO FABRICATED METRICS OR VIDEO IDs)
 * ============================================================================
 * Note: Individual sampleVideoUrl fields are intentionally left empty ('')
 * so only verified channel/page URLs are used unless real sample embeds are supplied.
 */
// Editorial portfolio labels, not official upload titles.
const YOUTUBE_PORTFOLIO_LABELS = {
  "sTq0ylHy6jQ": [
    "Beyond Discovery — Documentary Editing Showcase",
    "Technology documentary style • Automotive visuals, structured storytelling and cinematic pacing."
  ],
  "kF6NcK8Oa2U": [
    "Beyond Discovery — Visual Storytelling Portfolio",
    "Explainer documentary style • Industrial imagery, visual context and suspense-driven storytelling."
  ],
  "BVAOn6M0-Ek": [
    "Beyond Discovery — Narrative Video Showcase",
    "Automotive explainer style • Comparative visuals, clear narrative flow and engaging pacing."
  ],
  "kXxUOTy2jFo": [
    "Vintage Expose — Video Editing Showcase 01",
    "Selected video editing sample from the Vintage Expose YouTube channel."
  ],
  "U4PoMggbig0": [
    "Vintage Expose — Video Editing Showcase 02",
    "Selected video editing sample from the Vintage Expose YouTube channel."
  ],
  "xA3s8WYPZTo": [
    "Vintage Expose — Video Editing Showcase 03",
    "Selected video editing sample from the Vintage Expose YouTube channel."
  ],
  "xKUCyTu4za8": [
    "Vintage Discovery — Cinematic Documentary Portfolio",
    "Cinematic royal storytelling • Dramatic visual composition, emotional tone and narrative rhythm."
  ],
  "2YEclnhuzkA": [
    "Vintage Discovery — Narrative Editing Showcase",
    "Royal affairs documentary style • Ceremonial imagery, focused storytelling and visual continuity."
  ],
  "9S9om0Fm2zE": [
    "Vintage Discovery — Visual Production Showcase",
    "Historical retrospective style • Archival imagery, contextual storytelling and atmospheric pacing."
  ]
};
const PORTFOLIO_PROJECTS = [
  {
    id: 'beyond-discovery',
    number: '01',
    title: 'Beyond Discovery',
    category: 'Previous Client Project',
    filterTag: 'Client Projects',
    platform: 'YouTube',
    url: 'https://www.youtube.com/@beyonddiscoveryofficial',
    samples: ["sTq0ylHy6jQ","kF6NcK8Oa2U","BVAOn6M0-Ek"],
    summary:
      'Previous client channel experience featuring documentary-style storytelling, structured pacing, stock visual curation, and sound design.',
    disclosure:
      'Presented as previous client experience. Visit the official channel to explore published uploads.'
  },
  {
    id: 'vintage-expose',
    number: '02',
    title: 'Vintage Expose',
    category: 'YouTube Media Project',
    filterTag: 'YouTube Projects',
    platform: 'YouTube',
    url: 'https://youtube.com/@vintageexpose1',
    samples: ["kXxUOTy2jFo","U4PoMggbig0","xA3s8WYPZTo"],
    summary:
      'YouTube media production focusing on historical and archival storytelling, clean motion text overlays, and immersive audio mixing.',
    disclosure:
      'Explore episodes and editing style directly on the Vintage Expose YouTube channel.'
  },
  {
    id: 'vintage-discovery',
    number: '03',
    title: 'Vintage Discovery',
    category: 'YouTube Media Project',
    filterTag: 'YouTube Projects',
    platform: 'YouTube',
    url: 'https://youtube.com/@vintagediscovery',
    samples: ["xKUCyTu4za8","2YEclnhuzkA","9S9om0Fm2zE"],
    summary:
      'YouTube media project combining narrative structure, atmospheric music beds, color grading, and seamless scene transitions.',
    disclosure:
      'Explore episodes and visual editing directly on the Vintage Discovery YouTube channel.'
  },
  {
    id: 'hidden-history-usa',
    number: '04',
    title: 'Hidden History USA',
    category: 'Facebook Media Project',
    filterTag: 'Facebook Projects',
    platform: 'Facebook',
    url: 'https://www.facebook.com/hiddenhistoryusa69/',
    samples: ["1Ea9ggpsPJ","1CbboFEn7x","1GEhx2P9Cm"],
    summary:
      'Facebook media production tailored for social audience retention with crisp captions, historical visuals, and dynamic pacing.',
    disclosure:
      'View published video productions directly on the Hidden History USA Facebook page.'
  }
].flatMap(project => project.samples.map((id, index) => ({
  ...project,
  id: project.id + '-' + (index + 1),
  title: YOUTUBE_PORTFOLIO_LABELS[id]?.[0] || ({'1Ea9ggpsPJ':'Prince William’s Coronation Plans — Royal Future','1CbboFEn7x':'King Charles and Princess Catherine — The Truth Behind the Viral Crowning Rumors','1GEhx2P9Cm':'Princess Diana’s Legacy Returns to the Spotlight'})[id] || project.title + ' — Sample ' + (index + 1),
  summary: YOUTUBE_PORTFOLIO_LABELS[id]?.[1] || ({'1Ea9ggpsPJ':'Social-first royal documentary • Coronation-themed visuals, compelling hooks and concise storytelling.','1CbboFEn7x':'Royal commentary style • Character-led imagery, dramatic framing and audience-focused pacing.','1GEhx2P9Cm':'Emotional legacy storytelling • Archival-inspired visuals, character focus and social-first narrative flow.'})[id] || project.summary,
  number: project.number + '.' + (index + 1),
  url: project.platform === 'YouTube' ? 'https://www.youtube.com/watch?v=' + id : 'https://www.facebook.com/reel/' + ({'1Ea9ggpsPJ':'2460008961198790','1CbboFEn7x':'2302885823613619','1GEhx2P9Cm':'1162836062950201'})[id] + '/',
  sampleVideoUrl: project.platform === 'YouTube' ? 'https://www.youtube-nocookie.com/embed/' + id : 'https://www.facebook.com/plugins/video.php?height=314&href=' + encodeURIComponent('https://www.facebook.com/reel/' + ({'1Ea9ggpsPJ':'2460008961198790','1CbboFEn7x':'2302885823613619','1GEhx2P9Cm':'1162836062950201'})[id] + '/') + '&show_text=false&width=560&t=0',
  thumbnail: project.platform === 'YouTube' ? 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg' : import.meta.env.BASE_URL + 'portfolio/' + id + '.jpg'
})));

/**
 * ============================================================================
 * VERIFIED SERVICES, PRICING, TEAM, PROCESS & FAQ DATA
 * ============================================================================
 */
function retryProjectImage({ currentTarget: image }) {
  if (image.src.startsWith('https://i.ytimg.com/vi/')) {
    image.src = image.src.replace('https://i.ytimg.com/', 'https://img.youtube.com/');
  } else {
    image.style.display = 'none';
  }
}

const SERVICE_PACKAGES = [
  {
    id: 'editing',
    code: 'PACKAGE 01',
    name: 'Professional Video Editing',
    rate: 1,
    priceLabel: 'Starting at $1 Per Minute',
    badge: null,
    highlighted: false,
    idealFor:
      'Ideal for creators who already have their scripts and voice-overs ready.',
    clientProvides: ['Video Script', 'Voice-over Audio'],
    deliverables: [
      'Professional High-Quality Video Editing',
      'Relevant Stock Footage and Visuals',
      'Cinematic Transitions and Effects',
      'Background Music and Sound Effects',
      'Engaging Storytelling',
      'Smooth Video Pacing',
      'Professional Text Animations',
      'Color Correction',
      'Visual Enhancement',
      'Final HD-Quality Video',
      'Unlimited Free Revisions',
      'One-Day Delivery for 10–20 Minute Videos'
    ],
    ctaText: 'Estimate Editing Cost'
  },
  {
    id: 'production',
    code: 'PACKAGE 02',
    name: 'Complete Video Production',
    rate: 2,
    priceLabel: 'Starting at $2 Per Minute',
    badge: 'Complete Solution',
    highlighted: true,
    idealFor:
      'Ideal for creators who want a complete, ready-to-publish video without managing the entire production process themselves.',
    clientProvides: ['Video Topic or Idea'],
    deliverables: [
      'Topic Research',
      'Content Planning',
      'Engaging Scriptwriting',
      'AI-Generated Voice-over',
      'Professional High-Quality Video Editing',
      'Relevant Stock Footage',
      'Cinematic Visuals',
      'Engaging Storytelling',
      'Smooth Video Pacing',
      'Background Music',
      'Sound Effects',
      'Professional Text Animations',
      'Visual Effects',
      'Final HD-Quality Video',
      'Unlimited Free Revisions',
      'One-Day Delivery for 10–20 Minute Videos'
    ],
    ctaText: 'Estimate Production Cost'
  }
];

const PRICING_TABLE_ROWS = [
  { minutes: 5, editing: 5, production: 10 },
  { minutes: 10, editing: 10, production: 20 },
  { minutes: 15, editing: 15, production: 30 },
  { minutes: 20, editing: 20, production: 40 },
  { minutes: 30, editing: 30, production: 60 },
  { minutes: 45, editing: 45, production: 90 },
  { minutes: 60, editing: 60, production: 120 }
];

const WHY_CHOOSE_ITEMS = [
  {
    icon: DollarSign,
    title: 'Affordable Pricing',
    description:
      'Professional editing starting at $1 per minute and complete production starting at $2 per minute.'
  },
  {
    icon: Clock,
    title: 'Fast Delivery',
    description: 'One-day delivery for 10–20 minute videos.'
  },
  {
    icon: RefreshCw,
    title: 'Unlimited Free Revisions',
    description: 'Unlimited free revisions on every video.'
  },
  {
    icon: Users,
    title: 'Dedicated Creative Team',
    description:
      'A five-member team supporting video editing and production requirements.'
  },
  {
    icon: Film,
    title: 'Complete Production Solutions',
    description:
      'From topic research and scriptwriting to AI voice-over and final video editing.'
  },
  {
    icon: Layers,
    title: 'Professional Editing Tools',
    description: 'Adobe Premiere Pro and Adobe After Effects.'
  },
  {
    icon: MessageSquare,
    title: 'Transparent Communication',
    description:
      'Clear, professional, and friendly communication throughout the project.'
  },
  {
    icon: Handshake,
    title: 'Long-Term Collaboration',
    description:
      'Reliable production support for creators seeking ongoing partnerships.'
  }
];

const TEAM_MEMBERS = [
  {
    name: 'Md Shiam Ahmed',
    role: 'Founder & Company Owner',
    experience: '5 years of professional video editing experience',
    initials: 'SA',
    photo: import.meta.env.BASE_URL + 'team/founder.jpeg',
    isFounder: true
  },
  {
    name: 'Mohammed Younos',
    role: 'Senior Editor',
    experience: null,
    initials: 'MY',
    photo: import.meta.env.BASE_URL + 'team/younos.jpg',
    isFounder: false
  },
  {
    name: 'MD Maruf',
    role: 'Pro Editor',
    experience: null,
    initials: 'MM',
    photo: import.meta.env.BASE_URL + 'team/maruf.jpg',
    isFounder: false
  },
  {
    name: 'Abir Hossain',
    role: 'Video Editor',
    experience: null,
    initials: 'AH',
    photo: import.meta.env.BASE_URL + 'team/abir.jpg',
    isFounder: false
  },
  {
    name: 'MD Emran',
    role: 'Video Editor',
    experience: null,
    initials: 'ME',
    photo: import.meta.env.BASE_URL + 'team/emran.jpg',
    isFounder: false
  }
];

const WORKING_PROCESS_STEPS = [
  {
    step: '01',
    title: 'Share Your Requirements',
    description:
      'Tell us about your video topic, content style, preferred duration, and project requirements.'
  },
  {
    step: '02',
    title: 'Choose Your Package',
    description:
      'Select professional editing or complete video production.'
  },
  {
    step: '03',
    title: 'Project Preparation',
    description:
      'Provide your script and voice-over, or let our team prepare the content for the complete production package.'
  },
  {
    step: '04',
    title: 'Video Production',
    description:
      'Our team works on editing, visual storytelling, stock footage, music, sound effects, and animations.'
  },
  {
    step: '05',
    title: 'Review & Revisions',
    description:
      'Review your video and share feedback. We provide unlimited free revisions.'
  },
  {
    step: '06',
    title: 'Final Delivery',
    description: 'Receive your professionally edited HD video.'
  }
];

const FAQ_ITEMS = [
  {
    question: 'What services does Learnify provide?',
    answer:
      'We provide professional video editing and complete YouTube video production services, including research, scriptwriting, AI voice-over, editing, visuals, music, sound effects, and animations, depending on the selected package.'
  },
  {
    question: 'How much does video editing cost?',
    answer:
      'Professional video editing starts at $1 USD per finished minute. A 15-minute video starts at $15.',
    links: [['/pricing/', 'Calculate an editing estimate']]
  },
  {
    question: 'How much does complete video production cost?',
    answer:
      'Complete video production starts at $2 USD per finished minute. A 15-minute video starts at $30.',
    links: [['/pricing/', 'See package rates']]
  },
  {
    question: 'What do I need to provide for video editing?',
    answer:
      'Send the latest script and voice-over audio, plus any reference videos and visuals that must appear in the edit.',
    links: [['/youtube-video-editing-brief/', 'Use the editing brief checklist']]
  },
  {
    question: 'What do I need to provide for complete video production?',
    answer:
      'You only need to provide your video topic or idea and any preferred content style or requirements.'
  },
  {
    question: 'How long does delivery take?',
    answer:
      'We offer one-day delivery for videos between 10 and 20 minutes. Delivery arrangements for other video lengths and project requirements can be discussed before starting.'
  },
  {
    question: 'How many revisions do you offer?',
    answer: 'We provide unlimited free revisions on every video.'
  },
  {
    question: 'What kind of voice-over is included?',
    answer:
      'Complete production includes AI-generated narration. For editing-only projects, send your recorded narration with the script.'
  },
  {
    question: 'Can you work with multiple YouTube channels?',
    answer:
      'We welcome clients who require ongoing production support across multiple channels. Contact us to discuss your project volume and requirements.'
  },
  {
    question: 'Can I hire Learnify for long-term projects?',
    answer:
      'Yes. We welcome long-term partnerships with YouTube creators, content owners, and digital media businesses.'
  },
  {
    question: 'How can I place an order?',
    answer:
      "Contact us through WhatsApp or email, or use the website's quote request form."
  },
  {
    question: 'Where can I see your previous work?',
    answer:
      'You can watch documentary, explainer and archive-led work in our portfolio. Tell us which sample matches the style you want.',
    links: [['/portfolio/#documentary-samples', 'Watch documentary editing samples']]
  },
  {
    question: 'What payment methods do you accept?',
    answer:
      'Please contact us directly to discuss available payment methods and payment arrangements.'
  }
];

/**
 * ============================================================================
 * HELPER UTILITIES
 * ============================================================================
 */
const buildWhatsAppLink = (message) => {
  return `${SITE_CONFIG.whatsappBaseUrl}?text=${encodeURIComponent(message)}`;
};

const formatCurrency = (amount) => {
  if (!Number.isFinite(amount)) return '$0';
  return Number.isInteger(amount)
    ? `$${amount.toLocaleString('en-US')}`
    : `$${amount.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })}`;
};

/**
 * ============================================================================
 * LEGAL PAGES MODAL / VIEW (PRIVACY POLICY & TERMS OF SERVICE)
 * ============================================================================
 */
const LegalModal = ({ activeLegal, onClose }) => {
  const closeBtnRef = useRef(null);

  useEffect(() => {
    if (!activeLegal) return;
    const previousFocus = document.activeElement;
    closeBtnRef.current?.focus();
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const dialog = closeBtnRef.current?.closest('[role="dialog"]');
        const items = Array.from(dialog?.querySelectorAll('a[href], button:not([disabled]), iframe, [tabindex="0"]') || []);
        if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus?.();
    };
  }, [activeLegal, onClose]);

  if (!activeLegal) return null;

  const isPrivacy = activeLegal === 'privacy';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#333333] bg-[#121212] p-6 text-white shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#333333] pb-5">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#FF8500]">
              {isPrivacy ? <Lock className="h-3.5 w-3.5" /> : <Scale className="h-3.5 w-3.5" />}
              Legal Information
            </span>
            <h2 id="legal-modal-title" className="mt-1 text-2xl font-bold text-white">
              {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
            </h2>
            <p className="mt-1 text-xs text-[#A3A3A3]">
              Learnify (Registered as Learnify Computer Center) • Narayanganj, Bangladesh
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close legal dialog"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#333333] bg-[#242424] text-white transition hover:border-[#FF8500] hover:text-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isPrivacy ? (
          <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#D4D4D4]">
            <section>
              <h3 className="text-base font-semibold text-white">1. Information We Collect</h3>
              <p className="mt-1.5">
                When you contact Learnify via our website quote form, WhatsApp, or email (
                <span className="text-white">{SITE_CONFIG.email}</span>), you voluntarily provide
                information such as your name, email address, YouTube channel or company name,
                channel URL, project scripts, voice-overs, and production instructions.
              </p>
            </section>
            <section>
              <h3 className="text-base font-semibold text-white">2. How We Use Your Information</h3>
              <p className="mt-1.5">
                We use the details you share solely to prepare project quotes, communicate about
                video editing and production workflows, deliver edited video files, and fulfill
                revisions. We never sell, rent, or trade your personal or channel data to third
                parties.
              </p>
            </section>
            <section>
              <h3 className="text-base font-semibold text-white">3. Client Project Confidentiality</h3>
              <p className="mt-1.5">
                Scripts, voice-over recordings, raw assets, and unreleased videos shared with
                Learnify are handled exclusively by our five-member production team for the purpose
                of completing your order.
              </p>
            </section>
            <section>
              <h3 className="text-base font-semibold text-white">4. Contact Regarding Privacy</h3>
              <p className="mt-1.5">
                If you wish to request updates or deletion of your inquiry correspondence, please
                email us directly at{' '}
                <a
                  href={`mailto:${SITE_CONFIG.email}`}
                  className="font-medium text-[#FF8500] underline underline-offset-4"
                >
                  {SITE_CONFIG.email}
                </a>
                .
              </p>
            </section>
          </div>
        ) : (
          <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#D4D4D4]">
            <section>
              <h3 className="text-base font-semibold text-white">1. Scope of Services</h3>
              <p className="mt-1.5">
                Learnify provides Professional Video Editing (starting at $1 per minute) and
                Complete Video Production (starting at $2 per minute) based on the agreed package
                and project specifications confirmed prior to production.
              </p>
            </section>
            <section>
              <h3 className="text-base font-semibold text-white">2. Pricing & Final Duration</h3>
              <p className="mt-1.5">
                Base pricing is calculated according to the final delivered video duration in
                minutes. Any specialized requests outside the standard package scope are discussed
                and agreed upon transparently before work begins.
              </p>
            </section>
            <section>
              <h3 className="text-base font-semibold text-white">3. Delivery & Unlimited Revisions</h3>
              <p className="mt-1.5">
                We offer one-day delivery for standard 10–20 minute videos, subject to project
                confirmation. Every video includes unlimited free revisions within the agreed
                project scope until you are satisfied with the final HD cut.
              </p>
            </section>
            <section>
              <h3 className="text-base font-semibold text-white">4. Client Assets & Rights</h3>
              <p className="mt-1.5">
                Clients retain ownership of their channel concepts, supplied scripts, voice-overs,
                and final delivered videos upon completion of agreed payment arrangements.
              </p>
            </section>
          </div>
        )}

        <div className="mt-8 flex justify-end border-t border-[#333333] pt-5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl bg-[#FF8500] px-6 py-2.5 text-sm font-semibold text-[#121212] transition hover:bg-[#ff9624] focus:outline-none focus:ring-2 focus:ring-white"
          >
            Close Window
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * ============================================================================
 * PORTFOLIO PREVIEW MODAL (ACCESSIBLE, ESCAPE SUPPORT, NO FAKE VIDEO IDs)
 * ============================================================================
 */
const FounderCVButton = () => {
  const dialog = useRef(null);
  const trigger = useRef(null);
  const url = import.meta.env.BASE_URL + 'Md_Shiam_Ahmed_CV.pdf';
  return (
    <>
      <button ref={trigger} type="button" onClick={() => dialog.current?.showModal()} aria-haspopup="dialog" className="hero-action hero-credential hero-cv">
        <span className="hero-symbol" aria-hidden="true"><FileText size={21}/></span>
        View My CV
        <ArrowUpRight size={18} className="hero-arrow" aria-hidden="true" />
      </button>
      <dialog ref={dialog} onClose={() => trigger.current?.focus()} onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }} aria-labelledby="founder-cv-title" className="fixed inset-0 m-auto max-h-[92dvh] w-[94vw] max-w-3xl overflow-y-auto rounded-2xl border border-[#333] bg-[#121212] p-4 text-white shadow-2xl backdrop:bg-black/80 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div><p className="text-xs font-bold uppercase tracking-widest text-[#FF8500]">Learnify · Founder Profile</p><h2 id="founder-cv-title" className="mt-1 text-xl font-bold">Md Shiam Ahmed — CV</h2></div>
          <button type="button" autoFocus aria-label="Close CV" onClick={() => dialog.current?.close()} className="shrink-0 rounded-full border border-white/30 p-3 hover:bg-white/10"><X className="h-5 w-5" /></button>
        </div>
        <div className="rounded-xl bg-[#202020] p-2 sm:p-4">
          <img loading="lazy" src={import.meta.env.BASE_URL + 'documents/founder-cv.png'} alt="Md Shiam Ahmed professional CV" className="block h-auto w-full rounded-lg" />
        </div>
        <div className="mt-4 flex justify-center">
          <a href={url} download="Md_Shiam_Ahmed_CV.pdf" className="inline-flex items-center gap-2 rounded-xl bg-[#FF8500] px-5 py-3 text-sm font-bold text-[#121212] hover:bg-orange-400"><FileText className="h-4 w-4" /> Download CV</a>
        </div>
      </dialog>
    </>
  );
};

const PortfolioModal = ({ project, onClose }) => {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!project) return;
    const previousFocus = document.activeElement;
    closeButtonRef.current?.focus();
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const dialog = closeButtonRef.current?.closest('[role="dialog"]');
        const items = Array.from(dialog?.querySelectorAll('a[href], button:not([disabled]), iframe, [tabindex="0"]') || []);
        if (!items.length) return;
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus?.();
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="portfolio-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#333333] bg-[#121212] p-6 text-white shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#FF8500]/15 px-3 py-1 text-xs font-semibold text-[#FF8500]">
                {project.category}
              </span>
              <span className="rounded-full border border-[#333333] bg-[#242424] px-3 py-1 text-xs font-medium text-[#D4D4D4]">
                Platform: {project.platform}
              </span>
            </div>
            <h3 id="portfolio-modal-title" className="mt-3 text-2xl font-bold text-white">
              {project.title}
            </h3>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close project preview"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#333333] bg-[#242424] text-white transition hover:border-[#FF8500] hover:text-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Aspect-ratio preserved media container: loads iframe only if an approved sampleVideoUrl is configured */}
        <div className="mt-6 overflow-hidden rounded-xl border border-[#333333] bg-[#1A1A1A]">
          {project.sampleVideoUrl ? (
            <div className="aspect-video w-full">
              <iframe
                src={project.sampleVideoUrl}
                title={`${project.title} video sample`}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen; web-share"
                allowFullScreen
                loading="lazy"
              />
            </div>
          ) : (
            <div className="flex aspect-video w-full flex-col items-center justify-center bg-gradient-to-br from-[#1C1C1C] via-[#141414] to-[#0F0F0F] p-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#FF8500]/30 bg-[#FF8500]/10 text-[#FF8500]">
                <Video className="h-7 w-7" />
              </div>
              <p className="mt-4 text-base font-semibold text-white">
                Watch this sample on {project.platform}
              </p>
              <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#A3A3A3]">
                {project.platform === 'Facebook' ? 'This sample is available on Facebook. Open the original video to watch it.' : project.disclosure}
              </p>
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#FF8500] px-5 py-2.5 text-sm font-semibold text-[#121212] transition hover:bg-[#ff9624] focus:outline-none focus:ring-2 focus:ring-white"
              >
                Open {project.title} on {project.platform}
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          )}
        </div>

        <p className="mt-5 text-sm leading-relaxed text-[#D4D4D4]">{project.summary}</p>

        <div className="mt-6 flex flex-col gap-3 border-t border-[#333333] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#333333] bg-[#242424] px-5 py-2.5 text-sm font-semibold text-white transition hover:border-[#FF8500] hover:text-[#FF8500]"
          >
            Watch on Original Platform
            <ExternalLink className="h-4 w-4" />
          </a>
          <a
            href={portfolioQuotePath(project)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#FF8500] px-5 py-2.5 text-sm font-semibold text-[#121212] transition hover:bg-[#ff9624]"
          >
            Request Similar Editing
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </div>
  );
};


/**
 * Dedicated pricing route. Uses a hash route so the page works on GitHub Pages
 * and custom-domain hosting without requiring server-side rewrite rules.
 */
const openEstimate = (service, minutes, videos, total, requirements) => {
    const rate = service === 'Complete Video Production' ? 2 : 1;
    if (!validQuoteDuration(minutes) || !validQuoteQuantity(videos)) return;
    // Build free-text notes only on click, outside link tracking and page markup.
    const message = [
      'Hi Learnify! I would like a quote for this project.',
      '',
      'Service: ' + service,
      'Number of videos: ' + videos,
      'Minutes per video: ' + minutes,
      'Total finished minutes: ' + Number((minutes * videos).toFixed(8)),
      'Rate per finished minute: ' + formatCurrency(rate) + ' USD',
      'Price per video: ' + formatCurrency(minutes * rate) + ' USD',
      'Estimated base price: ' + formatCurrency(total) + ' USD',
      ...(requirements.trim() ? ['', 'Project requirements:', requirements.trim()] : []),
      '',
      'Please confirm the final price and delivery time.'
    ].join('\n');
    window.open(buildWhatsAppLink(message), '_blank', 'noopener,noreferrer');
    trackEvent('calculator_quote_request', {
      service_package: service, value: total, currency: 'USD', number_of_videos: videos, method: 'whatsapp'
    });
    trackEvent('contact_click', { method: 'whatsapp', source: window.location.pathname });
  };

const CalculatorQuoteActions = ({ service, minutes, videos, total, requirements, valid }) => {
  const query = { service: service === 'Professional Video Editing' ? 'editing' : 'production', minutes, videos };
  const href = buildQuotePath(query);

  const saveEstimate = () => {
    try {
      sessionStorage.setItem(QUOTE_NOTES_KEY, JSON.stringify({
        search: `?${new URLSearchParams(query)}`,
        notes: requirements.trim()
      }));
    } catch {
      // The quote link still carries the package, duration and quantity.
    }
    trackEvent('calculator_quote_request', {
      service_package: service, value: total, currency: 'USD', number_of_videos: videos
    });
  };

  return (
    <div className="grid gap-2">
      <button type="button" disabled={!valid}
        onClick={() => openEstimate(service, minutes, videos, total, requirements)}
        className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#FF982C] px-4 py-3 text-center text-sm font-bold text-[#121212] hover:bg-[#FFB456] disabled:opacity-50">
        <MessageSquare size={18} aria-hidden="true" />
        {valid ? 'Get quote on WhatsApp' : 'Enter a valid duration and quantity'}
      </button>
      {valid && <>
        <p className="text-center text-xs leading-5 text-neutral-300">Review your estimate and project notes in WhatsApp before sending.</p>
        <a href={href} onClick={saveEstimate} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/30 px-4 py-2 text-sm font-semibold text-white hover:border-white">
          Request a written quote by email <ArrowRight size={16} />
        </a>
      </>}
    </div>
  );
};

function MobileNavigation() {
  const toggle = useRef(null);
  const [open, setOpen] = useState(false);
  return <div className="border-t border-white/10 px-4 lg:hidden" onKeyDown={event=>{
    if(event.key==='Escape'){setOpen(false);toggle.current.focus()}
  }}>
    <button type="button" aria-expanded={open} aria-controls="page-menu" ref={toggle}
      onClick={()=>setOpen(!open)} className="flex min-h-11 w-full items-center justify-between text-sm font-bold text-white">
      {open?'Close menu':'Menu'}{open?<X size={18}/>:<Menu size={18}/>}
    </button>
    <nav id="page-menu" aria-label="Mobile page navigation" hidden={!open}>
      <div className="grid max-h-[55vh] grid-cols-2 gap-2 overflow-y-auto pb-3">
        {['Home','About','Services','Portfolio','Pricing','Blog','Team','Contact'].map(label=>
          <a key={label} className="flex min-h-11 items-center justify-center rounded-lg bg-white/10 text-sm font-semibold text-white hover:text-orange-300"
            href={label==='Home'?'/':'/'+label.toLowerCase()+'/'}>{label}</a>)}
      </div>
    </nav>
  </div>
}

const PricingPage = () => {
  const [service, setService] = useState(() => prefersEditingPackage() ? 'Professional Video Editing' : 'Complete Video Production');
  const [duration, setDuration] = useState('20');
  const [quantity, setQuantity] = useState('1');
  const [requirements, setRequirements] = useState('');
  const rate = service === 'Complete Video Production' ? 2 : 1;
  const minutes = Number(duration);
  const videos = Number(quantity);
  const validDuration = validQuoteDuration(minutes);
  const validQuantity = validQuoteQuantity(videos);
  const safeMinutes = validDuration ? minutes : 0;
  const safeVideos = validQuantity ? videos : 0;
  const total = rate * safeMinutes * safeVideos;
  const openPricingWhatsApp = () => openEstimate(service, minutes, videos, total, requirements);
  const navItems = [
    ['Home', '/'], ['About', '/about/'], ['Services', '/services/'],
    ['Portfolio', '/portfolio/'], ['Pricing', '/pricing/'],
    ['Blog','/blog/'], ['Team', '/team/'], ['Contact', '/contact/']
  ];

  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (target) target.scrollIntoView({ behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="min-h-screen bg-[#F7F7F7] text-[#121212] antialiased">
      <style>{`
        :root { --font-heading: Poppins, sans-serif; --font-body: Inter, sans-serif; }
        html { font-family: var(--font-body); }
        h1,h2,h3,h4 { font-family: var(--font-heading); }
      `}</style>
      <header className="sticky top-0 z-40 border-b border-[#FF8500]/30 bg-[#121212]/95 text-white shadow-lg backdrop-blur-xl">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:min-h-20 sm:px-6 lg:px-8">
          <a href="/" aria-label="Learnify Home — Creative Production" className="inline-flex items-center gap-3 rounded-lg">
            <span className="rounded-xl border border-white/10 bg-white px-3 py-2"><LearnifyLogo variant="light" className="h-7 w-auto sm:h-8" /></span>
            <span className="hidden border-l border-white/15 pl-3 text-[10px] font-semibold uppercase leading-tight tracking-widest text-[#D4D4D4] sm:block">Creative <br/>Production</span>
          </a>
          <nav aria-label="Pricing page navigation" className="hidden items-center gap-1 rounded-2xl border border-white/10 bg-white/5 p-1.5 lg:flex">
            {navItems.map(([label, href]) => <a key={label} href={href} aria-current={label === 'Pricing' ? 'page' : undefined} className={`rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-white/10 hover:text-[#FFAA45] ${label === 'Pricing' ? 'bg-[#FF8500]/15 text-[#FFAA45]' : 'text-[#E5E5E5]'}`}>{label}</a>)}
          </nav>
          <a href="/pricing/#estimate" className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#FF8500] px-4 py-2.5 text-sm font-bold text-[#121212] transition hover:bg-[#ff9624]">Get a Quote <ArrowRight className="h-4 w-4" /></a>
        </div>
        <MobileNavigation />
      </header>

      <main id="main-content">
        <section className="bg-[#F7F7F7] py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#A64B00]">Transparent Per-Minute Rates</span>
              <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-[#121212] sm:text-5xl">YouTube Video Editing <span className="text-[#A64B00]">Pricing per Minute</span></h1>
              <p className="mt-4 text-sm leading-relaxed text-[#525252] sm:text-base">Pay according to the final video duration. Choose professional editing or complete video production based on your content requirements.</p>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              <article className="rounded-3xl border border-[#E5E5E5] bg-white p-6 shadow-sm sm:p-8">
                <span className="text-xs font-bold uppercase tracking-wider text-[#525252]">Package 01</span>
                <h2 className="mt-2 text-xl font-bold">Professional Video Editing</h2>
                <p className="mt-4"><span className="block text-sm font-semibold text-[#525252]">Starting at</span><strong className="text-5xl font-extrabold text-[#A64B00]">$1</strong><span className="ml-2 text-lg font-semibold">/minute</span></p>
                <p className="mt-3 text-sm text-[#525252]">Formula: Final Video Duration in Minutes × $1</p>
                <div className="mt-5 border-t border-[#E5E5E5] pt-4"><p className="text-xs font-bold uppercase tracking-wider text-[#525252]">Client Provides:</p><div className="mt-2 flex flex-wrap gap-2"><span className="rounded-lg border border-orange-100 bg-orange-50 px-3 py-2 text-xs font-semibold">Video Script</span><span className="rounded-lg border border-orange-100 bg-orange-50 px-3 py-2 text-xs font-semibold">Voice-over Audio</span></div></div>
              </article>
              <article className="rounded-3xl border border-[#FF8500] bg-gradient-to-br from-[#292017] via-[#171717] to-[#121212] p-6 text-white shadow-lg sm:p-8">
                <div className="flex items-center justify-between"><span className="text-xs font-bold uppercase tracking-wider text-[#FF8500]">Package 02</span><span className="rounded-full bg-[#FF8500] px-2.5 py-1 text-[11px] font-bold text-[#121212]">Complete Solution</span></div>
                <h2 className="mt-2 text-xl font-bold">Complete Video Production</h2>
                <p className="mt-4"><span className="block text-sm font-semibold text-[#D4D4D4]">Starting at</span><strong className="text-5xl font-extrabold text-[#FF8500]">$2</strong><span className="ml-2 text-lg font-semibold">/minute</span></p>
                <p className="mt-3 text-sm text-[#A3A3A3]">Formula: Final Video Duration in Minutes × $2</p>
                <div className="mt-5 border-t border-white/15 pt-4"><p className="text-xs font-bold uppercase tracking-wider text-[#D4D4D4]">Client Provides:</p><span className="mt-2 inline-flex rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold">Video Topic or Idea</span></div>
              </article>
            </div>

            <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
              <div className="overflow-hidden rounded-3xl border border-[#FF8500]/40 bg-white shadow-xl">
                <div className="bg-gradient-to-br from-[#392719] via-[#202020] to-[#121212] px-5 py-6 text-white sm:px-6"><div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FF8500]"><Calculator className="h-5 w-5"/> Transparent pricing • USD</div><h2 className="text-xl font-bold">Standard Duration Pricing Guide</h2><p className="mt-1 text-xs text-[#D4D4D4]">All prices in USD based on final delivered video duration</p></div>
                <div className="overflow-x-auto"><table className="w-full border-collapse text-left text-sm"><thead><tr className="border-b border-[#E5E5E5] text-xs font-bold uppercase tracking-wider text-[#525252]"><th className="px-4 py-3.5 sm:px-6">Video Duration</th><th className="px-4 py-3.5 sm:px-6">Professional Editing<span className="mt-1 block text-sm text-[#303030]">$1 / min</span></th><th className="px-4 py-3.5 text-[#A64B00] sm:px-6">Complete Production<span className="mt-1 block text-sm text-[#A64B00]">$2 / min</span></th></tr></thead><tbody className="divide-y divide-[#E5E5E5]">{PRICING_TABLE_ROWS.map(row => <tr key={row.minutes} className="even:bg-[#FAFAFA] transition-colors hover:bg-orange-50"><td className="px-4 py-3.5 font-semibold sm:px-6"><span className="inline-flex items-center gap-2"><Clock className="h-4 w-4 shrink-0 text-[#A64B00]"/>{row.minutes} min</span></td><td className="px-4 py-3.5 sm:px-6">${row.editing}</td><td className="bg-orange-50 px-4 py-3.5 font-extrabold text-[#A64B00] sm:px-6">${row.production}</td></tr>)}</tbody></table></div>
                <p className="border-t border-[#E5E5E5] bg-[#F7F7F7] px-5 py-4 text-xs leading-relaxed text-[#525252] sm:px-6">Final pricing is based on the delivered video&apos;s total duration. Additional requirements outside the package can be discussed separately before starting the project.</p>
              </div>

              <div id="estimate" className="order-first scroll-mt-32 rounded-3xl border border-[#FF8500]/40 bg-gradient-to-br from-[#25211C] via-[#171717] to-[#121212] p-5 text-white shadow-xl sm:p-8 lg:order-none">
                <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF8500] text-[#121212]"><Calculator className="h-5 w-5" /></div><div><h2 className="text-lg font-bold sm:text-xl">Instant Project Price Calculator</h2><p className="text-xs text-[#A3A3A3]">Calculate your estimated base price in real time</p></div></div>
                <div className="mt-6 space-y-5">
                  <div><p className="text-xs font-semibold uppercase tracking-wider text-[#D4D4D4]">1. Service Package</p><div className="mt-2 grid gap-2 sm:grid-cols-2">{[['Professional Video Editing','$1 / minute'],['Complete Video Production','$2 / minute']].map(([name,sub]) => <button key={name} type="button" onClick={() => setService(name)} aria-pressed={service === name} className={`rounded-xl border p-3.5 text-left transition ${service === name ? 'border-[#FF8500] bg-[#FF8500]/15 text-white' : 'border-[#333] bg-[#1E1E1E] text-[#D4D4D4]'}`}><span className="block text-xs font-bold">{name}</span><span className="mt-1 block text-[11px] font-semibold text-[#FF8500]">{sub}</span></button>)}</div></div>
                  <div className="grid gap-4 sm:grid-cols-2"><label className="text-xs font-semibold uppercase tracking-wider text-[#D4D4D4]">2. Video Duration (Minutes)<input type="number" min="0.5" max="600" step="0.01" value={duration} onChange={e => setDuration(e.target.value)} className="mt-2 min-h-[46px] w-full rounded-xl border border-[#333] bg-[#1E1E1E] px-4 py-2.5 text-sm text-white" />{!validDuration && <span className="mt-1 block text-amber-400">Enter 0.5–600 minutes with up to two decimal places.</span>}</label><label className="text-xs font-semibold uppercase tracking-wider text-[#D4D4D4]">3. Number of Videos<input type="number" min="1" max="100" step="1" value={quantity} onChange={e => setQuantity(e.target.value)} className="mt-2 min-h-[46px] w-full rounded-xl border border-[#333] bg-[#1E1E1E] px-4 py-2.5 text-sm text-white" />{!validQuantity && <span className="mt-1 block text-amber-400">Enter a whole number from 1–100.</span>}</label></div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#D4D4D4]">4. Optional Project Requirements<textarea rows="2" maxLength={QUOTE_LIMITS.projectDescription} value={requirements} onChange={e => setRequirements(e.target.value)} placeholder="e.g., Documentary pacing, style references, or target schedule..." className="mt-2 w-full rounded-xl border border-[#333] bg-[#1E1E1E] px-4 py-2.5 text-sm text-white placeholder-[#737373]" /></label>
                  <div aria-live="polite" className="rounded-2xl border border-[#FF8500]/40 bg-[#121212] p-4 sm:p-5"><div className="flex justify-between gap-3 text-xs text-[#A3A3A3]"><span>Selected Package</span><strong className="text-right text-white">{service}</strong></div><div className="mt-2 flex justify-between text-xs text-[#A3A3A3]"><span>Rate Per Minute</span><strong className="text-white">${rate} USD / min</strong></div><div className="mt-2 flex justify-between text-xs text-[#A3A3A3]"><span>Price Per Video</span><strong className="text-white">{formatCurrency(rate * safeMinutes)} USD</strong></div><div className="mt-2 flex justify-between text-xs text-[#A3A3A3]"><span>Number of Videos</span><strong className="text-white">{safeVideos}</strong></div><div className="mt-4 flex flex-wrap items-baseline justify-between gap-3 border-t border-[#FF8500]/30 pt-5"><div><span className="block text-xs font-semibold uppercase tracking-wider text-[#FF8500]">Estimated Base Price</span><span className="text-[11px] text-[#A3A3A3]">Based on final video duration</span></div><strong className="text-3xl text-[#FF8500]">{formatCurrency(total)} <span className="text-sm">USD</span></strong></div></div>
                  <div className="grid gap-3">
                    <button type="button" onClick={openPricingWhatsApp} disabled={!validDuration || !validQuantity}
                      className="inline-flex min-h-[54px] w-full items-center justify-center gap-3 rounded-xl bg-[#FF982C] px-4 py-3 text-center text-sm font-bold text-[#121212] transition hover:bg-[#FFB456] focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-60">
                      <MessageSquare aria-hidden="true" className="h-5 w-5 shrink-0" />
                      {validDuration && validQuantity ? 'Get quote on WhatsApp' : 'Enter a valid duration and quantity'}
                      <ArrowUpRight aria-hidden="true" className="h-4 w-4 shrink-0" />
                    </button>
                    <p className="text-center text-xs leading-5 text-[#D4D4D4]">WhatsApp opens with your estimate and any project notes. Review the message and tap Send to request a quote.</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-8 grid gap-4 rounded-3xl border border-[#E5E5E5] bg-white p-6 sm:grid-cols-3 sm:p-8"><div><strong className="block text-sm">One-Day Delivery</strong><span className="mt-1 block text-xs text-[#525252]">For 10–20 minute videos.</span></div><div><strong className="block text-sm">Unlimited Free Revisions</strong><span className="mt-1 block text-xs text-[#525252]">Included with every video.</span></div><div><strong className="block text-sm">Five-Member Creative Team</strong><span className="mt-1 block text-xs text-[#525252]">Dedicated editing and production support.</span></div></div>
            <div className="mt-5"><QuoteTrustLinks /></div>
            <div className="mt-12 flex flex-col items-center text-center">
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-[#525252]">Want to explore more?</p>
              <a
                href="/"
                className="group inline-flex min-h-[58px] items-center justify-center gap-3 rounded-2xl border border-[#39332D] bg-gradient-to-r from-[#24201C] to-[#121212] px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_30px_rgba(18,18,18,0.16)] transition duration-300 hover:-translate-y-1 hover:border-[#FF8500] hover:shadow-[0_14px_34px_rgba(255,133,0,0.22)] focus:outline-none focus:ring-2 focus:ring-[#FF8500] focus:ring-offset-2 sm:px-8 sm:text-base"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF8500] text-[#121212] transition-transform duration-300 group-hover:-translate-x-1">
                  <ArrowRight className="h-4 w-4 rotate-180" />
                </span>
                <span>Back to Learnify Home</span>
                <span aria-hidden="true" className="ml-1 text-lg text-[#FF8500] transition-transform duration-300 group-hover:-translate-x-1">←</span>
              </a>
              <p className="mt-3 text-xs text-[#525252]">Discover our services, portfolio and creative team.</p>
            </div>
          </div>
        </section>
        <EditorialSection heading="How to calculate your editing estimate" id="pricing-examples" links={[
          ['/services/', 'Compare editing and production packages'],
          ['/contact/', 'Request a quote for your project'],
          ['/#faq', 'Read delivery and revision questions'],
        ]}>
          <p>Multiply the finished runtime by the package’s starting rate, then multiply by the number of videos. A single 15-minute video starts at $15 for editing or $30 for complete production. Three 15-minute editing projects start at $45 in total.</p>
          <p>All prices are in USD. Include any animation, source footage or deadline requirements when requesting your final quote.</p>
        </EditorialSection>
      </main>
      <footer className="border-t border-[#FF8500]/25 bg-[#121212] py-8 text-center text-xs text-[#A3A3A3]"><p>© {new Date().getFullYear()} Learnify. All Rights Reserved.</p><p className="mt-2">Professional Video Production &amp; Editing Agency</p><AnalyticsPreferences /></footer>
    </div>
  );
};


const PortfolioPage = () => {
  const [portfolioFilter, setPortfolioFilter] = useState('All Projects');
  const [selectedProject, setSelectedProject] = useState(null);
  const filteredProjects = useMemo(() => {
    if (portfolioFilter === 'All Projects') return PORTFOLIO_PROJECTS;
    return PORTFOLIO_PROJECTS.filter(project => project.filterTag === portfolioFilter);
  }, [portfolioFilter]);

  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#121212] text-white antialiased">
      <header className="sticky top-0 z-40 border-b border-[#FF8500]/30 bg-[#121212]/95 text-white shadow-lg backdrop-blur-xl">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:min-h-20 sm:px-6 lg:px-8">
          <a href="/" aria-label="Learnify Home — Creative Production" className="inline-flex items-center gap-3 rounded-lg">
            <span className="rounded-xl border border-white/10 bg-white px-3 py-2"><LearnifyLogo variant="light" className="h-7 w-auto sm:h-8" /></span>
            <span className="hidden border-l border-white/15 pl-3 text-[10px] font-semibold uppercase leading-tight tracking-widest text-[#D4D4D4] sm:block">Creative <br/>Production</span>
          </a>
          <nav aria-label="Portfolio page navigation" className="hidden items-center gap-1 rounded-2xl border border-white/10 bg-white/5 p-1.5 lg:flex">
            {[['Home','/'],['About','/about/'],['Services','/services/'],['Portfolio','/portfolio/'],['Pricing','/pricing/'],['Blog','/blog/'], ['Team','/team/'],['Contact','/contact/']].map(([label,href]) => <a key={label} href={href} aria-current={label === 'Portfolio' ? 'page' : undefined} className={`rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-white/10 hover:text-[#FFAA45] ${label === 'Portfolio' ? 'bg-[#FF8500]/15 text-[#FFAA45]' : 'text-[#E5E5E5]'}`}>{label}</a>)}
          </nav>
          <a href="/pricing/#estimate" className="group relative isolate inline-flex min-h-[44px] items-center justify-center gap-2 overflow-hidden rounded-xl border border-[#FFAA45]/80 bg-gradient-to-br from-[#FFB34D] via-[#FF8500] to-[#F57200] px-3 py-1.5 text-left text-[#121212] shadow-[0_4px_20px_rgba(255,133,0,0.3)] transition duration-300 hover:shadow-[0_6px_28px_rgba(255,133,0,0.55)] motion-safe:hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA45]"><span aria-hidden="true" className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:translate-x-full" />
              <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#191919] text-[#FFAA45]"><Calculator className="h-4 w-4" aria-hidden="true" /></span>
              <span className="relative whitespace-nowrap"><span className="block text-sm font-extrabold leading-tight">Get a Quote</span></span>
              <ArrowUpRight aria-hidden="true" className="relative h-4 w-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" /></a>
        </div>
        <MobileNavigation />
      </header>
      <main id="main-content">
        <section id="portfolio" className="bg-[radial-gradient(ellipse_at_top_right,_#35210f_0%,_#121212_42%)] py-20 text-white sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <span className="inline-flex rounded-full border border-[#FF8500]/30 bg-[#FF8500]/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#FF8500]">
                  Portfolio &amp; Channel Showcase
                </span>
                <h1 className="mt-5 max-w-3xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                  YouTube &amp; Documentary <span className="text-[#FF8500]">Editing Portfolio</span>
                </h1>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A3A3A3] sm:text-base">
                  Explore selected video editing and production projects across YouTube and
                  Facebook.
                </p>
              </div>

              {/* Accessible Category Filter Pills */}
              <div
                role="group"
                aria-label="Filter portfolio projects"
                className="grid grid-cols-2 gap-2 rounded-2xl border border-[#FF8500]/30 bg-gradient-to-br from-[#29221a] to-[#141414] p-3 shadow-xl"
              >
                {['All Projects', 'Client Projects', 'YouTube Projects', 'Facebook Projects'].map(
                  (filterName) => {
                    const active = portfolioFilter === filterName;
                    return (
                      <button
                        key={filterName}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setPortfolioFilter(filterName)}
                        className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-all duration-300 motion-safe:hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[#FF8500] sm:text-sm ${
                          active
                            ? 'border-[#FFB347] bg-gradient-to-r from-[#FF8500] to-[#FFB347] text-[#121212] shadow-lg shadow-orange-500/20'
                            : 'border-[#444444] bg-[#242424] text-[#E5E5E5] hover:border-[#FF8500] hover:text-white'
                        }`}
                      >
                        {filterName === "All Projects" ? <Layers className="h-4 w-4 shrink-0"/> : filterName === "Client Projects" ? <Users className="h-4 w-4 shrink-0"/> : filterName === "YouTube Projects" ? <Play className="h-4 w-4 shrink-0"/> : <Video className="h-4 w-4 shrink-0"/>}
                        {filterName}
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            {portfolioFilter === 'All Projects' && (
              <div className="mt-12 rounded-3xl border border-[#FF8500]/25 bg-[#1A1A1A] p-5 shadow-xl sm:p-8">
                <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FF8500]"><Sparkles className="h-4 w-4" /> Curated showcase</div><h2 className="text-2xl font-extrabold text-white sm:text-3xl">Featured Projects</h2>
                <p className="mt-1 text-sm text-[#A3A3A3]">Explore selected examples across our media projects.</p>
                <div className="mt-6 grid gap-5 sm:grid-cols-3">
                  {[PORTFOLIO_PROJECTS[0], PORTFOLIO_PROJECTS[6], PORTFOLIO_PROJECTS[9]].map(project => (
                    <button key={project.id} type="button" onClick={() => { trackEvent('portfolio_preview'); setSelectedProject(project); }} className="group overflow-hidden rounded-2xl border border-[#383838] bg-[#121212] text-left transition hover:border-[#FF8500] motion-safe:hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-[#FF8500]">
                      <div className="relative aspect-video overflow-hidden bg-[#242424]">
                        <img src={project.thumbnail} alt={project.title || "Video project preview"} loading="lazy" decoding="async" onError={retryProjectImage} className="absolute inset-0 h-full w-full object-cover transition duration-500 motion-safe:group-hover:scale-105" />
                        <span className="absolute inset-0 flex items-center justify-center"><span className="rounded-full bg-[#FF8500] p-3 text-[#121212]"><Play className="h-5 w-5 fill-current" /></span></span>
                      </div>
                      <span className="block px-4 pt-4 text-xs font-bold uppercase tracking-wider text-[#FF8500]">{project.platform} · Featured</span><span className="block p-4 pt-2 text-base font-bold text-white">{project.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="mt-8 flex flex-wrap items-center gap-3 border-b border-[#383838] pb-4"><Film className="h-5 w-5 text-[#FF8500]" /><span className="font-bold text-white">Project collection</span><p className="ml-auto rounded-full border border-[#444] px-4 py-2 text-sm text-[#D4D4D4]" aria-live="polite"><span className="font-bold text-[#FF8500]">{filteredProjects.length}</span> projects</p></div>
            {/* Responsive Portfolio Grid */}
            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              {filteredProjects.map((project) => (
                <article
                  key={project.id}
                  className="group flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl border border-[#383838] bg-gradient-to-b from-[#242424] to-[#191919] transition hover:border-[#FF8500]/70 motion-safe:hover:-translate-y-1 hover:shadow-xl"
                >
                  <div>
                    <button type="button" onClick={() => { trackEvent('portfolio_preview'); setSelectedProject(project); }} aria-label={`Video preview ${project.category} ${project.platform} — ${project.title}`} className="relative block aspect-video w-full overflow-hidden border-b border-[#333333] bg-[#242424] text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FF8500] focus-visible:outline-offset-[-3px]">
                      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-[#583214] via-[#211c18] to-[#121212]"><Film className="absolute bottom-4 left-4 h-8 w-8 text-[#FF8500]" /></span>
                      {project.thumbnail && <img src={project.thumbnail} alt={project.title || "Video project preview"} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={retryProjectImage} className="absolute inset-0 h-full w-full object-cover transition duration-300 motion-safe:group-hover:scale-105" />}
                      <span className="absolute left-3 top-3 rounded-full bg-[#121212]/90 px-3 py-1 text-xs font-semibold text-white">{project.category}</span>{' '}
                      <span className="absolute right-3 top-3 rounded-full bg-[#121212]/90 px-3 py-1 text-xs font-medium text-white">{project.platform}</span>
                      <span className="absolute inset-0 flex items-center justify-center"><span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FF8500] text-[#121212] shadow-lg transition group-hover:bg-[#ff9624]"><Play className="ml-0.5 h-6 w-6 fill-current" /></span></span>
                    </button>

                    <div className="p-6"><span className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FF8500]"><Film className="h-4 w-4" /> Editing showcase</span>
                      <h3 className="text-xl font-bold text-white">{project.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#A3A3A3]">
                        {project.summary}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2A2A2A] px-6 py-4">
                    <button
                      type="button"
                      aria-label={`Project Preview — ${project.title}`}
                      onClick={() => { trackEvent('portfolio_preview'); setSelectedProject(project); }}
                      className="inline-flex min-h-[42px] items-center gap-1.5 text-sm font-semibold text-white transition hover:text-[#FF8500]"
                    >
                      <Play className="h-4 w-4 text-[#FF8500]" />
                      Project Preview
                    </button>

                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#333333] bg-[#242424] px-4 py-2 text-xs font-semibold text-white transition hover:border-[#FF8500] hover:text-[#FF8500] sm:text-sm"
                    >
                      Watch on {project.platform}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </article>
              ))}
            </div>

            {/* Complete Google Drive Project Library Banner */}
            <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl border border-[#FF8500]/30 bg-gradient-to-r from-[#292014] to-[#1A1A1A] p-6 sm:p-8 lg:flex-row lg:items-center">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#FF8500]">
                  Complete Project Library
                </span>
                <h3 className="mt-1 text-xl font-bold text-white sm:text-2xl">
                  Explore Additional Edited Video Samples on Google Drive
                </h3>
                <p className="mt-1.5 max-w-2xl text-sm text-[#A3A3A3]">
                  Browse our organized Google Drive portfolio folder to review sample edits across
                  different video lengths and formats.
                </p>
              </div>
              <style>{`
                @keyframes learnifyLibraryShimmer {
                  0%, 48% { transform: translateX(-170%) skewX(-18deg); opacity: 0; }
                  58% { opacity: .95; }
                  100% { transform: translateX(470%) skewX(-18deg); opacity: 0; }
                }
                @keyframes learnifyLibraryGlow {
                  0%, 100% { box-shadow: 0 0 0 0 rgba(255,133,0,.20), 0 8px 24px rgba(255,133,0,.24); }
                  50% { box-shadow: 0 0 0 7px rgba(255,133,0,.08), 0 12px 36px rgba(255,133,0,.48); }
                }
                @keyframes learnifyLibraryIcon {
                  0%, 82%, 100% { transform: translateY(0) rotate(0); }
                  88% { transform: translateY(-3px) rotate(-8deg); }
                  94% { transform: translateY(0) rotate(5deg); }
                }
                @media (prefers-reduced-motion: no-preference) {
                  .learnify-library-shimmer { animation: learnifyLibraryShimmer 2.7s ease-in-out infinite; }
                  .learnify-library-cta { animation: learnifyLibraryGlow 2.4s ease-in-out infinite; }
                  .learnify-library-icon { animation: learnifyLibraryIcon 3.2s ease-in-out infinite; }
                }
                @media (prefers-reduced-motion: reduce) {
                  .learnify-library-shimmer, .learnify-library-cta, .learnify-library-icon { animation: none !important; }
                }
              `}</style>
              <a
                href={SITE_CONFIG.drivePortfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Browse our work Explore Our Full Project Library on Google Drive (opens in a new tab)"
                className="learnify-library-cta group relative isolate inline-flex min-h-[66px] shrink-0 items-center justify-center gap-3 overflow-hidden rounded-2xl border border-[#FFD09A] bg-gradient-to-r from-[#FF7900] via-[#FFA126] to-[#FF8500] px-5 py-3 text-left text-[#17100A] transition duration-300 hover:-translate-y-1 hover:scale-[1.025] hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-[#171717] sm:px-6"
              >
                <span aria-hidden="true" className="learnify-library-shimmer pointer-events-none absolute inset-y-[-40%] left-0 w-1/3 -translate-x-[170%] bg-gradient-to-r from-transparent via-white/80 to-transparent blur-[2px]" />
                <span className="learnify-library-icon relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-black/10 bg-[#171717] text-[#FF9A1F] shadow-inner transition duration-300 group-hover:rotate-[-8deg] group-hover:scale-110">
                  <FolderOpen className="h-5 w-5" />
                </span>
                <span className="relative flex flex-col gap-0.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#3A210B]">Browse our work</span>{' '}
                  <span className="text-sm font-extrabold leading-tight sm:text-[15px]">Explore Our Full Project Library</span>
                </span>
                <span className="relative ml-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#171717] text-[#FF9A1F] shadow-md transition duration-300 group-hover:translate-x-1 group-hover:rotate-[-8deg]">
                  <ExternalLink className="h-4 w-4" />
                </span>
              </a>
            </div>
          </div>
        </section>
        <EditorialSection heading="Three YouTube editing samples" id="documentary-samples" links={[
          ['/blog/youtube-documentary-intro-editing/', 'The First 30 Seconds of a YouTube Documentary'],
          [buildQuotePath({ service: 'editing' }), 'Request a quote for a similar edit'],
        ]}>
          <ul className="space-y-4">
            <li>
              <a className="font-bold text-[#994500] underline underline-offset-4" href="https://www.youtube.com/watch?v=sTq0ylHy6jQ">Beyond Discovery · Automotive documentary</a>
              <p>Previous client work. See how narration, pacing and automotive footage introduce a technical topic.</p>
              <EditorialLinks links={[
                ['/blog/youtube-watch-time-editing/', 'Editing for YouTube Watch Time'],
                [portfolioQuotePath(PORTFOLIO_PROJECTS.find(project => project.url === 'https://www.youtube.com/watch?v=sTq0ylHy6jQ')), 'Request a quote using this sample']
              ]} />
            </li>
            <li>
              <a className="font-bold text-[#994500] underline underline-offset-4" href="https://www.youtube.com/watch?v=xKUCyTu4za8">Vintage Discovery · Faceless royal storytelling</a>
              <p>See how narration, images and music carry the story across scenes.</p>
              <EditorialLinks links={[
                ['/blog/royal-news-timeline-editing/', 'Royal News Timeline Editing'],
                [portfolioQuotePath(PORTFOLIO_PROJECTS.find(project => project.url === 'https://www.youtube.com/watch?v=xKUCyTu4za8')), 'Request a quote using this sample']
              ]} />
            </li>
            <li>
              <a className="font-bold text-[#994500] underline underline-offset-4" href="https://www.youtube.com/watch?v=kXxUOTy2jFo">Vintage Expose · Episodic entertainment editing</a>
              <p>Watch an episode from the channel showcase for an example of organising several stories into one video.</p>
              <EditorialLinks links={[
                ['/blog/celebrity-biography-video-editing/', 'Celebrity Biography Video Editing'],
                [portfolioQuotePath(PORTFOLIO_PROJECTS.find(project => project.url === 'https://www.youtube.com/watch?v=kXxUOTy2jFo')), 'Request a quote using this sample']
              ]} />
            </li>
          </ul>
          <p>Include the sample and a timestamp in your brief so we can see the editing style you want.</p>
        </EditorialSection>
        <div className="bg-[#121212] px-4 pb-16 text-center">
          <a href="/" className="group inline-flex min-h-[56px] items-center gap-3 rounded-2xl border border-[#39332D] bg-gradient-to-r from-[#24201C] to-[#121212] px-7 py-3.5 text-sm font-bold text-white shadow-lg transition hover:-translate-y-1 hover:border-[#FF8500] hover:shadow-[0_14px_34px_rgba(255,133,0,0.22)] focus:outline-none focus:ring-2 focus:ring-[#FF8500]">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF8500] text-[#121212]"><ArrowRight className="h-4 w-4 rotate-180" /></span>
            Back to Learnify Home
          </a>
        </div>
      </main>
      <footer className="border-t border-[#FF8500]/25 bg-[#121212] py-8 text-center text-xs text-[#A3A3A3]"><p>© {new Date().getFullYear()} Learnify. All Rights Reserved.</p><p className="mt-2">Professional Video Production &amp; Editing Agency</p><AnalyticsPreferences /></footer>
      <PortfolioModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </div>
  );
};




const ServicesPage = () => {
  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (target) target.scrollIntoView({ behavior: 'instant' });
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-[#121212] antialiased">
      <style>{`
        :root { --font-heading: Poppins, sans-serif; --font-body: Inter, sans-serif; }
        html { font-family: var(--font-body); }
        h1,h2,h3,h4 { font-family: var(--font-heading); }
      `}</style>
      <header className="sticky top-0 z-40 border-b border-[#FF8500]/30 bg-[#121212]/95 text-white shadow-lg backdrop-blur-xl">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:min-h-20 sm:px-6 lg:px-8">
          <a href="/" aria-label="Learnify Home — Creative Production" className="inline-flex items-center gap-3 rounded-lg">
            <span className="rounded-xl border border-white/10 bg-white px-3 py-2"><LearnifyLogo variant="light" className="h-7 w-auto sm:h-8" /></span>
            <span className="hidden border-l border-white/15 pl-3 text-[10px] font-semibold uppercase leading-tight tracking-widest text-[#D4D4D4] sm:block">Creative <br/>Production</span>
          </a>
          <nav aria-label="Services page navigation" className="hidden items-center gap-1 rounded-2xl border border-white/10 bg-white/5 p-1.5 lg:flex">
            {[['Home','/'],['About','/about/'],['Services','/services/'],['Portfolio','/portfolio/'],['Pricing','/pricing/'],['Blog','/blog/'], ['Team','/team/'],['Contact','/contact/']].map(([label,href]) => <a key={label} href={href} aria-current={label === 'Services' ? 'page' : undefined} className={`rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-white/10 hover:text-[#FFAA45] ${label === 'Services' ? 'bg-[#FF8500]/15 text-[#FFAA45]' : 'text-[#E5E5E5]'}`}>{label}</a>)}
          </nav>
          <a href="/pricing/#estimate" className="group relative isolate inline-flex min-h-[44px] items-center justify-center gap-2 overflow-hidden rounded-xl border border-[#FFAA45]/80 bg-gradient-to-br from-[#FFB34D] via-[#FF8500] to-[#F57200] px-3 py-1.5 text-left text-[#121212] shadow-[0_4px_20px_rgba(255,133,0,0.3)] transition duration-300 hover:shadow-[0_6px_28px_rgba(255,133,0,0.55)] motion-safe:hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA45]"><span aria-hidden="true" className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:translate-x-full" />
              <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#191919] text-[#FFAA45]"><Calculator className="h-4 w-4" aria-hidden="true" /></span>
              <span className="relative whitespace-nowrap"><span className="block text-sm font-extrabold leading-tight">Get a Quote</span></span>
              <ArrowUpRight aria-hidden="true" className="relative h-4 w-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" /></a>
        </div>
        <MobileNavigation />
      </header>
      <main id="main-content">
        <section id="services" className="relative overflow-hidden bg-[#F7F7F7] py-20 sm:py-28">
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative isolate mx-auto max-w-4xl overflow-hidden px-4 py-5 text-center sm:px-8 sm:py-8">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(255,133,0,0.09),transparent_70%)]" />
              <div className="flex items-center justify-center gap-3">
                <span aria-hidden="true" className="h-px w-8 bg-gradient-to-r from-transparent to-[#FF8500] sm:w-16" />
                <span className="inline-flex items-center gap-2 rounded-full border border-[#FF8500]/35 bg-[#FFF3E5] px-4 py-2 text-[11px] font-extrabold uppercase tracking-widest text-[#9A4500]"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#FF8500] shadow-[0_0_8px_rgba(255,133,0,0.5)]" />What We Offer</span>
                <span aria-hidden="true" className="h-px w-8 bg-gradient-to-l from-transparent to-[#FF8500] sm:w-16" />
              </div>
              <h1 className="mt-5 text-3xl font-extrabold leading-[1.08] tracking-tight text-[#121212] sm:text-5xl lg:text-6xl">
                Professional Video<br className="hidden sm:block" /> <span className="bg-gradient-to-r from-[#994500] via-[#C45A00] to-[#A64B00] bg-clip-text text-transparent">Production Services</span>
              </h1>
              <div aria-hidden="true" className="mx-auto mt-5 flex items-center justify-center gap-1.5"><span className="h-1 w-8 rounded-full bg-[#FF8500]" /><span className="h-1 w-3 rounded-full bg-[#FF8500]/50" /><span className="h-1 w-1 rounded-full bg-[#FF8500]/30" /></div>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#525252] sm:text-base">
                From individual video editing to complete content production, choose the service that fits your creative needs.
              </p>
              <p className="mt-5 flex flex-wrap justify-center gap-x-5 text-sm font-semibold">
                <a href="/portfolio/#documentary-samples" className="inline-flex min-h-[44px] items-center underline underline-offset-4">View Portfolio</a>
                <a href="/pricing/#estimate" className="inline-flex min-h-[44px] items-center underline underline-offset-4">Calculate Pricing</a>
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-[#303030]">
                <span className="rounded-full border border-black/10 bg-white px-3 py-2"><span aria-hidden="true" className="mr-1.5 text-[#A64B00]">01</span>Professional Editing</span>
                <span className="rounded-full border border-[#FF8500]/30 bg-white px-3 py-2"><span aria-hidden="true" className="mr-1.5 text-[#A64B00]">02</span>Complete Production</span>
              </div>
            </div>

            <div className="mt-14 grid items-stretch gap-6 lg:grid-cols-2">
              {SERVICE_PACKAGES.map((pkg) => (
                <article
                  key={pkg.id}
                  className={`group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl bg-white p-6 shadow-lg transition-shadow hover:shadow-xl sm:p-9 ${
                    pkg.highlighted
                      ? 'border-2 border-[#FF8500] shadow-orange-100'
                      : 'border border-[#D4D4D4]'
                  }`}
                >
                  <div>
                    <div aria-hidden="true" className={`absolute inset-x-0 top-0 h-1.5 ${pkg.highlighted ? 'bg-[#FF8500]' : 'bg-[#121212]'}`} />
                    <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#121212] text-[#FF8500] shadow-md"><Film className="h-7 w-7" aria-hidden="true" /></div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-widest text-[#525252]">
                        {pkg.code}
                      </span>
                      {pkg.badge && (
                        <span className="rounded-full bg-[#FF8500] px-3 py-1 text-xs font-bold text-[#121212]">
                          {pkg.badge}
                        </span>
                      )}
                    </div>

                    <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#121212] sm:text-3xl">{pkg.name}</h2>
                    <div className={`mt-5 rounded-2xl p-5 ${pkg.highlighted ? 'bg-[#121212] text-white' : 'bg-[#F5F5F5] text-[#121212]'}`}>
                      <p className="text-xs font-semibold uppercase tracking-widest opacity-80">Starting at</p>
                      <p className="mt-1 flex flex-wrap items-baseline gap-2"><span className={`font-heading text-5xl font-extrabold ${pkg.highlighted ? 'text-[#FF8500]' : 'text-[#A64B00]'}`}>${pkg.rate}</span><span className="text-sm font-semibold">/ minute</span></p>
                      <p className="mt-2 text-xs opacity-80">Based on final video duration</p>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#404040]">{pkg.idealFor}</p>

                    {/* Client Provides Box */}
                    <div className="mt-6 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#121212]">
                        Client Provides:
                      </p>
                      <ul className="mt-2.5 flex flex-wrap gap-2">
                        {pkg.clientProvides.map((item) => (
                          <li
                            key={item}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4D4D4] bg-white px-3 py-1.5 text-xs font-semibold text-[#242424]"
                          >
                            <FileText className="h-3.5 w-3.5 text-[#D96B00]" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Learnify Delivers List */}
                    <div className="mt-6">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#121212]">
                        Learnify Delivers:
                      </p>
                      <ul className="mt-4 grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                        {pkg.deliverables.map((item) => (
                          <li key={item} id={({ 'Engaging Scriptwriting':'scriptwriting', 'AI-Generated Voice-over':'voice-over', 'Background Music and Sound Effects':'sound-design' })[item]} className="scroll-mt-36 flex items-start gap-2.5 rounded-lg bg-[#FAFAFA] p-2.5 text-sm leading-relaxed text-[#303030]">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#A64B00]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Package CTA Actions */}
                  <div className="mt-8 flex flex-col gap-2.5 border-t border-[#E5E5E5] pt-6 xl:flex-row">
                    <a
                      href={pkg.id === 'editing' ? '/pricing/?service=editing#estimate' : '/pricing/#estimate'}
                      className={`group inline-flex min-h-[54px] flex-1 items-center justify-center gap-2 rounded-2xl border border-[#FF8500]/40 px-4 py-3 text-sm font-bold shadow-lg transition-all duration-300 motion-safe:hover:-translate-y-1 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#FF8500] ${
                        pkg.highlighted
                          ? 'bg-gradient-to-r from-[#FF8500] to-[#FFB347] text-[#121212] hover:shadow-orange-300/60'
                          : 'bg-gradient-to-br from-[#303030] to-[#121212] text-white hover:shadow-orange-300/40'
                      }`}
                    >
                      {pkg.highlighted ? <Sparkles className="h-4 w-4 shrink-0"/> : <Film className="h-4 w-4 shrink-0 text-[#FF8500]"/>}
                      <span>{pkg.ctaText}</span>
                      <ArrowRight className="h-4 w-4 shrink-0 transition-transform motion-safe:group-hover:translate-x-1" />
                    </a>

                    <a
                      href={buildWhatsAppLink(
                        `Hello Learnify! I am interested in ${pkg.name} (${pkg.priceLabel}). Please let me know how we can get started.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-emerald-200 bg-gradient-to-br from-white to-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800 shadow-sm transition-all duration-300 motion-safe:hover:-translate-y-1 hover:border-emerald-500 hover:shadow-md focus-visible:ring-2 focus-visible:ring-emerald-600"
                    >
                      <MessageSquare className="h-4 w-4 shrink-0 text-emerald-600"/>
                      WhatsApp Inquiry
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 transition-transform motion-safe:group-hover:-translate-y-0.5" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="bg-[#F7F7F7] px-4 pb-12" aria-labelledby="service-types">
          <div className="mx-auto max-w-4xl">
            <h2 id="service-types" className="font-heading text-2xl font-bold">YouTube editing and production guides</h2>
            <EditorialLinks links={[
              ['/blog/affordable-youtube-video-editing/', 'Affordable YouTube Video Editing'],
              ['/blog/30-minute-documentary-editing/', 'How to Edit a 30-Minute Documentary'],
              ['/blog/faceless-youtube-production-team/', 'Building a Faceless YouTube Channel'],
              ['/blog/editing-vs-complete-production/', 'Editing Only or Complete Production?'],
              ['/blog/outsource-youtube-editing-style/', 'Outsourcing Without Losing Your Style'],
            ]} />
            <div className="mt-7">
              <h3 className="font-heading text-lg font-bold">Prepare your production brief</h3>
              <GuideLinks />
            </div>
            <div id="motion-graphics" className="mt-7 scroll-mt-28">
              <h3 className="font-heading text-lg font-bold">Motion graphics and animation</h3>
              <p className="mt-2 text-[#525252]">For animated titles, timelines, diagrams or lower thirds, send your brand assets, the text or data to show and an example of the motion you want. We discuss the required graphics when confirming the production scope.</p>
              <EditorialLinks links={[['/blog/youtube-motion-graphics-data/', 'Motion Graphics for YouTube Data Stories'], ['/pricing/', 'Estimate your project cost']]} />
            </div>
            <details className="col-span-full border-t border-neutral-200 pt-5">
              <summary className="cursor-pointer py-2 font-semibold text-[#994500] hover:underline">View all editing and production services</summary>
              <ServiceLinks />
            </details>
          </div>
        </section>
        <div className="bg-[#F7F7F7] px-4 pb-16 text-center">
          <a href="/" className="group inline-flex min-h-[56px] items-center gap-3 rounded-2xl border border-[#39332D] bg-gradient-to-r from-[#24201C] to-[#121212] px-7 py-3.5 text-sm font-bold text-white shadow-lg transition hover:-translate-y-1 hover:border-[#FF8500] hover:shadow-[0_14px_34px_rgba(255,133,0,0.22)] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF8500] text-[#121212]"><ArrowRight className="h-4 w-4 rotate-180" /></span>Back to Learnify Home</a>
        </div>
      </main>
      <footer className="border-t border-[#FF8500]/25 bg-[#121212] py-8 text-center text-xs text-[#A3A3A3]"><p>© {new Date().getFullYear()} Learnify. All Rights Reserved.</p><p className="mt-2">Professional Video Production &amp; Editing Agency</p><AnalyticsPreferences /></footer>
    </div>
  );
};


const TeamPage = () => {
  const [teamId, setTeamId] = useState(null);
  const [idSide, setIdSide] = useState(1);
  const TEAM_ID_FILES = {"SA":"Shiam.pdf","MY":"younos.pdf","MM":"Maruf.pdf","AH":"Abir.pdf","ME":"emran.pdf"};
  const openTeamId = person => {
    setTeamId(person);
    setIdSide(1);
    document.getElementById('team-id-dialog')?.showModal();
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-[#121212] antialiased">
      <style>{`
        :root { --font-heading: Poppins, sans-serif; --font-body: Inter, sans-serif; }
        html { font-family: var(--font-body); }
        h1,h2,h3,h4 { font-family: var(--font-heading); }
      `}</style>
      <header className="sticky top-0 z-40 border-b border-[#FF8500]/30 bg-[#121212]/95 text-white shadow-lg backdrop-blur-xl">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:min-h-20 sm:px-6 lg:px-8">
          <a href="/" aria-label="Learnify Home — Creative Production" className="inline-flex items-center gap-3 rounded-lg">
            <span className="rounded-xl border border-white/10 bg-white px-3 py-2"><LearnifyLogo variant="light" className="h-7 w-auto sm:h-8" /></span>
            <span className="hidden border-l border-white/15 pl-3 text-[10px] font-semibold uppercase leading-tight tracking-widest text-[#D4D4D4] sm:block">Creative <br/>Production</span>
          </a>
          <nav aria-label="Team page navigation" className="hidden items-center gap-1 rounded-2xl border border-white/10 bg-white/5 p-1.5 lg:flex">
            {[['Home','/'],['About','/about/'],['Services','/services/'],['Portfolio','/portfolio/'],['Pricing','/pricing/'],['Blog','/blog/'], ['Team','/team/'],['Contact','/contact/']].map(([label,href]) => <a key={label} href={href} aria-current={label === 'Team' ? 'page' : undefined} className={`rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-white/10 hover:text-[#FFAA45] ${label === 'Team' ? 'bg-[#FF8500]/15 text-[#FFAA45]' : 'text-[#E5E5E5]'}`}>{label}</a>)}
          </nav>
          <a href="/pricing/#estimate" className="group relative isolate inline-flex min-h-[44px] items-center justify-center gap-2 overflow-hidden rounded-xl border border-[#FFAA45]/80 bg-gradient-to-br from-[#FFB34D] via-[#FF8500] to-[#F57200] px-3 py-1.5 text-left text-[#121212] shadow-[0_4px_20px_rgba(255,133,0,0.3)] transition duration-300 hover:shadow-[0_6px_28px_rgba(255,133,0,0.55)] motion-safe:hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA45]"><span aria-hidden="true" className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:translate-x-full" />
              <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#191919] text-[#FFAA45]"><Calculator className="h-4 w-4" aria-hidden="true" /></span>
              <span className="relative whitespace-nowrap"><span className="block text-sm font-extrabold leading-tight">Get a Quote</span></span>
              <ArrowUpRight aria-hidden="true" className="relative h-4 w-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" /></a>
        </div>
        <MobileNavigation />
      </header>
      <main id="main-content">
        <div className="bg-[#121212] px-4 py-12 text-center text-white sm:py-16">
          <span className="inline-flex rounded-full border border-[#FF8500]/30 bg-[#FF8500]/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#FF8500]">Meet the People Behind Learnify</span>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-6xl">Our Creative <span className="text-[#FF8500]">Team</span></h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#D4D4D4] sm:text-base">Get to know the five-member team behind Learnify's video editing and production services.</p>
        </div>
        <section id="team" className="bg-[#F7F7F7] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#A64B00]">
                Our Creative Team
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#121212] sm:text-5xl">
                Meet the People Behind <span className="text-[#A64B00]">Learnify</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#525252] sm:text-base">
                A dedicated five-member creative team working together to bring your ideas to
                life.
              </p>
            </div>

            {/* Founder Featured Card */}
            {TEAM_MEMBERS.filter((m) => m.isFounder).map((founder) => (
              <article key={founder.name} className="relative isolate mx-auto mt-12 overflow-hidden rounded-[2rem] border border-[#FF8500]/50 bg-gradient-to-br from-[#302013] via-[#191919] to-[#101010] p-6 text-white shadow-xl sm:p-9">
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FFAA45] to-transparent" />
                <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border border-[#FF8500]/15 bg-[#FF8500]/5" />
                <div className="relative grid items-center gap-7 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-10">
                  <div className="mx-auto w-full max-w-[300px]">
                    <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-[#FF8500]/50 bg-[#242424] text-3xl font-extrabold text-[#FF8500] shadow-[0_0_30px_rgba(255,133,0,0.12)]">
                      <span>{founder.initials}</span><img src={founder.photo} alt={founder.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[43%_35%]" onError={e => { e.currentTarget.style.display = 'none'; }} />
                    </div>
                    <div className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#FFAA45]"><Users className="h-4 w-4" aria-hidden="true" /> Learnify Leadership</div>
                  </div>
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#FF8500]/40 bg-[#FF8500]/10 px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#FFAA45]"><Award className="h-4 w-4" aria-hidden="true" /> {founder.role}</span>
                    <h3 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">{founder.name}</h3>
                    <p className="mt-2 text-sm font-semibold text-[#FFAA45]">{founder.experience}</p>
                    <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#D4D4D4]">Leading creative direction, quality control, and international client production workflows at Learnify.</p>
                    <div className="mt-5 grid gap-2 sm:grid-cols-3">{[[Sparkles,'Creative Direction'],[ShieldCheck,'Quality Control'],[Users,'Team Leadership']].map(([Icon,label]) => <div key={label} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-3"><Icon className="h-4 w-4 shrink-0 text-[#FFAA45]" aria-hidden="true" /><span className="text-xs font-semibold">{label}</span></div>)}</div>
                    <button type="button" onClick={() => openTeamId(founder)} className="group relative mt-6 flex min-h-[56px] w-full items-center gap-3 overflow-hidden rounded-xl border border-[#FF8500]/70 bg-gradient-to-r from-[#FFB347] to-[#FF8500] p-3 text-left text-[#121212] shadow-[0_0_20px_rgba(255,133,0,0.2)] transition hover:shadow-[0_0_28px_rgba(255,133,0,0.4)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFAA45] sm:w-auto sm:min-w-[260px]"><span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:translate-x-[400%]" /><span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#181818] text-[#FFAA45]"><FileText className="h-5 w-5" aria-hidden="true" /></span><span className="relative flex-1"><span className="block text-[10px] font-bold uppercase tracking-wider">Founder Credentials</span><span className="block text-sm font-extrabold">View Company ID Card</span></span><ArrowUpRight className="relative h-4 w-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" aria-hidden="true" /></button>
                  </div>
                </div>
              </article>
            ))}

            {/* Remaining 4 Team Members Grid */}
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {TEAM_MEMBERS.filter((m) => !m.isFounder).map((member) => (
                <div
                  key={member.name}
                role="button" tabIndex={0} aria-label={`${member.initials} ${member.name} ${member.role} View Company ID Card`} onClick={() => openTeamId(member)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openTeamId(member); } }}
                  className="group cursor-pointer focus-visible:ring-2 focus-visible:ring-orange-500 flex min-w-0 flex-col items-center overflow-hidden rounded-3xl border border-[#E5E5E5] bg-white p-3 text-center shadow-sm transition duration-300 motion-safe:hover:-translate-y-1 hover:border-[#FF8500] hover:shadow-xl"
                >
                  <div
                    className="relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-2xl bg-[#E5E5E5] font-heading text-lg font-bold text-[#121212]"
                  >
                    <span>{member.initials}</span>{' '}<img src={member.photo} alt={member.name} loading="lazy" className="absolute inset-0 h-full w-full rounded-2xl object-cover object-center transition duration-500 motion-safe:group-hover:scale-105" onError={e => { e.currentTarget.style.display = 'none'; }} />
                  </div>
                  <h3 className="mt-5 px-2 text-lg font-extrabold text-[#121212]">{member.name}</h3>{' '}
                  <p className="mt-2 rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-[#A64B00]">{member.role}</p>{' '}<span className="mb-2 mt-5 w-full rounded-xl border border-[#E5E5E5] px-2 py-3 text-xs font-bold text-[#121212] transition group-hover:border-[#FF8500] group-hover:bg-[#121212] group-hover:text-white">View Company ID Card</span>
                </div>
              ))}
            </div>
          </div>
        <dialog id="team-id-dialog" aria-labelledby="team-id-title" className="fixed inset-0 m-auto max-h-[92dvh] w-[94vw] max-w-xl overflow-y-auto rounded-2xl border border-[#333] bg-[#121212] p-4 text-white shadow-2xl backdrop:bg-black/80 sm:p-6" onClose={() => setTeamId(null)} onClick={e => { if(e.target === e.currentTarget) e.currentTarget.close(); }}>
<div className="flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-[#FF8500]">Learnify · Company ID</p><h2 id="team-id-title" className="mt-1 text-lg font-bold sm:text-xl">{teamId?.name}</h2><p className="text-sm text-gray-300">{teamId?.role}</p></div><button type="button" autoFocus aria-label="Close ID card" onClick={() => document.getElementById('team-id-dialog').close()} className="rounded-full border border-white/30 p-3 hover:bg-white/10"><X className="h-5 w-5" /></button></div>
{teamId && <><div className="my-4 grid grid-cols-2 gap-1 rounded-xl bg-[#252525] p-1" role="group" aria-label="ID card side">{[1,2].map(side => <button key={side} type="button" aria-pressed={idSide === side} onClick={() => setIdSide(side)} className={'rounded-lg px-3 py-2.5 text-sm font-bold transition ' + (idSide === side ? 'bg-[#FF8500] text-black' : 'text-gray-300 hover:bg-white/10')}>{side === 1 ? 'Front Side' : 'Back Side'}</button>)}</div>
<div className="flex justify-center rounded-xl bg-[#202020] p-3 sm:p-5"><img key={teamId.initials + idSide} src={import.meta.env.BASE_URL + 'team/ids/' + TEAM_ID_FILES[teamId.initials].replace(/\.pdf$/i, '') + '-' + idSide + '.png'} alt={teamId.name + (idSide === 1 ? ' ID card front' : ' ID card back')} className="block max-h-[58dvh] max-w-full rounded-lg object-contain shadow-xl" /></div><p className="mt-3 text-center text-xs text-gray-400">Side {idSide} of 2 · Company identification</p></>}
</dialog></section>
        <div className="bg-[#F7F7F7] px-4 pb-16 text-center">
          <a href="/" className="group inline-flex min-h-[56px] items-center gap-3 rounded-2xl border border-[#39332D] bg-gradient-to-r from-[#24201C] to-[#121212] px-7 py-3.5 text-sm font-bold text-white shadow-lg transition hover:-translate-y-1 hover:border-[#FF8500] hover:shadow-[0_14px_34px_rgba(255,133,0,0.22)] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF8500] text-[#121212]"><ArrowRight className="h-4 w-4 rotate-180" /></span>Back to Learnify Home</a>
        </div>
        <EditorialSection heading="How the editing team handles your brief" links={[
          ['/about/', 'About Learnify and the founder'],
          ['/portfolio/#documentary-samples', 'Watch examples of our editing'],
          ['/youtube-video-editing-brief/', 'Prepare a brief for the team'],
        ]}>
          <p>Founder Md Shiam Ahmed works with senior and video editors across Learnify’s editing and production projects. Before editing, share the audience, target length and reference episode so the team can use the same notes throughout the cut and review.</p>
          <p>When reviewing a draft, send consolidated feedback with timestamps. For a recurring series, list any graphic, font or narration choices that should stay consistent from episode to episode.</p>
        </EditorialSection>
      </main>
      <footer className="border-t border-[#FF8500]/25 bg-[#121212] py-8 text-center text-xs text-[#A3A3A3]"><p>© {new Date().getFullYear()} Learnify. All Rights Reserved.</p><p className="mt-2">Professional Video Production &amp; Editing Agency</p><AnalyticsPreferences /></footer>
    </div>
  );
};


const InquiryPage = ({
  formData,
  formErrors,
  formFeedback,
  handleFormChange,
  handleQuoteSubmit,
  isOpeningChannel,
  handleEmailFallback,
  defaultWhatsAppHref
}) => {
  useEffect(() => {
    if (window.location.hash === '#quote-request') {
      document.getElementById('quote-request')?.scrollIntoView({ behavior: 'instant' });
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#F7F7F7] text-[#121212] antialiased">
      <style>{`
        :root { --font-heading: Poppins, sans-serif; --font-body: Inter, sans-serif; }
        html { font-family: var(--font-body); }
        h1,h2,h3,h4 { font-family: var(--font-heading); }
      `}</style>
      <header className="sticky top-0 z-40 border-b border-[#FF8500]/30 bg-[#121212]/95 text-white shadow-lg backdrop-blur-xl">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:min-h-20 sm:px-6 lg:px-8">
          <a href="/" aria-label="Learnify Home — Creative Production" className="inline-flex items-center gap-3 rounded-lg">
            <span className="rounded-xl border border-white/10 bg-white px-3 py-2"><LearnifyLogo variant="light" className="h-7 w-auto sm:h-8" /></span>
            <span className="hidden border-l border-white/15 pl-3 text-[10px] font-semibold uppercase leading-tight tracking-widest text-[#D4D4D4] sm:block">Creative <br/>Production</span>
          </a>
          <nav aria-label="Project inquiry navigation" className="hidden items-center gap-1 rounded-2xl border border-white/10 bg-white/5 p-1.5 lg:flex">
            {[['Home','/'],['About','/about/'],['Services','/services/'],['Portfolio','/portfolio/'],['Pricing','/pricing/'],['Blog','/blog/'], ['Team','/team/'],['Contact','/contact/']].map(([label,href]) => <a key={label} href={href} aria-current={label === 'Contact' ? 'page' : undefined} className={`rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-white/10 hover:text-[#FFAA45] ${label === 'Contact' ? 'bg-[#FF8500]/15 text-[#FFAA45]' : 'text-[#E5E5E5]'}`}>{label}</a>)}
          </nav>
          <a href={defaultWhatsAppHref} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#FF8500] px-4 py-2.5 text-sm font-bold text-[#121212] transition hover:bg-[#ff9624]">WhatsApp Us <ExternalLink className="h-4 w-4" /></a>
        </div>
        <MobileNavigation />
      </header>
      <main id="main-content">
        <div className="bg-[#121212] px-4 py-12 text-center text-white sm:py-16">
          <span className="inline-flex rounded-full border border-[#FF8500]/30 bg-[#FF8500]/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#FF8500]">Start a Conversation</span>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-6xl">Request a Video Editing <span className="text-[#FF8500]">Quote</span></h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#D4D4D4] sm:text-base">Request editing or complete YouTube production. Share your target runtime, project format and delivery date so we can quote the scope.</p>
          <div className="mt-4"><QuoteTrustLinks /></div>
        </div>
        <section id="contact" className="relative overflow-hidden bg-gradient-to-br from-[#F7F7F7] via-white to-[#FFF3E5] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
              {/* Left Column: Direct Business Contact Details */}
              <div className="rounded-3xl border border-[#303030] bg-[#121212] p-6 shadow-xl sm:p-9 lg:col-span-5">
                <span className="inline-flex rounded-full border border-[#FF8500]/40 bg-[#FF8500]/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#FF8500]">
                  Start a Conversation
                </span>
                <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                  Let&apos;s Create Something <span className="text-[#FF8500]">Great Together</span>
                </h2>
                <p className="mt-5 text-sm leading-relaxed text-[#D4D4D4] sm:text-base">
                  Have a video project in mind? Tell us what you need, and let&apos;s discuss how
                  Learnify can help bring your ideas to life.
                </p>

                <div className="mt-8 space-y-4">
                  <div className="flex items-start gap-3.5 rounded-2xl border border-[#363636] bg-[#202020] p-4 transition hover:border-[#FF8500]/60">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF8500]/10 text-[#D96B00]">
                      <Users className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#BDBDBD]">
                        Founder
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-white">
                        {SITE_CONFIG.founderName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 rounded-2xl border border-[#363636] bg-[#202020] p-4 transition hover:border-[#FF8500]/60">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF8500]/10 text-[#D96B00]">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#BDBDBD]">
                        Email
                      </p>
                      <a
                        href={`mailto:${SITE_CONFIG.email}`}
                        className="mt-0.5 block break-all text-sm font-bold text-white hover:text-[#D96B00]"
                      >
                        {SITE_CONFIG.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 rounded-2xl border border-[#363636] bg-[#202020] p-4 transition hover:border-[#FF8500]/60">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF8500]/10 text-[#D96B00]">
                      <MessageSquare className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#BDBDBD]">
                        WhatsApp
                      </p>
                      <a
                        href={defaultWhatsAppHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 block text-sm font-bold text-white hover:text-[#D96B00]"
                      >
                        {SITE_CONFIG.whatsappDisplay}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 rounded-2xl border border-[#363636] bg-[#202020] p-4 transition hover:border-[#FF8500]/60">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF8500]/10 text-[#D96B00]">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#BDBDBD]">
                        Location
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-white">
                        {SITE_CONFIG.locationFull}
                      </p>
                      <OfficeLinks />
                    </div>
                  </div>
                </div>

                {/* Direct Chat on WhatsApp Secondary CTA */}
                <div className="mt-6">
                  <a
                    href={defaultWhatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative flex min-h-[58px] items-center gap-3 overflow-hidden rounded-xl border px-3 py-2.5 text-left transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D96B00] motion-safe:hover:-translate-y-0.5 w-full border-[#FF8500]/70 bg-gradient-to-r from-[#33200d] to-[#191919] text-white shadow-[0_0_20px_rgba(255,133,0,0.16)] hover:shadow-[0_0_26px_rgba(255,133,0,0.32)]"
                  >
                    <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:translate-x-[400%]" /><span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FF8500] text-black"><MessageSquare className="h-5 w-5" /></span><span className="relative min-w-0"><span className="block text-[10px] font-bold tracking-wider text-[#FFAA45]">DIRECT COMMUNICATION</span><span className="block text-sm font-bold">Chat on WhatsApp</span></span><ArrowUpRight aria-hidden="true" className="relative ml-auto h-4 w-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
                  </a>
                </div>
              </div>

              {/* Right Column: Validated Quote Request Form */}
              <div className="order-first lg:order-none lg:col-span-7">
                <form
                  id="quote-request"
                  aria-labelledby="quote-heading"
                  aria-busy={isOpeningChannel}
                  onSubmit={handleQuoteSubmit}
                  noValidate
                  className="scroll-mt-32 rounded-3xl border border-[#E5E5E5] border-t-4 border-t-[#FF8500] bg-white p-5 shadow-xl sm:p-9"
                >
                  <QuoteHoneypot />
                  <div className="mb-4 flex items-center gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF0DD] text-[#B85A00]"><Mail className="h-5 w-5" /></span><div><p className="text-xs font-bold uppercase tracking-widest text-[#B85A00]">Project inquiry</p><h3 id="quote-heading" className="text-2xl font-extrabold tracking-tight text-[#121212]">Quote Request Form</h3></div></div>
                  <p className="mt-1 text-xs text-[#525252] sm:text-sm">
                    Complete the project details below and submit your quote request directly to Learnify. Our team will respond by email.
                  </p>

                  {formFeedback && (
                    <div
                      id="quote-feedback"
                      role="status"
                      tabIndex={-1}
                      className={`mt-5 scroll-mt-32 flex items-start gap-2.5 rounded-xl border p-4 text-xs sm:text-sm ${
                        formFeedback.type === 'error'
                          ? 'border-red-300 bg-red-50 text-red-900'
                          : formFeedback.type === 'success'
                            ? 'border-green-300 bg-green-50 text-green-900'
                            : 'border-amber-300 bg-amber-50 text-amber-950'
                      }`}
                    >
                      {formFeedback.type === 'success' ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
                      <span>{formFeedback.text}</span>
                    </div>
                  )}

                  <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {/* Full Name */}
                    <div>
                      <label
                        htmlFor="quote-fullName"
                        className="block text-xs font-bold uppercase tracking-wider text-[#242424]"
                      >
                        Full Name <span className="text-[#D96B00]">*</span>
                      </label>
                      <input
                        id="quote-fullName"
                        autoComplete="name"
                        maxLength={100}
                        type="text"
                        required
                        value={formData.fullName}
                        onChange={(e) => handleFormChange('fullName', e.target.value)}
                        aria-invalid={Boolean(formErrors.fullName)}
                        aria-describedby={formErrors.fullName ? "quote-error-fullName" : undefined}
                        placeholder="Your full name"
                        className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#D4D4D4] bg-[#FAFAFA] px-4 py-2.5 text-base sm:text-sm text-[#121212] focus:border-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"
                      />
                      {formErrors.fullName && (
                        <p id="quote-error-fullName" className="mt-1 text-xs font-medium text-red-600" role="alert">
                          {formErrors.fullName}
                        </p>
                      )}
                    </div>

                    {/* Email Address */}
                    <div>
                      <label
                        htmlFor="quote-email"
                        className="block text-xs font-bold uppercase tracking-wider text-[#242424]"
                      >
                        Email Address <span className="text-[#D96B00]">*</span>
                      </label>
                      <input
                        id="quote-email"
                        autoComplete="email"
                        maxLength={254}
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => handleFormChange('email', e.target.value)}
                        aria-invalid={Boolean(formErrors.email)}
                        aria-describedby={formErrors.email ? "quote-error-email" : undefined}
                        placeholder="you@example.com"
                        className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#D4D4D4] bg-[#FAFAFA] px-4 py-2.5 text-base sm:text-sm text-[#121212] focus:border-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"
                      />
                      {formErrors.email && (
                        <p id="quote-error-email" className="mt-1 text-xs font-medium text-red-600" role="alert">
                          {formErrors.email}
                        </p>
                      )}
                    </div>

                    {/* Company or YouTube Channel Name */}
                    <div>
                      <label
                        htmlFor="quote-channelName"
                        className="block text-xs font-bold uppercase tracking-wider text-[#242424]"
                      >
                        Company or YouTube Channel Name <span className="text-[#D96B00]">*</span>
                      </label>
                      <input
                        id="quote-channelName"
                        maxLength={150}
                        type="text"
                        required
                        value={formData.channelName}
                        onChange={(e) => handleFormChange('channelName', e.target.value)}
                        aria-invalid={Boolean(formErrors.channelName)}
                        aria-describedby={formErrors.channelName ? "quote-error-channelName" : undefined}
                        placeholder="Channel or brand name"
                        className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#D4D4D4] bg-[#FAFAFA] px-4 py-2.5 text-base sm:text-sm text-[#121212] focus:border-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"
                      />
                      {formErrors.channelName && (
                        <p id="quote-error-channelName" className="mt-1 text-xs font-medium text-red-600" role="alert">
                          {formErrors.channelName}
                        </p>
                      )}
                    </div>

                    {/* Channel or Website URL */}
                    <div>
                      <label
                        htmlFor="quote-channelUrl"
                        className="block text-xs font-bold uppercase tracking-wider text-[#242424]"
                      >
                        Channel or Website URL (optional)
                      </label>
                      <input
                        id="quote-channelUrl"
                        aria-invalid={Boolean(formErrors.channelUrl)}
                        aria-describedby={formErrors.channelUrl ? "quote-error-channelUrl" : undefined}
                        maxLength={500}
                        type="url"
                        value={formData.channelUrl}
                        onChange={(e) => handleFormChange('channelUrl', e.target.value)}
                        placeholder="https://youtube.com/@yourchannel"
                        className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#D4D4D4] bg-[#FAFAFA] px-4 py-2.5 text-base sm:text-sm text-[#121212] focus:border-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"
                      />
                      {formErrors.channelUrl && <p id="quote-error-channelUrl" className="mt-1 text-xs font-medium text-red-600">{formErrors.channelUrl}</p>}
                    </div>

                    {/* Service Package */}
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="quote-servicePackage"
                        className="block text-xs font-bold uppercase tracking-wider text-[#242424]"
                      >
                        Service Package <span className="text-[#D96B00]">*</span>
                      </label>
                      <select
                        id="quote-servicePackage"
                        value={formData.servicePackage}
                        onChange={(e) => handleFormChange('servicePackage', e.target.value)}
                        className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#D4D4D4] bg-[#FAFAFA] px-4 py-2.5 text-base sm:text-sm font-medium text-[#121212] focus:border-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"
                      >
                        <option value="Professional Video Editing">
                          Professional Video Editing (Starting at $1/minute)
                        </option>
                        <option value="Complete Video Production">
                          Complete Video Production (Starting at $2/minute)
                        </option>
                      </select>
                    </div>

                    {/* Estimated Video Duration */}
                    <div>
                      <label
                        htmlFor="quote-duration"
                        className="block text-xs font-bold uppercase tracking-wider text-[#242424]"
                      >
                        Estimated Video Duration (Minutes) <span className="text-[#D96B00]">*</span>
                      </label>
                      <input
                        id="quote-duration"
                        inputMode="decimal"
                        max="600"
                        type="number"
                        min="0.5"
                        step="0.01"
                        required
                        value={formData.duration}
                        onChange={(e) => handleFormChange('duration', e.target.value)}
                        aria-invalid={Boolean(formErrors.duration)}
                        aria-describedby={formErrors.duration ? "quote-error-duration" : undefined}
                        className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#D4D4D4] bg-[#FAFAFA] px-4 py-2.5 text-base sm:text-sm text-[#121212] focus:border-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"
                      />
                      {formErrors.duration && (
                        <p id="quote-error-duration" className="mt-1 text-xs font-medium text-red-600" role="alert">
                          {formErrors.duration}
                        </p>
                      )}
                    </div>

                    {/* Number of Videos */}
                    <div>
                      <label
                        htmlFor="quote-numberOfVideos"
                        className="block text-xs font-bold uppercase tracking-wider text-[#242424]"
                      >
                        Number of Videos <span className="text-[#D96B00]">*</span>
                      </label>
                      <input
                        id="quote-numberOfVideos"
                        inputMode="numeric"
                        max="100"
                        type="number"
                        min="1"
                        step="1"
                        required
                        value={formData.numberOfVideos}
                        onChange={(e) => handleFormChange('numberOfVideos', e.target.value)}
                        aria-invalid={Boolean(formErrors.numberOfVideos)}
                        aria-describedby={formErrors.numberOfVideos ? "quote-error-numberOfVideos" : undefined}
                        className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#D4D4D4] bg-[#FAFAFA] px-4 py-2.5 text-base sm:text-sm text-[#121212] focus:border-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"
                      />
                      {formErrors.numberOfVideos && (
                        <p id="quote-error-numberOfVideos" className="mt-1 text-xs font-medium text-red-600" role="alert">
                          {formErrors.numberOfVideos}
                        </p>
                      )}
                    </div>

                    {/* Preferred Delivery Date (Optional) */}
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="quote-deliveryDate"
                        className="block text-xs font-bold uppercase tracking-wider text-[#242424]"
                      >
                        Preferred Delivery Date (Optional)
                      </label>
                      <input
                        id="quote-deliveryDate"
                        min={localToday()}
                        aria-invalid={Boolean(formErrors.preferredDeliveryDate)}
                        aria-describedby={formErrors.preferredDeliveryDate ? "quote-error-preferredDeliveryDate" : undefined}
                        type="date"
                        value={formData.preferredDeliveryDate}
                        onChange={(e) => handleFormChange('preferredDeliveryDate', e.target.value)}
                        className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#D4D4D4] bg-[#FAFAFA] px-4 py-2.5 text-base sm:text-sm text-[#121212] focus:border-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"
                      />
                    </div>

                    {formErrors.preferredDeliveryDate && <p id="quote-error-preferredDeliveryDate" role="alert" className="text-xs text-red-600">{formErrors.preferredDeliveryDate}</p>}
                    {/* Project Description */}
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="quote-projectDescription"
                        className="block text-xs font-bold uppercase tracking-wider text-[#242424]"
                      >
                        Project Description <span className="text-[#D96B00]">*</span>
                      </label>
                      <textarea
                        id="quote-projectDescription"
                        maxLength={3000}
                        rows={4}
                        required
                        value={formData.projectDescription}
                        onChange={(e) => handleFormChange('projectDescription', e.target.value)}
                        aria-invalid={Boolean(formErrors.projectDescription)}
                        aria-describedby={formErrors.projectDescription ? "quote-error-projectDescription" : undefined}
                        placeholder="Example: 15-minute history documentary, script and narration ready. Reference episode and target delivery date included."
                        className="mt-1.5 w-full rounded-xl border border-[#D4D4D4] bg-[#FAFAFA] px-4 py-2.5 text-base sm:text-sm text-[#121212] focus:border-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"
                      />
                      {formErrors.projectDescription && (
                        <p id="quote-error-projectDescription" className="mt-1 text-xs font-medium text-red-600" role="alert">
                          {formErrors.projectDescription}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Privacy Notice */}
                  <p className="mt-4 text-xs leading-relaxed text-[#525252]">
                    Privacy Notice: Your project details are formatted directly on your device to
                    send your inquiry securely through Formspree. We respect your
                    channel confidentiality. Formspree, WhatsApp and email providers process messages under their own privacy policies.
                  </p>

                  {/* Submit & Mailto Alternative Buttons */}
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <button
                      type="submit"
                      disabled={isOpeningChannel}
                      className="group relative flex min-h-[58px] items-center gap-3 overflow-hidden rounded-xl border px-3 py-2.5 text-left transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D96B00] motion-safe:hover:-translate-y-0.5 flex-1 border-[#FFB347] bg-gradient-to-br from-[#FFB347] to-[#FF8500] text-[#121212] shadow-[0_6px_20px_rgba(255,133,0,0.22)] enabled:hover:shadow-[0_8px_28px_rgba(255,133,0,0.4)] disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
                    >
                      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:translate-x-[400%]" /><span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#171717] text-[#FFAA45]"><Send className="h-5 w-5" /></span><span className="relative min-w-0"><span className="block text-[10px] font-bold tracking-wider ">PROJECT INQUIRY</span><span className="block text-sm font-bold">{isOpeningChannel ? 'Submitting…' : 'Submit Quote Request'}</span></span><ArrowUpRight aria-hidden="true" className="relative ml-auto h-4 w-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
                    </button>

                    <button
                      type="button"
                      onClick={handleEmailFallback}
                      className="group relative flex min-h-[58px] items-center gap-3 overflow-hidden rounded-xl border px-3 py-2.5 text-left transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D96B00] motion-safe:hover:-translate-y-0.5 border-[#FF8500]/70 bg-gradient-to-r from-[#33200d] to-[#191919] text-white shadow-sm hover:shadow-[0_6px_20px_rgba(255,133,0,0.22)]"
                    >
                      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:translate-x-[400%]" /><span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FF8500] text-black"><Mail className="h-5 w-5" /></span><span className="relative min-w-0"><span className="block text-[10px] font-bold tracking-wider text-[#FFAA45]">EMAIL ALTERNATIVE</span><span className="block text-sm font-bold">Open Email Draft</span></span><ArrowUpRight aria-hidden="true" className="relative ml-auto h-4 w-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>
        <div className="bg-[#F7F7F7] px-4 pb-16 text-center">
          <a href="/" className="group inline-flex min-h-[56px] items-center gap-3 rounded-2xl border border-[#39332D] bg-gradient-to-r from-[#24201C] to-[#121212] px-7 py-3.5 text-sm font-bold text-white shadow-lg transition hover:-translate-y-1 hover:border-[#FF8500] hover:shadow-[0_14px_34px_rgba(255,133,0,0.22)] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF8500] text-[#121212]"><ArrowRight className="h-4 w-4 rotate-180" /></span>Back to Learnify Home</a>
        </div>
        <EditorialSection heading="What to include in your quote request" links={[
          ['/services/', 'Compare editing and production packages'],
          ['/pricing/', 'Calculate a starting estimate'],
        ]}>
          <p>Include the topic, finished runtime, number of videos and target delivery date. Add a reference link and explain what you like about it. If you already have a script and narration, say they are ready. For a series, include your upload schedule.</p>
          <p>If you share a file or folder link, check that it can be viewed and include only the materials the team needs for the project.</p>
          <GuideLinks />
        </EditorialSection>
      </main>
      <footer className="border-t border-[#FF8500]/25 bg-[#121212] py-8 text-center text-xs text-[#A3A3A3]"><p>© {new Date().getFullYear()} Learnify. All Rights Reserved.</p><p className="mt-2">Professional Video Production &amp; Editing Agency</p><AnalyticsPreferences /></footer>
    </div>
  );
};


const AboutPage = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);
  const nav = [['Home','/'],['About','/about/'],['Services','/services/'],['Portfolio','/portfolio/'],['Pricing','/pricing/'],['Blog','/blog/'], ['Team','/team/'],['Contact','/contact/']];
  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-[#121212] antialiased">
      <header className="sticky top-0 z-40 border-b border-[#FF8500]/30 bg-[#121212]/95 text-white shadow-lg backdrop-blur-xl">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:min-h-20 sm:px-6 lg:px-8">
          <a href="/" aria-label="Learnify Home — Creative Production" className="inline-flex items-center gap-3 rounded-lg"><span className="rounded-xl border border-white/10 bg-white px-3 py-2"><LearnifyLogo variant="light" className="h-7 w-auto sm:h-8" /></span><span className="hidden border-l border-white/15 pl-3 text-[10px] font-semibold uppercase leading-tight tracking-widest text-[#D4D4D4] sm:block">Creative <br/>Production</span></a>
          <nav aria-label="About page navigation" className="hidden items-center gap-1 rounded-2xl border border-white/10 bg-white/5 p-1.5 lg:flex">{nav.map(([label,href]) => <a key={label} href={href} aria-current={label === 'About' ? 'page' : undefined} className={`rounded-xl px-3 py-2.5 text-sm font-medium transition hover:bg-white/10 hover:text-[#FFAA45] ${label === 'About' ? 'bg-[#FF8500]/15 text-[#FFAA45]' : 'text-[#E5E5E5]'}`}>{label}</a>)}</nav>
          <a href="/pricing/#estimate" className="group relative isolate inline-flex min-h-[44px] items-center justify-center gap-2 overflow-hidden rounded-xl border border-[#FFAA45]/80 bg-gradient-to-br from-[#FFB34D] via-[#FF8500] to-[#F57200] px-3 py-1.5 text-left text-[#121212] shadow-[0_4px_20px_rgba(255,133,0,0.3)] transition duration-300 hover:shadow-[0_6px_28px_rgba(255,133,0,0.55)] motion-safe:hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA45]"><span aria-hidden="true" className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:translate-x-full" />
              <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#191919] text-[#FFAA45]"><Calculator className="h-4 w-4" aria-hidden="true" /></span>
              <span className="relative whitespace-nowrap"><span className="block text-sm font-extrabold leading-tight">Get a Quote</span></span>
              <ArrowUpRight aria-hidden="true" className="relative h-4 w-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" /></a>
        </div>
        <MobileNavigation />
      </header>
      <main id="main-content">
        <div className="bg-[#121212] px-4 py-12 text-center text-white sm:py-16"><span className="inline-flex rounded-full border border-[#FF8500]/30 bg-[#FF8500]/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#FF8500]">Who We Are</span><h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-6xl">About <span className="text-[#FF8500]">Learnify</span></h1><p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#D4D4D4] sm:text-base">Your reliable creative production partner.</p></div>
        <section id="about" className="relative overflow-hidden bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-start gap-10 lg:grid-cols-12">
              {/* Narrative Copy */}
              <div className="min-w-0 lg:col-span-7">
                <span className="inline-flex rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#A64B00]">
                  About Learnify
                </span>
                <h2 className="mt-5 max-w-xl text-3xl font-extrabold tracking-tight text-[#121212] sm:text-5xl">
                  Your Reliable <span className="text-[#A64B00]">Creative Production</span> Partner
                </h2>

                <div className="mt-6 space-y-4 border-l-2 border-[#FF8500] pl-5 text-sm leading-relaxed text-[#3A3A3A] sm:text-base">
                  <p>
                    Learnify is a YouTube video editing and production team based in Narayanganj,
                    Bangladesh. We operate as Learnify Computer Center.
                  </p>
                  <p>
                    Founded by Md Shiam Ahmed, a video editor with five years of professional
                    experience, Learnify brings together a dedicated five-member creative team to
                    support YouTube creators, content owners, and digital media businesses.
                  </p>
                  <p>
                    We specialize in professional video editing and complete YouTube video
                    production, transforming ideas, scripts, and voice-overs into engaging visual
                    stories.
                  </p>
                  <p>
                    Using Adobe Premiere Pro and Adobe After Effects, our team focuses on creative
                    storytelling, smooth pacing, professional visuals, and attention to detail.
                  </p>
                  <p>
                    Whether you need a reliable editing team or a complete production partner,
                    Learnify offers flexible and affordable solutions tailored to your content
                    requirements.
                  </p>
                </div>

                <div className="mt-8 grid grid-cols-2 gap-2 sm:gap-4">
                  {[["Narayanganj","Based in Bangladesh"],["5","Team members"],["5 years","Founder experience"]].map(([value,label]) => (<div key={label} className="first:col-span-2 min-w-0 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-3 sm:p-5"><p className="font-heading text-xl font-extrabold text-[#A64B00] sm:text-3xl">{value}</p><p className="mt-1 text-xs font-medium text-[#525252]">{label}</p></div>))}
                </div>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => { window.location.assign('/services/'); }}
                    className="group inline-flex min-h-[50px] items-center justify-center gap-3 rounded-xl border border-[#39332D] bg-gradient-to-r from-[#24201C] to-[#121212] px-5 py-3 text-sm font-bold text-white shadow-md transition duration-300 hover:-translate-y-0.5 hover:border-[#FF8500] hover:shadow-[0_10px_26px_rgba(255,133,0,0.18)] focus:outline-none focus:ring-2 focus:ring-[#FF8500] sm:px-6"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF8500] text-[#121212] transition-transform duration-300 group-hover:scale-110"><Film className="h-4 w-4" /></span>
                    <span>Explore Service Packages</span>
                    <ArrowRight className="h-4 w-4 text-[#FF8500] transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                  <button
                    type="button"
                    onClick={() => { window.location.assign('/team/'); }}
                    className="group inline-flex min-h-[50px] items-center justify-center gap-3 rounded-xl border border-[#39332D] bg-gradient-to-r from-[#24201C] to-[#121212] px-5 py-3 text-sm font-bold text-white shadow-md transition duration-300 hover:-translate-y-0.5 hover:border-[#FF8500] hover:shadow-[0_10px_26px_rgba(255,133,0,0.18)] focus:outline-none focus:ring-2 focus:ring-[#FF8500] sm:px-6"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF8500] text-[#121212] transition-transform duration-300 group-hover:scale-110"><Users className="h-4 w-4" /></span>
                    <span>Meet Our 5-Member Team</span>
                    <ArrowRight className="h-4 w-4 text-[#FF8500] transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                </div>
              </div>

              {/* Right Column: Mission, Vision & Software Stack */}
              <div className="min-w-0 space-y-4 lg:col-span-5">
                <div className="relative overflow-hidden rounded-3xl border border-[#E5E5E5] bg-[#FAFAFA] p-6 shadow-sm transition-shadow hover:shadow-lg sm:p-8">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF8500] text-[#121212]">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <span aria-hidden="true" className="absolute right-6 top-5 font-heading text-5xl font-extrabold text-[#E5E5E5]">01</span>
                  <h3 className="mt-4 text-xl font-extrabold text-[#121212]">Our Mission</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#404040]">
                    To make professional video production accessible, reliable, and affordable for
                    creators and businesses worldwide.
                  </p>
                </div>

                <div className="relative overflow-hidden rounded-3xl border border-[#E5E5E5] bg-[#FAFAFA] p-6 shadow-sm transition-shadow hover:shadow-lg sm:p-8">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#121212] text-[#FF8500]">
                    <Video className="h-5 w-5" />
                  </div>
                  <span aria-hidden="true" className="absolute right-6 top-5 font-heading text-5xl font-extrabold text-[#E5E5E5]">02</span>
                  <h3 className="mt-4 text-xl font-extrabold text-[#121212]">Our Vision</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#404040]">
                    To become a trusted long-term creative production partner for YouTube creators
                    and digital media businesses around the world.
                  </p>
                </div>

                <div className="relative overflow-hidden rounded-3xl border border-[#FF8500]/40 bg-gradient-to-br from-[#302218] via-[#171717] to-[#101010] p-5 text-white shadow-xl sm:p-7">
                  <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full border border-[#FF8500]/20 bg-[#FF8500]/5" />
                  <div className="relative">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#FF9B32]">Industry-Standard Editing Software</p>
                    <h3 className="mt-2 font-heading text-xl font-bold text-white">Our Creative <span className="text-[#FF8500]">Toolkit</span></h3>
                    <p className="mt-1 text-xs text-[#BDBDBD]">Professional tools. Creative precision.</p>
                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                      {[{ mark: 'Pr', name: 'Adobe Premiere Pro', detail: 'Editing & storytelling', color: '#C4A8FF', surface: '#2B1F47' }, { mark: 'Ae', name: 'Adobe After Effects', detail: 'Motion graphics & VFX', color: '#AAB5FF', surface: '#1E1E4A' }].map((tool) => (
                        <div key={tool.mark} className="group rounded-2xl border border-white/10 bg-white/5 p-3 transition-all duration-300 hover:border-[#FF8500]/60 hover:bg-white/10 motion-safe:hover:-translate-y-1">
                          <div className="flex items-center gap-3">
                            <span style={{ backgroundColor: tool.surface, color: tool.color, borderColor: tool.color }} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border font-heading text-lg font-bold shadow-lg">{tool.mark}</span>
                            <div className="min-w-0"><p className="text-sm font-bold leading-tight text-white">{tool.name}</p><p className="mt-1 text-[10px] leading-relaxed text-[#BDBDBD]">{tool.detail}</p></div>
                          </div>
                          <div aria-hidden="true" className="mt-3 h-1 overflow-hidden rounded-full bg-white/10"><div style={{ backgroundColor: tool.color }} className="h-full w-2/3 rounded-full transition-all duration-500 motion-safe:group-hover:w-full" /></div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/10 pt-3 text-[10px] font-medium text-[#D4D4D4]"><span className="h-2 w-2 rounded-full bg-[#FF8500]" /> Adobe Creative Suite <span className="text-[#FF9B32]">•</span> Post-production workflow</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        <div className="bg-[#F7F7F7] px-4 pb-16 text-center"><a href="/" className="group inline-flex min-h-[56px] items-center gap-3 rounded-2xl border border-[#39332D] bg-gradient-to-r from-[#24201C] to-[#121212] px-7 py-3.5 text-sm font-bold text-white shadow-lg transition hover:-translate-y-1 hover:border-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF8500] text-[#121212]"><ArrowRight className="h-4 w-4 rotate-180" /></span>Back to Learnify Home</a></div>
        <EditorialSection heading="Meet the people behind your edit" links={[
          ['/team/', 'Meet the Learnify editing team'],
          ['/portfolio/#documentary-samples', 'Watch selected documentary editing samples'],
          ['/contact/', 'Discuss your project with Learnify'],
        ]}>
          <p>Learnify Computer Center is the registered business behind the Learnify brand. Md Shiam Ahmed leads the five-member team in Narayanganj. Our portfolio identifies the channel and format so you can see the story pacing, visual choices and sound before you commission an edit.</p>
        </EditorialSection>
      </main>
      <footer className="border-t border-[#FF8500]/25 bg-[#121212] py-8 text-center text-xs text-[#A3A3A3]"><p>© {new Date().getFullYear()} Learnify. All Rights Reserved.</p><p className="mt-2">Professional Video Production &amp; Editing Agency</p><AnalyticsPreferences /></footer>
    </div>
  );
};

/**
 * ============================================================================
 * MAIN APPLICATION COMPONENT
 * ============================================================================
 */
function OfficeLinks() {
  const links = [
    ['View on Google Maps', 'https://maps.app.goo.gl/xWhUEXqA8UgYssVF9', 'maps_click'],
    ['Get Directions', 'https://www.google.com/maps/dir/?api=1&destination=23.6304811,90.5351735', 'directions_click'],
    ['Call +880 1305-007169', 'tel:+8801305007169', 'office_call_click']
  ];
  return <div className="mt-2 text-sm">
    <p className="text-gray-300">Saturday–Thursday · 10 AM–10 PM (Bangladesh time)<br />Closed Friday</p>
    <div className="mt-3 flex flex-wrap gap-2">
      {links.map(([label, href, event]) => <a key={event} href={href}
        target={href.startsWith('https:') ? '_blank' : undefined} rel="noopener noreferrer"
        onClick={() => trackEvent(event, { placement: 'office' })}
        className="inline-flex min-h-[44px] items-center rounded-xl border border-[#FF8500]/50 bg-[#FF8500]/10 px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#FF8500] hover:text-black focus-visible:outline focus-visible:outline-[#FF8500]">{label}</a>)}
    </div>
    <details className="mt-3">
      <summary className="cursor-pointer font-semibold text-orange-300">Show office map</summary>
      <iframe title="Learnify office in Bandar, Narayanganj" loading="lazy" width="100%" height="240"
        className="mt-2 rounded-xl border-0" referrerPolicy="no-referrer-when-downgrade"
        src="https://www.google.com/maps?q=23.6304811,90.5351735&z=18&output=embed" />
    </details>
  </div>;
}

export default function App({ initialPath = typeof window === 'undefined' ? '/' : window.location.pathname } = {}) {
  const serviceSlug = initialPath.replace(/^\/|\/$/g, '');
  const servicePage = Object.hasOwn(servicePages, serviceSlug) ? servicePages[serviceSlug] : null;
  const guide = Object.hasOwn(posts, serviceSlug) ? posts[serviceSlug] : null;
  const requestedGuide = serviceSlug==='contact' && typeof window!=='undefined' ? new URLSearchParams(window.location.search).get('guide') : null;
  const guideSource = requestedGuide && Object.keys(posts).find(k=>k.split('/').pop()===requestedGuide);
  const attribution = guideSource ? {guide_id:guideSource.split('/').pop()} : {};
  // Navigation & Active Section Tracking
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeNav, setActiveNav] = useState('home');
  const [isPricingPage, setIsPricingPage] = useState(() => initialPath.replace(/\/$/, '') === '/pricing');
  const [isPortfolioPage, setIsPortfolioPage] = useState(() => initialPath.replace(/\/$/, '') === '/portfolio');
  const [isServicesPage, setIsServicesPage] = useState(() => initialPath.replace(/\/$/, '') === '/services');
  const [isTeamPage, setIsTeamPage] = useState(() => initialPath.replace(/\/$/, '') === '/team');
  const [isInquiryPage, setIsInquiryPage] = useState(() => initialPath.replace(/\/$/, '') === '/contact');
  const [isAboutPage, setIsAboutPage] = useState(() => initialPath.replace(/\/$/, '') === '/about');
  useEffect(() => {
    const syncRoute = () => {
      setIsPricingPage(window.location.pathname.replace(/\/$/, '') === '/pricing');
      setIsPortfolioPage(window.location.pathname.replace(/\/$/, '') === '/portfolio');
      setIsServicesPage(window.location.pathname.replace(/\/$/, '') === '/services');
      setIsTeamPage(window.location.pathname.replace(/\/$/, '') === '/team');
      setIsInquiryPage(window.location.pathname.replace(/\/$/, '') === '/contact');
      setIsAboutPage(window.location.pathname.replace(/\/$/, '') === '/about');
    };
    window.addEventListener('hashchange', syncRoute);
    return () => window.removeEventListener('hashchange', syncRoute);
  }, []);
  useEffect(() => {
    const path = serviceSlug ? routePath(serviceSlug) : '/';
    const metadata = Object.hasOwn(pageMetadata, path) ? pageMetadata[path] : pageMetadata['/'];
    document.title = metadata.title;
  }, [serviceSlug]);

  // Portfolio Filter & Modal State
  const [portfolioFilter, setPortfolioFilter] = useState('All Projects');
  const [selectedProject, setSelectedProject] = useState(null);
  const [teamId, setTeamId] = useState(null);
  const [idSide, setIdSide] = useState(1);
  const TEAM_ID_FILES = {"SA":"Shiam.pdf","MY":"younos.pdf","MM":"Maruf.pdf","AH":"Abir.pdf","ME":"emran.pdf"};
  const openTeamId = person => { setTeamId(person); setIdSide(1); document.getElementById('team-id-dialog').showModal(); };

  // Interactive Price Calculator State
  const [calcPackage, setCalcPackage] = useState('Complete Video Production');
  const [calcDuration, setCalcDuration] = useState('20');
  const [calcVideos, setCalcVideos] = useState('1');
  const [calcRequirements, setCalcRequirements] = useState('');

  // Quote Request Form State
  const [formData, setFormData] = useState(() => createQuoteFields(isInquiryPage));
  const [formErrors, setFormErrors] = useState({});
  const [formFeedback, setFormFeedback] = useState(null);
  const [isOpeningChannel, setIsOpeningChannel] = useState(false);
  const quoteInFlight = useRef(false);

  useEffect(() => {
    if (!formFeedback) return;
    const target = document.querySelector('#quote-request [aria-invalid="true"]')
      || document.getElementById('quote-feedback');
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, [formFeedback]);

  useEffect(() => {
    let quoteFormStarted = false;
    const click = e => {
      const href = e.target.closest?.('a[href]')?.getAttribute('href') || '';
      if (guide || serviceSlug === 'blog') {
        const source=window.location.pathname;
        const share=e.target.closest?.('[data-guide-share]')?.dataset.guideShare;
        const action=e.target.closest?.('[data-guide-action]')?.dataset.guideAction;
        if (share) trackEvent('blog_share_click',{source,method:share});
        if (action?.startsWith('quote_') && href.startsWith(SITE_CONFIG.whatsappBaseUrl+'?')) {
          trackEvent('blog_quote_click',{guide_id:serviceSlug.split('/').pop(),package_choice:action.slice(6),method:'whatsapp'});
        }
        if (href.startsWith('/')) {
          const destination=href.split(/[?#]/)[0];
          trackEvent('blog_link_click',{source,destination,link_type:action || 'navigation'});
          if (action?.startsWith('quote_')) {
            const params = {guide_id:serviceSlug.split('/').pop(),package_choice:action.slice(6)};
            // Give same-tab clicks a short delivery window. Never hold modified clicks or an opt-out.
            if (!e.defaultPrevented && e.button===0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey &&
                typeof window.gtag==='function' && localStorage.getItem('learnify_analytics')!=='no' &&
                href.startsWith('/contact/?')) {
              e.preventDefault();
              let finished=false;
              const go=()=>{ if (!finished) { finished=true; window.location.assign(href); } };
              window.setTimeout(go,300);
              trackEvent('blog_quote_click',{...params,event_callback:go,event_timeout:250});
            } else {
              trackEvent('blog_quote_click',params);
            }
          }
        }
      }
      if (href.startsWith('https://wa.me/')) trackEvent('contact_click',{method:'whatsapp',source:window.location.pathname});
      else if (href.startsWith('mailto:')) trackEvent('contact_click',{method:'email',source:window.location.pathname});
    };
    const focus = e => {
      if (!quoteFormStarted && e.target.closest?.('#quote-request')) {
        quoteFormStarted = true;
        trackEvent('quote_form_start',{form_name:'quote_request',...attribution});
      }
    };
    document.addEventListener('click',click);
    document.addEventListener('focusin',focus);
    return () => {
      document.removeEventListener('click',click);
      document.removeEventListener('focusin',focus);
    };
  }, []);
  // Legal Pages Modal State
  const [activeLegal, setActiveLegal] = useState(null);

  // Lock body scroll & manage Escape key when mobile drawer or modals are open
  useEffect(() => {
    const isOverlayOpen = mobileMenuOpen || Boolean(selectedProject) || Boolean(activeLegal);
    document.body.style.overflow = isOverlayOpen ? 'hidden' : '';

    const handleEscape = (e) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleEscape);
    };
  }, [mobileMenuOpen, selectedProject, activeLegal]);

  // Scroll Spy for Active Navigation Highlight
  useEffect(() => {
    const sectionIds = ['home', 'about', 'services', 'portfolio', 'pricing', 'team', 'contact'];
    const handleScroll = () => {
      const scrollPos = window.scrollY + 140;
      for (let i = sectionIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(sectionIds[i]);
        if (el && el.offsetTop <= scrollPos) {
          setActiveNav(sectionIds[i]);
          break;
        }
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Smooth Section Scroll Handler
  const scrollToSection = (sectionId) => {
    setMobileMenuOpen(false);
    setActiveNav(sectionId);
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  useEffect(() => {
    if (initialPath === '/' && window.location.hash === '#credentials') {
      document.getElementById('credentials')?.scrollIntoView({ behavior: 'instant' });
    }
  }, [initialPath]);

  // Filtered Portfolio Projects
  const filteredProjects = useMemo(() => {
    if (portfolioFilter === 'All Projects') return PORTFOLIO_PROJECTS;
    return PORTFOLIO_PROJECTS.filter((project) => project.filterTag === portfolioFilter);
  }, [portfolioFilter]);

  // Real-Time Interactive Price Calculator Computation & Validation
  const calculatorSummary = useMemo(() => {
    const rate = calcPackage === 'Complete Video Production' ? 2 : 1;
    const parsedDuration = Number(calcDuration);
    const parsedVideos = Number(calcVideos);

    const isDurationValid = validQuoteDuration(parsedDuration);
    const isVideosValid = validQuoteQuantity(parsedVideos);

    const safeDuration = isDurationValid ? parsedDuration : 0;
    const safeVideos = isVideosValid ? parsedVideos : 0;
    const pricePerVideo = rate * safeDuration;
    const estimatedTotal = pricePerVideo * safeVideos;

    return {
      rate,
      isDurationValid,
      isVideosValid,
      safeDuration,
      safeVideos,
      pricePerVideo,
      estimatedTotal
    };
  }, [calcPackage, calcDuration, calcVideos]);

  const isCalculatorValid =
    calculatorSummary.isDurationValid && calculatorSummary.isVideosValid;

  const handleFormChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
    if (formFeedback) setFormFeedback(null);
  };

  // Validate Quote Request Form
  const validateQuoteForm = () => {
    const errors = {};
    for (const [field, limit] of Object.entries(QUOTE_LIMITS)) {
      if (formData[field].length > limit) errors[field] = 'Maximum ' + limit + ' characters.';
    }
    if (formData.preferredDeliveryDate && (!/^\d{4}-\d{2}-\d{2}$/.test(formData.preferredDeliveryDate) || formData.preferredDeliveryDate < localToday())) {
      errors.preferredDeliveryDate = 'Please choose today or a future delivery date.';
    }
    if (!formData.fullName.trim()) {
      errors.fullName = 'Please enter your full name.';
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      errors.email = 'Please enter your email address.';
    } else if (!emailPattern.test(formData.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!formData.channelName.trim()) {
      errors.channelName = 'Please enter your company or YouTube channel name.';
    }
    const channelUrl = formData.channelUrl.trim();
    if (channelUrl) {
      try {
        const url = new URL(channelUrl);
        if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) throw new Error();
      } catch {
        errors.channelUrl = 'Please enter a link starting with https:// or http://.';
      }
    }
    const dur = Number(formData.duration);
    if (!validQuoteDuration(dur)) {
      errors.duration = 'Please enter a duration between 0.5 and 600 minutes with up to two decimal places.';
    }
    const qty = Number(formData.numberOfVideos);
    if (!validQuoteQuantity(qty)) {
      errors.numberOfVideos = 'Please enter between 1 and 100 videos.';
    }
    if (!formData.projectDescription.replace(/^Editing reference: [^\n]*\n\n/, '').trim()) {
      errors.projectDescription = 'Please briefly describe your video project requirements.';
    }
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
      trackEvent('quote_form_validation_error',{error_count:Object.keys(errors).length});
    }
    return Object.keys(errors).length === 0;
  };

  // Format Full Inquiry Text for WhatsApp or Email
  const buildFormattedInquiryMessage = () => {
    const rate = formData.servicePackage === 'Complete Video Production' ? 2 : 1;
    const dur = Math.max(0, parseFloat(formData.duration) || 0);
    const qty = Math.max(1, parseInt(formData.numberOfVideos, 10) || 1);
    const estTotal = rate * dur * qty;

    return [
      'Hello Learnify! I would like to request a project quote.',
      '',
      `Full Name: ${formData.fullName.trim()}`,
      `Email Address: ${formData.email.trim()}`,
      `Company / YouTube Channel: ${formData.channelName.trim()}`,
      `Channel / Website URL: ${formData.channelUrl.trim() || 'Not provided'}`,
      `Service Package: ${formData.servicePackage}`,
      `Estimated Video Duration: ${dur} minutes`,
      `Number of Videos: ${qty}`,
      `Estimated Base Budget: ${formatCurrency(estTotal)} USD`,
      `Preferred Delivery Date: ${formData.preferredDeliveryDate || 'Flexible'}`,
      `Project Description: ${formData.projectDescription.trim()}`
    ].join('\n');
  };

  // Direct quote submission via Formspree
  const handleQuoteSubmit = async (e) => {
    e.preventDefault();
    if (quoteInFlight.current) return;
    const honeypot = e.currentTarget.elements.namedItem('_gotcha')?.value || '';
    if (honeypot) {
      setFormFeedback({type:'error',text:'We could not submit this form. Please refresh the page or use the email option below.'});
      return;
    }
    if (!validateQuoteForm()) {
      setFormFeedback({type:'error',text:'Please review the highlighted fields before submitting.'});
      return;
    }
    quoteInFlight.current = true;
    setIsOpeningChannel(true);
    setFormFeedback(null);
    try {
      const response = await fetch('https://formspree.io/f/xoeweaoj', {
        method:'POST',
        headers:{Accept:'application/json','Content-Type':'application/json'},
        // Keep the visitor's own message separate from the estimate and contact fields.
        body: JSON.stringify({
          _gotcha: honeypot,
          subject: 'Learnify — New Quote Request',
          name: formData.fullName.trim(),
          email: formData.email.trim(),
          message: formData.projectDescription.trim(),
          channelName: formData.channelName.trim(),
          ...(formData.channelUrl.trim() && { channelUrl: formData.channelUrl.trim() }),
          servicePackage: formData.servicePackage,
          duration: formData.duration,
          numberOfVideos: formData.numberOfVideos,
          estimatedBudget: formatCurrency(
            (formData.servicePackage === 'Complete Video Production' ? 2 : 1)
              * Number(formData.duration) * Number(formData.numberOfVideos)
          ) + ' USD',
          preferredDeliveryDate: formData.preferredDeliveryDate || 'Flexible'
        })
      });
      const result = await response.json();
      if (!response.ok || result.ok === false || result.errors?.length) throw new Error('Submission failed');
      setFormData(createQuoteFields());
      try { sessionStorage.removeItem(QUOTE_NOTES_KEY); } catch { /* Storage is optional. */ }
      setFormErrors({});
      setFormFeedback({type:'success',text:'Your quote request has been submitted successfully. Thank you! Our team will contact you by email.'});
      const rate = formData.servicePackage === 'Complete Video Production' ? 2 : 1;
      const estimatedValue = rate * Number(formData.duration) * Number(formData.numberOfVideos);
      if (guideSource) trackEvent('blog_quote_success',attribution);
      trackEvent('generate_lead',{
        ...attribution,method:'website_quote',
        service_package:formData.servicePackage,
        currency:'USD',
        value:Number.isFinite(estimatedValue)?estimatedValue:0,
        number_of_videos:Number(formData.numberOfVideos)
      });
    } catch {
      setFormFeedback({type:'error',text:'We could not confirm your submission. Please try again or contact us via WhatsApp or email.'});
    } finally {
      quoteInFlight.current = false;
      setIsOpeningChannel(false);
    }
  };

  // Secondary Form Action: Open Pre-Formatted Email Client (Mailto)
  const handleEmailFallback = () => {
    if (!validateQuoteForm()) {
      setFormFeedback({
        type: 'error',
        text: 'Please complete the required fields above so we can format your email inquiry.'
      });
      return;
    }
    const subject = `Project Quote Request — ${formData.servicePackage} (${formData.channelName.trim()})`;
    const mailtoUrl = `mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(buildFormattedInquiryMessage())}`;
    trackEvent('contact_click',{method:'email',source:'quote_form'});
    window.location.href = mailtoUrl;
  };

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'services', label: 'Services' },
    { id: 'portfolio', label: 'Portfolio' },
    { id: 'pricing', label: 'Pricing' },
    { id: 'blog', label: 'Blog' },
    { id: 'team', label: 'Team' },
    { id: 'contact', label: 'Contact' }
  ];

  const defaultWhatsAppHref = buildWhatsAppLink(
    'Hello Learnify! I am interested in your video editing and production services. I would like to discuss a project.'
  );

  if (serviceSlug === 'blog') {
    return <Blog logo={<LearnifyLogo variant="light" className="h-7 w-auto" />} analytics={<AnalyticsPreferences />} />;
  }
  if (guide) {
    return <GuidePage buildWhatsAppLink={buildWhatsAppLink} guide={guide} logo={<LearnifyLogo variant="light" className="h-7 w-auto" />} analytics={<AnalyticsPreferences />} />;
  }
  if (servicePage) {
    return <ServiceLandingPage page={servicePage} logo={<LearnifyLogo variant="light" className="h-7 w-auto" />} analytics={<AnalyticsPreferences />} />;
  }
  if (isPricingPage) return <PricingPage />;
  if (isPortfolioPage) return <PortfolioPage />;
  if (isServicesPage) return <ServicesPage />;
  if (isTeamPage) return <TeamPage />;
  if (isAboutPage) return <AboutPage />;
  if (isInquiryPage) return <InquiryPage formData={formData} formErrors={formErrors} formFeedback={formFeedback} handleFormChange={handleFormChange} handleQuoteSubmit={handleQuoteSubmit} isOpeningChannel={isOpeningChannel} handleEmailFallback={handleEmailFallback} defaultWhatsAppHref={defaultWhatsAppHref} />;

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-[#121212] antialiased selection:bg-[#FF8500] selection:text-[#121212]">
      {/* Google Fonts Import for Poppins (Headings) & Inter (Body) */}
      <style>{`
        
        :root {
          --font-heading: Poppins, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif;
          --font-body: Inter, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif;
        }
        
        html {
          scroll-behavior: smooth;
          font-family: var(--font-body);
        }
        
        h1, h2, h3, h4, .font-heading {
          font-family: var(--font-heading);
        }

        @media (prefers-reduced-motion: reduce) {
          html {
            scroll-behavior: auto;
          }
          *, *::before, *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      {/* Skip-to-Content Link for Keyboard & Screen Reader Accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-xl focus:bg-[#FF8500] focus:px-4 focus:py-3 focus:text-sm focus:font-bold focus:text-[#121212] focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* =====================================================================
          7. HEADER AND NAVIGATION (STICKY, ACCESSIBLE, MOBILE-FRIENDLY)
         ===================================================================== */}
      <header className="sticky top-0 z-40 border-b border-[#FF8500]/30 bg-[#121212]/95 text-white shadow-lg backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-20 sm:px-6 lg:px-8">
          {/* Original Learnify Wordmark Logo */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('home');
            }}
            className="group inline-flex items-center gap-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#FF8500] focus:ring-offset-2 focus:ring-offset-[#121212]"
            aria-label="Learnify Home — Creative Production"
          >
            <span className="rounded-xl border border-white/10 bg-white px-3 py-2"><LearnifyLogo variant="light" className="h-7 w-auto sm:h-8" /></span><span className="hidden border-l border-white/15 pl-3 text-[10px] font-semibold uppercase leading-tight tracking-widest text-[#D4D4D4] xl:block">Creative <br/>Production</span>
          </a>

          {/* Desktop Navigation Links */}
          <nav aria-label="Primary Navigation" className="hidden items-center gap-1 rounded-2xl border border-white/10 bg-white/5 p-1.5 lg:flex">
            {navLinks.map((link) => {
              const isActive = activeNav === link.id;
              return (
                <a
                  key={link.id}
                  href={link.id === 'home' ? '/' : `/${link.id}/`}
                  onClick={(e) => {
                    e.preventDefault();
                    window.location.assign(link.id === 'home' ? '/' : `/${link.id}/`);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[#FF8500] ${
                    isActive
                      ? 'bg-[#FF8500]/15 font-semibold text-[#FFAA45] after:absolute after:bottom-0.5 after:left-1/2 after:h-0.5 after:w-4 after:-translate-x-1/2 after:rounded-full after:bg-[#FF8500]'
                      : 'text-[#E5E5E5] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
          </nav>

          {/* Desktop Primary Header CTA + Mobile Menu Toggle */}
          <div className="flex items-center gap-2 sm:gap-3">
            <a href="/blog/"
              className="group relative isolate hidden sm:inline-flex min-h-[44px] items-center justify-center gap-2 overflow-hidden rounded-xl border border-[#FFAA45]/80 bg-gradient-to-br from-[#FFB34D] via-[#FF8500] to-[#F57200] px-3 py-1.5 text-left text-[#121212] shadow-[0_4px_20px_rgba(255,133,0,0.3)] transition duration-300 hover:shadow-[0_6px_28px_rgba(255,133,0,0.55)] motion-safe:hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA45]"
            >
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:translate-x-full" />
              <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#191919] text-[#FFAA45]"><BookOpen className="h-4 w-4" aria-hidden="true" /></span>
              <span className="relative whitespace-nowrap"><span className="block text-sm font-extrabold leading-tight">Explore Blog</span></span>
              <ArrowUpRight aria-hidden="true" className="relative h-4 w-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white transition hover:border-[#FF8500] hover:text-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500] lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            id="mobile-navigation-drawer"
            className="border-t border-white/10 bg-[#171717] px-4 pb-6 pt-3 shadow-xl lg:hidden"
          >
            <nav aria-label="Mobile Navigation" className="flex flex-col space-y-1">
              {navLinks.map((link) => {
                const isActive = activeNav === link.id;
                return (
                  <a
                    key={link.id}
                    href={link.id === 'home' ? '/' : `/${link.id}/`}
                    onClick={(e) => {
                      e.preventDefault();
                      window.location.assign(link.id === 'home' ? '/' : `/${link.id}/`);
                    }}
                    className={`flex min-h-[44px] items-center justify-between rounded-xl px-4 py-2.5 text-base font-medium transition ${
                      isActive
                        ? 'bg-[#FF8500]/15 font-semibold text-[#FFAA45]'
                        : 'text-[#E5E5E5] hover:bg-white/10'
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive && <span className="h-2 w-2 rounded-full bg-[#FF8500]" />}
                  </a>
                );
              })}
              <div className="pt-3">
                <a href="/blog/"
                  className="group relative isolate inline-flex min-h-[44px] items-center justify-center gap-2 overflow-hidden rounded-xl border border-[#FFAA45]/80 bg-gradient-to-br from-[#FFB34D] via-[#FF8500] to-[#F57200] px-3 py-1.5 text-left text-[#121212] shadow-[0_4px_20px_rgba(255,133,0,0.3)] transition duration-300 hover:shadow-[0_6px_28px_rgba(255,133,0,0.55)] motion-safe:hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFAA45] w-full"
                >
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:translate-x-full" />
              <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#191919] text-[#FFAA45]"><BookOpen className="h-4 w-4" aria-hidden="true" /></span>
              <span className="relative whitespace-nowrap"><span className="block text-sm font-extrabold leading-tight">Explore Blog</span></span>
              <ArrowUpRight aria-hidden="true" className="relative h-4 w-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
                </a>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main id="main-content">
        {/* ===================================================================
            8. HERO SECTION (ABOVE THE FOLD, CINEMATIC AGENCY AESTHETIC)
           =================================================================== */}
        <section
          id="home"
          className="relative overflow-hidden bg-[#101010] py-12 text-white sm:py-20 lg:py-24"
        >
          {/* Subtle architectural studio grid background */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
              backgroundSize: '48px 48px'
            }}
          />

          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_85%_25%,_#FF850022,_transparent_55%)]" /><div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
              {/* Left Column: Headline, Description, CTAs, Trust Indicators */}
              <div className="min-w-0 lg:col-span-7">
                <style>{`
                  #home .hero-copy { container-type:inline-size; max-width:43rem; }
                  #home .hero-copy h1 {
                    font-size:clamp(1.5rem,8.55cqw,3.5rem);
                    letter-spacing:-.043em;line-height:1.13;font-weight:700;
                  }
                  #home .hero-copy :is(a,button):focus-visible {
                    outline:3px solid #ffad56;outline-offset:5px;
                  }
                  #home .hero-actions {
                    display:grid;grid-template-columns:repeat(2,minmax(0,1fr));
                    gap:14px 16px;margin-top:2rem;max-width:36rem;
                  }
                  #home .hero-action {
                    position:relative;isolation:isolate;overflow:hidden;
                    display:flex;align-items:center;gap:13px;padding:12px 19px 12px 13px;
                    min-height:70px;border-radius:18px;border:1px solid #ffae56;
                    font:700 17px/1.25 Inter,sans-serif;letter-spacing:-.025em;
                    transition:transform .22s,box-shadow .22s,border-color .22s;
                  }
                  #home .hero-action .hero-symbol {
                    display:grid;place-items:center;flex:none;width:42px;height:42px;
                    border-radius:13px;background:#231910;color:#ffb45d;
                    box-shadow:inset 0 1px 1px #ffffff30,0 3px 8px #0002;
                  }
                  #home .hero-action .hero-arrow {flex:none;margin-left:auto;transition:transform .22s}
                  #home .hero-quote {
                    background:linear-gradient(115deg,#ffbd64 0%,#ff992c 52%,#ff8412);
                    color:#1b1004;box-shadow:inset 0 1px 0 #ffdb9e,0 6px 24px #ff830023;
                  }
                  #home .hero-work {
                    color:#fff;background:linear-gradient(115deg,#402917,#211d1a 58%,#191817);
                    border-color:#dd8b39;box-shadow:inset 0 1px 0 #ffffff1a;
                  }
                  #home .hero-work .hero-symbol {
                    background:linear-gradient(135deg,#ffbd65,#ff8515);color:#21160b;
                    border-radius:50%;box-shadow:0 0 0 4px #ff9a2621,inset 0 1px 0 #ffe0ac;
                  }
                  #home .hero-work .hero-symbol svg {margin-left:2px}
                  #home .hero-work .hero-arrow {color:#ffb45d}
                  #home .hero-credential {
                    min-height:58px;font-size:16px;font-weight:600;padding-block:10px;
                    color:#fafafa;border-radius:15px;border-color:#ffffff36;
                    background:linear-gradient(110deg,#292929,#1a1918);box-shadow:inset 0 1px 0 #ffffff0d;
                  }
                  #home .hero-credential .hero-symbol {
                    width:36px;height:36px;border-radius:11px;color:#78e2bd;background:#153d33;
                    box-shadow:inset 0 0 0 1px #6ae8b635;
                  }
                  #home .hero-cv .hero-symbol {color:#a4ccff;background:#203454;box-shadow:inset 0 0 0 1px #a4ccff38}
                  #home .hero-credential .hero-arrow {color:#ddd}
                  #home .hero-action:is(:hover,:focus-visible) {
                    border-color:#ffc275;box-shadow:0 6px 24px #ff8c0026;transform:translateY(-3px);
                  }
                  #home .hero-action:is(:hover,:focus-visible) .hero-arrow {transform:translateX(3px)}
                  #home .hero-action:active {transform:scale(.98)}
                  @media (prefers-reduced-motion:no-preference) {
                    #home .hero-action::before {
                      content:var(--tw-content);position:absolute;inset:0;z-index:-1;pointer-events:none;
                      background:linear-gradient(110deg,transparent 30%,#ffffff30,transparent 70%);
                      transform:translateX(-110%);transition:transform .55s;
                    }
                    #home .hero-action:hover::before {transform:translateX(110%)}
                  }
                  @media (prefers-reduced-motion:reduce) {
                    #home .hero-actions .hero-action,#home .hero-action .hero-arrow {transform:none;transition:none}
                  }
                  @container (max-width: 34rem) {
                    #home .hero-actions {gap:12px}
                    #home .hero-action {padding-inline:12px;gap:9px;font-size:15px}
                    #home .hero-action .hero-arrow {display:none}
                  }
                  @container (max-width: 27rem) {
                    #home .hero-actions {gap:10px;margin-top:1.5rem}
                    #home .hero-action {
                      flex-direction:column;justify-content:center;text-align:center;gap:9px;
                      padding:14px 4px;font-size:clamp(13px,4.15cqw,16px);border-radius:15px;
                    }
                    #home .hero-credential {font-size:clamp(13px,4cqw,15px);padding-block:12px}
                    #home .hero-action .hero-symbol {width:36px;height:36px}
                    #home .hero-credential .hero-symbol {width:31px;height:31px}
                  }
                `}</style>
                <div className="hero-copy">
                  <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[.17em] text-[#FFAD59] sm:text-xs">
                    <span aria-hidden="true" className="h-0.5 w-9 bg-[#FF8C20]" />Long-form video production
                  </p>
                  <h1 className="mt-5 text-white">
                    <span className="block">Video Editing Agency</span>{' '}
                    <span className="block">for <span className="text-[#FF982F]">YouTube Creators</span></span>
                  </h1>
                  <p className="mt-5 max-w-[54ch] text-base leading-[1.7] text-[#CECECE] sm:text-lg">
                    We edit documentaries and faceless YouTube videos. Send your script and voice-over, or give us a topic and we’ll handle the full production.
                  </p>
                  <div className="hero-actions">
                    <a href="/pricing/#estimate" className="hero-action hero-quote">
                      <span className="hero-symbol" aria-hidden="true"><Calculator size={23}/></span>
                      Get a Quote
                      <ArrowRight size={21} className="hero-arrow" aria-hidden="true" />
                    </a>
                    <button type="button" onClick={() => window.location.assign('/portfolio/')} className="hero-action hero-work">
                      <span className="hero-symbol" aria-hidden="true"><Play size={19} fill="currentColor"/></span>
                      Explore Our Work
                      <ArrowUpRight size={21} className="hero-arrow" aria-hidden="true" />
                    </button>
                    <button type="button" aria-haspopup="dialog" onClick={() => document.getElementById('trade-license-dialog')?.showModal()} className="hero-action hero-credential">
                      <span className="hero-symbol" aria-hidden="true"><ShieldCheck size={22}/></span>
                      View Trade License
                      <ArrowUpRight size={18} className="hero-arrow" aria-hidden="true" />
                    </button>
                    <FounderCVButton />
                  </div>
                </div>

                {/* Animated hero statistics */}
                <style>{`
                  @keyframes learnifyStatReveal { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
                  @keyframes learnifyStatShine { 0%,65% { transform:translateX(-150%) skewX(-20deg); } 90%,100% { transform:translateX(350%) skewX(-20deg); } }
                  @media (prefers-reduced-motion: no-preference) {
                    .learnify-hero-stat { animation:learnifyStatReveal .65s ease-out both; }
                    .learnify-hero-stat-shine { animation:learnifyStatShine 6s ease-in-out infinite; }
                  }
                `}</style>
                <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#383838] pt-6 sm:grid-cols-4">
                  {[['Based in','BD','Bangladesh'],['Founder Experience','5','Years'],['Creative Team','5','Members'],['Transparent Rate','$1','/Min']].map(([label,value,unit],index) => (
                    <div key={label} style={{animationDelay: `${index * 140}ms`}} className="learnify-hero-stat group relative overflow-hidden rounded-2xl border border-[#FF8500]/25 bg-gradient-to-br from-[#302419] to-[#171717] p-3.5 transition-colors hover:border-[#FF8500]">
                      <span aria-hidden="true" className="learnify-hero-stat-shine pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent" style={{animationDelay: `${index * 450}ms`}} />
                      <span aria-hidden="true" className="mb-3 block h-1 w-7 rounded-full bg-[#FF8500] transition-all group-hover:w-12" />
                      <p className="text-[11px] font-medium text-[#D4D4D4]">{label}</p>
                      <p className="mt-1 flex flex-wrap items-baseline gap-x-1 font-heading font-extrabold text-white"><span className="text-2xl text-[#FF8500]">{value}</span><span className="text-xs">{unit === 'Since' ? '' : unit}</span></p>
                      {index === 3 && <p className="text-[10px] text-[#A3A3A3]">Starting rate</p>}
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Cinematic Post-Production Studio Preview Card */}
              <div className="min-w-0 lg:col-span-5">
                <style>{`
                  @keyframes lfStudioScan { 0% { transform: translateX(2%); } 100% { transform: translateX(98%); } }
                  @keyframes lfStudioGlow { 0%,100% { opacity: .45; } 50% { opacity: .85; } }
                  .lf-studio-playhead { animation: lfStudioScan 9s linear infinite; }
                  .lf-studio-glow { animation: lfStudioGlow 4s ease-in-out infinite; }
                  @media (prefers-reduced-motion: reduce) { .lf-studio-playhead,.lf-studio-glow { animation: none; } }
                `}</style>
                <div className="group relative isolate overflow-hidden rounded-3xl border border-[#FF8500]/50 bg-gradient-to-br from-[#302218] via-[#191919] to-[#101010] p-4 shadow-[0_20px_70px_rgba(255,133,0,0.13)] sm:p-5">
                  <div aria-hidden="true" className="lf-studio-glow pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-[#FFB45A] to-transparent shadow-[0_0_20px_3px_rgba(255,133,0,0.5)]" />
                  <div className="relative flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2"><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF8500] text-black"><Film className="h-4 w-4" aria-hidden="true" /></span><div><p className="text-[9px] font-bold tracking-widest text-[#FFAA45]">LEARNIFY CREATIVE STUDIO</p><p className="text-xs font-bold text-white">Post-Production Suite</p></div></div>
                    <span className="rounded-md border border-[#FF8500]/30 bg-[#FF8500]/10 px-2 py-1 text-[10px] font-bold text-[#FFB45A]">1080p / 4K Ready</span>
                  </div>
                  <div className="mt-3 overflow-hidden rounded-xl border border-white/10 bg-[#101010]">
                    <div className="flex items-center justify-between border-b border-white/10 px-3 py-2 text-[10px] text-[#B5B5B5]"><span>PROGRAM MONITOR</span><span>STUDIO PREVIEW</span></div>
                    <div className="relative flex aspect-[2.5/1] items-center justify-center overflow-hidden bg-gradient-to-br from-[#3B210F] via-[#151515] to-[#080808]">
                      <svg aria-hidden="true" viewBox="0 0 360 140" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="lfStudioLine"><stop stopColor="#FF8500" stopOpacity="0"/><stop offset=".5" stopColor="#FF8500"/><stop offset="1" stopColor="#FF8500" stopOpacity="0"/></linearGradient></defs>{Array.from({length:9},(_,i)=><path key={i} d={`M ${i*45} 0 V140 M0 ${i*18} H360`} stroke="#ffffff" strokeOpacity=".055"/>)}<path d="M0 115 L80 80 125 95 220 25 360 65 M0 130 L100 110 180 125 280 50 360 80" stroke="url(#lfStudioLine)" fill="none" strokeWidth="1.5"/></svg>
                      <div className="relative text-center"><p className="text-[9px] font-bold tracking-[.25em] text-[#FFAA45]">FROM RAW TO REMARKABLE</p><p className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-white">Create. <span className="text-[#FF8500]">Cut.</span> Deliver.</p><p className="mt-1 text-[10px] text-[#B5B5B5]">Professional video production</p></div>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    {[['Pr','Premiere Pro','Editing & storytelling','#C4A8FF','#2B1F47'],['Ae','After Effects','Motion & VFX','#9AA8FF','#1E1E4A']].map(([abbr,name,desc,color,bg])=><div key={abbr} className="flex min-w-0 items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-2 transition hover:border-[#FF8500]/60"><span style={{color,background:bg}} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-bold">{abbr}</span><div className="min-w-0"><p className="text-xs font-bold text-white">{name}</p><p className="text-[10px] text-[#B5B5B5]">{desc}</p></div></div>)}
                  </div>
                  <div className="mt-3 rounded-xl border border-white/10 bg-[#101010] p-3">
                    <div className="flex flex-wrap justify-between gap-1 text-[10px]"><span className="font-bold tracking-wider text-[#B5B5B5]">ILLUSTRATIVE TIMELINE</span><span className="font-mono text-[#FFAA45]">00:10:00 — 00:20:00</span></div>
                    <div className="mt-2 flex justify-between pl-7 font-mono text-[9px] text-[#999]"><span>00:00</span><span>00:10</span><span>00:20</span></div>
                    <div className="relative mt-1 space-y-1.5">
                      {[['V2','#FF8500',[35,24,35]],['V1','#397BD8',[25,40,29]],['A1','#159D77',[96]],['SFX','#9A72D8',[18,34,22]]].map(([label,color,widths])=><div key={label} className="flex items-center gap-1.5"><span className="w-6 shrink-0 font-mono text-[9px] text-[#B5B5B5]">{label}</span><div className="flex h-4 flex-1 gap-1 overflow-hidden rounded bg-white/5">{widths.map((w,i)=><span key={i} style={{width:w+'%',backgroundColor:color,backgroundImage:label==='A1'?'repeating-linear-gradient(90deg, transparent 0 3px, #ffffff55 3px 4px)':'repeating-linear-gradient(90deg, transparent 0 14px, #ffffff18 14px 15px)'}} className="rounded-sm border border-white/10" />)}</div></div>)}
                      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-7 right-0 overflow-clip"><div className="lf-studio-playhead absolute inset-0" style={{transform:'translateX(35%)'}}><span className="absolute inset-y-0 left-0 w-px bg-white shadow-[0_0_8px_#FF8500]" /><span className="absolute -top-1 -left-1 h-2 w-2 rounded-sm bg-[#FF8500]" /></div></div>
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <div className="rounded-xl border border-[#FF8500]/20 bg-[#FF8500]/5 p-3"><Clock className="mb-1 h-4 w-4 text-[#FF8500]" aria-hidden="true"/><p className="text-sm font-extrabold text-white">One-Day Delivery</p><p className="mt-1 text-[10px] text-[#B5B5B5]">10–20 minute videos</p></div>
                    <div className="rounded-xl border border-[#FF8500]/20 bg-[#FF8500]/5 p-3"><RefreshCw className="mb-1 h-4 w-4 text-[#FF8500]" aria-hidden="true"/><p className="text-sm font-extrabold text-[#FFAA45]">Unlimited</p><p className="mt-1 text-[10px] text-[#B5B5B5]">Free revisions</p></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            9. TRUST AND COMPANY HIGHLIGHTS SECTION (VERIFIED DATA ONLY)
           =================================================================== */}
        <section aria-labelledby="capacity-heading" className="border-b border-[#E5E5E5] bg-[#F7F7F7] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-[2rem] border border-[#E5E5E5] bg-white p-5 shadow-sm sm:p-9 lg:p-12">
              <div className="grid items-end gap-4 lg:grid-cols-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#A64B00]">Verified Agency Profile &amp; Production Capacity</p>
                  <h2 id="capacity-heading" className="mt-4 text-3xl font-extrabold tracking-tight text-[#121212] sm:text-4xl">Built for Consistent, <span className="text-[#A64B00]">Reliable Video Delivery</span></h2>
                </div>
                <p className="text-sm leading-relaxed text-[#525252] lg:justify-self-end">Reported operational capacity &amp; service standards</p>
              </div>
              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  [MapPin, 'BD', 'Based in Bangladesh', 'Our production team works from Narayanganj, Bangladesh.'],
                  [Award, '5 Years', 'Founder Experience', 'Led by founder Md Shiam Ahmed with hands-on post-production expertise.'],
                  [Users, '5', 'Team Members', 'A dedicated five-member creative team including the founder.'],
                  [Film, 'Up to 3', 'Projects Per Day', 'Reported daily production capacity depending on project requirements.'],
                  [Clock, 'One Day', 'Delivery for 10–20 Minute Videos', 'Fast turnaround for standard YouTube video lengths.'],
                  [RefreshCw, 'Unlimited', 'Free Revisions', 'We refine every edit until your video matches your creative vision.']
                ].map(([Icon, value, label, description], index) => (
                  <article key={label} className={`group flex min-w-0 flex-col rounded-2xl border p-5 transition duration-300 motion-safe:hover:-translate-y-1 hover:shadow-lg sm:p-6 ${index >= 3 ? 'border-[#333333] bg-[#121212] text-white' : 'border-[#E5E5E5] bg-[#FAFAFA] text-[#121212] hover:border-[#FF8500]'}`}>
                    <div className="flex items-center justify-between gap-3">
                      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${index >= 3 ? 'bg-[#FF8500] text-[#121212]' : 'bg-orange-50 text-[#A64B00]'}`}><Icon className="h-5 w-5" aria-hidden="true" /></div>
                      <span aria-hidden="true" className={`text-xs font-bold tracking-widest ${index >= 3 ? 'text-[#A3A3A3]' : 'text-[#737373]'}`}>{index >= 3 ? 'CAPACITY' : 'PROFILE'}</span>
                    </div>
                    <p className={`mt-5 break-words font-heading text-3xl font-extrabold tracking-tight ${index >= 3 ? 'text-[#FF8500]' : 'text-[#A64B00]'}`}>{value}</p>
                    <h3 className="mt-1 text-base font-bold">{label}</h3>
                    <p className={`mt-3 flex-1 text-sm leading-relaxed ${index >= 3 ? 'text-[#D4D4D4]' : 'text-[#525252]'}`}>{description}</p>
                    <div aria-hidden="true" className="mt-5 h-1 w-8 rounded-full bg-[#FF8500] transition-all motion-safe:group-hover:w-16" />
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            10. ABOUT LEARNIFY SECTION
           =================================================================== */}
        <section id="about" className="relative overflow-hidden bg-white py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-start gap-10 lg:grid-cols-12">
              {/* Narrative Copy */}
              <div className="min-w-0 lg:col-span-7">
                <span className="inline-flex rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#A64B00]">
                  About Learnify
                </span>
                <h2 className="mt-5 max-w-xl text-3xl font-extrabold tracking-tight text-[#121212] sm:text-5xl">
                  Your Reliable <span className="text-[#A64B00]">Creative Production</span> Partner
                </h2>

                <div className="mt-6 space-y-4 border-l-2 border-[#FF8500] pl-5 text-sm leading-relaxed text-[#3A3A3A] sm:text-base">
                  <p>
                    Learnify is a YouTube video editing and production team based in Narayanganj,
                    Bangladesh. We operate as Learnify Computer Center.
                  </p>
                  <p>
                    Founded by Md Shiam Ahmed, a video editor with five years of professional
                    experience, Learnify brings together a dedicated five-member creative team to
                    support YouTube creators, content owners, and digital media businesses.
                  </p>
                  <p>
                    We specialize in professional video editing and complete YouTube video
                    production, transforming ideas, scripts, and voice-overs into engaging visual
                    stories.
                  </p>
                  <p>
                    Using Adobe Premiere Pro and Adobe After Effects, our team focuses on creative
                    storytelling, smooth pacing, professional visuals, and attention to detail.
                  </p>
                  <p>
                    Whether you need a reliable editing team or a complete production partner,
                    Learnify offers flexible and affordable solutions tailored to your content
                    requirements.
                  </p>
                </div>

                <div className="mt-8 grid grid-cols-2 gap-2 sm:gap-4">
                  {[["Narayanganj","Based in Bangladesh"],["5","Team members"],["5 years","Founder experience"]].map(([value,label]) => (<div key={label} className="first:col-span-2 min-w-0 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-3 sm:p-5"><p className="font-heading text-xl font-extrabold text-[#A64B00] sm:text-3xl">{value}</p><p className="mt-1 text-xs font-medium text-[#525252]">{label}</p></div>))}
                </div>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => { window.location.assign('/services/'); }}
                    className="group inline-flex min-h-[50px] items-center justify-center gap-3 rounded-xl border border-[#39332D] bg-gradient-to-r from-[#24201C] to-[#121212] px-5 py-3 text-sm font-bold text-white shadow-md transition duration-300 hover:-translate-y-0.5 hover:border-[#FF8500] hover:shadow-[0_10px_26px_rgba(255,133,0,0.18)] focus:outline-none focus:ring-2 focus:ring-[#FF8500] sm:px-6"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF8500] text-[#121212] transition-transform duration-300 group-hover:scale-110"><Film className="h-4 w-4" /></span>
                    <span>Explore Service Packages</span>
                    <ArrowRight className="h-4 w-4 text-[#FF8500] transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                  <button
                    type="button"
                    onClick={() => { window.location.assign('/team/'); }}
                    className="group inline-flex min-h-[50px] items-center justify-center gap-3 rounded-xl border border-[#39332D] bg-gradient-to-r from-[#24201C] to-[#121212] px-5 py-3 text-sm font-bold text-white shadow-md transition duration-300 hover:-translate-y-0.5 hover:border-[#FF8500] hover:shadow-[0_10px_26px_rgba(255,133,0,0.18)] focus:outline-none focus:ring-2 focus:ring-[#FF8500] sm:px-6"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF8500] text-[#121212] transition-transform duration-300 group-hover:scale-110"><Users className="h-4 w-4" /></span>
                    <span>Meet Our 5-Member Team</span>
                    <ArrowRight className="h-4 w-4 text-[#FF8500] transition-transform duration-300 group-hover:translate-x-1" />
                  </button>
                </div>
              </div>

              {/* Right Column: Mission, Vision & Software Stack */}
              <div className="min-w-0 space-y-4 lg:col-span-5">
                <div className="relative overflow-hidden rounded-3xl border border-[#E5E5E5] bg-[#FAFAFA] p-6 shadow-sm transition-shadow hover:shadow-lg sm:p-8">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF8500] text-[#121212]">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <span aria-hidden="true" className="absolute right-6 top-5 font-heading text-5xl font-extrabold text-[#E5E5E5]">01</span>
                  <h3 className="mt-4 text-xl font-extrabold text-[#121212]">Our Mission</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#404040]">
                    To make professional video production accessible, reliable, and affordable for
                    creators and businesses worldwide.
                  </p>
                </div>

                <div className="relative overflow-hidden rounded-3xl border border-[#E5E5E5] bg-[#FAFAFA] p-6 shadow-sm transition-shadow hover:shadow-lg sm:p-8">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#121212] text-[#FF8500]">
                    <Video className="h-5 w-5" />
                  </div>
                  <span aria-hidden="true" className="absolute right-6 top-5 font-heading text-5xl font-extrabold text-[#E5E5E5]">02</span>
                  <h3 className="mt-4 text-xl font-extrabold text-[#121212]">Our Vision</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#404040]">
                    To become a trusted long-term creative production partner for YouTube creators
                    and digital media businesses around the world.
                  </p>
                </div>

                <div className="relative overflow-hidden rounded-3xl border border-[#FF8500]/40 bg-gradient-to-br from-[#302218] via-[#171717] to-[#101010] p-5 text-white shadow-xl sm:p-7">
                  <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full border border-[#FF8500]/20 bg-[#FF8500]/5" />
                  <div className="relative">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#FF9B32]">Industry-Standard Editing Software</p>
                    <h3 className="mt-2 font-heading text-xl font-bold text-white">Our Creative <span className="text-[#FF8500]">Toolkit</span></h3>
                    <p className="mt-1 text-xs text-[#BDBDBD]">Professional tools. Creative precision.</p>
                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                      {[{ mark: 'Pr', name: 'Adobe Premiere Pro', detail: 'Editing & storytelling', color: '#C4A8FF', surface: '#2B1F47' }, { mark: 'Ae', name: 'Adobe After Effects', detail: 'Motion graphics & VFX', color: '#AAB5FF', surface: '#1E1E4A' }].map((tool) => (
                        <div key={tool.mark} className="group rounded-2xl border border-white/10 bg-white/5 p-3 transition-all duration-300 hover:border-[#FF8500]/60 hover:bg-white/10 motion-safe:hover:-translate-y-1">
                          <div className="flex items-center gap-3">
                            <span style={{ backgroundColor: tool.surface, color: tool.color, borderColor: tool.color }} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border font-heading text-lg font-bold shadow-lg">{tool.mark}</span>
                            <div className="min-w-0"><p className="text-sm font-bold leading-tight text-white">{tool.name}</p><p className="mt-1 text-[10px] leading-relaxed text-[#BDBDBD]">{tool.detail}</p></div>
                          </div>
                          <div aria-hidden="true" className="mt-3 h-1 overflow-hidden rounded-full bg-white/10"><div style={{ backgroundColor: tool.color }} className="h-full w-2/3 rounded-full transition-all duration-500 motion-safe:group-hover:w-full" /></div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-white/10 pt-3 text-[10px] font-medium text-[#D4D4D4]"><span className="h-2 w-2 rounded-full bg-[#FF8500]" /> Adobe Creative Suite <span className="text-[#FF9B32]">•</span> Post-production workflow</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            11. SERVICES SECTION (TWO CLEAR, TRANSPARENT PACKAGES)
           =================================================================== */}
        <section id="services" className="relative overflow-hidden bg-[#F7F7F7] py-20 sm:py-28">
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative isolate mx-auto max-w-4xl overflow-hidden px-4 py-5 text-center sm:px-8 sm:py-8">
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(255,133,0,0.09),transparent_70%)]" />
              <div className="flex items-center justify-center gap-3">
                <span aria-hidden="true" className="h-px w-8 bg-gradient-to-r from-transparent to-[#FF8500] sm:w-16" />
                <span className="inline-flex items-center gap-2 rounded-full border border-[#FF8500]/35 bg-[#FFF3E5] px-4 py-2 text-[11px] font-extrabold uppercase tracking-widest text-[#9A4500]"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#FF8500] shadow-[0_0_8px_rgba(255,133,0,0.5)]" />What We Offer</span>
                <span aria-hidden="true" className="h-px w-8 bg-gradient-to-l from-transparent to-[#FF8500] sm:w-16" />
              </div>
              <h2 className="mt-5 text-3xl font-extrabold leading-[1.08] tracking-tight text-[#121212] sm:text-5xl lg:text-6xl">
                Professional Video<br className="hidden sm:block" /> <span className="bg-gradient-to-r from-[#994500] via-[#C45A00] to-[#A64B00] bg-clip-text text-transparent">Production Services</span>
              </h2>
              <div aria-hidden="true" className="mx-auto mt-5 flex items-center justify-center gap-1.5"><span className="h-1 w-8 rounded-full bg-[#FF8500]" /><span className="h-1 w-3 rounded-full bg-[#FF8500]/50" /><span className="h-1 w-1 rounded-full bg-[#FF8500]/30" /></div>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#525252] sm:text-base">
                From individual video editing to complete content production, choose the service that fits your creative needs.
              </p>
              <p className="mt-5 flex flex-wrap justify-center gap-x-5 text-sm font-semibold">
                <a href="/portfolio/#documentary-samples" className="inline-flex min-h-[44px] items-center underline underline-offset-4">View Portfolio</a>
                <a href="/pricing/#estimate" className="inline-flex min-h-[44px] items-center underline underline-offset-4">Calculate Pricing</a>
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-[#303030]">
                <span className="rounded-full border border-black/10 bg-white px-3 py-2"><span aria-hidden="true" className="mr-1.5 text-[#A64B00]">01</span>Professional Editing</span>
                <span className="rounded-full border border-[#FF8500]/30 bg-white px-3 py-2"><span aria-hidden="true" className="mr-1.5 text-[#A64B00]">02</span>Complete Production</span>
              </div>
            </div>

            <div className="mt-14 grid items-stretch gap-6 lg:grid-cols-2">
              {SERVICE_PACKAGES.map((pkg) => (
                <article
                  key={pkg.id}
                  className={`group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl bg-white p-6 shadow-lg transition-shadow hover:shadow-xl sm:p-9 ${
                    pkg.highlighted
                      ? 'border-2 border-[#FF8500] shadow-orange-100'
                      : 'border border-[#D4D4D4]'
                  }`}
                >
                  <div>
                    <div aria-hidden="true" className={`absolute inset-x-0 top-0 h-1.5 ${pkg.highlighted ? 'bg-[#FF8500]' : 'bg-[#121212]'}`} />
                    <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#121212] text-[#FF8500] shadow-md"><Film className="h-7 w-7" aria-hidden="true" /></div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-widest text-[#525252]">
                        {pkg.code}
                      </span>
                      {pkg.badge && (
                        <span className="rounded-full bg-[#FF8500] px-3 py-1 text-xs font-bold text-[#121212]">
                          {pkg.badge}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-[#121212] sm:text-3xl">{pkg.name}</h3>
                    <div className={`mt-5 rounded-2xl p-5 ${pkg.highlighted ? 'bg-[#121212] text-white' : 'bg-[#F5F5F5] text-[#121212]'}`}>
                      <p className="text-xs font-semibold uppercase tracking-widest opacity-80">Starting at</p>
                      <p className="mt-1 flex flex-wrap items-baseline gap-2"><span className={`font-heading text-5xl font-extrabold ${pkg.highlighted ? 'text-[#FF8500]' : 'text-[#A64B00]'}`}>${pkg.rate}</span><span className="text-sm font-semibold">/ minute</span></p>
                      <p className="mt-2 text-xs opacity-80">Based on final video duration</p>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#404040]">{pkg.idealFor}</p>

                    {/* Client Provides Box */}
                    <div className="mt-6 rounded-2xl border border-[#E5E5E5] bg-[#FAFAFA] p-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#121212]">
                        Client Provides:
                      </p>
                      <ul className="mt-2.5 flex flex-wrap gap-2">
                        {pkg.clientProvides.map((item) => (
                          <li
                            key={item}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D4D4D4] bg-white px-3 py-1.5 text-xs font-semibold text-[#242424]"
                          >
                            <FileText className="h-3.5 w-3.5 text-[#D96B00]" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Learnify Delivers List */}
                    <div className="mt-6">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#121212]">
                        Learnify Delivers:
                      </p>
                      <ul className="mt-4 grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                        {pkg.deliverables.map((item) => (
                          <li key={item} className="flex items-start gap-2.5 rounded-lg bg-[#FAFAFA] p-2.5 text-sm leading-relaxed text-[#303030]">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#A64B00]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Package CTA Actions */}
                  <div className="mt-8 flex flex-col gap-2.5 border-t border-[#E5E5E5] pt-6 xl:flex-row">
                    <a
                      href={pkg.id === 'editing' ? '/pricing/?service=editing#estimate' : '/pricing/#estimate'}
                      className={`group inline-flex min-h-[54px] flex-1 items-center justify-center gap-2 rounded-2xl border border-[#FF8500]/40 px-4 py-3 text-sm font-bold shadow-lg transition-all duration-300 motion-safe:hover:-translate-y-1 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#FF8500] ${
                        pkg.highlighted
                          ? 'bg-gradient-to-r from-[#FF8500] to-[#FFB347] text-[#121212] hover:shadow-orange-300/60'
                          : 'bg-gradient-to-br from-[#303030] to-[#121212] text-white hover:shadow-orange-300/40'
                      }`}
                    >
                      {pkg.highlighted ? <Sparkles className="h-4 w-4 shrink-0"/> : <Film className="h-4 w-4 shrink-0 text-[#FF8500]"/>}
                      <span>{pkg.ctaText}</span>
                      <ArrowRight className="h-4 w-4 shrink-0 transition-transform motion-safe:group-hover:translate-x-1" />
                    </a>

                    <a
                      href={buildWhatsAppLink(
                        `Hello Learnify! I am interested in ${pkg.name} (${pkg.priceLabel}). Please let me know how we can get started.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border border-emerald-200 bg-gradient-to-br from-white to-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800 shadow-sm transition-all duration-300 motion-safe:hover:-translate-y-1 hover:border-emerald-500 hover:shadow-md focus-visible:ring-2 focus-visible:ring-emerald-600"
                    >
                      <MessageSquare className="h-4 w-4 shrink-0 text-emerald-600"/>
                      WhatsApp Inquiry
                      <ExternalLink className="h-3.5 w-3.5 shrink-0 transition-transform motion-safe:group-hover:-translate-y-0.5" />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ===================================================================
            12. PORTFOLIO SECTION (VERIFIED PROJECTS, FILTERS & MODAL)
           =================================================================== */}
        <section id="portfolio" className="bg-[radial-gradient(ellipse_at_top_right,_#35210f_0%,_#121212_42%)] py-20 text-white sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <span className="inline-flex rounded-full border border-[#FF8500]/30 bg-[#FF8500]/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#FF8500]">
                  Portfolio &amp; Channel Showcase
                </span>
                <h2 className="mt-5 max-w-3xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                  Our Work <span className="text-[#FF8500]">Speaks for Itself</span>
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#A3A3A3] sm:text-base">
                  Explore selected video editing and production projects across YouTube and
                  Facebook.
                </p>
              </div>

              {/* Accessible Category Filter Pills */}
              <div
                role="group"
                aria-label="Filter portfolio projects"
                className="grid grid-cols-2 gap-2 rounded-2xl border border-[#FF8500]/30 bg-gradient-to-br from-[#29221a] to-[#141414] p-3 shadow-xl"
              >
                {['All Projects', 'Client Projects', 'YouTube Projects', 'Facebook Projects'].map(
                  (filterName) => {
                    const active = portfolioFilter === filterName;
                    return (
                      <button
                        key={filterName}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setPortfolioFilter(filterName)}
                        className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-all duration-300 motion-safe:hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-[#FF8500] sm:text-sm ${
                          active
                            ? 'border-[#FFB347] bg-gradient-to-r from-[#FF8500] to-[#FFB347] text-[#121212] shadow-lg shadow-orange-500/20'
                            : 'border-[#444444] bg-[#242424] text-[#E5E5E5] hover:border-[#FF8500] hover:text-white'
                        }`}
                      >
                        {filterName === "All Projects" ? <Layers className="h-4 w-4 shrink-0"/> : filterName === "Client Projects" ? <Users className="h-4 w-4 shrink-0"/> : filterName === "YouTube Projects" ? <Play className="h-4 w-4 shrink-0"/> : <Video className="h-4 w-4 shrink-0"/>}
                        {filterName}
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            {portfolioFilter === 'All Projects' && (
              <div className="mt-12 rounded-3xl border border-[#FF8500]/25 bg-[#1A1A1A] p-5 shadow-xl sm:p-8">
                <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FF8500]"><Sparkles className="h-4 w-4" /> Curated showcase</div><h3 className="text-2xl font-extrabold text-white sm:text-3xl">Featured Projects</h3>
                <p className="mt-1 text-sm text-[#A3A3A3]">Explore selected examples across our media projects.</p>
                <div className="mt-6 grid gap-5 sm:grid-cols-3">
                  {[PORTFOLIO_PROJECTS[0], PORTFOLIO_PROJECTS[6], PORTFOLIO_PROJECTS[9]].map(project => (
                    <button key={project.id} type="button" onClick={() => { trackEvent('portfolio_preview'); setSelectedProject(project); }} className="group overflow-hidden rounded-2xl border border-[#383838] bg-[#121212] text-left transition hover:border-[#FF8500] motion-safe:hover:-translate-y-1 focus-visible:ring-2 focus-visible:ring-[#FF8500]">
                      <div className="relative aspect-video overflow-hidden bg-[#242424]">
                        <img src={project.thumbnail} alt={project.title || "Video project preview"} loading="lazy" decoding="async" onError={retryProjectImage} className="absolute inset-0 h-full w-full object-cover transition duration-500 motion-safe:group-hover:scale-105" />
                        <span className="absolute inset-0 flex items-center justify-center"><span className="rounded-full bg-[#FF8500] p-3 text-[#121212]"><Play className="h-5 w-5 fill-current" /></span></span>
                      </div>
                      <span className="block px-4 pt-4 text-xs font-bold uppercase tracking-wider text-[#FF8500]">{project.platform} · Featured</span><span className="block p-4 pt-2 text-base font-bold text-white">{project.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="mt-8 flex flex-wrap items-center gap-3 border-b border-[#383838] pb-4"><Film className="h-5 w-5 text-[#FF8500]" /><span className="font-bold text-white">Project collection</span><p className="ml-auto rounded-full border border-[#444] px-4 py-2 text-sm text-[#D4D4D4]" aria-live="polite"><span className="font-bold text-[#FF8500]">{filteredProjects.length}</span> projects</p></div>
            {/* Responsive Portfolio Grid */}
            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              {filteredProjects.map((project) => (
                <article
                  key={project.id}
                  className="group flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl border border-[#383838] bg-gradient-to-b from-[#242424] to-[#191919] transition hover:border-[#FF8500]/70 motion-safe:hover:-translate-y-1 hover:shadow-xl"
                >
                  <div>
                    <button type="button" onClick={() => { trackEvent('portfolio_preview'); setSelectedProject(project); }} aria-label={`Video preview ${project.category} ${project.platform} — ${project.title}`} className="relative block aspect-video w-full overflow-hidden border-b border-[#333333] bg-[#242424] text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FF8500] focus-visible:outline-offset-[-3px]">
                      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-[#583214] via-[#211c18] to-[#121212]"><Film className="absolute bottom-4 left-4 h-8 w-8 text-[#FF8500]" /></span>
                      {project.thumbnail && <img src={project.thumbnail} alt={project.title || "Video project preview"} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={retryProjectImage} className="absolute inset-0 h-full w-full object-cover transition duration-300 motion-safe:group-hover:scale-105" />}
                      <span className="absolute left-3 top-3 rounded-full bg-[#121212]/90 px-3 py-1 text-xs font-semibold text-white">{project.category}</span>{' '}
                      <span className="absolute right-3 top-3 rounded-full bg-[#121212]/90 px-3 py-1 text-xs font-medium text-white">{project.platform}</span>
                      <span className="absolute inset-0 flex items-center justify-center"><span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#FF8500] text-[#121212] shadow-lg transition group-hover:bg-[#ff9624]"><Play className="ml-0.5 h-6 w-6 fill-current" /></span></span>
                    </button>

                    <div className="p-6"><span className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FF8500]"><Film className="h-4 w-4" /> Editing showcase</span>
                      <h3 className="text-xl font-bold text-white">{project.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#A3A3A3]">
                        {project.summary}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2A2A2A] px-6 py-4">
                    <button
                      type="button"
                      aria-label={`Project Preview — ${project.title}`}
                      onClick={() => { trackEvent('portfolio_preview'); setSelectedProject(project); }}
                      className="inline-flex min-h-[42px] items-center gap-1.5 text-sm font-semibold text-white transition hover:text-[#FF8500]"
                    >
                      <Play className="h-4 w-4 text-[#FF8500]" />
                      Project Preview
                    </button>

                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#333333] bg-[#242424] px-4 py-2 text-xs font-semibold text-white transition hover:border-[#FF8500] hover:text-[#FF8500] sm:text-sm"
                    >
                      Watch on {project.platform}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </article>
              ))}
            </div>

            {/* Complete Google Drive Project Library Banner */}
            <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl border border-[#FF8500]/30 bg-gradient-to-r from-[#292014] to-[#1A1A1A] p-6 sm:p-8 lg:flex-row lg:items-center">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#FF8500]">
                  Complete Project Library
                </span>
                <h3 className="mt-1 text-xl font-bold text-white sm:text-2xl">
                  Explore Additional Edited Video Samples on Google Drive
                </h3>
                <p className="mt-1.5 max-w-2xl text-sm text-[#A3A3A3]">
                  Browse our organized Google Drive portfolio folder to review sample edits across
                  different video lengths and formats.
                </p>
              </div>
              <style>{`
                @keyframes learnifyLibraryShimmerHome {
                  0%, 48% { transform: translateX(-170%) skewX(-18deg); opacity: 0; }
                  58% { opacity: .95; }
                  100% { transform: translateX(470%) skewX(-18deg); opacity: 0; }
                }
                @keyframes learnifyLibraryGlowHome {
                  0%, 100% { box-shadow: 0 0 0 0 rgba(255,133,0,.20), 0 8px 24px rgba(255,133,0,.24); }
                  50% { box-shadow: 0 0 0 7px rgba(255,133,0,.08), 0 12px 36px rgba(255,133,0,.48); }
                }
                @keyframes learnifyLibraryIconHome {
                  0%, 82%, 100% { transform: translateY(0) rotate(0); }
                  88% { transform: translateY(-3px) rotate(-8deg); }
                  94% { transform: translateY(0) rotate(5deg); }
                }
                @media (prefers-reduced-motion: no-preference) {
                  .learnify-library-shimmer-home { animation: learnifyLibraryShimmerHome 2.7s ease-in-out infinite; }
                  .learnify-library-cta-home { animation: learnifyLibraryGlowHome 2.4s ease-in-out infinite; }
                  .learnify-library-icon-home { animation: learnifyLibraryIconHome 3.2s ease-in-out infinite; }
                }
                @media (prefers-reduced-motion: reduce) {
                  .learnify-library-shimmer-home, .learnify-library-cta-home, .learnify-library-icon-home { animation: none !important; }
                }
              `}</style>
              <a
                href={SITE_CONFIG.drivePortfolioUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Browse our work Explore Our Full Project Library on Google Drive (opens in a new tab)"
                className="learnify-library-cta-home group relative isolate inline-flex min-h-[66px] shrink-0 items-center justify-center gap-3 overflow-hidden rounded-2xl border border-[#FFD09A] bg-gradient-to-r from-[#FF7900] via-[#FFA126] to-[#FF8500] px-5 py-3 text-left text-[#17100A] transition duration-300 hover:-translate-y-1 hover:scale-[1.025] hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-[#171717] sm:px-6"
              >
                <span aria-hidden="true" className="learnify-library-shimmer-home pointer-events-none absolute inset-y-[-40%] left-0 w-1/3 -translate-x-[170%] bg-gradient-to-r from-transparent via-white/80 to-transparent blur-[2px]" />
                <span className="learnify-library-icon-home relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-black/10 bg-[#171717] text-[#FF9A1F] shadow-inner transition duration-300 group-hover:rotate-[-8deg] group-hover:scale-110">
                  <FolderOpen className="h-5 w-5" />
                </span>
                <span className="relative flex flex-col gap-0.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#3A210B]">Browse our work</span>{' '}
                  <span className="text-sm font-extrabold leading-tight sm:text-[15px]">Explore Our Full Project Library</span>
                </span>
                <span className="relative ml-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#171717] text-[#FF9A1F] shadow-md transition duration-300 group-hover:translate-x-1 group-hover:rotate-[-8deg]">
                  <ExternalLink className="h-4 w-4" />
                </span>
              </a>
            </div>
          </div>
        </section>

        {/* ===================================================================
            13 & 14. TRANSPARENT PRICING & INTERACTIVE REAL-TIME CALCULATOR
           =================================================================== */}
        <section id="pricing" className="bg-[#F7F7F7] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#A64B00]">
                Transparent Per-Minute Rates
              </span>
              <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-[#121212] sm:text-5xl">
                Simple, Transparent &amp; <span className="text-[#A64B00]">Affordable Pricing</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#525252] sm:text-base">
                Pay according to the final video duration. Choose professional editing or complete
                video production based on your content requirements.
              </p>
            </div>

            {/* Two Pricing Summary Cards */}
            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              <div className="relative overflow-hidden rounded-3xl border border-[#E5E5E5] bg-white p-6 shadow-sm transition-colors hover:border-[#FF8500] sm:p-8">
                <span className="text-xs font-bold uppercase tracking-wider text-[#525252]">
                  Package 01
                </span>
                <h3 className="mt-1 text-xl font-bold text-[#121212]">
                  Professional Video Editing
                </h3>
                <p className="mt-3 font-heading text-3xl font-extrabold text-[#121212]">
                  <span className="block text-sm font-semibold text-[#525252]">Starting at</span><span className="text-5xl text-[#A64B00] sm:text-6xl">$1</span><span className="ml-2 text-lg font-semibold">/minute</span>
                </p>
                <p className="mt-2 text-sm text-[#525252]">
                  Formula: Final Video Duration in Minutes × $1
                </p>
                <div className="mt-5 border-t border-[#E5E5E5] pt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#525252]">Client Provides:</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-2 rounded-lg border border-orange-100 bg-orange-50 text-[#121212] px-3 py-2 text-xs font-semibold"><FileText aria-hidden="true" className="h-4 w-4 text-[#A64B00]" />Video Script</span>
                    <span className="inline-flex items-center gap-2 rounded-lg border border-orange-100 bg-orange-50 text-[#121212] px-3 py-2 text-xs font-semibold"><Mic aria-hidden="true" className="h-4 w-4 text-[#A64B00]" />Voice-over Audio</span>
                  </div>
                </div>
              </div>

              <div className="relative overflow-hidden rounded-3xl border border-[#FF8500] bg-gradient-to-br from-[#292017] via-[#171717] to-[#121212] p-6 text-white shadow-lg sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#FF8500]">
                    Package 02
                  </span>
                  <span className="rounded-full bg-[#FF8500] px-2.5 py-0.5 text-[11px] font-bold text-[#121212]">
                    Complete Solution
                  </span>
                </div>
                <h3 className="mt-1 text-xl font-bold text-white">Complete Video Production</h3>
                <p className="mt-3 font-heading text-3xl font-extrabold text-white">
                  <span className="block text-sm font-semibold text-[#D4D4D4]">Starting at</span><span className="text-5xl text-[#FF8500] sm:text-6xl">$2</span><span className="ml-2 text-lg font-semibold">/minute</span>
                </p>
                <p className="mt-2 text-sm text-[#A3A3A3]">
                  Formula: Final Video Duration in Minutes × $2
                </p>
                <div className="mt-5 border-t border-white/15 pt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#D4D4D4]">Client Provides:</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <span className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 text-white px-3 py-2 text-xs font-semibold"><Video aria-hidden="true" className="h-4 w-4 text-[#FF8500]" />Video Topic or Idea</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Pricing Reference Table + Real-Time Price Calculator */}
            <div className="mt-8 grid items-start gap-6 lg:grid-cols-12">
              {/* Left: Responsive Pricing Reference Table */}
              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-3xl border border-[#FF8500]/40 bg-white shadow-xl">
                  <div className="border-b border-[#E5E5E5] bg-gradient-to-br from-[#392719] via-[#202020] to-[#121212] px-5 py-6 sm:px-6">
                    <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FF8500]"><Calculator className="h-5 w-5"/> Transparent pricing • USD</div><h3 className="text-xl font-bold text-white">
                      Standard Duration Pricing Guide
                    </h3>
                    <p className="mt-1 text-xs text-[#D4D4D4]">
                      All prices in USD based on final delivered video duration
                    </p>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-b border-[#E5E5E5] bg-white text-xs font-bold uppercase tracking-wider text-[#525252]">
                          <th scope="col" className="px-4 py-3.5 sm:px-6">
                            Video Duration
                          </th>
                          <th scope="col" className="px-4 py-3.5 sm:px-6">
                            Professional Editing<span className="mt-1 block text-sm text-[#303030]">$1 / min</span></th>
                          <th scope="col" className="px-4 py-3.5 text-[#A64B00] sm:px-6">
                            Complete Production<span className="mt-1 block text-sm text-[#A64B00]">$2 / min</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E5E5]">
                        {PRICING_TABLE_ROWS.map((row) => (
                          <tr key={row.minutes} className="even:bg-[#FAFAFA] transition-colors hover:bg-orange-50">
                            <td className="px-4 py-3.5 font-semibold text-[#121212] sm:px-6">
                              <span className="inline-flex items-center gap-2"><Clock className="h-4 w-4 shrink-0 text-[#A64B00]"/>{row.minutes} min</span>
                            </td>
                            <td className="px-4 py-3.5 font-medium text-[#303030] sm:px-6">
                              ${row.editing}
                            </td>
                            <td className="bg-orange-50 px-4 py-3.5 font-extrabold text-[#A64B00] sm:px-6">
                              ${row.production}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="border-t border-[#E5E5E5] bg-[#F7F7F7] px-5 py-4 text-xs leading-relaxed text-[#525252] sm:px-6">
                    Final pricing is based on the delivered video&apos;s total duration. Additional
                    requirements outside the package can be discussed separately before starting the
                    project.
                  </div>
                </div>
              </div>

              {/* Right: Interactive Real-Time Price Calculator */}
              <div className="lg:col-span-6">
                <div className="rounded-3xl border border-[#FF8500]/40 bg-gradient-to-br from-[#25211C] via-[#171717] to-[#121212] p-5 text-white shadow-xl sm:p-8">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF8500] text-[#121212]">
                      <Calculator className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white sm:text-xl">
                        Instant Project Price Calculator
                      </h3>
                      <p className="text-xs text-[#A3A3A3]">
                        Calculate your estimated base price in real time
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 space-y-5">
                    {/* Input 1: Service Package */}
                    <div>
                      <div
                        id="calc-package-label"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#D4D4D4]"
                      >
                        1. Service Package
                      </div>
                      <div role="group" aria-labelledby="calc-package-label" className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {[
                          {
                            label: 'Professional Video Editing',
                            sub: '$1 / minute'
                          },
                          {
                            label: 'Complete Video Production',
                            sub: '$2 / minute'
                          }
                        ].map((option) => {
                          const selected = calcPackage === option.label;
                          return (
                            <button
                              key={option.label}
                              type="button"
                              onClick={() => setCalcPackage(option.label)}
                              aria-pressed={selected}
                              className={`flex min-h-[54px] flex-col items-start justify-center rounded-xl border p-3.5 text-left transition focus:outline-none focus:ring-2 focus:ring-[#FF8500] ${
                                selected
                                  ? 'border-[#FF8500] bg-[#FF8500]/15 text-white'
                                  : 'border-[#333333] bg-[#1E1E1E] text-[#D4D4D4] hover:border-[#525252]'
                              }`}
                            >
                              <span className="text-xs font-bold">{option.label}</span>
                              <span className="mt-0.5 text-[11px] font-semibold text-[#FF8500]">
                                {option.sub}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Input 2 & 3: Video Duration & Number of Videos */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="calc-duration"
                          className="block text-xs font-semibold uppercase tracking-wider text-[#D4D4D4]"
                        >
                          2. Video Duration (Minutes)
                        </label>
                        <input
                          id="calc-duration"
                          aria-invalid={!calculatorSummary.isDurationValid}
                          max="600"
                          type="number"
                          inputMode="decimal"
                          min="0.5"
                          step="0.01"
                          value={calcDuration}
                          onChange={(e) => setCalcDuration(e.target.value)}
                          placeholder="20"
                          className="mt-2 min-h-[46px] w-full rounded-xl border border-[#333333] bg-[#1E1E1E] px-4 py-2.5 text-sm font-semibold text-white placeholder-[#737373] focus:border-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"
                        />
                        {!calculatorSummary.isDurationValid && (
                          <p className="mt-1.5 text-xs text-amber-400" role="alert">
                            Enter a duration between 0.5 and 600 minutes with up to two decimal places.
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="calc-videos"
                          className="block text-xs font-semibold uppercase tracking-wider text-[#D4D4D4]"
                        >
                          3. Number of Videos
                        </label>
                        <input
                          id="calc-videos"
                          aria-invalid={!calculatorSummary.isVideosValid}
                          max="100"
                          type="number"
                          inputMode="numeric"
                          min="1"
                          step="1"
                          value={calcVideos}
                          onChange={(e) => setCalcVideos(e.target.value)}
                          placeholder="1"
                          className="mt-2 min-h-[46px] w-full rounded-xl border border-[#333333] bg-[#1E1E1E] px-4 py-2.5 text-sm font-semibold text-white placeholder-[#737373] focus:border-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"
                        />
                        {!calculatorSummary.isVideosValid && (
                          <p className="mt-1.5 text-xs text-amber-400" role="alert">
                            Enter a whole number between 1 and 100.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Input 4: Optional Project Requirements */}
                    <div>
                      <label
                        htmlFor="calc-requirements"
                        className="block text-xs font-semibold uppercase tracking-wider text-[#D4D4D4]"
                      >
                        4. Optional Project Requirements
                      </label>
                      <textarea
                        id="calc-requirements"
                        rows={2}
                        maxLength={QUOTE_LIMITS.projectDescription}
                        value={calcRequirements}
                        onChange={(e) => setCalcRequirements(e.target.value)}
                        placeholder="e.g., Documentary pacing, specific style references, or target schedule..."
                        className="mt-2 w-full rounded-xl border border-[#333333] bg-[#1E1E1E] px-4 py-2.5 text-sm text-white placeholder-[#737373] focus:border-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"
                      />
                    </div>

                    {/* Live Calculation Breakdown Panel */}
                    <div
                      aria-live="polite"
                      className="rounded-2xl border border-[#FF8500]/40 bg-[#121212] p-4 sm:p-5"
                    >
                      <div className="flex items-center justify-between text-xs text-[#A3A3A3]">
                        <span>Selected Package</span>
                        <span className="font-semibold text-white">{calcPackage}</span>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-xs text-[#A3A3A3]">
                        <span>Rate Per Minute</span>
                        <span className="font-semibold text-white">
                          ${calculatorSummary.rate} USD / min
                        </span>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-xs text-[#A3A3A3]">
                        <span>Price Per Video ({calculatorSummary.safeDuration || 0} min)</span>
                        <span className="font-semibold text-white">
                          {formatCurrency(calculatorSummary.pricePerVideo)} USD
                        </span>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-xs text-[#A3A3A3]">
                        <span>Number of Videos</span>
                        <span className="font-semibold text-white">
                          {calculatorSummary.safeVideos || 0}
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-3 border-t border-[#FF8500]/30 pt-5">
                        <div>
                          <span className="block text-xs font-semibold uppercase tracking-wider text-[#FF8500]">
                            Estimated Base Price
                          </span>
                          <span className="text-[11px] text-[#A3A3A3]">
                            Based on final video duration
                          </span>
                        </div>
                        <span className="font-heading text-3xl font-extrabold text-[#FF8500] sm:text-4xl">
                          {formatCurrency(calculatorSummary.estimatedTotal)}{' '}
                          <span className="text-sm font-semibold text-[#FF8500]">USD</span>
                        </span>
                      </div>
                    </div>

                    <CalculatorQuoteActions service={calcPackage} minutes={calculatorSummary.safeDuration} videos={calculatorSummary.safeVideos} total={calculatorSummary.estimatedTotal} requirements={calcRequirements} valid={isCalculatorValid} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            15. WHY CHOOSE LEARNIFY SECTION (8 BENEFIT CARDS)
           =================================================================== */}
        <section aria-labelledby="why-learnify-heading" className="relative overflow-hidden bg-[#F7F7F7] py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-end gap-5 lg:grid-cols-2">
              <div>
                <span className="inline-flex rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#A64B00]">Why Creators Partner With Us</span>
                <h2 id="why-learnify-heading" className="mt-5 text-3xl font-extrabold tracking-tight text-[#121212] sm:text-5xl">A Creative Partner <span className="text-[#A64B00]">You Can Rely On</span></h2>
              </div>
              <p className="max-w-lg text-sm leading-relaxed text-[#525252] sm:text-base lg:justify-self-end">From your first brief to the final edit, discover the practical advantages of working with a dedicated creative production team.</p>
            </div>
            <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {WHY_CHOOSE_ITEMS.map((item, index) => {
                const IconComponent = item.icon;
                const featured = index === 0 || index === 4;
                return (
                  <article key={item.title} className={`group relative flex min-w-0 flex-col overflow-hidden rounded-3xl border p-6 transition duration-300 motion-safe:hover:-translate-y-1 hover:shadow-lg sm:p-7 ${featured ? 'border-[#333333] bg-[#121212] text-white' : 'border-[#E5E5E5] bg-white text-[#121212] hover:border-[#FF8500]'}`}>
                    <div className="flex items-center justify-between gap-3">
                      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${featured ? 'bg-[#FF8500] text-[#121212]' : 'bg-orange-50 text-[#A64B00]'}`}>
                        <IconComponent className="h-6 w-6" aria-hidden="true" />
                      </div>
                      <span aria-hidden="true" className={`font-heading text-3xl font-extrabold ${featured ? 'text-[#525252]' : 'text-[#D4D4D4]'}`}>{String(index + 1).padStart(2, '0')}</span>
                    </div>
                    <h3 className="mt-6 text-lg font-extrabold leading-snug">{item.title}</h3>
                    <p className={`mt-3 flex-1 text-sm leading-relaxed ${featured ? 'text-[#D4D4D4]' : 'text-[#525252]'}`}>{item.description}</p>
                    <div aria-hidden="true" className="mt-6 h-1 w-10 rounded-full bg-[#FF8500] transition-all duration-300 motion-safe:group-hover:w-20" />
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ===================================================================
            16. OUR TEAM SECTION (FOUNDER PROMINENT + 4 TEAM MEMBERS)
           =================================================================== */}
        <section aria-labelledby="trust-heading" className="relative overflow-hidden bg-[#121212] py-14 text-white sm:py-20">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{backgroundImage:'radial-gradient(ellipse at top left, #FF850018, transparent 60%)'}} />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-12">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#FF8500]/40 bg-[#FF8500]/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#FF8500]"><ShieldCheck className="h-4 w-4" aria-hidden="true" /> Built on trust</span>
                <h2 id="trust-heading" className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">Work with Learnify <span className="text-[#FF8500]">with confidence</span></h2>
                <p className="mt-4 max-w-md text-sm leading-relaxed text-[#D4D4D4] sm:text-base">Know who you are working with, communicate directly with our team, and agree on your project requirements before production begins.</p>
                <style>{`
                  @keyframes learnifyDiscussShine {
                    0%, 55% { transform: translateX(-160%) skewX(-18deg); opacity: 0; }
                    68% { opacity: .9; }
                    100% { transform: translateX(420%) skewX(-18deg); opacity: 0; }
                  }
                  @media (prefers-reduced-motion: no-preference) {
                    .learnify-discuss-shine { animation: learnifyDiscussShine 3.2s ease-in-out infinite; }
                  }
                  @media (prefers-reduced-motion: reduce) {
                    .learnify-discuss-shine { animation: none !important; }
                  }
                `}</style>
                <button
                  type="button"
                  onClick={() => { window.location.assign('/contact/'); }}
                  className="group relative isolate mt-6 inline-flex min-h-[58px] items-center justify-center gap-3 overflow-hidden rounded-2xl border border-[#FFD09A] bg-gradient-to-r from-[#FF7900] via-[#FFA126] to-[#FF8500] px-5 py-3 text-sm font-extrabold text-[#17100A] shadow-[0_8px_26px_rgba(255,133,0,0.28)] transition duration-300 hover:-translate-y-1 hover:scale-[1.025] hover:brightness-110 hover:shadow-[0_14px_34px_rgba(255,133,0,0.42)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:px-6"
                >
                  <span aria-hidden="true" className="learnify-discuss-shine pointer-events-none absolute inset-y-[-35%] left-0 w-1/3 -translate-x-[160%] bg-gradient-to-r from-transparent via-white/75 to-transparent blur-sm" />
                  <span className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-black/10 bg-[#171717] text-[#FF9A1F] shadow-inner transition duration-300 group-hover:rotate-[-8deg] group-hover:scale-110">
                    <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="relative">Discuss Your Project</span>
                  <span aria-hidden="true" className="relative flex h-8 w-8 items-center justify-center rounded-full bg-[#171717] text-[#FF9A1F] shadow-md transition duration-300 group-hover:translate-x-1">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                {[[ShieldCheck, 'Licensed', 'Registered business', 'Learnify operates as Learnify Computer Center.'], [Users, '05', 'Five-person editing team', 'Collaborate with our founder and editing specialists.'], [MessageSquare, 'Direct', 'Direct communication', 'Discuss your scope, pricing and delivery expectations before starting.']].map(([Icon, metric, title, copy]) => (
                  <article key={title} className="group flex min-w-0 flex-col rounded-2xl border border-white/10 bg-gradient-to-br from-[#252525] to-[#191919] p-5 transition-colors hover:border-[#FF8500]/70">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#FF8500]/30 bg-[#FF8500]/10"><Icon className="h-5 w-5 text-[#FF8500]" aria-hidden="true" /></div>
                    <div aria-hidden="true" className="mt-5 text-3xl font-extrabold tracking-tight text-[#FF8500]">{metric}</div>
                    <h3 className="mt-3 text-base font-bold leading-snug">{title}</h3>
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-[#D4D4D4]">{copy}</p>
                    <div aria-hidden="true" className="mt-5 h-1 w-8 rounded-full bg-[#FF8500] transition-all motion-safe:group-hover:w-14" />
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>
        <section id="team" className="bg-[#F7F7F7] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex rounded-full border border-orange-200 bg-orange-50 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#A64B00]">
                Our Creative Team
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#121212] sm:text-5xl">
                Meet the People Behind <span className="text-[#A64B00]">Learnify</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#525252] sm:text-base">
                A dedicated five-member creative team working together to bring your ideas to
                life.
              </p>
            </div>

            {/* Founder Featured Card */}
            {TEAM_MEMBERS.filter((m) => m.isFounder).map((founder) => (
              <article key={founder.name} className="relative isolate mx-auto mt-12 overflow-hidden rounded-[2rem] border border-[#FF8500]/50 bg-gradient-to-br from-[#302013] via-[#191919] to-[#101010] p-6 text-white shadow-xl sm:p-9">
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FFAA45] to-transparent" />
                <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border border-[#FF8500]/15 bg-[#FF8500]/5" />
                <div className="relative grid items-center gap-7 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-10">
                  <div className="mx-auto w-full max-w-[300px]">
                    <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-[#FF8500]/50 bg-[#242424] text-3xl font-extrabold text-[#FF8500] shadow-[0_0_30px_rgba(255,133,0,0.12)]">
                      <span>{founder.initials}</span><img src={founder.photo} alt={founder.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover object-[43%_35%]" onError={e => { e.currentTarget.style.display = 'none'; }} />
                    </div>
                    <div className="mt-3 flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#FFAA45]"><Users className="h-4 w-4" aria-hidden="true" /> Learnify Leadership</div>
                  </div>
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-2 rounded-full border border-[#FF8500]/40 bg-[#FF8500]/10 px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#FFAA45]"><Award className="h-4 w-4" aria-hidden="true" /> {founder.role}</span>
                    <h3 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">{founder.name}</h3>
                    <p className="mt-2 text-sm font-semibold text-[#FFAA45]">{founder.experience}</p>
                    <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#D4D4D4]">Leading creative direction, quality control, and international client production workflows at Learnify.</p>
                    <div className="mt-5 grid gap-2 sm:grid-cols-3">{[[Sparkles,'Creative Direction'],[ShieldCheck,'Quality Control'],[Users,'Team Leadership']].map(([Icon,label]) => <div key={label} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-3"><Icon className="h-4 w-4 shrink-0 text-[#FFAA45]" aria-hidden="true" /><span className="text-xs font-semibold">{label}</span></div>)}</div>
                    <button type="button" onClick={() => openTeamId(founder)} className="group relative mt-6 flex min-h-[56px] w-full items-center gap-3 overflow-hidden rounded-xl border border-[#FF8500]/70 bg-gradient-to-r from-[#FFB347] to-[#FF8500] p-3 text-left text-[#121212] shadow-[0_0_20px_rgba(255,133,0,0.2)] transition hover:shadow-[0_0_28px_rgba(255,133,0,0.4)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFAA45] sm:w-auto sm:min-w-[260px]"><span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:translate-x-[400%]" /><span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#181818] text-[#FFAA45]"><FileText className="h-5 w-5" aria-hidden="true" /></span><span className="relative flex-1"><span className="block text-[10px] font-bold uppercase tracking-wider">Founder Credentials</span><span className="block text-sm font-extrabold">View Company ID Card</span></span><ArrowUpRight className="relative h-4 w-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" aria-hidden="true" /></button>
                  </div>
                </div>
              </article>
            ))}

            {/* Remaining 4 Team Members Grid */}
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {TEAM_MEMBERS.filter((m) => !m.isFounder).map((member) => (
                <div
                  key={member.name}
                role="button" tabIndex={0} aria-label={`${member.initials} ${member.name} ${member.role} View Company ID Card`} onClick={() => openTeamId(member)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openTeamId(member); } }}
                  className="group cursor-pointer focus-visible:ring-2 focus-visible:ring-orange-500 flex min-w-0 flex-col items-center overflow-hidden rounded-3xl border border-[#E5E5E5] bg-white p-3 text-center shadow-sm transition duration-300 motion-safe:hover:-translate-y-1 hover:border-[#FF8500] hover:shadow-xl"
                >
                  <div
                    className="relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden rounded-2xl bg-[#E5E5E5] font-heading text-lg font-bold text-[#121212]"
                  >
                    <span>{member.initials}</span>{' '}<img src={member.photo} alt={member.name} loading="lazy" className="absolute inset-0 h-full w-full rounded-2xl object-cover object-center transition duration-500 motion-safe:group-hover:scale-105" onError={e => { e.currentTarget.style.display = 'none'; }} />
                  </div>
                  <h3 className="mt-5 px-2 text-lg font-extrabold text-[#121212]">{member.name}</h3>{' '}
                  <p className="mt-2 rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-[#A64B00]">{member.role}</p>{' '}<span className="mb-2 mt-5 w-full rounded-xl border border-[#E5E5E5] px-2 py-3 text-xs font-bold text-[#121212] transition group-hover:border-[#FF8500] group-hover:bg-[#121212] group-hover:text-white">View Company ID Card</span>
                </div>
              ))}
            </div>
          </div>
        <dialog id="team-id-dialog" aria-labelledby="team-id-title" className="fixed inset-0 m-auto max-h-[92dvh] w-[94vw] max-w-xl overflow-y-auto rounded-2xl border border-[#333] bg-[#121212] p-4 text-white shadow-2xl backdrop:bg-black/80 sm:p-6" onClose={() => setTeamId(null)} onClick={e => { if(e.target === e.currentTarget) e.currentTarget.close(); }}>
<div className="flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-[#FF8500]">Learnify · Company ID</p><h2 id="team-id-title" className="mt-1 text-lg font-bold sm:text-xl">{teamId?.name}</h2><p className="text-sm text-gray-300">{teamId?.role}</p></div><button type="button" autoFocus aria-label="Close ID card" onClick={() => document.getElementById('team-id-dialog').close()} className="rounded-full border border-white/30 p-3 hover:bg-white/10"><X className="h-5 w-5" /></button></div>
{teamId && <><div className="my-4 grid grid-cols-2 gap-1 rounded-xl bg-[#252525] p-1" role="group" aria-label="ID card side">{[1,2].map(side => <button key={side} type="button" aria-pressed={idSide === side} onClick={() => setIdSide(side)} className={'rounded-lg px-3 py-2.5 text-sm font-bold transition ' + (idSide === side ? 'bg-[#FF8500] text-black' : 'text-gray-300 hover:bg-white/10')}>{side === 1 ? 'Front Side' : 'Back Side'}</button>)}</div>
<div className="flex justify-center rounded-xl bg-[#202020] p-3 sm:p-5"><img key={teamId.initials + idSide} src={import.meta.env.BASE_URL + 'team/ids/' + TEAM_ID_FILES[teamId.initials].replace(/\.pdf$/i, '') + '-' + idSide + '.png'} alt={teamId.name + (idSide === 1 ? ' ID card front' : ' ID card back')} className="block max-h-[58dvh] max-w-full rounded-lg object-contain shadow-xl" /></div><p className="mt-3 text-center text-xs text-gray-400">Side {idSide} of 2 · Company identification</p></>}
</dialog></section>

        {/* ===================================================================
            17. OUR WORKING PROCESS (HORIZONTAL DESKTOP / VERTICAL MOBILE)
           =================================================================== */}
        <section id="workflow" className="relative overflow-hidden bg-[#121212] py-16 text-white sm:py-24">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_#FF850018,_transparent_60%)]" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex rounded-full border border-[#FF8500]/40 bg-[#FF8500]/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#FF8500]">Step-by-Step Production Workflow</span>
              <h2 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl">From Your Idea to <span className="text-[#FF8500]">the Final Video</span></h2>
              <p className="mt-4 text-sm leading-relaxed text-[#BDBDBD] sm:text-base">A clear, collaborative six-step process from your creative brief to final delivery.</p>
            </div>
            <ol className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {WORKING_PROCESS_STEPS.map((item, idx) => (
                <li key={item.step} className="group relative min-w-0 overflow-hidden rounded-3xl border border-[#383838] bg-gradient-to-br from-[#242424] to-[#191919] p-6 transition-colors hover:border-[#FF8500] sm:p-8">
                  <span aria-hidden="true" className="pointer-events-none absolute right-5 top-2 text-7xl font-extrabold text-white/[0.05]">{item.step}</span>
                  <div className="relative flex items-center gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FF8500] text-lg font-extrabold text-[#121212]">{item.step}</span>
                    <div className="h-px flex-1 bg-gradient-to-r from-[#FF8500] to-[#383838]" />
                    <span className="text-xs font-bold uppercase tracking-widest text-[#FF8500]">{['Brief','Select','Prepare','Create','Refine','Deliver'][idx]}</span>
                  </div>
                  <h3 className="relative mt-7 text-xl font-bold text-white">{item.title}</h3>
                  <p className="relative mt-3 text-sm leading-relaxed text-[#BDBDBD]">{item.description}</p>
                  <div aria-hidden="true" className="mt-6 flex gap-1.5">{WORKING_PROCESS_STEPS.map((step, n) => <span key={step.step} className={`h-1 flex-1 rounded-full ${n <= idx ? 'bg-[#FF8500]' : 'bg-[#424242]'}`} />)}</div>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-col items-start justify-between gap-5 rounded-2xl border border-[#FF8500]/30 bg-[#FF8500]/5 p-6 sm:flex-row sm:items-center">
              <div><h3 className="text-lg font-bold">Ready to start your next video?</h3><p className="mt-1 text-sm text-[#BDBDBD]">Share your requirements with our creative team.</p></div>
              <a href="/pricing/#estimate" className="group relative isolate inline-flex min-h-[60px] w-full shrink-0 items-center gap-3 overflow-hidden rounded-2xl border border-[#FFC078]/70 bg-gradient-to-br from-[#FFB34D] via-[#FF8500] to-[#ED7100] px-3 py-2.5 text-[#121212] shadow-[0_6px_24px_rgba(255,133,0,0.25)] transition-all duration-300 hover:shadow-[0_8px_30px_rgba(255,133,0,0.45)] motion-safe:hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:w-auto">
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:translate-x-full" />
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#171717] text-[#FFAA44]"><ArrowRight aria-hidden="true" className="h-5 w-5" /></span>
                <span className="flex flex-1 flex-col text-left"><span className="text-[9px] font-extrabold uppercase tracking-widest">Let's create together</span><span className="text-sm font-extrabold">Start Your Project</span></span>
                <span aria-hidden="true" className="ml-2 flex h-8 w-8 items-center justify-center rounded-lg border border-black/15 bg-black/5 text-lg motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5">↗</span>
              </a>
            </div>
          </div>
        </section>

        {/* ===================================================================
            18. BUSINESS CREDENTIALS SECTION (PRIVACY-SAFE VERIFICATION)
           =================================================================== */}
        <section id="credentials" className="scroll-mt-24 border-b border-[#E5E5E5] bg-gradient-to-br from-white via-[#F7F7F7] to-[#FFF0DF] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative isolate overflow-hidden rounded-[2rem] border border-[#FF8500]/40 bg-gradient-to-br from-[#302012] via-[#151515] to-[#101010] text-white shadow-2xl">
              <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FFAA45] to-transparent" /><div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-32 h-96 w-96 rounded-full border border-[#FF8500]/20 bg-[#FF8500]/5" /><div className="relative grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-2 lg:p-12">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#FF8500]/40 bg-[#FF8500]/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#FF8500]"><ShieldCheck className="h-4 w-4" /> Registered Agency Operations</span>
                  <h2 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">A Professional Business <span className="text-[#FF8500]">You Can Trust</span></h2>
                  <p className="mt-5 text-sm leading-relaxed text-[#D4D4D4] sm:text-base">Learnify operates as a trade-licensed video editing business in Bangladesh, registered under <strong className="text-white">Learnify Computer Center</strong>.</p>
                  <div className="mt-7 grid gap-3 sm:grid-cols-2">
                    {[['Trade-Licensed Business','Business registration',ShieldCheck],['Narayanganj, Bangladesh','Business location',MapPin],['Professional Creative Team','Production expertise',CheckCircle2],['Direct Business Communication','Client support',MessageSquare]].map(([credential, detail, Icon], index) => <div key={credential} className={`group flex items-center gap-3 rounded-2xl border border-white/10 bg-gradient-to-br from-white/10 to-white/[0.02] p-3 transition-all duration-300 hover:border-[#FF8500]/60 hover:bg-[#FF8500]/10 motion-safe:hover:-translate-y-0.5 ${index === 4 ? 'sm:col-span-2' : ''}`}><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#FF8500]/25 bg-[#FF8500]/10 text-[#FFAA45]"><Icon className="h-5 w-5" /></span><span className="min-w-0"><span className="block text-[10px] font-bold uppercase tracking-wider text-[#FFAA45]">{detail}</span><span className="block text-sm font-semibold">{credential}</span></span></div>)}
                  </div>
                </div>
                <div className="relative flex min-w-0 flex-col justify-center rounded-3xl border border-[#FF8500]/50 bg-gradient-to-br from-[#29231c] via-[#1c1c1c] to-[#151515] p-6 shadow-[0_0_35px_rgba(255,133,0,0.09)] sm:p-8">
                  <div className="flex items-center justify-between gap-3"><div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FFBD66] to-[#FF8500] text-black shadow-[0_0_24px_rgba(255,133,0,0.25)]"><ShieldCheck className="h-9 w-9" /></div><span className="rounded-full border border-[#FF8500]/30 bg-[#FF8500]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#FFAA45]">Registration document</span></div>
                  <p className="mt-5 text-xs font-bold uppercase tracking-widest text-[#FF8500]">Business Documentation</p>
                  <h3 className="mt-2 text-2xl font-bold">Official Trade License</h3>
                  <dl className="mt-6 divide-y divide-white/10 rounded-2xl border border-white/10 bg-black/20 px-4 text-sm">
                    <div className="py-3"><dt className="text-gray-400">Registered business</dt><dd className="mt-1 font-semibold">Learnify Computer Center</dd></div>
                    <div className="py-3"><dt className="text-gray-400">Issuing authority</dt><dd className="mt-1 font-semibold">Bandar Union Parishad</dd></div>
                    <div className="py-3"><dt className="text-gray-400">Fiscal year</dt><dd className="mt-1 font-semibold">2026–2027</dd></div>
                  </dl>
                  <p className="mt-5 border-l-2 border-[#FF8500]/60 pl-3 text-sm leading-relaxed text-gray-300">View our business registration document for client verification.</p>
                  <button type="button" onClick={() => document.getElementById('trade-license-dialog').showModal()} className="group relative mt-5 flex w-full items-center gap-3 overflow-hidden rounded-xl border border-[#FF8500]/70 bg-gradient-to-r from-[#33200d] via-[#211a13] to-[#191919] px-4 py-3 text-left text-white shadow-[0_0_20px_rgba(255,133,0,0.14)] transition-all duration-300 hover:border-[#FFAA45] hover:shadow-[0_0_26px_rgba(255,133,0,0.32)] focus-visible:ring-2 focus-visible:ring-[#FF8500] motion-safe:hover:-translate-y-0.5"><span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:translate-x-[400%]" /><span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#FFB347] to-[#FF8500] text-black"><ShieldCheck className="h-6 w-6" /></span><span className="relative min-w-0 flex-1"><span className="block text-[10px] font-bold tracking-wider text-[#FFAA45]">BUSINESS DOCUMENTATION</span><span className="block text-sm font-bold sm:text-base">Show Trade License</span></span><ArrowUpRight aria-hidden="true" className="relative h-5 w-5 shrink-0 text-[#FFAA45] motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" /></button>
                  <dialog id="trade-license-dialog" aria-labelledby="trade-license-title" className="fixed inset-0 m-auto max-h-[92dvh] w-[94vw] max-w-3xl overflow-y-auto rounded-2xl border border-[#333] bg-[#121212] p-4 text-white shadow-2xl backdrop:bg-black/80 sm:p-6" onClick={e => {if(e.target === e.currentTarget) e.currentTarget.close();}}>
                    <div className="mb-4 flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-[#FF8500]">Learnify · Business Documentation</p><h2 id="trade-license-title" className="mt-1 text-xl font-bold">Official Trade License</h2></div><button type="button" autoFocus aria-label="Close trade license" onClick={() => document.getElementById('trade-license-dialog').close()} className="rounded-full border border-white/30 p-3 hover:bg-white/10"><X className="h-5 w-5" /></button></div>
                    <div className="rounded-xl bg-[#202020] p-2 sm:p-4"><img loading="lazy" src={import.meta.env.BASE_URL + 'documents/trade-license.jpg'} alt="Learnify trade license issued by Bandar Union Parishad" className="mx-auto block h-auto max-w-full rounded-lg" onError={e => {e.currentTarget.hidden=true;e.currentTarget.nextElementSibling.hidden=false;}} /><p hidden className="p-6 text-center text-sm text-gray-300">Trade license preview is not available yet.</p></div>
                  </dialog>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            19. FAQ SECTION (ACCESSIBLE ACCORDION WITH ALL 13 VERIFIED Q&As)
           =================================================================== */}
        <section id="faq" className="bg-gradient-to-br from-white via-[#F7F7F7] to-[#FFF3E5] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-start gap-8 lg:grid-cols-12"><div className="relative isolate min-w-0 overflow-hidden rounded-3xl border border-[#FF8500]/40 bg-gradient-to-br from-[#302012] via-[#171717] to-[#101010] p-6 text-white shadow-xl sm:p-8 lg:col-span-4 lg:sticky lg:top-24">
              <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#FFAA45] to-transparent" />
              <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full border border-[#FF8500]/20 bg-[#FF8500]/5" />
              <div className="relative">
                <div className="flex items-center justify-between gap-3"><span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FFBD66] to-[#FF8500] text-black shadow-[0_0_24px_rgba(255,133,0,0.25)]"><MessageSquare className="h-7 w-7" aria-hidden="true" /></span><span className="text-right text-[10px] font-bold uppercase tracking-widest text-[#FFAA45]">Learnify<br/>Client Help Center</span></div>
                <span className="mt-6 inline-flex rounded-full border border-[#FF8500]/40 bg-[#FF8500]/10 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-[#FFAA45]">Answers to Common Questions</span>
                <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl">Frequently Asked <span className="text-[#FF8500]">Questions</span></h2>
                <p className="mt-4 text-sm leading-relaxed text-[#D4D4D4]">Everything you need to know about our services, pricing and production process.</p>
                <div className="mt-6 grid gap-2">{[[Film,'Services & Production'],[Calculator,'Pricing & Packages'],[Clock,'Delivery & Revisions']].map(([Icon,label]) => <div key={label} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5"><Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-[#FFAA45]" /><span className="text-xs font-semibold text-[#E5E5E5]">{label}</span></div>)}</div>
                <div className="mt-6 rounded-2xl border border-[#FF8500]/25 bg-black/25 p-4"><p className="text-[10px] font-bold uppercase tracking-wider text-[#FFAA45]">Personalized Support</p><p className="mt-2 font-bold">Still have a question?</p><p className="mt-2 text-sm leading-relaxed text-[#D4D4D4]">Let’s discuss your next video project.</p>
                <a href="/contact/" className="group relative mt-4 flex min-h-[56px] w-full items-center gap-3 overflow-hidden rounded-xl border border-[#FF8500]/70 bg-gradient-to-r from-[#FFB347] to-[#FF8500] p-3 text-left text-[#121212] shadow-[0_0_20px_rgba(255,133,0,0.2)] transition-all duration-300 hover:shadow-[0_0_26px_rgba(255,133,0,0.4)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFAA45] motion-safe:hover:-translate-y-0.5"><span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:translate-x-[400%]" /><span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#181818] text-[#FFAA45]"><MessageSquare aria-hidden="true" className="h-5 w-5" /></span><span className="relative min-w-0 flex-1"><span className="block text-[10px] font-bold uppercase tracking-wider">Project Assistance</span><span className="block text-sm font-extrabold">Contact Our Team</span></span><ArrowUpRight aria-hidden="true" className="relative h-4 w-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" /></a></div>
              </div>
            </div>

            <div className="min-w-0 space-y-3 lg:col-span-8">
              {FAQ_ITEMS.map((faq, idx) => (
                <details key={faq.question} name="learnify-faq" open={idx === 0 ? true : undefined} className="group overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white open:border-[#FF8500]">
                  <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left font-bold text-[#121212] hover:bg-[#F7F7F7] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FF8500] sm:px-6">
                    <span>{faq.question}</span>
                    <ChevronDown aria-hidden="true" className="h-5 w-5 shrink-0 text-[#D96B00] group-open:rotate-180" />
                  </summary>
                  <div className="border-t border-[#F0E5D8] bg-[#FFFAF4] px-5 py-4 text-sm leading-relaxed text-[#404040] sm:px-6">
                    <p>{faq.answer}</p>
                    {faq.links && <EditorialLinks links={faq.links} />}
                  </div>
                </details>
              ))}
            </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            20. CONTACT AND LEAD GENERATION SECTION
           =================================================================== */}
        <section id="contact" className="relative overflow-hidden bg-gradient-to-br from-[#F7F7F7] via-white to-[#FFF3E5] py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-start gap-6 lg:grid-cols-12 lg:gap-8">
              {/* Left Column: Direct Business Contact Details */}
              <div className="rounded-3xl border border-[#303030] bg-[#121212] p-6 shadow-xl sm:p-9 lg:col-span-5">
                <span className="inline-flex rounded-full border border-[#FF8500]/40 bg-[#FF8500]/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#FF8500]">
                  Start a Conversation
                </span>
                <h2 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                  Let&apos;s Create Something <span className="text-[#FF8500]">Great Together</span>
                </h2>
                <p className="mt-5 text-sm leading-relaxed text-[#D4D4D4] sm:text-base">
                  Have a video project in mind? Tell us what you need, and let&apos;s discuss how
                  Learnify can help bring your ideas to life.
                </p>

                <div className="mt-8 space-y-4">
                  <div className="flex items-start gap-3.5 rounded-2xl border border-[#363636] bg-[#202020] p-4 transition hover:border-[#FF8500]/60">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF8500]/10 text-[#D96B00]">
                      <Users className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#BDBDBD]">
                        Founder
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-white">
                        {SITE_CONFIG.founderName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 rounded-2xl border border-[#363636] bg-[#202020] p-4 transition hover:border-[#FF8500]/60">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF8500]/10 text-[#D96B00]">
                      <Mail className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#BDBDBD]">
                        Email
                      </p>
                      <a
                        href={`mailto:${SITE_CONFIG.email}`}
                        className="mt-0.5 block break-all text-sm font-bold text-white hover:text-[#D96B00]"
                      >
                        {SITE_CONFIG.email}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 rounded-2xl border border-[#363636] bg-[#202020] p-4 transition hover:border-[#FF8500]/60">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF8500]/10 text-[#D96B00]">
                      <MessageSquare className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#BDBDBD]">
                        WhatsApp
                      </p>
                      <a
                        href={defaultWhatsAppHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-0.5 block text-sm font-bold text-white hover:text-[#D96B00]"
                      >
                        {SITE_CONFIG.whatsappDisplay}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 rounded-2xl border border-[#363636] bg-[#202020] p-4 transition hover:border-[#FF8500]/60">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FF8500]/10 text-[#D96B00]">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#BDBDBD]">
                        Location
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-white">
                        {SITE_CONFIG.locationFull}
                      </p>
                      <OfficeLinks />
                    </div>
                  </div>
                </div>

                {/* Direct Chat on WhatsApp Secondary CTA */}
                <div className="mt-6">
                  <a
                    href={defaultWhatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group relative flex min-h-[58px] items-center gap-3 overflow-hidden rounded-xl border px-3 py-2.5 text-left transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D96B00] motion-safe:hover:-translate-y-0.5 w-full border-[#FF8500]/70 bg-gradient-to-r from-[#33200d] to-[#191919] text-white shadow-[0_0_20px_rgba(255,133,0,0.16)] hover:shadow-[0_0_26px_rgba(255,133,0,0.32)]"
                  >
                    <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:translate-x-[400%]" /><span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FF8500] text-black"><MessageSquare className="h-5 w-5" /></span><span className="relative min-w-0"><span className="block text-[10px] font-bold tracking-wider text-[#FFAA45]">DIRECT COMMUNICATION</span><span className="block text-sm font-bold">Chat on WhatsApp</span></span><ArrowUpRight aria-hidden="true" className="relative ml-auto h-4 w-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
                  </a>
                </div>
              </div>

              {/* Right Column: Validated Quote Request Form */}
              <div className="lg:col-span-7">
                <form
                  id="quote-request"
                  aria-labelledby="quote-heading"
                  aria-busy={isOpeningChannel}
                  onSubmit={handleQuoteSubmit}
                  noValidate
                  className="scroll-mt-32 rounded-3xl border border-[#E5E5E5] border-t-4 border-t-[#FF8500] bg-white p-5 shadow-xl sm:p-9"
                >
                  <QuoteHoneypot />
                  <div className="mb-4 flex items-center gap-3"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF0DD] text-[#B85A00]"><Mail className="h-5 w-5" /></span><div><p className="text-xs font-bold uppercase tracking-widest text-[#B85A00]">Project inquiry</p><h3 id="quote-heading" className="text-2xl font-extrabold tracking-tight text-[#121212]">Quote Request Form</h3></div></div>
                  <p className="mt-1 text-xs text-[#525252] sm:text-sm">
                    Complete the project details below and submit your quote request directly to Learnify. Our team will respond by email.
                  </p>

                  {formFeedback && (
                    <div
                      id="quote-feedback"
                      role="status"
                      tabIndex={-1}
                      className={`mt-5 scroll-mt-32 flex items-start gap-2.5 rounded-xl border p-4 text-xs sm:text-sm ${
                        formFeedback.type === 'error'
                          ? 'border-red-300 bg-red-50 text-red-900'
                          : formFeedback.type === 'success'
                            ? 'border-green-300 bg-green-50 text-green-900'
                            : 'border-amber-300 bg-amber-50 text-amber-950'
                      }`}
                    >
                      {formFeedback.type === 'success' ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
                      <span>{formFeedback.text}</span>
                    </div>
                  )}

                  <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    {/* Full Name */}
                    <div>
                      <label
                        htmlFor="quote-fullName"
                        className="block text-xs font-bold uppercase tracking-wider text-[#242424]"
                      >
                        Full Name <span className="text-[#D96B00]">*</span>
                      </label>
                      <input
                        id="quote-fullName"
                        autoComplete="name"
                        maxLength={100}
                        type="text"
                        required
                        value={formData.fullName}
                        onChange={(e) => handleFormChange('fullName', e.target.value)}
                        aria-invalid={Boolean(formErrors.fullName)}
                        aria-describedby={formErrors.fullName ? "quote-error-fullName" : undefined}
                        placeholder="Your full name"
                        className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#D4D4D4] bg-[#FAFAFA] px-4 py-2.5 text-base sm:text-sm text-[#121212] focus:border-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"
                      />
                      {formErrors.fullName && (
                        <p id="quote-error-fullName" className="mt-1 text-xs font-medium text-red-600" role="alert">
                          {formErrors.fullName}
                        </p>
                      )}
                    </div>

                    {/* Email Address */}
                    <div>
                      <label
                        htmlFor="quote-email"
                        className="block text-xs font-bold uppercase tracking-wider text-[#242424]"
                      >
                        Email Address <span className="text-[#D96B00]">*</span>
                      </label>
                      <input
                        id="quote-email"
                        autoComplete="email"
                        maxLength={254}
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => handleFormChange('email', e.target.value)}
                        aria-invalid={Boolean(formErrors.email)}
                        aria-describedby={formErrors.email ? "quote-error-email" : undefined}
                        placeholder="you@example.com"
                        className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#D4D4D4] bg-[#FAFAFA] px-4 py-2.5 text-base sm:text-sm text-[#121212] focus:border-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"
                      />
                      {formErrors.email && (
                        <p id="quote-error-email" className="mt-1 text-xs font-medium text-red-600" role="alert">
                          {formErrors.email}
                        </p>
                      )}
                    </div>

                    {/* Company or YouTube Channel Name */}
                    <div>
                      <label
                        htmlFor="quote-channelName"
                        className="block text-xs font-bold uppercase tracking-wider text-[#242424]"
                      >
                        Company or YouTube Channel Name <span className="text-[#D96B00]">*</span>
                      </label>
                      <input
                        id="quote-channelName"
                        maxLength={150}
                        type="text"
                        required
                        value={formData.channelName}
                        onChange={(e) => handleFormChange('channelName', e.target.value)}
                        aria-invalid={Boolean(formErrors.channelName)}
                        aria-describedby={formErrors.channelName ? "quote-error-channelName" : undefined}
                        placeholder="Channel or brand name"
                        className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#D4D4D4] bg-[#FAFAFA] px-4 py-2.5 text-base sm:text-sm text-[#121212] focus:border-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"
                      />
                      {formErrors.channelName && (
                        <p id="quote-error-channelName" className="mt-1 text-xs font-medium text-red-600" role="alert">
                          {formErrors.channelName}
                        </p>
                      )}
                    </div>

                    {/* Channel or Website URL */}
                    <div>
                      <label
                        htmlFor="quote-channelUrl"
                        className="block text-xs font-bold uppercase tracking-wider text-[#242424]"
                      >
                        Channel or Website URL (optional)
                      </label>
                      <input
                        id="quote-channelUrl"
                        aria-invalid={Boolean(formErrors.channelUrl)}
                        aria-describedby={formErrors.channelUrl ? "quote-error-channelUrl" : undefined}
                        maxLength={500}
                        type="url"
                        value={formData.channelUrl}
                        onChange={(e) => handleFormChange('channelUrl', e.target.value)}
                        placeholder="https://youtube.com/@yourchannel"
                        className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#D4D4D4] bg-[#FAFAFA] px-4 py-2.5 text-base sm:text-sm text-[#121212] focus:border-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"
                      />
                      {formErrors.channelUrl && <p id="quote-error-channelUrl" className="mt-1 text-xs font-medium text-red-600">{formErrors.channelUrl}</p>}
                    </div>

                    {/* Service Package */}
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="quote-servicePackage"
                        className="block text-xs font-bold uppercase tracking-wider text-[#242424]"
                      >
                        Service Package <span className="text-[#D96B00]">*</span>
                      </label>
                      <select
                        id="quote-servicePackage"
                        value={formData.servicePackage}
                        onChange={(e) => handleFormChange('servicePackage', e.target.value)}
                        className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#D4D4D4] bg-[#FAFAFA] px-4 py-2.5 text-base sm:text-sm font-medium text-[#121212] focus:border-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"
                      >
                        <option value="Professional Video Editing">
                          Professional Video Editing (Starting at $1/minute)
                        </option>
                        <option value="Complete Video Production">
                          Complete Video Production (Starting at $2/minute)
                        </option>
                      </select>
                    </div>

                    {/* Estimated Video Duration */}
                    <div>
                      <label
                        htmlFor="quote-duration"
                        className="block text-xs font-bold uppercase tracking-wider text-[#242424]"
                      >
                        Estimated Video Duration (Minutes) <span className="text-[#D96B00]">*</span>
                      </label>
                      <input
                        id="quote-duration"
                        inputMode="decimal"
                        max="600"
                        type="number"
                        min="0.5"
                        step="0.01"
                        required
                        value={formData.duration}
                        onChange={(e) => handleFormChange('duration', e.target.value)}
                        aria-invalid={Boolean(formErrors.duration)}
                        aria-describedby={formErrors.duration ? "quote-error-duration" : undefined}
                        className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#D4D4D4] bg-[#FAFAFA] px-4 py-2.5 text-base sm:text-sm text-[#121212] focus:border-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"
                      />
                      {formErrors.duration && (
                        <p id="quote-error-duration" className="mt-1 text-xs font-medium text-red-600" role="alert">
                          {formErrors.duration}
                        </p>
                      )}
                    </div>

                    {/* Number of Videos */}
                    <div>
                      <label
                        htmlFor="quote-numberOfVideos"
                        className="block text-xs font-bold uppercase tracking-wider text-[#242424]"
                      >
                        Number of Videos <span className="text-[#D96B00]">*</span>
                      </label>
                      <input
                        id="quote-numberOfVideos"
                        inputMode="numeric"
                        max="100"
                        type="number"
                        min="1"
                        step="1"
                        required
                        value={formData.numberOfVideos}
                        onChange={(e) => handleFormChange('numberOfVideos', e.target.value)}
                        aria-invalid={Boolean(formErrors.numberOfVideos)}
                        aria-describedby={formErrors.numberOfVideos ? "quote-error-numberOfVideos" : undefined}
                        className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#D4D4D4] bg-[#FAFAFA] px-4 py-2.5 text-base sm:text-sm text-[#121212] focus:border-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"
                      />
                      {formErrors.numberOfVideos && (
                        <p id="quote-error-numberOfVideos" className="mt-1 text-xs font-medium text-red-600" role="alert">
                          {formErrors.numberOfVideos}
                        </p>
                      )}
                    </div>

                    {/* Preferred Delivery Date (Optional) */}
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="quote-deliveryDate"
                        className="block text-xs font-bold uppercase tracking-wider text-[#242424]"
                      >
                        Preferred Delivery Date (Optional)
                      </label>
                      <input
                        id="quote-deliveryDate"
                        min={localToday()}
                        aria-invalid={Boolean(formErrors.preferredDeliveryDate)}
                        aria-describedby={formErrors.preferredDeliveryDate ? "quote-error-preferredDeliveryDate" : undefined}
                        type="date"
                        value={formData.preferredDeliveryDate}
                        onChange={(e) => handleFormChange('preferredDeliveryDate', e.target.value)}
                        className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#D4D4D4] bg-[#FAFAFA] px-4 py-2.5 text-base sm:text-sm text-[#121212] focus:border-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"
                      />
                    </div>

                    {formErrors.preferredDeliveryDate && <p id="quote-error-preferredDeliveryDate" role="alert" className="text-xs text-red-600">{formErrors.preferredDeliveryDate}</p>}
                    {/* Project Description */}
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="quote-projectDescription"
                        className="block text-xs font-bold uppercase tracking-wider text-[#242424]"
                      >
                        Project Description <span className="text-[#D96B00]">*</span>
                      </label>
                      <textarea
                        id="quote-projectDescription"
                        maxLength={3000}
                        rows={4}
                        required
                        value={formData.projectDescription}
                        onChange={(e) => handleFormChange('projectDescription', e.target.value)}
                        aria-invalid={Boolean(formErrors.projectDescription)}
                        aria-describedby={formErrors.projectDescription ? "quote-error-projectDescription" : undefined}
                        placeholder="Example: 15-minute history documentary, script and narration ready. Reference episode and target delivery date included."
                        className="mt-1.5 w-full rounded-xl border border-[#D4D4D4] bg-[#FAFAFA] px-4 py-2.5 text-base sm:text-sm text-[#121212] focus:border-[#FF8500] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"
                      />
                      {formErrors.projectDescription && (
                        <p id="quote-error-projectDescription" className="mt-1 text-xs font-medium text-red-600" role="alert">
                          {formErrors.projectDescription}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Privacy Notice */}
                  <p className="mt-4 text-xs leading-relaxed text-[#525252]">
                    Privacy Notice: Your project details are formatted directly on your device to
                    send your inquiry securely through Formspree. We respect your
                    channel confidentiality. Formspree, WhatsApp and email providers process messages under their own privacy policies.
                  </p>

                  {/* Submit & Mailto Alternative Buttons */}
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <button
                      type="submit"
                      disabled={isOpeningChannel}
                      className="group relative flex min-h-[58px] items-center gap-3 overflow-hidden rounded-xl border px-3 py-2.5 text-left transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D96B00] motion-safe:hover:-translate-y-0.5 flex-1 border-[#FFB347] bg-gradient-to-br from-[#FFB347] to-[#FF8500] text-[#121212] shadow-[0_6px_20px_rgba(255,133,0,0.22)] enabled:hover:shadow-[0_8px_28px_rgba(255,133,0,0.4)] disabled:opacity-60 disabled:cursor-not-allowed disabled:transform-none"
                    >
                      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:translate-x-[400%]" /><span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#171717] text-[#FFAA45]"><Send className="h-5 w-5" /></span><span className="relative min-w-0"><span className="block text-[10px] font-bold tracking-wider ">PROJECT INQUIRY</span><span className="block text-sm font-bold">{isOpeningChannel ? 'Submitting…' : 'Submit Quote Request'}</span></span><ArrowUpRight aria-hidden="true" className="relative ml-auto h-4 w-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
                    </button>

                    <button
                      type="button"
                      onClick={handleEmailFallback}
                      className="group relative flex min-h-[58px] items-center gap-3 overflow-hidden rounded-xl border px-3 py-2.5 text-left transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D96B00] motion-safe:hover:-translate-y-0.5 border-[#FF8500]/70 bg-gradient-to-r from-[#33200d] to-[#191919] text-white shadow-sm hover:shadow-[0_6px_20px_rgba(255,133,0,0.22)]"
                    >
                      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:translate-x-[400%]" /><span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FF8500] text-black"><Mail className="h-5 w-5" /></span><span className="relative min-w-0"><span className="block text-[10px] font-bold tracking-wider text-[#FFAA45]">EMAIL ALTERNATIVE</span><span className="block text-sm font-bold">Open Email Draft</span></span><ArrowUpRight aria-hidden="true" className="relative ml-auto h-4 w-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>

        {/* ===================================================================
            22. FINAL CALL-TO-ACTION SECTION
           =================================================================== */}
        <section className="relative overflow-hidden bg-[#121212] py-14 text-white sm:py-20">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,133,0,0.16),transparent_60%)]" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-[2rem] border border-[#FF8500]/30 bg-gradient-to-br from-[#24201b] via-[#191919] to-[#121212] px-6 py-12 text-center shadow-2xl sm:px-12 sm:py-16">
            <div aria-hidden="true" className="pointer-events-none absolute right-0 top-0 h-32 w-32 rounded-bl-full border-b border-l border-[#FF8500]/20 sm:h-52 sm:w-52" />
            <div aria-hidden="true" className="mx-auto mb-5 flex items-center justify-center gap-2"><span className="h-px w-12 bg-[#FF8500]/50" /><span className="h-2 w-2 rounded-full bg-[#FF8500] shadow-[0_0_16px_#FF8500]" /><span className="h-px w-12 bg-[#FF8500]/50" /></div>
            <span className="inline-block rounded-full border border-[#FF8500]/30 bg-[#FF8500]/10 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-[#FF8500]">
              {SITE_CONFIG.tagline}
            </span>
            <h2 className="mx-auto mt-6 max-w-4xl text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl">
              Ready to Bring Your<br className="hidden sm:block" /> <span className="text-[#FF8500]">Next Video to Life?</span>
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#D4D4D4] sm:text-lg">
              Partner with Learnify for professional video editing, complete production, affordable
              pricing, and reliable creative support.
            </p>

            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => { window.location.assign('/pricing/#estimate'); }}
                className="group relative inline-flex min-h-[64px] w-full items-center gap-3 overflow-hidden rounded-xl border px-4 py-3 text-left transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFAA45] motion-safe:hover:-translate-y-1 sm:w-auto sm:min-w-[220px] border-[#FFB347] bg-gradient-to-br from-[#FFB347] to-[#FF8500] text-[#121212] shadow-[0_8px_28px_rgba(255,133,0,0.28)] hover:shadow-[0_8px_36px_rgba(255,133,0,0.45)]">
                <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:translate-x-[400%]" />
                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#171717] text-[#FFAA45]"><Calculator className="h-5 w-5" /></span>
                <span className="relative"><span className="block text-[10px] font-bold tracking-wider">PROJECT ESTIMATE</span><span className="block text-sm font-bold sm:text-base">Start Your Project</span></span>
                <ArrowUpRight aria-hidden="true" className="relative ml-auto h-5 w-5 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
              </button>
              <button type="button" onClick={() => { window.location.assign('/portfolio/'); }} className="group relative inline-flex min-h-[64px] w-full items-center gap-3 overflow-hidden rounded-xl border px-4 py-3 text-left transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FFAA45] motion-safe:hover:-translate-y-1 sm:w-auto sm:min-w-[220px] border-[#FF8500]/70 bg-gradient-to-r from-[#33200d] to-[#191919] text-white shadow-[0_0_20px_rgba(255,133,0,0.12)] hover:border-[#FFAA45] hover:shadow-[0_0_26px_rgba(255,133,0,0.30)]">
                <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:translate-x-[400%]" />
                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#FFB347] to-[#FF8500] text-black"><Film className="h-5 w-5" /></span>
                <span className="relative"><span className="block text-[10px] font-bold tracking-wider text-[#FFAA45]">OUR PORTFOLIO</span><span className="block text-sm font-bold sm:text-base">Explore Our Portfolio</span></span>
                <ArrowUpRight aria-hidden="true" className="relative ml-auto h-5 w-5 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
              </button>
            </div>

            <div className="mx-auto mt-9 flex max-w-2xl flex-wrap items-center justify-center gap-4 border-t border-white/10 pt-6 text-sm text-[#D4D4D4] sm:gap-6">
              <a
                href={`mailto:${SITE_CONFIG.email}`}
                className="inline-flex items-center gap-2 rounded-lg px-2 py-2 transition hover:bg-white/5 hover:text-[#FF8500] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FF8500]"
              >
                <Mail className="h-4 w-4 text-[#FF8500]" />
                {SITE_CONFIG.email}
              </a>
              <a
                href={defaultWhatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg px-2 py-2 transition hover:bg-white/5 hover:text-[#FF8500] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FF8500]"
              >
                <MessageSquare className="h-4 w-4 text-[#FF8500]" />
                WhatsApp: {SITE_CONFIG.whatsappDisplay}
              </a>
            </div>
          </div>
          </div>
        </section>
      </main>

      {/* =====================================================================
          23. MULTI-COLUMN FOOTER
         ===================================================================== */}
      <footer className="border-t border-[#FF8500]/25 bg-gradient-to-b from-[#191919] to-[#0D0D0D] pb-24 pt-14 text-white sm:pb-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1fr_1.2fr]">
            {/* Column 1 — Brand */}
            <div>
              <LearnifyLogo variant="dark" className="h-10 w-auto" />
              <p className="mt-4 text-sm font-medium text-[#D4D4D4]">
                Professional Video Production &amp; Editing Agency
              </p>
              <p className="mt-1 text-sm font-semibold text-[#FF8500]">{SITE_CONFIG.tagline}</p>
              <p className="mt-3 text-xs leading-relaxed text-[#A3A3A3]">
                Registered business: {SITE_CONFIG.registeredName}.
              </p>
            </div>

            {/* Column 2 — Quick Links */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#FFAA45]">Quick Links</h3>
              <ul className="mt-5 space-y-3 text-sm text-[#D4D4D4]">
                {[
                  { id: 'home', label: 'Home' },
                  { id: 'about', label: 'About Us' },
                  { id: 'services', label: 'Services' },
                  { id: 'portfolio', label: 'Portfolio' },
                  { id: 'pricing', label: 'Pricing' },
                  { id: 'blog', label: 'Blog' },
    { id: 'team', label: 'Our Team' },
                  { id: 'contact', label: 'Contact' }
                ].map((link) => (
                  <li key={link.id}>
                    <a
                      href={link.id === 'home' ? '/' : `/${link.id}/`}
                      onClick={(e) => {
                        e.preventDefault();
                        window.location.assign(link.id === 'home' ? '/' : `/${link.id}/`);
                      }}
                      className="inline-flex items-center gap-2 transition hover:text-[#FF8500] focus-visible:outline focus-visible:outline-[#FF8500]"
                    >
                      <span aria-hidden="true" className="text-[#FF8500]">›</span>{link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 3 — Services */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#FFAA45]">Services</h3>
              <ul className="mt-5 space-y-3 text-sm text-[#D4D4D4]">
                {[
                  ['Professional Video Editing','/youtube-video-editing/'],
                  ['Complete Video Production','/complete-video-production/'],
                  ['Scriptwriting','/services/#scriptwriting'],
                  ['AI Voice-over','/services/#voice-over'],
                  ['Motion Graphics','/services/#motion-graphics'],
                  ['Sound Design','/services/#sound-design']
                ].map(([service,href]) => (
                  <li key={service}>
                    <a href={href}
                      className="inline-flex items-center gap-2 transition hover:text-[#FF8500] focus-visible:outline focus-visible:outline-[#FF8500]"
                    >
                      <span aria-hidden="true" className="text-[#FF8500]">›</span>{service}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Column 4 — Contact & Portfolio Links */}
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#FFAA45]">Contact</h3>
              <ul className="mt-5 space-y-3 text-sm text-[#D4D4D4]">
                <li>
                  <a
                    href={`mailto:${SITE_CONFIG.email}`}
                    className="break-all transition hover:text-[#FF8500]"
                  >
                    <Mail className="mr-2 inline h-4 w-4 text-[#FF8500]" />{SITE_CONFIG.email}
                  </a>
                </li>
                <li>
                  <a
                    href={defaultWhatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 transition hover:text-[#FF8500] focus-visible:outline focus-visible:outline-[#FF8500]"
                  >
                    <MessageSquare className="h-4 w-4 text-[#FF8500]" />{SITE_CONFIG.whatsappDisplay}
                  </a>
                </li>
                <li>{SITE_CONFIG.locationShort}</li>
              </ul>

              
            </div>
          </div>

          <details className="mt-10 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6"><summary className="cursor-pointer text-sm font-semibold text-white focus-visible:outline focus-visible:outline-[#FF8500]">Explore selected project links <span className="ml-2 text-xs text-[#FFAA45]">Portfolio library</span></summary><div className="mt-5 border-t border-white/10 pt-5"><h4 className="text-xs font-bold uppercase tracking-widest text-[#FFAA45]">
                Selected Project Links
              </h4>
              <ul className="mt-5 grid gap-3 text-sm text-[#D4D4D4] sm:grid-cols-2 lg:grid-cols-3">
                {PORTFOLIO_PROJECTS.map((proj) => (
                  <li key={proj.id}>
                    <a
                      href={proj.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-full items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/5 p-3 transition hover:text-[#FF8500]"
                    >
                      {proj.title}
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  </li>
                ))}
                <li>
                  <a
                    href={SITE_CONFIG.drivePortfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#FF8500] transition hover:underline"
                  >
                    Google Drive Project Library
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </li>
              </ul></div></details>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#FF8500]/25 bg-[#FF8500]/5 p-5"><div><p className="text-xs font-semibold uppercase tracking-widest text-[#FFAA45]">Learnify Computer Center</p><p className="mt-1 text-sm text-[#D4D4D4]">Trade-licensed business · Narayanganj, Bangladesh</p></div><button type="button" onClick={() => scrollToSection('home')} className="group relative isolate inline-flex min-h-[52px] w-full items-center gap-3 overflow-hidden rounded-xl border border-[#FF8500]/60 bg-gradient-to-br from-[#302012] via-[#1C1C1C] to-[#121212] px-3 py-2 text-white shadow-[0_4px_18px_rgba(255,133,0,0.12)] transition-all duration-300 hover:border-[#FFAA44] hover:shadow-[0_6px_24px_rgba(255,133,0,0.3)] motion-safe:hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF8500] sm:w-auto">
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 -translate-x-full bg-gradient-to-r from-transparent via-[#FF8500]/15 to-transparent motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:translate-x-full" />
            <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#FFB34D] to-[#FF8500] text-xl font-bold text-[#121212]"><span className="motion-safe:transition-transform motion-safe:group-hover:-translate-y-1">↑</span></span>
            <span className="flex flex-1 flex-col text-left"><span className="text-[9px] font-bold uppercase tracking-widest text-[#FFAA45]">Quick navigation</span><span className="text-sm font-extrabold">Back to top</span></span>
            <span aria-hidden="true" className="ml-2 text-[#FFAA45] motion-safe:transition-transform motion-safe:group-hover:-translate-y-0.5">↗</span>
          </button></div>
          {/* Bottom Legal & Dynamic Copyright Bar */}
          <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-[#242424] pt-8 text-xs text-[#A3A3A3] sm:flex-row">
            <p>© {new Date().getFullYear()} Learnify. All Rights Reserved.</p>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => setActiveLegal('privacy')}
                className="min-h-[36px] transition hover:text-[#FF8500] focus:outline-none focus:underline"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => setActiveLegal('terms')}
                className="min-h-[36px] transition hover:text-[#FF8500] focus:outline-none focus:underline"
              >
                Terms of Service
              </button>
              <AnalyticsPreferences />
            </div>
          </div>
        </div>
      </footer>

      {/* =====================================================================
          21. FLOATING WHATSAPP CONTACT BUTTON (NON-INTRUSIVE, SAFE-AREA)
         ===================================================================== */}
      <a
        href={defaultWhatsAppHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp Us — Chat with Learnify"
        style={{
          bottom: 'max(1.25rem, env(safe-area-inset-bottom))',
          right: 'max(1.25rem, env(safe-area-inset-right))'
        }}
        className="fixed z-30 inline-flex min-h-[48px] items-center gap-2.5 rounded-full border border-[#333333] bg-[#121212] px-4 py-3 text-sm font-bold text-white shadow-xl transition hover:border-[#FF8500] hover:bg-[#1E1E1E] focus:outline-none focus:ring-2 focus:ring-[#FF8500]"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#25D366] text-[#121212]">
          <MessageSquare className="h-4 w-4 fill-current" />
        </span>
        <span className="hidden sm:inline">WhatsApp Us</span>
      </a>

      {/* Accessible Modals for Portfolio Preview & Legal Pages */}
      <PortfolioModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
      <LegalModal activeLegal={activeLegal} onClose={() => setActiveLegal(null)} />
    </div>
  );
}
