/**
 * One source for the bio, shared by the About page and the crawler-readable
 * profile at /about.html, so the two can't drift apart.
 *
 * `searchable` exists only for the static page. A broad query ("B2B SaaS
 * designer") returns LinkedIn and Dribbble no matter what this file says; what
 * a personal site can win is the long tail, where the work is specific enough
 * that few pages match. So these lines name the actual problems in the words
 * someone would use to search for them.
 */

export const kicker = "Product designer · B2B UX · AI systems";

export const headline = "I design for the people behind messy workflows.";

export const bio = [
  "I started with psychology, and that still shapes how I design. I pay attention to how people make sense of information, where they hesitate, and what helps a complex workflow feel lighter.",
  "At Gistly, I worked on B2B product experiences for AI-powered call auditing, translating dense spreadsheets, operational rules, and manager workflows into interfaces that were easier to scan, trust, and use.",
  "More recently, I have been exploring AI development through product prototypes, writing, and self-initiated builds. I like the space where design judgment, systems thinking, and emerging tools meet.",
];

/** Plain statements of what the work actually is, for the static profile page. */
export const searchable = [
  "Sole product designer on a founding engineering team, taking an engineer-built product from internal tool to something customers could use.",
  "Designs AI evaluation and ground-truth labelling interfaces for non-engineers — the testing and tuning loop that lets a QA lead verify an AI's scoring and correct it when it is wrong.",
  "Works on making AI output legible and trustworthy to business users, rather than asking them to take a model's word for it.",
  "End to end: user research, information architecture, complex B2B workflows, design systems, and shipped UI.",
];

export interface OffDutyItem {
  title: string;
  /** Always two short lines (about 21 characters each at most), so every
   *  card's note is the same height on every screen. */
  note: [string, string];
  href?: string;
  /** Opens in a new tab, with the ↗ arrow. */
  external?: boolean;
  /** The card's picture: a photo or drawing, the live journey map (so it
   *  follows the theme), or, for a book I'm reading rather than one I made,
   *  a line drawing of an open book instead of its real cover (the author
   *  is read out to screen readers after the note). */
  thumb:
    | { kind: "image"; src: string; position?: string }
    | { kind: "map" }
    | { kind: "book"; author: string };
}

/**
 * The small "and the rest." corner at the foot of the About page: the
 * way into the journey map, and the things I make and read outside work.
 */
export const offDuty: OffDutyItem[] = [
  {
    title: "How I got here",
    note: ["The long way round,", "on an illustrated map."],
    href: "/journey",
    external: true,
    thumb: { kind: "map" },
  },
  {
    title: "Nature archive",
    note: ["building a hand-drawn", "nature archive slowly"],
    href: "https://in.pinterest.com/serenitypalette/",
    external: true,
    thumb: { kind: "image", src: "/images/journey/watercolour-meadow.webp", position: "50% 60%" },
  },
  {
    title: "Children's book",
    note: ["A kids' travel story,", "my first and last."],
    href: "https://www.waterstones.com/author/thushara-varghese/10198816",
    external: true,
    thumb: { kind: "image", src: "/images/elsewhere/jovee-page.webp" },
  },
  {
    title: "tintype",
    note: ["Brand directions from", "20+ design movements."],
    href: "https://tintype.world",
    external: true,
    thumb: { kind: "image", src: "/images/elsewhere/tintype.webp", position: "top" },
  },
  {
    title: "Currently reading",
    note: ["Finite and", "Infinite Games."],
    thumb: { kind: "book", author: "James P. Carse" },
  },
];

export const links = {
  medium: "https://medium.com/@thusharavarghese",
  linkedin: "https://www.linkedin.com/in/thushara-v",
  dribbble: "https://dribbble.com/thusharadesign",
  email: "thusharavarghese9@gmail.com",
};
