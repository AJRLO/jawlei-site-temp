import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useContent } from '../content/ContentContext';
import { CURTAIN_MS, useRouter } from '../router';
import { Mark } from './Mark';

const ease = [0.76, 0, 0.24, 1] as const;

/** Intro screen: charcoal panel with a counting percentage, then it lifts away. */
export function Loader() {
  const { site } = useContent();
  const [done, setDone] = useState(false);
  const count = useMotionValue(0);
  const shown = useTransform(count, (v) => String(Math.round(v)).padStart(3, '0'));

  useEffect(() => {
    document.documentElement.classList.add('is-loading');
    const c = animate(count, 100, { duration: 1.6, ease: [0.65, 0, 0.35, 1] });
    c.then(() => {
      setDone(true);
      document.documentElement.classList.remove('is-loading');
    });
    return () => c.stop();
  }, [count]);

  return (
    <AnimatePresence>
      {!done && (
        <motion.div className="loader" exit={{ clipPath: 'inset(0% 0% 100% 0%)' }} transition={{ duration: 0.9, ease }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <Mark name="jmark" className="loader__j" />
          </motion.div>
          <motion.span className="loader__count">{shown}</motion.span>
          <span className="loader__tag">
            {site.role} - est. {site.since}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Two-layer wipe used between pages. */
export function Curtain() {
  const { covering } = useRouter();
  const d = CURTAIN_MS / 1000;
  return (
    <div className="curtain" aria-hidden="true">
      <motion.div
        className="curtain__layer curtain__layer--gold"
        initial={false}
        animate={{ clipPath: covering ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)' }}
        transition={{ duration: d, ease, delay: covering ? 0 : 0.12 }}
      />
      <motion.div
        className="curtain__layer curtain__layer--dark"
        initial={false}
        animate={{ clipPath: covering ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)' }}
        transition={{ duration: d * 0.85, ease, delay: covering ? 0.12 : 0 }}
      >
        <Mark name="wordmark" className="curtain__mark" />
      </motion.div>
    </div>
  );
}
