import React from 'react';
import { renderToString } from 'react-dom/server';
import { Theme } from '@astryxdesign/core/theme';
import { themes, defaultThemeSlug, themeModes } from '../astryx-themes.js';
import App from './App.jsx';

export function render() {
  return renderToString(
    <React.StrictMode>
      <Theme theme={themes[defaultThemeSlug]} mode={themeModes[defaultThemeSlug] ?? 'dark'}>
        <App />
      </Theme>
    </React.StrictMode>
  );
}
