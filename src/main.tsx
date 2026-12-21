import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/poppins/400.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import '@fontsource/poppins/700.css';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import './styles.css';
import { App } from './App';
import { ContentProvider, loadContent } from './content/ContentContext';

const root = createRoot(document.getElementById('root')!);

loadContent()
  .then((content) => {
    document.title = `${content.site.name} - ${content.site.role}`;
    root.render(
      <StrictMode>
        <ContentProvider value={content}>
          <App />
        </ContentProvider>
      </StrictMode>,
    );
  })
  .catch((err: unknown) => {
    console.error(err);
    root.render(
      <p style={{ padding: 40, fontFamily: 'system-ui' }}>
        The site content could not be loaded. Please refresh in a moment.
      </p>,
    );
  });
