export const servicePages = {
  'youtube-video-editing': {
    heading: 'YouTube Video Editing Services',
    description: 'Hire Learnify for long-form YouTube video editing. Send a script and voice-over for an edit with stock visuals and sound design from US$1 per finished minute.',
    intro: 'Hire a YouTube editing team for long-form explainers, documentaries and recurring uploads. Send your script and recorded voice-over. We shape the cut around the narration and deliver a draft for your review.',
    rate: 'Editing starts at US$1 per finished minute.',
    quotePath: '/contact/?service=editing#quote-request',
    sections: [
      ['What to send', 'Share your script, recorded narration and a reference video. If you have footage or brand assets, include them with notes on pacing, titles and visual style.'],
      ['What the edit includes', 'We assemble the story, select relevant stock visuals, balance narration with music and sound effects, and add transitions where they support the cut. Discuss motion graphics or animation requirements in your brief.'],
      ['Editing a long-form video', 'Send the target runtime and mark any key moments in the narration. We use those moments to plan the opening, transitions between sections and changes in visual pace.'],
      ['Review your first edit', 'Include your deadline and the person who will review the draft. We confirm the scope and quote in USD before editing. Share timestamped feedback after viewing the draft. Unlimited free revisions are included per video.'],
    ],
    resources: [
      ['/youtube-video-editing-brief/', 'Prepare your YouTube editing brief'],
      ['/portfolio/#documentary-samples', 'Watch long-form editing examples'],
    ],
    related: ['documentary-video-editing', 'video-editing-outsourcing'],
  },
  'documentary-video-editing': {
    heading: 'YouTube Documentary Video Editing',
    description: 'Hire Learnify to edit documentary-style YouTube videos with relevant stock footage, story pacing and sound design.',
    intro: 'Give your documentary a clear narrative from the opening question to the final reveal. We edit long-form stories around your narration and the visuals that help explain it.',
    rate: 'Editing starts at US$1 per finished minute.',
    quotePath: '/contact/?service=editing#quote-request',
    sections: [
      ['Build a clear timeline', 'Share the script, narration, target length and any recordings or references. Point out key events, dates and moments where the viewer needs extra context.'],
      ['Match visuals to the story', 'We use relevant stock visuals and the assets you supply to support the narration. If an archival image or clip must appear, flag it in the script and share the source and usage details.'],
      ['Shape the cut and sound', 'We use music, sound effects and transitions to support changes in tone. Flag sections that need a timeline, map or title treatment so we can agree on the graphics before editing.'],
    ],
    resources: [
      ['/portfolio/#documentary-samples', 'Watch documentary and explainer samples'],
      ['/youtube-video-editing-brief/', 'Prepare your documentary editing brief'],
    ],
    related: ['youtube-video-editing', 'faceless-youtube-production'],
  },
  'faceless-youtube-production': {
    heading: 'Faceless YouTube Video Production',
    description: 'Produce faceless YouTube videos from a topic with Learnify. Get research, scripting, AI voice-over, stock visuals and editing from $2 per finished minute.',
    intro: 'Share your topic and channel style. Our production team turns them into a narrated YouTube video built around relevant stock visuals, graphics and sound.',
    rate: 'Complete production starts at US$2 per finished minute.',
    quotePath: '/contact/#quote-request',
    sections: [
      ['Brief the channel format', 'Send a topic, audience, target runtime and one or two examples of the style you want. For a recurring faceless YouTube workflow, share a reference episode, upload schedule and guidelines for visuals and narration.'],
      ['Plan narration and visuals together', 'Complete production includes research, scriptwriting and AI voice-over. We match images, stock footage and graphics to the script for documentary, explainer and educational formats.'],
      ['Review before export', 'Mark any narration, timing or visual changes in the draft. Your finished video includes the agreed motion graphics, music and sound effects and is delivered in HD.'],
    ],
    resources: [
      ['/youtube-video-production-checklist/', 'Plan a faceless YouTube episode'],
      ['/portfolio/#documentary-samples', 'Watch narrated editing samples'],
    ],
    related: ['complete-video-production', 'documentary-video-editing'],
  },
  'complete-video-production': {
    heading: 'Complete YouTube Video Production',
    description: 'Turn a YouTube topic into a finished HD video with Learnify. Research, scriptwriting, AI voice-over, editing and motion graphics start at $2 per finished minute.',
    intro: 'Start with a topic or idea. Learnify handles research, scripting, AI narration and post-production through the final HD export.',
    rate: 'Complete production starts at US$2 per finished minute.',
    quotePath: '/contact/#quote-request',
    sections: [
      ['Define the brief', 'Tell us the audience, topic, style, target runtime and delivery deadline. Include references and any points or sources you want the script to cover.'],
      ['From script to finished video', 'We research the topic, write the script and generate the AI voice-over. Editing brings together the narration, relevant stock visuals, music, sound effects and motion graphics or animation as agreed.'],
      ['Review and deliver', 'Review the draft and send feedback on the story, visuals or narration. Unlimited free revisions are included per video. Discuss timing and scope when you request the quote.'],
    ],
    resources: [
      ['/youtube-video-production-checklist/', 'Use the script-to-export production checklist'],
      ['/services/#motion-graphics', 'Discuss motion graphics and animation'],
    ],
    related: ['faceless-youtube-production', 'youtube-video-editing'],
  },
  'video-editing-outsourcing': {
    heading: 'Outsource YouTube Video Editing',
    description: 'Work with Learnify’s Bangladesh-based editing team on recurring YouTube videos. Share your upload schedule, scripts and narration to get a project quote.',
    intro: 'Hand recurring YouTube edits to a five-member team based in Bangladesh. Share a reference episode and your upload schedule so we can plan the handoff with you.',
    rate: 'Editing starts at US$1 per finished minute.',
    quotePath: '/contact/?service=editing#quote-request',
    sections: [
      ['Plan recurring edits', 'Tell us how many videos you expect to send, their usual lengths and your review dates. We can use that information to agree when to hand off scripts, drafts and final files.'],
      ['Send a reusable editing brief', 'Provide the script and narration for each edit, plus a reference episode, brand assets and pacing notes. Share feedback about recurring graphics or section transitions so future episodes follow the same brief.'],
      ['Agree on timing and review', 'Learnify offers one-day delivery for 10–20 minute videos and unlimited free revisions per video. Tell us your time zone and review hours so we can agree on the schedule and scope. If you are trying a new workflow, ask for a USD quote for one paid pilot.'],
    ],
    resources: [
      ['/team/', 'Meet the Learnify editing team'],
      ['/youtube-video-editing-brief/', 'Build a reusable editing brief'],
      ['/portfolio/#documentary-samples', 'Watch an episodic editing sample'],
    ],
    related: ['youtube-video-editing', 'complete-video-production'],
  },
};

export function servicePagePath(slug) {
  return '/' + slug + '/';
}

export function serviceEstimatePath(page) {
  return page.quotePath.includes('service=editing') ? '/pricing/?service=editing#estimate' : '/pricing/#estimate';
}
