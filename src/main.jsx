import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';
import '@astryxdesign/core/reset.css';
import '@astryxdesign/core/astryx.css';
import { Theme } from '@astryxdesign/core/theme';
import { themes, defaultThemeSlug, themeModes } from '../astryx-themes.js';
import './book.css';
import App from './App.jsx';

const rootEl = document.getElementById('root');
const tree = (
  <React.StrictMode>
    <Theme theme={themes[defaultThemeSlug]} mode={themeModes[defaultThemeSlug] ?? 'dark'}>
      <App />
    </Theme>
  </React.StrictMode>
);

if (rootEl.hasChildNodes()) {
  hydrateRoot(rootEl, tree);
} else {
  createRoot(rootEl).render(tree);
}

// Mount Vercel Analytics after hydration so SSR HTML matches identically
const analyticsHost = document.createElement('div');
analyticsHost.setAttribute('data-vercel-analytics', 'true');
document.body.appendChild(analyticsHost);
createRoot(analyticsHost).render(<Analytics />);
