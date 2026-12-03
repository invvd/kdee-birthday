import { getCollection, type CollectionEntry } from 'astro:content';
import wishlistSource from '../data/wishlist.yaml?raw';

export type WishlistEntry = CollectionEntry<'wishlist'>;

// Astro devuelve las entradas ordenadas por id; se reordenan según aparecen en el YAML
const yamlOrder = [...wishlistSource.matchAll(/^-\s+id:\s*["']?([^"'\s#]+)/gm)].map((m) => m[1]);
const position = (id: string) => {
	const i = yamlOrder.indexOf(id);
	return i === -1 ? Infinity : i;
};

/** Regalos en el orden del YAML: pendientes primero, comprados al final. */
export async function getWishlist(): Promise<WishlistEntry[]> {
	const entries = (await getCollection('wishlist')).sort((a, b) => position(a.id) - position(b.id));
	return [...entries.filter((e) => !e.data.purchased), ...entries.filter((e) => e.data.purchased)];
}

/** URL de la página de un regalo. */
export const wishlistUrl = (id: string) => `/wishlist/${id}/`;

/** Precio en pesos chilenos: 189990 → "$189.990". */
export const formatPrice = (price?: number) =>
	price === undefined
		? null
		: new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(price);

/** Nombre de View Transition de la polaroid de un regalo (identificador CSS válido). */
export const polaroidTransitionName = (id: string) => `polaroid-${id.replace(/[^a-zA-Z0-9_-]/g, '-')}`;

/** Inclinaciones y volteos fijos para que las polaroids no se vean en serie. */
const tilts = [-2, 1.5, -1, 2, -1.5, 1];
const flips = [false, true, true, false, true]; // patrón de 5: no coincide con 2, 3 ni 4 columnas
export const polaroidStyle = (i: number) => ({
	tilt: tilts[i % tilts.length],
	flip: flips[i % flips.length],
});
