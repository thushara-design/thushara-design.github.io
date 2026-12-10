import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { HalfMoon, SunLight } from "iconoir-react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { Seo } from "../components/Seo";
import { Logo } from "../assets/images";
import { useTheme } from "../lib/theme";
import { Footer } from "../components/footer";
import { JourneyArt, ROAD_DRAW, stopTimes } from "../components/journey-art";
import { TurnIn, measureTurns } from "../components/turn-in";
import { RiseLine, riseIn } from "../components/work-reveal";
import { JOURNEY_VIEW, journeyIntro, journeyStops } from "../data/journey";
import { scrollPageTo } from "../lib/smooth-scroll";

/*
 * /journey: how I got here, as an illustrated map. Each checkpoint on the road
 * is a button; picking one opens its story in the panel beside the map (on a
 * phone, a sheet that slides up from the bottom). Previous and next walk the
 * road in order.
 */

const pad = (n: number) => String(n).padStart(2, "0");
const TOTAL = journeyStops.length;

/** Sets a title written *like this* in a paragraph in italics. */
const withItalics = (text: string) =>
  text.split(/\*([^*]+)\*/).map((part, i) => (i % 2 ? <em key={i}>{part}</em> : part));

// Matches the CSS break where the panel becomes a sheet over the map.
const SHEET_QUERY = "(max-width: 1100px)";
// When each checkpoint turns up, as the drawing road reaches it.
const STOP_TIMES = stopTimes(journeyStops);
// The map's timings, for index.css.
const MAP_TIMING = {
  "--road-at": `${ROAD_DRAW.at}ms`,
  "--road-dur": `${ROAD_DRAW.dur}ms`,
} as CSSProperties;

