import { MotionConfig } from 'framer-motion';
import { useEffect } from 'react';
import { Cursor } from './components/Cursor';
import { Nav } from './components/Nav';
import { Curtain, Loader } from './components/Overlays';
import { useContent } from './content/ContentContext';
import { Home } from './pages/Home';
import { ProjectPage } from './pages/ProjectPage';
import { RouterProvider, scrollToTarget, useRouter, useSmoothScroll } from './router';

function Pages() {
  const { route } = useRouter();
  const dark = route.page === 'work';

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  }, [dark]);

  // Deep link to a home section (e.g. #/contact) on first load.
  useEffect(() => {
    if (route.page === 'home' && route.section) {
      const id = route.section;
      window.setTimeout(() => scrollToTarget(`#${id}`, true), 50);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Nav dark={dark} />
      {route.page === 'work' ? <ProjectPage slug={route.slug} /> : <Home />}
    </>
  );
}

export function App() {
  const { motion } = useContent();
  useSmoothScroll(motion.smoothScroll, motion.smoothness);
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider>
        {motion.loader && <Loader />}
        <Pages />
        <Curtain />
        <Cursor />
      </RouterProvider>
    </MotionConfig>
  );
}
