/**
 * All copy and structured content for the site.
 */

export type Cover = 'cafe' | 'cafeapp' | 'loyalty' | 'thesis' | 'carotid' | 'graphics'

export interface Shot {
  src: string
  alt: string
  /** short step name, shown as a caption when the shots work as a slideshow */
  title?: string
}

export interface Project {
  id: Cover
  /** Name shown in the card label, like a file on a desktop. */
  file: string
  title: string
  kind: string
  status?: string
  description: string
  /** What the project was meant to achieve, shown as small tiles. */
  goals?: string[]
  /** One line under the title, e.g. what the name means. */
  tagline?: string
  /** Small number tiles under the cover. */
  facts?: { value: string; label: string }[]
  /** How it went, only what is actually known. */
  outcome?: string
  /** Big numbers for the card (used by the thesis). */
  highlights?: { value: string; label: string }[]
  /** Two or three sentences for the small card. */
  short?: string
  /** What it does, shown as small numbered tiles. */
  parts?: { title: string; text: string }[]
  /** One decision worth explaining: a label and a short text, shown in a panel. */
  note?: { label: string; text: string }
  /** What comes next, in one sentence. */
  next?: string
  /** True when the cover is a drawn sketch of the idea, not a real screenshot. */
  sketch?: boolean
  stack?: string
  /** Real screenshots. The first one is the big picture; without any, a drawn cover is used. */
  shots?: Shot[]
  links: { label: string; href: string }[]
}

