import { createContext, useContext, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { HalfMoon, Mail, Medium, SunLight } from "iconoir-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { Seo } from "../components/Seo";
import { Logo, profile } from "../assets/images";
import { useTheme } from "../lib/theme";
import { Footer } from "../components/footer";
import { Testimonials } from "../components/testimonials";
import { RiseLine, riseIn } from "../components/work-reveal";
import { TurnIn, measureTurns } from "../components/turn-in";
import { bio, headline, kicker, links, offDuty, type OffDutyItem } from "../data/profile";
import { JourneyArt } from "../components/journey-art";
import { journeyStops } from "../data/journey";

/*
 * The entrance, in the homepage's own moves: the kicker rises out of its mask
 * like a card's label, the headline turns in line by line like the hero's
 * statement, then the testimonials and the copy rise in, top to bottom. Each
 * of those plays on its beat if it's on screen when the page opens, and
 * otherwise as it scrolls in.
 */

// The headline word by word, the portrait one of the pieces: the "I" is her.
const [first, ...rest] = headline.split(" ");
const HEADLINE: ReactNode[] = [
  first,
  <span className="about-v3-inline-photo" aria-hidden="true">
    <img src={profile} alt="" />
  </span>,
  ...rest,
];

// When the headline starts turning in, in ms.
const HEADLINE_AT = 100;

// When the entrance started (performance.now()), or null while it waits for
// the fonts, so the headline's lines are measured as they'll be shown.
const EntranceStart = createContext<number | null>(null);

/**
 * A block that rises in once: at `at` seconds into the entrance if it's on
 * screen then, or straight away when it scrolls in later.
 */
function Reveal({ at, className, children }: { at: number; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -40px 0px" });
  const start = useContext(EntranceStart);
  const still = useReducedMotion() ?? false;
  const play = inView && start !== null;
  // Taken once, when it starts, so a later render can't move it.
  const delay = useRef<number | null>(null);
  if (play && delay.current === null) {
    delay.current = Math.max(0, at - (performance.now() - start) / 1000);
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      variants={riseIn}
      custom={delay.current ?? 0}
      initial={still ? false : "hidden"}
      animate={still || play ? "shown" : "hidden"}
    >
      {children}
    </motion.div>
  );
}

/** A card's picture. Decorative: the card's title names what it is. */
function Thumb({ thumb }: { thumb: OffDutyItem["thumb"] }) {
  if (thumb.kind === "map") return <JourneyArt stops={journeyStops} />;
  if (thumb.kind === "book") {
    // An open book in the journey map's line style, an infinity sign
    // rising off its pages.
    return (
      <svg className="about-elsewhere-book" viewBox="0 0 160 120" aria-hidden="true">
        <path d="M80 20 C76 14 68 14 68 20 C68 26 76 26 80 20 C84 14 92 14 92 20 C92 26 84 26 80 20" />
        <path d="M80 46 C68 38 48 36 30 40 V94 C48 90 68 92 80 100" />
        <path d="M80 46 C92 38 112 36 130 40 V94 C112 90 92 92 80 100" />
        <path d="M80 46 V100" />
        <path d="M30 44 H24 V100 C46 96 66 98 80 104 C94 98 114 96 136 100 V44 H130" />
        <path
          className="about-elsewhere-book-text"
          d="M40 54 C50 51 62 51 72 55 M40 64 C50 61 62 61 72 65 M40 74 C50 71 62 71 72 75 M40 84 C46 82 52 82 58 83 M88 55 C98 51 110 51 120 54 M88 65 C98 61 110 61 120 64 M88 75 C98 71 110 71 120 74"
        />
      </svg>
    );
  }
  return (
    <img
      src={thumb.src}
      alt=""
      loading="lazy"
      decoding="async"
      style={thumb.position ? { objectPosition: thumb.position } : undefined}
    />
  );
}

// Each card starts this long after the one before it, in seconds.
const CARD_STEP = 0.08;
// When the first card starts, after the heading has begun to turn in.
const CARDS_AT = 0.15;

/**
 * "and the rest.": plays once as it scrolls in, in the work board's moves.
 * The heading turns in line by line like the page's headline; then, card by
 * card, each picture rises into its frame turned slightly and levels out,
 * like a case study's cover, and its title rises out of a mask with the
 * note just behind (case-study.tsx).
 */
function OffDuty() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: "some", margin: "0px 0px -40px 0px" });
  const still = useReducedMotion() ?? false;
  const [measured, setMeasured] = useState(false);

  // The heading's words are measured once the fonts are in, so they turn
  // about the lines they'll really sit on.
  useLayoutEffect(() => {
    if (still || !ref.current) return;
    let live = true;
    document.fonts.ready.then(() => {
      if (!live || !ref.current) return;
      measureTurns(ref.current);
      setMeasured(true);
    });
    return () => {
      live = false;
    };
  }, [still]);

  const play = inView && measured;

  return (
    <motion.section
      ref={ref}
      className={`about-elsewhere${still ? "" : play ? " is-turning" : " is-held"}`}
      aria-labelledby="about-elsewhere-title"
      initial={still ? false : "hidden"}
      animate={still || play ? "shown" : "hidden"}
    >
      <div className="about-elsewhere-inner">
        <h2 id="about-elsewhere-title">
          <TurnIn words={"and the rest.".split(" ")} at={0} />
        </h2>
        <ul>
          {offDuty.map((item, i) => {
            const at = CARDS_AT + i * CARD_STEP;
            const card = (
              <>
                <span className="about-elsewhere-thumb">
                  <Thumb thumb={item.thumb} />
                </span>
                <span className="about-elsewhere-text">
                  <span className="about-elsewhere-title">
                    <RiseLine delay={at + 0.25}>{item.title}</RiseLine>
                    {item.href && (
                      <span className="about-elsewhere-arrow" aria-hidden="true">
                        {item.external ? "↗" : "→"}
                      </span>
                    )}
                  </span>
                  <motion.span className="about-elsewhere-note" variants={riseIn} custom={at + 0.4}>
                    <span>{item.note[0]}</span> <span>{item.note[1]}</span>
                    {item.thumb.kind === "book" && <span className="sr-only"> By {item.thumb.author}.</span>}
                  </motion.span>
                </span>
                {item.external && <span className="sr-only"> (opens in a new tab)</span>}
              </>
            );
            return (
              <li key={item.title} style={{ "--card-d": `${at * 1000}ms` } as CSSProperties}>
                {item.href ? (
                  <a href={item.href} {...(item.external ? { target: "_blank", rel: "noreferrer" } : {})}>
                    {card}
                  </a>
                ) : (
                  <div>{card}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </motion.section>
  );
}

export const AboutMe = () => {
  const { theme, toggle } = useTheme();
  const still = useReducedMotion() ?? false;
  const head = useRef<HTMLDivElement>(null);
  const [start, setStart] = useState<number | null>(null);

  // Laid out first, so the fonts it uses start loading, then measured once
  // they have, before the headline lets go.
  useLayoutEffect(() => {
    if (still || !head.current) return;
    let live = true;
    head.current.getBoundingClientRect();
    document.fonts.ready.then(() => {
      if (!live || !head.current) return;
      measureTurns(head.current);
      setStart(performance.now());
    });
    return () => {
      live = false;
    };
  }, [still]);

  const playing = start !== null;

  return (
    <main className="about-v3">
      <Seo
        title="About Me | Thushara"
        description="Learn more about Thushara, a Product Designer focused on B2B UX, psychology, AI development, and writing."
        url="https://www.thushara.design/about-me"
        robots="noindex"
      />


      <header className="work-board-header">
        <a href="/" className="work-logo" aria-label="Thushara home">
          <Logo aria-hidden="true" />
        </a>
        <nav aria-label="Portfolio navigation">
          <a href="/#case-studies"><span>Case studies</span></a>
          <a href="/about-me"><span>About</span></a>
          <a href="mailto:thusharavarghese9@gmail.com"><span>Contact</span></a>
          <button
            type="button"
            className="theme-toggle"
            onClick={toggle}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            {theme === "dark"
              ? <SunLight aria-hidden="true" strokeWidth={1.5} />
              : <HalfMoon aria-hidden="true" strokeWidth={1.5} />}
          </button>
        </nav>
      </header>

      <EntranceStart.Provider value={still ? 0 : start}>
        <section className="about-v3-layout">
          <motion.div
            ref={head}
            className={`about-v3-head${!still && !playing ? " is-held" : ""}${!still && playing ? " is-turning" : ""}`}
            initial={still ? false : "hidden"}
            animate={still || playing ? "shown" : "hidden"}
          >
            <p className="about-v3-kicker">
              <RiseLine>{kicker}</RiseLine>
            </p>
            <h1>
              <TurnIn words={HEADLINE} at={HEADLINE_AT} />
            </h1>
          </motion.div>

          <Reveal className="about-v3-left" at={0.4}>
            <Testimonials />
          </Reveal>

          <div className="about-v3-copy">
            <Reveal at={0.4}>
              <p className="about-v3-name">Hi, I&apos;m Thushara.</p>
            </Reveal>

            <div className="about-v3-bio">
              {bio.map((para, i) => (
                <Reveal key={para.slice(0, 24)} at={0.45 + i * 0.05}>
                  <p>{para}</p>
                </Reveal>
              ))}
            </div>

            <Reveal className="about-v3-links mt-4" at={0.6}>
              {/* Words on wider screens; on a phone, icons, so the row fits on
                  one line beside the resume button. The words stay as the
                  links' names either way. */}
              <a href={links.medium} target="_blank" rel="noreferrer" className="about-v3-link">
                <Medium className="about-v3-link-icon" aria-hidden="true" strokeWidth={1.5} />
                <span className="about-v3-link-text">Medium</span>
              </a>
              <a href={`mailto:${links.email}`} className="about-v3-link">
                <Mail className="about-v3-link-icon" aria-hidden="true" strokeWidth={1.5} />
                <span className="about-v3-link-text">{links.email}</span>
              </a>
              <a href="/resume.pdf" target="_blank" rel="nofollow noreferrer" className="about-v3-resume px-4 py-2 border border-line text-ink hover:border-accent hover:text-accent transition-colors">
                Download Resume
              </a>
            </Reveal>
          </div>
        </section>

        {/* A small corner below the fold: the way into the journey map, and
            what I do when I'm not designing. */}
        <OffDuty />
      </EntranceStart.Provider>

      <Footer />
    </main>
  );
};
