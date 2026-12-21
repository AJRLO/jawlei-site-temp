import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { useContent, useProjects } from '../content/ContentContext';
import type { Content, Project } from '../content/schema';
import { FadeIn, FadeUp, Line, RevealProvider, ScrubItem, StaggerItem } from '../components/Reveal';
import { Visual, isDarkVisual } from '../components/Visual';
import { Link, scrollToTarget } from '../router';

export function Home() {
  const { sections } = useContent();
  const projects = useProjects();
  const slotRef = useRef<HTMLSpanElement>(null);
  const showWork = sections.work.enabled && projects.length > 0;

  return (
    <main>
      <Hero />
      <FlyingName slotRef={slotRef} mode={sections.intro.enabled ? sections.hero.preset : sections.hero.preset === 'fly' ? 'fade' : sections.hero.preset} />
      {sections.intro.enabled && <Intro slotRef={slotRef} flying={sections.hero.preset === 'fly'} />}
      {showWork && <Work />}
      {sections.services.enabled && <Services showAllWork={showWork} />}
      <Footer />
    </main>
  );
}

/* ================= HERO ================= */

function Hero() {
  const { site, sections } = useContent();
  const hero = sections.hero;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const fade = useTransform(p, [0, 0.3], [1, 0]);

  return (
    <section ref={ref} className="hero" id="top">
      <div className="hero__stage">
        <motion.span className="hero__side hero__side--l" style={{ opacity: fade }}>
          {hero.welcome}
        </motion.span>
        <motion.span className="hero__side hero__side--r" style={{ opacity: fade }}>
          Est. {site.since}
        </motion.span>

        <h1 className="sr-only">
          {site.name} - {site.role}
        </h1>

        <motion.p className="hero__tag" style={{ opacity: fade }}>
          <Line delay={2.3}>{hero.tagline}</Line>
          <Line delay={2.4}>
            <em>{hero.taglineAccent}</em>
          </Line>
        </motion.p>

        <motion.button className="hero__corner hero__corner--l" style={{ opacity: fade }} onClick={() => scrollToTarget('#intro')}>
          <span className="arrow-down">↓</span> Scroll to explore
        </motion.button>
        <motion.button className="hero__corner hero__corner--r" style={{ opacity: fade }} onClick={() => scrollToTarget('#work')}>
          Featured work
        </motion.button>
      </div>
    </section>
  );
}

/* ================= FLYING NAME ================= */

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * The big hero name, driven every frame by the hero preset:
 *  - fly:  shrinks and flies into the empty slot after "I’m" in the intro,
 *          then hands over to the real word there.
 *  - fade: drifts up and fades out.
 *  - zoom: grows towards the viewer and fades out.
 */
function FlyingName({ slotRef, mode }: { slotRef: RefObject<HTMLSpanElement>; mode: Content['sections']['hero']['preset'] }) {
  const { site } = useContent();
  const ref = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const el = ref.current;
      const w = word.current;
      if (!el || !w) return;

      const W = w.offsetWidth;
      const H = w.offsetHeight;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const x0 = (vw - W) / 2;
      const y0 = (vh - H) / 2;
      const sy = window.scrollY;
      const slot = slotRef.current;
      const line = slot?.parentElement;

      if (mode === 'fly' && slot && line) {
        const target = slot.getBoundingClientRect();
        // Land when the heading line has scrolled up to 28% of the viewport.
        const lineDocTop = line.getBoundingClientRect().top + sy;
        const distance = Math.max(1, lineDocTop - vh * 0.28);
        const t = Math.min(1, Math.max(0, sy / distance));
        const e = easeInOut(t);
        const s1 = target.width / W;
        const x = x0 + (target.left - x0) * e;
        const y = y0 + (target.top - y0) * e;
        const s = 1 + (s1 - 1) * e;
        el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
        el.style.opacity = '1';
        const landed = t >= 1;
        el.style.visibility = landed ? 'hidden' : 'visible';
        slot.style.visibility = landed ? 'visible' : 'hidden';
        return;
      }

      if (slot) slot.style.visibility = 'visible';
      const t = Math.min(1, sy / (vh * 0.7));
      let x = x0;
      let y = y0;
      let s = 1;
      if (mode === 'zoom') {
        s = 1 + t * 2.2;
        x = vw / 2 - (W * s) / 2;
        y = vh / 2 - (H * s) / 2;
      } else {
        y = y0 - sy * 0.55;
      }
      el.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
      el.style.opacity = String(1 - t);
      el.style.visibility = t >= 1 ? 'hidden' : 'visible';
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [slotRef, mode]);

  return (
    <div ref={ref} className="flying-name" aria-hidden="true">
      <motion.span
        ref={word}
        className="flying-name__word"
        initial={{ clipPath: 'inset(0% 100% 0% 0%)' }}
        animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
        transition={{ duration: 1.4, ease: [0.76, 0, 0.24, 1], delay: 1.9 }}
      >
        {site.name}
      </motion.span>
    </div>
  );
}

