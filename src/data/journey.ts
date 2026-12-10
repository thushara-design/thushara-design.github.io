/**
 * The stops on the /journey map, in order. `x` and `y` place each checkpoint
 * on the drawing, in JOURNEY_VIEW units; the road is drawn through them, so
 * moving a stop moves the road with it.
 *
 * `label` is the few words printed under the checkpoint on the map; the rest
 * opens in the panel when someone picks it.
 */

/** The map drawing's own coordinate box (its SVG viewBox). */
export const JOURNEY_VIEW = { width: 1000, height: 1320 };

export interface JourneyStop {
  /** Which part of the story the stop belongs to. On a phone the drawer
   *  takes that chapter's colour: 1 the curious kid, 2 the detours, 3 finding
   *  design, 4 now. */
  chapter: 1 | 2 | 3 | 4;
  label: string;
  eyebrow: string;
  title: string;
  /** Paragraphs. A title inside one goes in asterisks, *like this*, to be
   *  set in italics. */
  body: string[];
  link?: { href: string; text: string; external?: boolean };
  /** Pictures shown under the story: portrait ones two to a row, wide ones
   *  (or a single picture) a row each.
   *  `still` is a single frame shown instead of an animation when the
   *  reader has asked for reduced motion. */
  images?: { src: string; alt: string; width: number; height: number; still?: string }[];
  imagesCaption?: string;
  x: number;
  y: number;
  /** Nudges the stop's drawing sideways, away from the road's bends. */
  artDx?: number;
}

export const journeyIntro = {
  kicker: "The long way round",
  title: "How I got here.",
  lede: "I took the long way into design: through statistics, psychology, a pandemic and a paint box. Pick a stop on the map.",
};

