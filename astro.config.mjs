// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // Dominio donde se publica: necesario para las vistas previas al compartir
  // (Open Graph), que exigen la URL completa de la imagen.
  site: 'https://kdee-website.vercel.app',
  vite: {
    plugins: [tailwindcss()]
  },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Alte Haas Grotesk',
      cssVariable: '--alte-haas',
      fallbacks: ['sans-serif'],
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/alte-haas-grotesk/AlteHaasGroteskRegular.woff2'],
            weight: 400,
            style: 'normal'
          },
          {
            src: ['./src/assets/fonts/alte-haas-grotesk/AlteHaasGroteskBold.woff2'],
            weight: 700,
            style: 'normal'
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