export const FEATURED: Project[] = [
  {
    id: 'cafeapp',
    file: 'tagbogen.app',
    title: 'Tagbogen',
    kind: 'Shift planning for cafés · in development',
    status: 'In development',
    tagline: 'Tagbogen is German for the arc the sun draws across the sky. The logo comes from that arc.',
    description:
      'Plans in small cafés and restaurants often live in Excel and WhatsApp. Tagbogen checks labour and staffing rules while you plan, suggests a fair draft schedule in seconds and offers one-click fixes. The idea, the product design, the architecture and the full-stack build are mine. A partner looks after marketing and the legal and privacy documents. It is not live yet: it is in active development and a pilot is being prepared.',
    facts: [
      { value: '~570', label: 'automated tests' },
      { value: '63/63', label: 'cells read from a real weekly plan' },
      { value: 'DE · EN', label: 'interface languages' },
    ],
    parts: [
      { title: 'Plan editor', text: 'One table of people and days, quick to fill in from the keyboard. Week, two-week and month plans, as a draft or published.' },
      { title: 'Live rule check', text: 'Rest between shifts, hour limits, availability, minimum staffing and “nobody alone on a hard shift” are checked while you plan. Each café chooses how strict every rule is.' },
      { title: 'Plan proposal', text: 'A draft without rule breaks in a few seconds, with hard and weekend shifts spread fairly over past weeks. Cells you filled in by hand stay locked.' },
      { title: 'Fixes, cover and swaps', text: 'Small suggested changes for every warning, the best one marked and all of them undoable. For a sick call, replacements that fit the rules are ranked; two people can swap days.' },
      { title: 'Import and share', text: 'Bring in old plans from PDF, Excel or a screenshot, and availability from WhatsApp messages. Share the plan as a message, an image or PDF, or an expiring link.' },
      { title: 'Privacy and quality', text: 'Staff are never scored and no health details are stored. Two-factor login, German and English, works on a phone, EU hosting planned. One rule engine runs in the browser and on the server.' },
    ],
    note: {
      label: 'A decision I made',
      text: 'I first let a language model write the plans. It took one to two minutes, hit usage limits, still broke rules and sent staff data out. So I wrote a rule-based search that checks every candidate against the rules. It takes seconds and keeps the data in the app. A language model is now only an optional helper for messy chat messages.',
    },
    next: 'Server setup and a legal review of the texts, then a trial next to the current Excel plan, then a mobile view for the team.',
    sketch: true,
    stack: 'React, TypeScript, Vite, Tailwind CSS, shadcn/ui, Node.js, Express, PostgreSQL',
    links: [],
  },
  {
    id: 'loyalty',
    file: 'my-customer-space.app',
    title: 'My Customer Space',
    kind: 'Team project · in development',
    status: 'In development',
    short:
      'A digital loyalty card for cafés that needs no app: guests scan a QR code and get a stamp card in Apple Wallet or the browser, owners see their customers and send campaigns. A team project where I wrote the spec and the architecture and build the full stack.',
    description:
      'A digital loyalty card for cafés that needs no app. A guest scans a QR code, signs up in about half a minute and gets a stamp card in Apple Wallet or in the browser. The owner sees who the customers are, sends campaigns and sees what they bring in. In the team I wrote the product spec and the architecture, and I build the full stack. The design is approved and the first version is in development on a test setup with made-up data. I have moved most of my focus to Tagbogen, but this one keeps moving.',
    parts: [
      { title: 'Wallet or web card', text: 'An Apple Wallet card, or a web card for everyone else, with a stamp view that fills up.' },
      { title: 'Scan at the counter', text: 'The barista scans the guest’s QR code from a phone.' },
      { title: 'Customer groups', text: 'Guests are sorted automatically: new, regular, VIP, occasional and inactive.' },
      { title: 'Campaigns', text: 'One-click campaign templates by Wallet, email or SMS, with consent and frequency limits.' },
      { title: 'Estimated impact', text: 'Statistics and a revenue estimate, clearly labelled as an estimate.' },
      { title: 'Roles and privacy', text: 'Owner, manager and staff see different things. Built around German data protection, with consent per channel.' },
    ],
    note: {
      label: 'A choice I made',
      text: 'Apple Wallet alone would leave out everyone with an Android phone, so every card also works as a web card. There is no link to the till, so the revenue numbers are shown as estimates and labelled that way.',
    },
    next: 'Finish testing, have the legal texts reviewed, then a pilot in a real café.',
    sketch: true,
    stack: 'Next.js, TypeScript, Tailwind CSS, shadcn/ui, Prisma, PostgreSQL',
    links: [],
  },
  {
    id: 'cafe',
    file: 'cays-website.exe',
    title: 'Website for the café Cays',
    kind: 'Café website · 2026',
    status: 'Live',
    short:
      'A website for a café, built from the first call to launch: a full-screen hero, a menu in eight categories, forms for table and event requests, in German and English. I worked with the owner on what it needed, the design and the content.',
    description:
      'A website for a café, built from the first call to launch. It has a full-screen hero with the café’s own photos, a menu organised into eight categories, and two forms: one to reserve a table and one for event requests. I worked with the owner on what the site needed, the design and the content. It is multilingual (German and English).',
    goals: ['Promote the café', 'Show the menu', 'Stand out', 'Look professional'],
    outcome: 'The owner is happy with the result.',
    stack: 'React, TypeScript, Tailwind CSS, Vercel',
    shots: [
      { src: '/images/cays/hero.jpg', alt: 'The Cays website hero: the café interior with the logo and the line “A cozy spot for breakfast, coffee, ice cream and sweet moments.”' },
      { src: '/images/cays/menu-categories.jpg', alt: 'The Cays menu page with category cards for breakfast, pans, toasties, waffles, cakes and hot drinks.' },
      { src: '/images/cays/menu-preview.jpg', alt: 'The menu preview on the Cays home page: featured categories and a photo grid.' },
    ],
    links: [{ label: 'Live site', href: 'https://cays-website.vercel.app' }],
  },
  {
    id: 'thesis',
    file: 'thesis.pdf',
    title: 'Automated Web Apps Model Inference using LLMs',
    kind: 'M.Sc. thesis · TUM · supervised by Prof. Dr. Andrea Stocco · Feb 2026',
    description:
      'Crawlers that test web apps keep treating harmless page changes as new states. I used small language models that run on a laptop to judge whether two page states are really the same, and plugged that judge into the Crawljax crawler.',
    highlights: [
      { value: '0.56', label: 'F1 with Qwen3 4B, a small model that runs on a MacBook Air' },
      { value: '0.39 → 0.56', label: 'F1 after trimming the HTML before the model sees it' },
      { value: '71%', label: 'line coverage on the password manager PPMA, the best of all methods compared' },
    ],
    stack: 'Python, Ollama, Qwen3, Crawljax (Java), Flask',
    links: [{ label: 'Code on GitHub', href: 'https://github.com/ast-fortiss-tum/near-duplicate-detection-llms' }],
  },
]

