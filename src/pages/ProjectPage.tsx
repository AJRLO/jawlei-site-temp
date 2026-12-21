import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { useContent, useProjects } from '../content/ContentContext';
import type { Content, Project } from '../content/schema';
import { FadeUp, Line, ScrubItem, StaggerItem } from '../components/Reveal';
import { Visual } from '../components/Visual';
import { Link, scrollToTarget } from '../router';

export function ProjectPage({ slug }: { slug: string }) {
  const { site, sections } = useContent();
  const projects = useProjects();
  if (projects.length === 0) return <main className="project" />;
  const index = Math.max(0, projects.findIndex((p) => p.slug === slug));
  const project = projects[index];
  const next = projects[(index + 1) % projects.length];

  return (
    <main className="project" key={project.id}>
      <header className="project__head">
        <h1 className="project__title">
          <Line delay={0.15}>{project.title}</Line>
        </h1>
        <FadeUp delay={0.3} className="project__lede">
          <p>{project.lede}</p>
        </FadeUp>
        <div className="project__meta-row">
          <button onClick={() => scrollToTarget('#expand')}>
            <span className="arrow-down">↓</span> Scroll to explore
          </button>
          <span className="project__share">
            Share:
            {site.socials.map((s) => (
              <a key={s.label} href={s.href} aria-label={s.label} target="_blank" rel="noreferrer">
                {s.short}
              </a>
            ))}
          </span>
        </div>
      </header>

      <Expand project={project} preset={sections.project.expand} />

      <section className="project__info">
        {[
          ['Client', project.client],
          ['Year', project.year],
          ['Discipline', project.category],
          ['Role', project.role],
        ].map(([k, v], i) => (
          <FadeUp key={k} delay={i * 0.06}>
            <span className="eyebrow">{k}</span>
            <p>{v}</p>
          </FadeUp>
        ))}
        <FadeUp className="project__body">
          <p>{project.body}</p>
        </FadeUp>
      </section>

      <Statement />

      <Gallery project={project} />

      {next && next.id !== project.id && <NextProject next={next} />}
    </main>
  );
}

/** The big image under the header, moving according to the "expand" preset. */
function Expand({ project, preset }: { project: Project; preset: Content['sections']['project']['expand'] }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: pinned } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const { scrollYProgress: passing } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const clip = useTransform(pinned, [0, 0.7], ['inset(18% 22% 18% 22% round 6px)', 'inset(0% 0% 0% 0% round 0px)']);
  const scale = useTransform(pinned, [0, 0.7], [1.35, 1]);
  const parY = useTransform(passing, [0, 1], ['-14%', '14%']);

  const frameStyle = preset === 'expand' ? { clipPath: clip } : {};
  const artStyle = preset === 'expand' ? { scale } : preset === 'parallax' ? { y: parY } : {};

  return (
    <section ref={ref} className={`expand expand--${preset}`} id="expand">
      <div className="expand__sticky">
        <motion.div
          className="expand__frame"
          style={frameStyle}
          initial={{ opacity: 0, y: 80 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <motion.div className="expand__art" style={artStyle}>
            <Visual src={project.cover} art={project.art} />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function Statement() {
  const { statement: preset, statementEyebrow, statementLines } = useContent().sections.project;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.75', 'end 0.6'] });
  return (
    <section ref={ref} className={`statement statement--${preset}`}>
      <div className="statement__sticky">
        <p className="eyebrow">{statementEyebrow}</p>
        <h2>
          {statementLines.map((w, i) => {
            const cls = `statement__line ${i === 2 ? 'serif' : ''}`;
            if (preset === 'scrub')
              return (
                <ScrubItem
                  key={`${w}-${i}`}
                  progress={scrollYProgress}
                  index={i}
                  total={statementLines.length}
                  className={cls}
                  from="rgba(235,235,211,0)"
                  to="var(--beige)"
                >
                  {w}
                </ScrubItem>
              );
            if (preset === 'fade')
              return (
                <StaggerItem key={`${w}-${i}`} index={i} className={cls}>
                  {w}
                </StaggerItem>
              );
            return (
              <span key={`${w}-${i}`} className={cls}>
                {w}
              </span>
            );
          })}
        </h2>
      </div>
    </section>
  );
}

/** Uploaded gallery images, or three crops of the brand artwork when there are none. */
function Gallery({ project }: { project: Project }) {
  const images = project.gallery;
  if (images.length === 0) {
    return (
      <section className="project__gallery">
        <FadeUp className="project__shot">
          <Visual art={project.art} variant={1} />
        </FadeUp>
        <FadeUp className="project__shot" delay={0.1}>
          <Visual art={project.art} variant={2} />
        </FadeUp>
        <ParallaxShot art={project.art} src={project.cover} />
      </section>
    );
  }
  return (
    <section className="project__gallery">
      {images.map((src, i) => {
        // A lone last image spans the full width.
        const wide = i === images.length - 1 && images.length % 2 === 1;
        return wide ? (
          <ParallaxShot key={src + i} art={project.art} src={src} />
        ) : (
          <FadeUp key={src + i} className="project__shot" delay={(i % 2) * 0.1}>
            <Visual src={src} art={project.art} />
          </FadeUp>
        );
      })}
    </section>
  );
}

function ParallaxShot({ art, src }: { art: Project['art']; src?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-12%', '12%']);
  return (
    <div ref={ref} className="project__shot project__shot--wide">
      <motion.div className="project__shot-par" style={{ y }}>
        <Visual src={src} art={art} />
      </motion.div>
    </div>
  );
}

function NextProject({ next }: { next: Project }) {
  return (
    <section className="next">
      <Link to={`#/work/${next.slug}`} className="btn-solid" cursor="next">
        View project
      </Link>
      <div className="next__row">
        <h2 className="next__title">
          <Line>{next.title}</Line>
        </h2>
        <span className="next__hint">Next project</span>
      </div>
      <Link to={`#/work/${next.slug}`} className="next__peek" cursor="next" ariaLabel={`Next project: ${next.title}`}>
        <Visual src={next.cover} art={next.art} />
      </Link>
    </section>
  );
}