export const Journey = () => {
  const { theme, toggle } = useTheme();
  const [active, setActive] = useState<number | null>(null);
  const [visited, setVisited] = useState<Set<number>>(() => new Set());
  const heading = useRef<HTMLHeadingElement>(null);
  const panel = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const markers = useRef<(HTMLButtonElement | null)[]>([]);
  // Focus follows a pick, but not the page's first render.
  const moved = useRef(false);

  // The entrance, the About page's: the heading turns in line by line once
  // its fonts are in and it's been measured; then the map draws itself as
  // it comes into view (journey-art.tsx).
  const still = useReducedMotion() ?? false;
  const head = useRef<HTMLElement>(null);
  const map = useRef<HTMLElement>(null);
  const [playing, setPlaying] = useState(false);
  const mapInView = useInView(map, { once: true, amount: "some" });
  const drawing = playing && mapInView;

  useLayoutEffect(() => {
    if (still || !head.current) return;
    let live = true;
    head.current.getBoundingClientRect();
    document.fonts.ready.then(() => {
      if (!live || !head.current) return;
      measureTurns(head.current);
      setPlaying(true);
    });
    return () => {
      live = false;
    };
  }, [still]);

  const open = useCallback((i: number) => {
    moved.current = true;
    setActive(i);
    setVisited((prev) => (prev.has(i) ? prev : new Set(prev).add(i)));
  }, []);

  // Closing hands focus back to the checkpoint it came from.
  const close = useCallback(() => {
    if (active !== null)
      markers.current[active]?.focus({ preventScroll: true });
    setActive(null);
  }, [active]);

  // Each stop takes the focus with it. (Its story opens at the top: the
  // content remounts per stop, scroll area and all.)
  useEffect(() => {
    if (moved.current && active !== null)
      heading.current?.focus({ preventScroll: true });
  }, [active]);

  // Opening a stop moves the page so the story can be read in place.
  //  - Desktop: map and panel are sized to the window, so bring the two
  //    fully into view, with previous and next on screen.
  //  - As a sheet, the panel covers most of the map, so keep the open stop
  //    in the strip of map left above it: "you are here", while previous
  //    and next walk the road.
  useEffect(() => {
    if (active === null || !moved.current) return;
    const frame = requestAnimationFrame(() => {
      const rem = parseFloat(
        getComputedStyle(document.documentElement).fontSize,
      );
      const bar = 3.25 * rem; // --topbar-h

      if (!window.matchMedia(SHEET_QUERY).matches) {
        if (!stage.current) return;
        const offset =
          stage.current.getBoundingClientRect().top - (bar + 2 * rem); // + --space-md
        if (Math.abs(offset) > 4) scrollPageTo(window.scrollY + offset);
        return;
      }

      const marker = markers.current[active];
      const sheet = panel.current;
      if (!marker || !sheet) return;
      const strip = window.innerHeight - sheet.offsetHeight - bar;
      const box = marker.getBoundingClientRect();
      const markerY = box.top + window.scrollY + box.height / 2;
      scrollPageTo(Math.max(0, markerY - bar - strip / 2));
    });
    return () => cancelAnimationFrame(frame);
  }, [active]);

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, close]);

  const stop = active === null ? null : journeyStops[active];
  // The drawer keeps its chapter's colour while it slides away on close.
  const lastChapter = useRef(1);
  if (stop) lastChapter.current = stop.chapter;

  return (
    <main className="journey" data-sheet={active !== null ? "open" : undefined}>
      <Seo
        title="How I got here | Thushara"
        description="Thushara's path into product design, from watercolours and statistics to psychology, UX and AI products, drawn as a map."
        url="https://www.thushara.design/journey"
        robots="noindex"
      />

      <header className="work-board-header">
        <a href="/" className="work-logo" aria-label="Thushara home">
          <Logo aria-hidden="true" />
        </a>
        <nav aria-label="Portfolio navigation">
          <a href="/#case-studies">
            <span>Case studies</span>
          </a>
          <a href="/about-me">
            <span>About</span>
          </a>
          <a href="mailto:thusharavarghese9@gmail.com">
            <span>Contact</span>
          </a>
          <button
            type="button"
            className="theme-toggle"
            onClick={toggle}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            title={theme === "dark" ? "Light mode" : "Dark mode"}
          >
            {theme === "dark" ? (
              <SunLight aria-hidden="true" strokeWidth={1.5} />
            ) : (
              <HalfMoon aria-hidden="true" strokeWidth={1.5} />
            )}
          </button>
        </nav>
      </header>

      <div className="journey-wrap">
        <motion.section
          ref={head}
          className={`journey-head${still ? "" : playing ? " is-turning" : " is-held"}`}
          initial={still ? false : "hidden"}
          animate={still || playing ? "shown" : "hidden"}
        >
          <p className="about-v3-kicker">
            <RiseLine>{journeyIntro.kicker}</RiseLine>
          </p>
          <h1>
            <TurnIn words={journeyIntro.title.split(" ")} at={100} />
          </h1>
          <motion.p className="journey-lede" variants={riseIn} custom={0.35}>
            {journeyIntro.lede}
          </motion.p>
        </motion.section>

        <div className="journey-layout" ref={stage}>
          <figure
            ref={map}
            className={`journey-map${still ? "" : drawing ? " is-drawing" : " is-held"}`}
            style={MAP_TIMING}
          >
            <JourneyArt stops={journeyStops} />
            {journeyStops.map((s, i) => (
              <button
                key={s.title}
                ref={(el) => {
                  markers.current[i] = el;
                }}
                type="button"
                className={`journey-stop${visited.has(i) ? " is-visited" : ""}`}
                style={
                  {
                    left: `${(s.x / JOURNEY_VIEW.width) * 100}%`,
                    top: `${(s.y / JOURNEY_VIEW.height) * 100}%`,
                    "--d": `${STOP_TIMES[i]}ms`,
                  } as CSSProperties
                }
                aria-current={active === i ? "step" : undefined}
                aria-controls="journey-panel"
                aria-label={`${pad(i + 1)}. ${s.eyebrow}: ${s.title}`}
                onClick={() => open(i)}
              >
                <span aria-hidden="true">{pad(i + 1)}</span>
                <span className="journey-stop-label" aria-hidden="true">
                  {s.label}
                </span>
              </button>
            ))}
            <figcaption className="sr-only">
              A hand-drawn map of twelve stops, from age five to now. Each
              numbered stop opens its story.
            </figcaption>
          </figure>

          {/* Phones and tablets only: the panel's own "start" prompt sits in
              the hidden sheet there, so the map gets one of its own. */}
          {active === null && (
            <button
              type="button"
              className="journey-panel-link journey-start"
              onClick={() => open(0)}
            >
              Start at 01 <span aria-hidden="true">→</span>
            </button>
          )}

          <aside
            id="journey-panel"
            ref={panel}
            className="journey-panel"
            data-open={active !== null}
            data-chapter={stop ? stop.chapter : lastChapter.current}
            aria-labelledby="journey-panel-title"
            data-lenis-prevent
          >
            {stop && active !== null ? (
              <div className="journey-panel-content" key={active}>
                <div className="journey-panel-top">
                  <p className="journey-panel-eyebrow">
                    {pad(active + 1)} · {stop.eyebrow}
                  </p>
                  <button
                    type="button"
                    className="journey-panel-close"
                    onClick={close}
                  >
                    Close
                  </button>
                </div>
                <div className="journey-panel-scroll">
                  <p className="journey-panel-num" aria-hidden="true">
                    <span className="turn-word">
                      <span>{pad(active + 1)}</span>
                    </span>
                  </p>
                  <h2 id="journey-panel-title" ref={heading} tabIndex={-1}>
                    <span className="rise-mask">
                      <span className="rise-line">{stop.title}</span>
                    </span>
                  </h2>
                  <div className="journey-panel-body">
                    {stop.body.map((para) => (
                      <p key={para.slice(0, 32)}>{withItalics(para)}</p>
                    ))}
                  </div>
                  {stop.images && (
                    <figure className="journey-panel-images">
                      <div
                        data-layout={
                          stop.images.length > 1 &&
                          stop.images.every((img) => img.height > img.width)
                            ? "pair"
                            : "stack"
                        }
                      >
                        {stop.images.map((img) => (
                          <a
                            key={img.src}
                            href={img.src}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <picture>
                              {img.still && (
                                <source
                                  media="(prefers-reduced-motion: reduce)"
                                  srcSet={img.still}
                                />
                              )}
                              <img
                                src={img.src}
                                alt={img.alt}
                                width={img.width}
                                height={img.height}
                                loading="lazy"
                                decoding="async"
                              />
                            </picture>
                            <span className="sr-only">
                              {" "}
                              (opens full size in a new tab)
                            </span>
                          </a>
                        ))}
                      </div>
                      {stop.imagesCaption && (
                        <figcaption>{stop.imagesCaption}</figcaption>
                      )}
                    </figure>
                  )}
                  {stop.link && (
                    <a
                      className="journey-panel-link"
                      href={stop.link.href}
                      {...(stop.link.external
                        ? { target: "_blank", rel: "noreferrer" }
                        : {})}
                    >
                      {stop.link.text} <span aria-hidden="true">→</span>
                    </a>
                  )}
                </div>
                <nav className="journey-panel-nav" aria-label="Journey stops">
                  <button
                    type="button"
                    onClick={() => open(active - 1)}
                    disabled={active === 0}
                  >
                    <span aria-hidden="true">←</span> Previous
                  </button>
                  <span className="journey-panel-count">
                    {pad(active + 1)} / {pad(TOTAL)}
                  </span>
                  <button
                    type="button"
                    onClick={() => open(active + 1)}
                    disabled={active === TOTAL - 1}
                  >
                    Next <span aria-hidden="true">→</span>
                  </button>
                </nav>
              </div>
            ) : (
              <div className="journey-panel-content journey-panel-intro">
                <div className="journey-panel-top">
                  <p className="journey-panel-eyebrow">{pad(TOTAL)} stops</p>
                </div>
                <div className="journey-panel-scroll">
                  <h2 id="journey-panel-title" ref={heading} tabIndex={-1}>
                    <span className="rise-mask">
                      <span className="rise-line">Pick a stop on the map.</span>
                    </span>
                  </h2>
                  <div className="journey-panel-body">
                    <p>
                      Or start at the beginning, with a five-year-old and a
                      paint box.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="journey-panel-link"
                    onClick={() => open(0)}
                  >
                    Start at 01 <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>

      <Footer />
    </main>
  );
};
