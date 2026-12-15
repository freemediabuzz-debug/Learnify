import { topics } from './reading-topics.js';
import { commissioningGuides } from './commissioning-guides.js';
import { fieldNotes } from './field-notes.js';
import { studioGuides } from './studio-guides.js';
import { buyerGuides } from './buyer-guides.js';
import { servicePages } from './service-pages.js';

export const guides = {
  'youtube-video-editing-brief': {
    heading: 'How to Write a YouTube Video Editing Brief',
    description: 'Prepare a YouTube editing brief with your script, narration, style references, asset notes, delivery requirements and timestamped feedback.',
    intro: 'Use this checklist to hand off a long-form YouTube edit. Start with the essentials below, then add the details that affect your format or delivery.',
    sections: [
      ['Define the result', 'Write one sentence describing what viewers should understand by the end. Include the audience, target runtime, intended platform and delivery date. If you have a working title, share it so the opening can address the same promise.'],
      ['Send the right files', 'Put the current script, recorded narration and must-use visuals in one shared folder. Label the latest versions clearly and check that your editor can open the folder. In the script, mark any names, figures, quotes or images that need to appear as written.'],
      ['Explain what to take from your references', 'Send one or two examples with timestamps and a note on what you like. For instance, “0:20–0:35 shows the pace I want for the first reveal.” Add any recurring fonts, colors, graphics or pronunciation notes.'],
      ['Make feedback actionable', 'Put all comments on one draft. Give the timestamp, the change you want and the reason if it affects the story. For example, “03:20: Hold the map until the narrator finishes naming the two places.” State which changes must be made before export.'],
    ],
    template: [
      'Audience and desired takeaway',
      'Target length, export format and delivery date',
      'Links to the latest script, narration and assets',
      'Reference timestamps and style notes',
      'Must-use graphics, visuals or wording',
      'Reviewer and feedback deadline',
    ],
    links: [
      ['/youtube-video-editing/', 'YouTube video editing services'],
      ['/documentary-video-editing/', 'Documentary editing workflow'],
      ['/contact/?service=editing', 'Request a quote for your edit'],
    ],
  },
  'youtube-video-production-checklist': {
    heading: 'YouTube Video Production Checklist',
    description: 'Plan a faceless or long-form YouTube video with a practical checklist for research, script review, AI narration, visuals and final delivery.',
    intro: 'Use this checklist when you have a topic and need a team to turn it into a finished video. Agree on the key decisions at each handoff so the draft is easier to review.',
    sections: [
      ['Agree on the angle', 'Write the topic as a question or a claim to explore. Note what your audience already knows, the tone you want and the sources or examples you want considered. Share a reference episode if the video belongs to a series.'],
      ['Review the script before narration', 'Check names, dates, quotes and figures against the source material. Flag pronunciation, factual questions and statements that need qualifying. If AI narration is part of the scope, agree on the voice style before the final read.'],
      ['Plan visuals that explain the story', 'Flag moments that need a specific source image, clip, map or graphic. Include the source links and any usage restrictions you know about. Label stock visuals that illustrate an idea so they are easy to distinguish from material documenting an event.'],
      ['Review the export', 'Watch the draft through with sound. Check that the opening answers the brief, text is readable and narration stays clear under music. Consolidate feedback with timestamps, then confirm the final runtime and delivery format.'],
    ],
    template: [
      'Topic, audience, angle and target runtime',
      'Sources, fact checks and pronunciation notes',
      'Script approval and narration preferences',
      'Required imagery, graphics and references',
      'Draft reviewer, final delivery date and export format',
    ],
    links: [
      ['/complete-video-production/', 'Complete YouTube production'],
      ['/faceless-youtube-production/', 'Faceless YouTube production'],
      ['/contact/', 'Request a production quote'],
    ],
  },
};