export const journeyStops: JourneyStop[] = [
  {
    chapter: 1,
    label: "Age 5",
    eyebrow: "Age 5",
    title: "Dangerously curious",
    body: [
      "I've always been curious about how things work. At five, that curiosity occasionally got me into trouble. Once, I nearly drowned trying to look underwater. Another time, it landed me in hospital.",
      "Around the same time, I discovered watercolours. A much safer way to explore the world.",
      "I didn't know it then, but curiosity and the urge to create would become the two threads running through every stop on this map.",
    ],
    x: 140,
    y: 140,
  },
  {
    chapter: 1,
    label: "School",
    eyebrow: "School",
    title: "The chart nobody knew I made",
    body: [
      "I once made charts for two competing teams in a school competition. Group A was my team; Group B needed a hand. I made both, and only Group B's leader knew about it. It was our little secret.",
      "Looking back, I think this says something about my relationship with design. I didn't do it for the credit, the praise or even the competition. I simply loved making things. The joy was in the process itself.",
    ],
    x: 500,
    y: 190,
  },
  {
    chapter: 1,
    label: "The crossroads",
    eyebrow: "After school",
    title: "The crossroads",
    body: [
      "But when school ended, creativity wasn't on the list. Neither I nor anyone around me had really considered design as a career.",
      "The options I was looking at were mostly practical ones: nursing, other healthcare degrees, or an IT degree in my hometown. There was also an unspoken expectation to choose something that would help me earn quickly and eventually move abroad.",
      "None of these paths felt quite right. And I wasn't ready to invest years of my life, or my parents' money, in something I wasn't sure I wanted.",
    ],
    x: 860,
    y: 140,
    artDx: -70,
  },
  {
    chapter: 2,
    label: "Mumbai",
    eyebrow: "Mumbai",
    title: "The sensible choice",
    body: [
      "So I picked the option that kept the most doors open: a BSc in Statistics at St. Xavier's, Mumbai. It was affordable, versatile, sounded sensible to everyone else, and gave me a chance to move far from home.",
      "I also liked that college was about more than academics. There was a real emphasis on extracurriculars, exploring interests, and developing as a person.",
      "Of course, it also came with maths, physics and a lot of calculus (a LOT).",
    ],
    x: 820,
    y: 420,
    artDx: -60,
  },
  {
    chapter: 2,
    label: "A full moon",
    eyebrow: "A full-moon day",
    title: "Swallowing sand",
    body: [
      "But calculus felt like swallowing sand. I kept asking myself: Why am I doing this? Who is it for? When will I actually see the impact of any of it?",
      "So, after a year, on a full-moon day (lol), I decided to drop out.",
      "I turned to psychology instead. I was fascinated by how it could explain so much about the world around us, from finance and healthcare to the way people think and behave. It also gave me a framework for understanding myself. Reading Jung's *Map of the Soul* was particularly influential in that regard.",
    ],
    x: 480,
    y: 470,
  },
  {
    chapter: 2,
    label: "Pandemic",
    eyebrow: "2020",
    title: "Back to watercolour",
    body: [
      "But then came 2020. The pandemic disrupted most of the plans I'd made, including the scholarships I'd applied for abroad. I ended up studying psychology through distance education, from home, in a rather remote part of the country.",
      "With the world on pause, I returned to something familiar for fun: watercolours. I started posting my paintings on Instagram, and soon people began asking for prints and digital copies.",
    ],
    images: [
      {
        src: "/images/journey/watercolour-meadow.webp",
        width: 800,
        height: 1000,
        alt: "Watercolour of an apple tree, a wooden fence and snow-capped mountains over a green meadow, held up against a hedge.",
      },
      {
        src: "/images/journey/watercolour-nest.webp",
        width: 800,
        height: 1000,
        alt: "Watercolour in a spiral sketchbook of two white eggs in a nest, among leafy branches with small purple flowers.",
      },
    ],
    imagesCaption: "Two of the paintings I posted then.",
    x: 150,
    y: 420,
    artDx: 90,
  },
  {
    chapter: 3,
    label: "First clients",
    eyebrow: "First clients",
    title: "Art becomes a business",
    body: [
      "So I started thinking about scale. I learned Adobe Illustrator and Procreate, found my first clients, and got paid for my illustrations.",
    ],
    images: [
      {
        src: "/images/journey/logos.gif",
        still: "/images/journey/logos-still.webp",
        width: 1200,
        height: 857,
        alt: "Seven minimal line logos in turn: Olea olive oil, Rose & Adelia boutique, Sweet Bread bakery, Moonlight boutique, Meraki second-hand books, Spring Beauty, and Grass n' Grain family farm.",
      },
    ],
    imagesCaption: "A few of the logos I designed back then.",
    x: 180,
    y: 720,
  },
  {
    chapter: 3,
    label: "Ink and Paint",
    eyebrow: "Ink and Paint",
    title: "Accidental UX",
    body: [
      "Around then, a college friend had an idea for a blog called Ink and Paint: she'd write the poetry, and I'd illustrate it. Someone had to build it, so I made my first website, in WordPress.",
      "That's where the questions started. Where should the buttons go? What should happen next? How will people find their way around?",
      "At the same time, my degree was teaching me Gestalt and perception: how people see and make sense of things. The two clicked, and I started exploring UX.",
    ],
    images: [
      {
        src: "/images/journey/inkandpaint-about.webp",
        width: 1200,
        height: 630,
        alt: "The Ink and Paint about page: a dark header with a leafy logo and the line \u201cbeauty. pain. magic.\u201d, and a small illustration of an ink pot and a brush above the blog's description.",
      },
      {
        src: "/images/journey/inkandpaint-poem.webp",
        width: 1200,
        height: 630,
        alt: "A poem page on Ink and Paint titled \u201cstifling stillness\u201d, with a digital painting of a mossy stone wall lit by a shaft of sunlight, credited \u201cIllustrated by: Thushara Varghese\u201d.",
      },
    ],
    imagesCaption: "The blog's about page, and one of the poems I illustrated.",
    x: 520,
    y: 770,
  },
  {
    chapter: 3,
    label: "Learning UX",
    eyebrow: "Learning UX",
    title: "Finding my discipline",
    body: [
      "But illustration wasn't using enough of my problem-solving. And when a client asked me to “make the kid look less fat” in one of my character designs, it really made me think.",
      "So I decided to learn UX properly. With financial aid from Coursera and edX, I did Google's UX Design certificate and Georgia Tech's HCI course. For the first time, one discipline held everything I cared about: creativity, psychology, technology and problem-solving.",
      "Then I built experience from scratch, with volunteer projects, for free, until I had a portfolio.",
    ],
    images: [
      {
        src: "/images/journey/first-wireframes.webp",
        width: 650,
        height: 984,
        alt: "Pencil wireframes on paper of four phone screens for an art-gallery app: a home feed with today's events and an artist of the day, a QR scanner for artworks, an artist profile, and the artist's biography.",
      },
      {
        src: "/images/journey/first-portfolio.webp",
        width: 1200,
        height: 853,
        alt: "The homepage of my first UX portfolio: \u201cHi, I'm Thushara. a UX designer.\u201d in chunky green letters between white clouds, a peach Download Resume button, and three snow-capped mountains on a pale sage background.",
      },
    ],
    imagesCaption: "Early paper wireframes, and my first UX portfolio.",
    x: 860,
    y: 720,
    artDx: -70,
  },
  {
    chapter: 4,
    label: "Gistly",
    eyebrow: "Gistly",
    title: "The only designer in the room",
    body: [
      "Then I found Gistly. I joined as its first and only product designer, working on an AI product for enterprise teams.",
      "I'd worked on mobile apps and consumer-facing products before, but this was an entirely different world. I was the only designer, and there wasn't always someone around to tell me whether I was getting things right. So I found three mentors online: experienced designers from around the world whom I could share my work with, ask questions and learn from. Their guidance gave me the confidence to trust my own decisions.",
      "Despite the uncertainties of an early-stage startup, I stayed because I loved the work and the team. The ownership, the lean and agile team, the opportunity to get into the code, and the genuinely complex problems we were solving. Like this human-in-the-loop workflow, where reviewers confirm or correct individual AI answers.",
      "I'm still making charts for other people. Now they're called dashboards.",
    ],
    images: [
      {
        src: "/images/journey/gistly-flow.webp",
        width: 990,
        height: 1000,
        alt: "A flow diagram for testing AI prompt templates: open a template, run it on a few calls, have a reviewer confirm or correct each AI answer to create verified expected results, run tests against them, and tune the prompts until they pass.",
      },
    ],
    imagesCaption: "One of the human-in-the-loop flows I mapped at Gistly.",
    x: 820,
    y: 1020,
    artDx: -60,
  },
  {
    chapter: 4,
    label: "On the side",
    eyebrow: "On the side",
    title: "Still making things",
    body: [
      "Alongside the day job, I never stopped making things. I designed websites and visuals for a couple of startups, published my first and LAST children's book, and built tintype, a place to explore a brand's visual direction through 20+ styles from design history.",
    ],
    link: { href: "https://tintype.world", text: "Visit tintype", external: true },
    x: 470,
    y: 1070,
  },
  {
    chapter: 4,
    label: "What's next?",
    eyebrow: "Now",
    title: "What's next?",
    body: [
      "Paint, numbers, people, pixels: every stop on this map added something. Next, I want to bring all of it to a team where design, psychology and AI meet.",
      "If that sounds like yours, I'd love to hear from you.",
    ],
    link: { href: "mailto:thusharavarghese9@gmail.com", text: "Say hi" },
    x: 160,
    y: 1030,
    artDx: 100,
  },
];
