import { createContext, useContext, type ReactNode } from 'react';
import { normalizeContent, type Content, type Project } from './schema';

const ContentContext = createContext<Content | null>(null);

export function ContentProvider({ value, children }: { value: Content; children: ReactNode }) {
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const c = useContext(ContentContext);
  if (!c) throw new Error('useContent outside ContentProvider');
  return c;
}

/** Projects shown on the site (hidden ones removed). */
export function useProjects(): Project[] {
  return useContent().projects.filter((p) => !p.hidden);
}

/** Load the live content file. Cache-busted so edits show up right after a deploy. */
export async function loadContent(): Promise<Content> {
  const res = await fetch(`content/site.json?v=${Date.now()}`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`content/site.json: HTTP ${res.status}`);
  return normalizeContent(await res.json());
}
