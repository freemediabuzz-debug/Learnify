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
    title: 'Learnify | YouTube Video Editing & Production Agency',
    description: 'Learnify edits long-form YouTube videos and produces finished videos from a topic. Explore portfolio samples and compare packages from $1 per finished minute.',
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
    description: 'Watch selected YouTube documentary, explainer and archive-led editing samples. Explore channel showcases and share a reference when requesting a quote.',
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
