// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  vite: {
    plugins: [tailwindcss()]
  },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Coolvetica',
      cssVariable: '--coolvetica',
      fallbacks: ['sans-serif'],
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/coolvetica/Coolvetica Rg.otf'],
            weight: 400,
            style: 'normal'
          },
          {
            src: ['./src/assets/fonts/coolvetica/Coolvetica Rg It.otf'],
            weight: 400,
            style: 'italic'
          }
        ]
      }
    },
    {
      provider: fontProviders.local(),
      name: 'King Kendrick',
      cssVariable: '--king-kendrick',
      fallbacks: ['cursive'],
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/king-kendrick/King-Kendrick.woff'],
            weight: 400,
            style: 'normal'
          }
        ]
      }
    }
  ]
});