/** The thesis in more detail. Every number is from the thesis tables (Tables 5.2, 5.4 and 5.6). */
export const THESIS = {
  problem:
    'Modern web apps are single pages that rewrite their own HTML all the time. A crawler that checks them sees a new “state” whenever an ID, a timestamp or a security token changes, so the model of the app blows up. Classic near-duplicate checks compare structure, so they can’t tell what a change means to a user.',
  approach: [
    'A small open-source model (3B to 8B parameters, run locally with Ollama on a MacBook Air M4) acts as the judge: are these two page states the same?',
    'Before the model sees anything, a trimming step cuts the HTML the two pages share (header, footer) with a longest-common-subsequence match, drops scripts and styles, and keeps the part that differs plus some padding.',
    'I refined the prompt in a loop, using GPT-4o and GPT-5 as a reference to tell whether a mistake came from the prompt or from the small model.',
    'The judge runs as a small Python service that Crawljax calls through a custom state factory, without touching Crawljax’s core code.',
  ],
  pipeline: [
    ['Two page states', 'HTML of both pages'],
    ['Trim', 'Cut the shared parts, keep the difference plus padding'],
    ['Judge', 'Qwen3 4B via Ollama: same page or not?'],
    ['Service', 'Flask endpoint the crawler calls'],
    ['Crawler', 'Crawljax adds a new state only if it is new'],
  ],
  benchmark:
    'Benchmark: 9 web apps and 89,990 state pairs from the Dante dataset, with a balanced sample of 1,683 pairs for the model comparison.',
  /** F1 on the benchmark (Table 5.2). `own` marks the models I ran. */
  models: [
    { name: 'FragGen', note: 'supervised', f1: 0.76, own: false },
    { name: 'RTED', note: 'unsupervised', f1: 0.67, own: false },
    { name: 'WebEmbed', note: 'supervised', f1: 0.57, own: false },
    { name: 'Qwen3 4B', note: 'no training needed', f1: 0.56, own: true },
    { name: 'DeepSeek-R1 8B', note: '', f1: 0.47, own: true },
    { name: 'Llama 3.2 3B', note: '', f1: 0.35, own: true },
    { name: 'Gemma 3 4B', note: '', f1: 0.32, own: true },
  ],
  /** Qwen3 4B on raw HTML vs trimmed HTML (Table 5.4). */
  trimming: [
    { metric: 'Precision', raw: 0.24, trimmed: 0.54 },
    { metric: 'Recall', raw: 0.99, trimmed: 0.59 },
    { metric: 'F1', raw: 0.39, trimmed: 0.56 },
  ],
  /** Normalised line coverage in 30-minute crawls (Table 5.6): RTED, FragGen, WebEmbed, LLM judge. */
  coverage: [
    { app: 'PPMA', v: [47.87, 67.17, 41.33, 71.02] },
    { app: 'PetClinic', v: [88.28, 88.6, 87.84, 85.31] },
    { app: 'Phoenix', v: [95.26, 95.1, 95.26, 80.44] },
    { app: 'MantisBT', v: [32.06, 38.18, 14.86, 27.34] },
    { app: 'MRBS', v: [66.49, 60.69, 21.86, 21.09] },
    { app: 'Average of these 5', v: [65.99, 69.95, 52.23, 57.04] },
  ],
  coverageSeries: ['RTED', 'FragGen', 'WebEmbed', 'LLM judge (mine)'],
  results: [
    ['Best model', 'Qwen3 4B reached F1 0.56, ahead of DeepSeek-R1 8B (0.47), Llama 3.2 3B (0.35) and Gemma 3 4B (0.32). The smaller, code-aware model beat the bigger one, and it comes close to the supervised WebEmbed (0.57) without any training.'],
    ['Trimming', 'F1 went from 0.39 on raw HTML to 0.56. On raw HTML the model called almost everything a duplicate (recall 0.99, precision 0.24).'],
    ['In a crawler', 'In 30-minute runs the LLM judge reached 71% line coverage on PPMA, the best of all methods. Over the five apps that ran properly its average was 57%, against 52% for WebEmbed.'],
  ],
  limits:
    'It does not beat everything. FragGen (F1 0.76) and RTED (0.67) are still better on the benchmark, and they also have the higher average crawl coverage (70% and 66% against 57%). Two of the seven crawled apps got stuck on their first page, which pulls the all-seven average down to 41%. The upside is that the judge needs no labelled training data for each new app.',
} as const