/* ================= INTRO ================= */

function Intro({ slotRef, flying }: { slotRef: RefObject<HTMLSpanElement>; flying: boolean }) {
  const { site, sections } = useContent();
  const projects = useProjects();
  const intro = sections.intro;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], ['18%', '-18%']);
  const first = projects[0];

  return (
    <RevealProvider mode={intro.preset}>
      <section ref={ref} className="intro" id="intro">
        <h2 className="intro__title">
          <span className="line intro__first">
            <FadeIn>I’m</FadeIn>{' '}
            <span ref={slotRef} className="name-slot">
              {flying ? site.name : <FadeIn delay={0.1}>{site.name}</FadeIn>}
            </span>{' '}
            <FadeIn>-</FadeIn>
          </span>
          <Line delay={0.08}>
            <em>{intro.line2}</em>
          </Line>
          <Line delay={0.16}>{intro.line3}</Line>
        </h2>

        <div className="intro__side">
          <FadeUp className="intro__img">
            <motion.div style={{ y: intro.preset === 'none' ? 0 : imgY }} className="intro__img-inner">
              <Visual src={intro.image} art="wordmark" variant={1} />
            </motion.div>
          </FadeUp>
          <FadeUp delay={0.1}>
            <p className="intro__copy">{intro.copy}</p>
          </FadeUp>
          {first && (
            <FadeUp delay={0.2}>
              <Link to={`#/work/${first.slug}`} className="read-more" cursor="view">
                Read more <span className="read-more__dot">→</span>
              </Link>
            </FadeUp>
          )}
        </div>
      </section>
    </RevealProvider>
  );
}

/* ================= WORK (pinned slider) ================= */

