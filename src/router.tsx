import Lenis from 'lenis';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

/* ---------------- smooth scroll ---------------- */

let lenis: Lenis | null = null;

/** smoothness: 1 (heavy, slow) to 10 (light, quick). */
export function useSmoothScroll(enabled: boolean, smoothness: number) {
  useEffect(() => {
    if (!enabled || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const s = Math.min(10, Math.max(1, smoothness));
    const l = new Lenis({ lerp: 0.04 + ((s - 1) / 9) * 0.16, wheelMultiplier: 1 });
    lenis = l;
    let raf = 0;
    const tick = (t: number) => {
      l.raf(t);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      l.destroy();
      lenis = null;
    };
  }, [enabled, smoothness]);
}

export function scrollToTarget(target: string | number, immediate = false) {
  if (lenis) {
    lenis.scrollTo(target, { immediate, duration: 1.4, force: true });
    return;
  }
  if (typeof target === 'number') window.scrollTo({ top: target, behavior: immediate ? 'auto' : 'smooth' });
  else document.querySelector(target)?.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
}

/* ---------------- hash router ---------------- */

export type Route = { page: 'home'; section?: string } | { page: 'work'; slug: string };

function parse(hash: string): Route {
  const work = hash.match(/^#\/work\/([\w-]+)/);
  if (work) return { page: 'work', slug: work[1] };
  const section = hash.match(/^#\/?([\w-]+)$/);
  return { page: 'home', section: section?.[1] };
}

interface RouterValue {
  route: Route;
  /** true while the transition curtain covers the screen */
  covering: boolean;
  go: (hash: string) => void;
}

const RouterContext = createContext<RouterValue | null>(null);

export const CURTAIN_MS = 750;

export function RouterProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<Route>(() => parse(window.location.hash));
  const [covering, setCovering] = useState(false);
  const busy = useRef(false);

  // Back / forward buttons: switch without the curtain.
  useEffect(() => {
    const onHash = () => {
      if (busy.current) return;
      setRoute(parse(window.location.hash));
      scrollToTarget(0, true);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = useCallback(
    (hash: string) => {
      const next = parse(hash);
      // Same page, different section: just scroll.
      if (next.page === 'home' && route.page === 'home') {
        scrollToTarget(next.section ? `#${next.section}` : 0);
        return;
      }
      if (busy.current) return;
      busy.current = true;
      setCovering(true);
      window.setTimeout(() => {
        history.pushState(null, '', hash);
        setRoute(next);
        scrollToTarget(0, true);
        requestAnimationFrame(() => {
          if (next.page === 'home' && next.section) scrollToTarget(`#${next.section}`, true);
          setCovering(false);
          busy.current = false;
        });
      }, CURTAIN_MS);
    },
    [route.page],
  );

  return <RouterContext.Provider value={{ route, covering, go }}>{children}</RouterContext.Provider>;
}

export function useRouter() {
  const v = useContext(RouterContext);
  if (!v) throw new Error('useRouter outside RouterProvider');
  return v;
}

/** An <a> that routes through the curtain transition. */
export function Link({
  to,
  children,
  className,
  cursor,
  ariaLabel,
}: {
  to: string;
  children: ReactNode;
  className?: string;
  cursor?: string;
  ariaLabel?: string;
}) {
  const { go } = useRouter();
  return (
    <a
      href={to}
      className={className}
      data-cursor={cursor}
      aria-label={ariaLabel}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        go(to);
      }}
    >
      {children}
    </a>
  );
}
