// ----------------------------------------------------------------------

export const LANDING_FEATURES = [
  {
    icon: 'solar:chat-round-dots-bold',
    color: 'primary',
    titleKey: 'landing.features.chat.title',
    descKey: 'landing.features.chat.description',
  },
  {
    icon: 'solar:file-text-bold',
    color: 'info',
    titleKey: 'landing.features.ocr.title',
    descKey: 'landing.features.ocr.description',
  },
  {
    icon: 'solar:microphone-bold',
    color: 'success',
    titleKey: 'landing.features.voice.title',
    descKey: 'landing.features.voice.description',
  },
  {
    icon: 'solar:document-add-bold',
    color: 'warning',
    titleKey: 'landing.features.convert.title',
    descKey: 'landing.features.convert.description',
  },
  {
    icon: 'solar:link-bold',
    color: 'secondary',
    titleKey: 'landing.features.links.title',
    descKey: 'landing.features.links.description',
  },
  {
    icon: 'solar:add-folder-bold',
    color: 'error',
    titleKey: 'landing.features.files.title',
    descKey: 'landing.features.files.description',
  },
];

export const LANDING_STEPS = [
  { n: '01', titleKey: 'landing.steps.one.title', descKey: 'landing.steps.one.description' },
  { n: '02', titleKey: 'landing.steps.two.title', descKey: 'landing.steps.two.description' },
  { n: '03', titleKey: 'landing.steps.three.title', descKey: 'landing.steps.three.description' },
];

export const LANDING_USE_CASES = [
  {
    icon: 'solar:notebook-bold',
    titleKey: 'landing.useCases.study.title',
    descKey: 'landing.useCases.study.description',
  },
  {
    icon: 'solar:case-minimalistic-bold',
    titleKey: 'landing.useCases.work.title',
    descKey: 'landing.useCases.work.description',
  },
  {
    icon: 'solar:microphone-3-bold',
    titleKey: 'landing.useCases.content.title',
    descKey: 'landing.useCases.content.description',
  },
];

export const HERO_FILE_ICONS = [
  { src: '/assets/icons/files/ic-audio.svg', labelKey: 'landing.hero.files.audio' },
  { src: '/assets/icons/files/ic-video.svg', labelKey: 'landing.hero.files.video' },
  { src: '/assets/icons/glass/ic-glass-message.svg', labelKey: 'landing.hero.files.chat' },
  { src: '/assets/icons/files/ic-pdf.svg', labelKey: 'landing.hero.files.pdf' },
  { src: '/assets/icons/files/ic-word.svg', labelKey: 'landing.hero.files.docx' },
  { src: '/assets/icons/files/ic-img.svg', labelKey: 'landing.hero.files.image' },
];

/** Competitors shown in the landing benchmark (flat / unstructured output). */
export const LANDING_BENCHMARK_OTHERS = [
  {
    id: 'generic-asr',
    nameKey: 'landing.benchmark.others.genericAsr.name',
    noteKey: 'landing.benchmark.others.genericAsr.note',
  },
  {
    id: 'chatbot',
    nameKey: 'landing.benchmark.others.chatbot.name',
    noteKey: 'landing.benchmark.others.chatbot.note',
  },
  {
    id: 'foreign',
    nameKey: 'landing.benchmark.others.foreign.name',
    noteKey: 'landing.benchmark.others.foreign.note',
  },
];

/** Structured Mirza lecture-note sample (benchmark “ours” column). */
export const LANDING_BENCHMARK_OURS_SECTIONS = [
  {
    titleKey: 'landing.benchmark.ours.s1.title',
    bulletsKey: 'landing.benchmark.ours.s1.bullets',
  },
  {
    titleKey: 'landing.benchmark.ours.s2.title',
    bulletsKey: 'landing.benchmark.ours.s2.bullets',
  },
  {
    titleKey: 'landing.benchmark.ours.s3.title',
    bulletsKey: 'landing.benchmark.ours.s3.bullets',
  },
];

/** Sample meeting minutes for the portfolio block. */
export const LANDING_MINUTES_AGENDA = [
  'landing.minutes.agenda.1',
  'landing.minutes.agenda.2',
  'landing.minutes.agenda.3',
];

export const LANDING_MINUTES_DECISIONS = [
  'landing.minutes.decisions.1',
  'landing.minutes.decisions.2',
  'landing.minutes.decisions.3',
];

export const LANDING_MINUTES_ACTIONS = [
  {
    ownerKey: 'landing.minutes.actions.1.owner',
    taskKey: 'landing.minutes.actions.1.task',
    dueKey: 'landing.minutes.actions.1.due',
  },
  {
    ownerKey: 'landing.minutes.actions.2.owner',
    taskKey: 'landing.minutes.actions.2.task',
    dueKey: 'landing.minutes.actions.2.due',
  },
];