function Work() {
  const projects = useProjects();
  const { preset } = useContent().sections.work;
  const ref = useRef<HTMLElement>(null);
  const n = projects.length;
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [active, setActive] = useState(0);
  useMotionValueEvent(p, 'change', (v) => setActive(Math.min(n - 1, Math.max(0, Math.round(v * (n - 1))))));

  const current = projects[Math.min(active, n - 1)];

  return (
    <section ref={ref} className="work" id="work" style={{ height: `${Math.max(1, n) * 100}vh` }}>
      <div className="work__sticky">
        {projects.map((pr, i) => (
          <Slide key={pr.id} project={pr} index={i} total={n} progress={p} preset={preset} />
        ))}

        <div className="work__ui">
          <SwapText k={current.id} className="work__title">
            {current.title}
          </SwapText>
          <span className="work__num">{String(active + 1).padStart(2, '0')}</span>

          <Link to={`#/work/${current.slug}`} className="work__thumb" cursor="open">
            <AnimatePresence initial={false}>
              <motion.div
                key={current.id}
                className="work__thumb-inner"
                style={{ zIndex: 2 }}
                initial={{ clipPath: 'inset(100% 0% 0% 0%)', scale: 1.2 }}
                animate={{ clipPath: 'inset(0% 0% 0% 0%)', scale: 1 }}
                exit={{ zIndex: 1, scale: 0.92 }}
                transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
              >
                <Visual src={current.gallery[0] ?? current.cover} art={current.art} variant={2} />
              </motion.div>
            </AnimatePresence>
          </Link>

          <span className="work__num">{String(n).padStart(2, '0')}</span>
          <SwapText k={current.id + 'c'} className="work__cat">
            {current.category}
          </SwapText>
        </div>

        <div className="work__progress" aria-hidden="true">
          {projects.map((pr, i) => (
            <i key={pr.id} className={i === active ? 'is-on' : ''} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Slide({
  project,
  index,
  total,
  progress,
  preset,
}: {
  project: Project;
  index: number;
  total: number;
  progress: MotionValue<number>;
  preset: Content['sections']['work']['preset'];
}) {
  const steps = Math.max(1, total - 1);
  const start = (index - 1) / steps;
  const end = index / steps;
  const next = end + 1 / steps;
  const first = index === 0;

  // Entering (revealed over [start, end]) and leaving (covered over [end, next]).
  const clipUp = useTransform(progress, [start, end], ['inset(100% 0% 0% 0%)', 'inset(0% 0% 0% 0%)']);
  const clipSide = useTransform(progress, [start, end], ['inset(0% 0% 0% 100%)', 'inset(0% 0% 0% 0%)']);
  const fadeIn = useTransform(progress, [start, end], [0, 1]);
  const inY = useTransform(progress, [start, end], ['-30%', '0%']);
  const inX = useTransform(progress, [start, end], ['30%', '0%']);
  const inScale = useTransform(progress, [start, end], [1.35, 1]);
  const outY = useTransform(progress, [end, next], ['0%', '-14%']);
  const outX = useTransform(progress, [end, next], ['0%', '-12%']);
  const outScale = useTransform(progress, [end, next], [1, 1.08]);

  // outer: how the slide is revealed; enter: motion while revealed; leave: motion while covered.
  // The first slide is already showing, so it only has the leave motion.
  const looks = {
    wipe: { outer: { clipPath: clipUp }, enter: { y: inY }, leave: { y: outY } },
    slide: { outer: { clipPath: clipSide }, enter: { x: inX }, leave: { x: outX } },
    fade: { outer: { opacity: fadeIn }, enter: {}, leave: { scale: outScale } },
    zoom: { outer: { opacity: fadeIn }, enter: { scale: inScale }, leave: { scale: outScale } },
  }[preset];
  const outer = { zIndex: index, ...(first ? {} : looks.outer) };
  const enter = first ? {} : looks.enter;
  const leave = looks.leave;

  return (
    <motion.div className="slide" data-nav-theme={isDarkVisual(project.cover, project.art) ? 'dark' : 'light'} style={outer}>
      <motion.div className="slide__inner" style={enter}>
        <motion.div className="slide__inner" style={leave}>
          <Visual src={project.cover} art={project.art} />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

const swapEase = [0.76, 0, 0.24, 1] as const;

/**
 * A label chip whose text rolls to the next value. The text is clipped by
 * its own one-line mask (not the chip's padding), old and new text move at
 * the same time so fast scrolling never queues up, and the chip eases to
 * the new text's width.
 */
function SwapText({ k, children, className }: { k: string; children: ReactNode; className?: string }) {
  const ghost = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState<number>();

  useLayoutEffect(() => {
    if (ghost.current) setWidth(Math.ceil(ghost.current.getBoundingClientRect().width));
  }, [k]);

  return (
    <span className={`swap ${className ?? ''}`}>
      <span ref={ghost} className="swap__ghost" aria-hidden="true">
        {children}
      </span>
      <motion.span className="swap__mask" initial={false} animate={{ width }} transition={{ duration: 0.5, ease: swapEase }}>
        <AnimatePresence initial={false}>
          <motion.span
            key={k}
            className="swap__text"
            initial={{ y: '110%' }}
            animate={{ y: '0%' }}
            exit={{ y: '-110%' }}
            transition={{ duration: 0.5, ease: swapEase }}
          >
            {children}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </span>
  );
}

/* ================= SERVICES ================= */

function Services({ showAllWork }: { showAllWork: boolean }) {
  const { eyebrow, items, preset } = useContent().sections.services;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.6', 'end end'] });

  return (
    <section ref={ref} className={`services services--${preset}`} id="services">
      {showAllWork && (
        <div className="all-work">
          <button className="btn-outline" data-cursor="up" onClick={() => scrollToTarget('#work')}>
            All projects
          </button>
        </div>
      )}
      <div className="services__sticky">
        <p className="eyebrow">{eyebrow}</p>
        <ul className="services__list">
          {items.map((s, i) => (
            <li key={`${s}-${i}`}>
              {preset === 'scrub' ? (
                <ScrubItem progress={scrollYProgress} index={i} total={items.length} className={i % 2 ? 'serif' : ''}>
                  {s}
                </ScrubItem>
              ) : preset === 'stagger' ? (
                <StaggerItem index={i} className={i % 2 ? 'serif' : ''}>
                  {s}
                </StaggerItem>
              ) : (
                <span className={i % 2 ? 'serif' : ''}>{s}</span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ================= FOOTER ================= */

/** Renders a trailing ® / ™ / © as a small raised mark. */
function BigWord({ text }: { text: string }) {
  const m = text.match(/^(.*?)([®™©])$/);
  if (!m) return <>{text}</>;
  return (
    <>
      {m[1]}
      <sup>{m[2]}</sup>
    </>
  );
}

function Footer() {
  const { site, sections } = useContent();
  const footer = sections.footer;
  return (
    <RevealProvider mode={footer.preset}>
      <footer className="footer" id="contact">
        <div className="footer__ask">
          <Line className="eyebrow">{footer.ask}</Line>
          <a href={`mailto:${site.email}`} className="footer__email" data-cursor="write">
            <Line delay={0.1}>{site.email}</Line>
          </a>
        </div>

        <div className="footer__big">
          <span className="footer__aside">{site.name}</span>
          <a href={`mailto:${site.email}`} className="footer__word" data-cursor="say hi">
            <BigWord text={footer.bigWord} />
          </a>
          <span className="footer__aside">
            © {site.year} {site.name}
          </span>
        </div>

        <div className="footer__bar">
          <button onClick={() => scrollToTarget(0)}>↑ Back top</button>
          <span>
            © {site.year} {site.name}. All rights reserved.
          </span>
          <span className="footer__socials">
            Follow
            {site.socials.map((s) => (
              <a key={s.label} href={s.href} aria-label={s.label} target="_blank" rel="noreferrer">
                {s.short}
              </a>
            ))}
          </span>
        </div>
      </footer>
    </RevealProvider>
  );
}