export interface SmallProject {
  id: Cover
  file: string
  title: string
  kind: string
  line: string
  /** Two or three sentences for the small card. */
  short?: string
  status?: string
  stack?: string
  shots?: Shot[]
  links: { label: string; href: string }[]
  /** True when the cover is a drawn sketch of the idea, not a real screenshot. */
  sketch?: boolean
  /** one decision worth explaining */
  note?: { label: string; text: string }
  /** one or two sentences on how it went, shown in a small panel */
  outcome?: string
  /** what is still open */
  next?: string
}

export const MORE: SmallProject[] = [
  {
    id: 'carotid',
    file: 'carotid-tracking.zip',
    title: 'Carotid Artery Tracking',
    kind: 'Course project · Computer Aided Medical Procedures, TUM · 2024',
    short:
      'I adapted a transformer-based tracker to follow the carotid artery through ultrasound videos, from hand-made labels to an evaluation that renders the predictions as video. The best run reached 87.95% accuracy at 100% precision.',
    line: 'I adapted SeqTrack, a transformer-based tracker, to follow the carotid artery through ultrasound videos. The original labels covered plaques and arteries, so I added artery labels by hand in ImFusion, turned the masks into bounding boxes and cut the frames into 17 sequences (75% for training, 25% for testing). Then I trained the model from scratch, from pretrained weights and fine-tuned, and wrote an evaluation that renders the predictions as video.',
    outcome:
      'The goal was to cover the artery in every frame, so precision mattered as much as accuracy. Fine-tuning on boxes made 10% larger gave the best run: 87.95% accuracy at 100% precision.',
    next: 'The tracker looks at one frame at a time. Next steps from the final presentation: a bigger dataset, and using earlier frames to reduce the jumps between predictions.',
    stack: 'Python, PyTorch, SeqTrack, OpenCV, ImFusion',
    shots: [
      { src: '/images/carotid/slide-labels.jpg', title: 'Labeling the data', alt: 'A slide from my final presentation: an ultrasound frame in ImFusion with the carotid artery painted red as a mask, next to notes on cleaning the data.' },
      { src: '/images/carotid/slide-training.jpg', title: 'Training', alt: 'A slide from my final presentation: the IoU curve rising and the loss curve falling over the training epochs.' },
      { src: '/images/carotid/slide-results.jpg', title: 'Testing six setups', alt: 'A slide from my final presentation: a table with accuracy and precision for three models, each with and without expanded bounding boxes.' },
      { src: '/images/carotid/slide-video.jpg', title: 'Video output', alt: 'A slide from my final presentation: a frame with the predicted and the ground-truth box around the artery, used to build the result videos.' },
    ],
    links: [{ label: 'Code on GitHub', href: 'https://github.com/berkaygeyik/VideoX/tree/master/SeqTrack' }],
  },
  {
    id: 'graphics',
    file: 'toxic-man.zip',
    title: 'Toxic-Man',
    kind: 'Team project · Computer Graphics, Hacettepe University',
    line: 'A 3D remake of Pac-Man about chemical pollution, built with a team in plain Three.js and WebGL2. It has a physics engine for collisions, Phong, Toon and Lambert shading, directional and spot lights, textures, power-ups (a hammer and wings) and ghosts that chase you along the shortest path.',
    stack: 'Three.js, WebGL2, JavaScript',
    shots: [
      { src: '/images/toxicman/play.jpg', alt: 'Toxic-Man in play: a metal ball in a 3D brick maze seen from above, with chemical barrels to collect.' },
      { src: '/images/toxicman/menu.jpg', alt: 'The Toxic-Man main menu over the maze, with Play now, High scores and Controls.' },
      { src: '/images/toxicman/over.jpg', alt: 'The Toxic-Man game over screen with the score and a nickname field for the high-score table.' },
    ],
    links: [
      { label: 'Play it', href: 'https://yusufketen.com/toxic-man/' },
      { label: 'GitHub', href: 'https://github.com/Hash-Mountain-Studio/Toxic-Man' },
    ],
  },
]

