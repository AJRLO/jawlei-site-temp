import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useContent } from '../content/ContentContext';
import { Link, useRouter } from '../router';

const items = [
  { label: 'Index', to: '#/' },
  { label: 'Work', to: '#/work' },
  { label: 'Services', to: '#/services' },
  { label: 'Contact', to: '#/contact' },
];

export function Nav({ dark }: { dark: boolean }) {
  const { route } = useRouter();
  const { site } = useContent();
  const current = route.page === 'work' ? 'Work' : 'Index';
  const [hover, setHover] = useState<string | null>(null);
  const shown = hover ?? current;
  const overDark = useOverDark();

  return (
    <header className={`nav ${dark || overDark ? 'nav--dark' : ''}`}>
      <Link to="#/" className="nav__logo" ariaLabel="jawlei - home">
        <span>
          {site.name}
          <sup>®</sup>
        </span>
      </Link>

      <nav className="nav__links" aria-label="Main" onMouseLeave={() => setHover(null)}>
        {items.map((it) => (
          <Link key={it.label} to={it.to} className="nav__link">
            <span onMouseEnter={() => setHover(it.label)}>
              {shown === it.label && (
                <motion.i layoutId="nav-pill" className="nav__pill" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />
              )}
              <b className={shown === it.label ? 'is-on' : ''}>{it.label}</b>
            </span>
          </Link>
        ))}
      </nav>

      <a href={`mailto:${site.email}`} className="btn-outline nav__cta">
        Let’s Talk
      </a>
    </header>
  );
}

/** True while the nav sits over an element marked data-nav-theme="dark". */
function useOverDark() {
  const [over, setOver] = useState(false);
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const hit = document
        .elementsFromPoint(window.innerWidth / 2, 34)
        .find((el) => el instanceof HTMLElement && el.dataset.navTheme);
      setOver((hit as HTMLElement | undefined)?.dataset.navTheme === 'dark');
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    check();
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return over;
}
