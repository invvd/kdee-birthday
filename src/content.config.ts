import { defineCollection } from 'astro:content';
import { file } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * La wishlist se edita en src/data/wishlist.yaml.
 * Si un regalo tiene un campo mal escrito o un precio que no es número,
 * el build avisa con el error.
 */
const wishlist = defineCollection({
	loader: file('src/data/wishlist.yaml'),
	schema: ({ image }) =>
		z.object({
			name: z.string(),
			/** Precio en pesos chilenos, sin puntos: 189990 */
			price: z.number().int().nonnegative().optional(),
			/** Foto del regalo, relativa al YAML: ../assets/wishlist/archivo.jpg */
			image: image().optional(),
			/** Link a la tienda donde comprarlo */
			url: z.url().optional(),
			/** Etiqueta corta: "música", "ropa", "estudio"… */
			category: z.string().optional(),
			/** Nota manuscrita opcional: talla, color, modelo… */
			note: z.string().optional(),
			/** Texto más largo para la página del regalo: por qué lo quiero, detalles… */
			description: z.string().optional(),
			/** Cuando alguien ya lo compró: se tacha con la barra negra */
			purchased: z.boolean().default(false),
		}),
});

export const collections = { wishlist };