/** Carotid project results from the final presentation (accuracy and precision of the predicted box, in %). */
export const CAROTID_RESULTS = [
  { model: 'Trained from scratch', plain: [71.65, 95.83], expanded: [76.78, 83.53] },
  { model: 'Pretrained', plain: [83.96, 98.67], expanded: [76.16, 92.57] },
  { model: 'Fine-tuned', plain: [78.08, 100], expanded: [87.95, 100] },
] as const

/** How the tracker works, from the project's slides. */
export const CAROTID_STEPS = [
  ['Look', 'The model gets the current frame and a small search region around the last known position.'],
  ['Predict', 'SeqTrack writes the box as a short sequence: x, y, width, height.'],
  ['Feed back', 'That box becomes the input for the next frame. No earlier frames are used.'],
] as const

/** Quick facts for people skimming the page, top of the hero. */
export const FACTS = [
  ['Experience', '2+ years in total: working-student jobs (Avelios, Jotform), an internship, and team and solo projects'],
  ['Education', 'M.Sc. Informatics, TUM (2026)'],
  ['AI', 'Thesis on LLMs in web testing; prompt engineering, local models'],
  ['Based in', 'Munich, open to other places and remote'],
  ['Languages', 'Turkish (native), English (C1), German (B1)'],
] as const

export const BACKGROUND = [
  { when: '2026', what: 'Built a website for a café', where: 'Cays café' },
  { when: '2022 – 2023', what: 'Frontend developer (working student)', where: 'Avelios, Munich' },
  { when: '2021 – 2022', what: 'Software engineer (working student)', where: 'Jotform, Ankara' },
  { when: '2021', what: 'Software engineer intern', where: 'TÜBİTAK BİLGEM YTE, Ankara' },
  { when: '2022 – 2026', what: 'M.Sc. Informatics', where: 'Technical University of Munich' },
  { when: '2018 – 2022', what: 'B.Sc. Computer Engineering', where: 'Hacettepe University' },
]

export const SKILLS: [string, string][] = [
  ['Programming', 'TypeScript, JavaScript, Python, Java, SQL'],
  ['Frontend', 'React, TypeScript, JavaScript, Redux, GraphQL (Apollo), TanStack Query, Tailwind CSS, Ant Design, PWA'],
  ['Backend', 'Node.js, NestJS, Spring Boot, Express, PostgreSQL, Prisma, REST'],
  ['AI and LLMs', 'Prompt engineering, LLM-as-a-judge evaluation, local models (Ollama), Hugging Face, PyTorch, computer vision'],
  ['3D', 'Three.js, WebGL2'],
  ['Tools', 'Git, GitHub Actions, Vercel, Docker, Linux, Jest, Jira'],
]

export const ABOUT_PARAS = [
  'I’m a frontend and fullstack developer based in Munich. I came here in 2022 for my master’s at TUM and finished it in February 2026 with a thesis on using small language models to help test web apps. During my studies I worked as a working student on frontends at Jotform and Avelios, and before that I did an internship at TÜBİTAK, where I built a full-stack event system with React, Spring and PostgreSQL.',
  'Right now I’m looking for a frontend or fullstack role. Munich is home, but other places and remote are fine too. I’m interested in LLMs, which is what my thesis was about, and I keep learning about AI tools and agents through online courses. On the side I build web projects, like the website for the café Cays.',
]

/** The "Right now" paragraphs next to the café scene. */
export const NOW = [
  'I’m looking for my next frontend or fullstack role, and I’d be glad if it came with some LLM topics.',
  'Until then I work as a barista at Mackbear: hot and cold coffee, latte art, the till and the stock, all in a self-service café. Rush hours taught me to stay calm while keeping track of orders and guests, and I like the people most. A good chat is what brings a guest back.',
  'Between shifts I’m learning about AI tools and agents through online courses, and I’m working on my German.',
]

