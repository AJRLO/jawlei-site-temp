import { motion, useTransform, type MotionValue } from 'framer-motion';
import { createContext, useContext, type ReactNode } from 'react';

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * How text in a section enters: masked lines, a soft fade, or not at all.
 * Sections set it from their scroll preset; Line and FadeUp follow it.
 */
export type RevealMode = 'lines' | 'fade' | 'none';
const RevealContext = createContext<RevealMode>('lines');

export function RevealProvider({ mode, children }: { mode: RevealMode; children: ReactNode }) {
  return <RevealContext.Provider value={mode}>{children}</RevealContext.Provider>;
}

/** Masked line that slides up into view once (observes the visible wrapper, not the clipped text). */
export function Line({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const mode = useContext(RevealContext);
  if (mode === 'none') return <span className={`line ${className ?? ''}`}>{children}</span>;
  if (mode === 'fade') {
    return (
      <motion.span
        className={`line line--soft ${className ?? ''}`}
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '0px 0px -5% 0px' }}
        transition={{ duration: 0.9, ease, delay }}
      >
        {children}
      </motion.span>
    );
  }
  return (
    <motion.span
      className={`line ${className ?? ''}`}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: '0px 0px -5% 0px' }}
    >
      <motion.span
        className="line__inner"
        variants={{ hidden: { y: '110%' }, shown: { y: '0%' } }}
        transition={{ duration: 1.05, ease, delay }}
      >
        {children}
      </motion.span>
    </motion.span>
  );
}

/** Fades up once on entering the viewport. */
export function FadeUp({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const mode = useContext(RevealContext);
  if (mode === 'none') return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 0.9, ease, delay }}
    >
      {children}
    </motion.div>
  );
}

/** Soft opacity fade for small inline bits; nothing when the mode is 'none'. */
export function FadeIn({ children, delay = 0.2 }: { children: ReactNode; delay?: number }) {
  const mode = useContext(RevealContext);
  if (mode === 'none') return <span>{children}</span>;
  return (
    <motion.span
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, delay }}
    >
      {children}
    </motion.span>
  );
}

/**
 * One item of a scroll-scrubbed sequence: goes from muted to full colour as
 * `progress` passes its slot.
 */
export function ScrubItem({
  progress,
  index,
  total,
  children,
  className,
  from = 'var(--muted)',
  to = 'var(--fg)',
}: {
  progress: MotionValue<number>;
  index: number;
  total: number;
  children: ReactNode;
  className?: string;
  from?: string;
  to?: string;
}) {
  const start = index / total;
  const end = (index + 1) / total;
  const color = useTransform(progress, [start, end], [from, to]);
  const y = useTransform(progress, [start, end], [12, 0]);
  return (
    <motion.span className={className} style={{ color, y }}>
      {children}
    </motion.span>
  );
}

/** Rises in on entering the viewport, staggered by index. */
export function StaggerItem({ children, index, className }: { children: ReactNode; index: number; className?: string }) {
  return (
    <motion.span
      className={className}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.9, ease, delay: index * 0.09 }}
    >
      {children}
    </motion.span>
  );
}