const primaryPages = {
  '/': {
    title: 'Video Editing Agency for YouTube Creators | Learnify',
    description: 'Learnify is a Bangladesh-based video editing agency for YouTube creators. Explore long-form editing, documentary samples and complete production in USD.',
  },
  '/about/': {
    title: 'About Learnify | YouTube Editing Agency in Bangladesh',
    description: 'Learn about Learnify Computer Center, our Narayanganj-based production team, founder Md Shiam Ahmed and our YouTube editing workflow.',
  },
  '/services/': {
    title: 'Video Editing & Production Packages | Learnify',
    description: 'Compare Learnify’s YouTube editing and complete production packages. See the inputs, deliverables and starting rates for each workflow.',
  },
  '/portfolio/': {
    title: 'YouTube & Documentary Editing Portfolio | Learnify',
    description: 'Watch three selected YouTube editing samples covering documentary, faceless storytelling and episodic editing. Share a sample when requesting a quote.',
  },
  '/pricing/': {
    title: 'YouTube Video Editing Pricing per Minute | Learnify',
    description: 'Estimate your YouTube video cost. Editing starts at $1 and complete production starts at $2 per finished minute. Calculate an estimate in USD.',
  },
  '/team/': {
    title: 'Meet the Learnify Video Editing Team',
    description: 'Meet founder Md Shiam Ahmed and the Learnify editing team in Narayanganj. Learn how to brief the team and share feedback on your video.',
  },
  '/contact/': {
    title: 'Request a YouTube Video Editing Quote | Learnify',
    description: 'Request a Learnify quote for YouTube editing or complete production. Share your video length, package, style references and delivery date.',
  },
};

export const routePath = slug => '/' + slug + '/';

export const pageMetadata = {
  ...primaryPages,
  ...Object.fromEntries(Object.entries({ ...servicePages, ...guides }).map(([slug, page]) => [
    routePath(slug),
    { title: page.heading + ' | Learnify', description: page.description },
  ])),
};

export const posts = {
  ...commissioningGuides,
  ...studioGuides,
  ...buyerGuides,
  'blog/20-minute-youtube-video-editing-cost': {
    category: 'Pricing', image:'/blog/cost.webp', alt:'Starting prices for 20 minutes in USD, 20 dollars for editing and 40 dollars for production', published:'2026-12-15', seoTitle:'20-Minute YouTube Video Editing Cost',
    heading: 'How Much Does It Cost to Edit a 20-Minute YouTube Video?',
    description: 'Compare a $20 editing budget with a $40 production budget at Learnify and see which files you need for each option.',
    intro: 'At Learnify, a 20-minute YouTube video starts at $20 if you supply the script and voice-over. If you have only a topic, complete production starts at $40. Both estimates use the length of the finished video.',
    sections: [
      ['When the $20 option fits', 'Imagine you have recorded a history documentary. You send the approved script, narration and any images that must appear. We match visuals to the narration, shape the pacing, and add stock footage, music and sound effects. At $1 per finished minute, a 20-minute cut starts at $20.'],
      ['When to budget $40 or more', 'If your starting point is a topic, share the angle, audience and sources you want covered. Complete production includes research, scripting, AI narration and editing. At $2 per finished minute, the same runtime starts at $40. If your channel needs your own voice, agree on the recording plan before work begins.'],
      ['What if the script runs long?', 'Time a read-through before you approve the length. If the narration runs 24 minutes, you could trim four minutes of material or keep the longer story. A 24-minute final cut starts at $24 for editing or $48 for complete production.'],
      ['Planning four uploads', 'Four 20-minute episodes add up to 80 finished minutes. That gives you a starting monthly budget of $80 for editing or $160 for complete production. These are Learnify estimates in US dollars. Confirm any special footage licenses, custom graphics and delivery dates in your written quote.']
    ],
    template: ['Target runtime and number of episodes','Script and voice-over status','One reference video with a timestamp you like','Required visuals, usage rights and delivery date'],
    links: [['/pricing/','Calculate your estimate'],['/portfolio/','Watch editing samples'],['/contact/','Request a written quote']]
  },
  'youtube-video-editing-brief': {...guides['youtube-video-editing-brief'], category:'Planning', image:'/blog/brief.webp', alt:'Editing handoff with script, voice, style references and deadline', published:'2026-12-15'},
  'youtube-video-production-checklist': {...guides['youtube-video-production-checklist'], category:'Production', image:'/blog/checklist.webp', alt:'Production workflow from planning through recording to review', published:'2026-12-15'}
};
pageMetadata['/blog/'] = {title:'YouTube Editing & Production Blog | Learnify', description:'Explore Learnify’s YouTube editing studio, from history and automotive videos to faceless production, voice-over, captions and project pricing.'};
for (const [slug,post] of Object.entries(posts)) {
  const topic = topics[slug];
  if (topic) {
    post.tags = topic.slice(0,2);
    if (topic[2]) post.faq ??= [topic.slice(2)];
  }
  post.lesson ??= fieldNotes[slug];
  pageMetadata[routePath(slug)] = {title:(post.seoTitle || post.heading)+' | Learnify',description:post.description};
}