/** "Beyond the code" cards in About. Only things Berkay has said himself. */
export const BEYOND = {
  intro: 'Away from the keyboard it is mostly tea, crime novels and a suspicious amount of film scores.',
  cards: [
    {
      label: 'Series, films and books',
      title: 'Stories',
      wide: true,
      icons: [['screen', 'blue'], ['book', 'yellow']],
      lead: 'At the very top of my list sits Avatar: The Last Airbender. A whole world, characters you grow attached to, and Uncle Iroh, my favourite, who gives better life advice than most books.',
      text: [
        'Series come first: after Avatar there are Sherlock, Breaking Bad, Game of Thrones, Dark and Rick and Morty, plus the miniseries Band of Brothers and Chernobyl.',
        'Films: The Lord of the Rings, Pirates of the Caribbean, The Dark Knight, Inception and Miyazaki’s Spirited Away, plus war dramas and true stories.',
        'And on the shelf: crime, adventure and the classics, with a little fantasy on the side. Sherlock Holmes, Agatha Christie, Orwell, the Turkish writer Ahmet Ümit (very local, still a fan), Jules Verne since childhood, and Les Misérables, which I just finished.',
      ],
    },
    {
      label: 'Music',
      title: 'Sound',
      icons: [['headphones', 'pink'], ['note', 'lilac']],
      text: [
        'I like rock, and Turkish rock is my favourite: Mor ve Ötesi and Duman above all.',
        'And then come the film scores, Hans Zimmer first: Time, He’s a Pirate, Gladiator, The Lion King and The Dark Knight. Classical music in general, too.',
      ],
    },
    {
      label: 'The past',
      title: 'History',
      icons: [['hourglass', 'purple']],
      text: ['Mostly the 20th century: how the world wars started, the Cold War and its spies, and how ordinary people lived through it. Books and documentaries, both.'],
    },
    {
      label: 'Tea and travel',
      title: 'Teapot, new cities',
      icons: [['teapot', 'tea'], ['pin', 'pink']],
      text: ['Black tea from a real teapot, at any time of day. Teabags do not count.', 'And I like seeing new cities: more than ten in Europe so far.'],
    },
  ],
}

export const ABOUT_SHORT = 'Munich since 2022. Turkish (native), English (C1), German (B1).'

/** Used by the Readme window and the terminal's `cat readme.txt`. */
export const README_LINES = [
  'This site is a small room with a computer in it, and a normal website below. Both show the same content.',
  'Built with React 19, TypeScript, Tailwind CSS 4 and Vite. The room is a three.js scene made of flat-coloured boxes. Commit-Man, the game in the arcade, is a small 2D canvas game.',
  'The room only redraws when something changes, so it sits idle most of the time. The windows, the desktop and this terminal are plain HTML.',
  'Keyboard: ` opens the terminal, T switches day and night, Esc closes a window or leaves the computer.',
  'If you’d rather not have the room, “Hide the room” on the home page removes it and remembers that.',
]

/** Notes app on the computer. */
export const NOTES: { title: string; body: string[] }[] = [
  {
    title: 'How I built this room',
    body: [
      'The room is a three.js scene made of plain coloured boxes, drawn with an orthographic camera so it looks isometric. Only the window, the neon sign, the arcade screen and the monitor use textures, and I draw those on small canvases.',
      'The zoom into the monitor doesn’t move the camera. I shrink its view until the screen fills the page, and the desktop fades in on top halfway through.',
    ],
  },
  {
    title: 'Why it sleeps',
    body: [
      'The room only redraws when something changes: a hover, a click, the day and night switch, the cat. The rest of the time it renders nothing, and it also stops when you scroll past it.',
      'If your system is set to reduce motion, the zoom and the cat’s hop are instant.',
    ],
  },
  {
    title: 'The view from the window',
    body: ['The two domes are the towers of the Frauenkirche, in Munich. At night there’s a moon and a few lit windows.'],
  },
  {
    title: 'Not a room person?',
    body: [
      'Everything here is also on the plain page below, and “Hide the room” removes the 3D scene completely. The terminal works the same way: it’s a section on the page and a window on the computer.',
    ],
  },
]
