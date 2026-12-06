import { getCollection, type CollectionEntry } from 'astro:content';
import gustosSource from '../data/gustos.yaml?raw';

export type Gusto = CollectionEntry<'gustos'>;
type Kind = Gusto['data']['kind'];
type ClipType = 'audio' | 'midi' | 'auto';

// Astro devuelve las entradas ordenadas por id; se reordenan según aparecen en el YAML
const yamlOrder = [...gustosSource.matchAll(/^-\s+id:\s*["']?([^"'\s#]+)/gm)].map((m) => m[1]);
const position = (id: string) => {
	const i = yamlOrder.indexOf(id);
	return i === -1 ? Infinity : i;
};

/** Gustos en el orden del YAML. */
export async function getGustos(): Promise<Gusto[]> {
	return (await getCollection('gustos')).sort((a, b) => position(a.id) - position(b.id));
}

/** Número pseudoaleatorio fijo en [0, 1): el proyecto sale igual en cada build. */
const rand = (i: number, salt: number) => {
	const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
	return x - Math.floor(x);
};

/**
 * Pistas del DAW, en este orden. Cada gusto va a la pista de su `kind`; las
 * pistas sin gustos no se muestran. `type` decide qué se dibuja en sus clips:
 * onda de audio, notas MIDI o una curva de automatización.
 */
export const tracks: { kind: Kind; label: string; color: string; type: ClipType }[] = [
	{ kind: 'artista', label: 'Artistas', color: '#c9a24a', type: 'audio' },
	{ kind: 'disco', label: 'Discos', color: '#c0664c', type: 'audio' },
	{ kind: 'cancion', label: 'Canciones', color: '#86a0b0', type: 'audio' },
	{ kind: 'produccion', label: 'Producción', color: '#93a585', type: 'midi' },
	{ kind: 'marca', label: 'Marcas', color: '#c2a47c', type: 'audio' },
	{ kind: 'basquetbol', label: 'Básquetbol', color: '#d0814a', type: 'auto' },
	{ kind: 'estilo', label: 'Estilos', color: '#a596ba', type: 'midi' },
	{ kind: 'otro', label: 'Varios', color: '#b9c4a4', type: 'audio' },
];

export interface Clip {
	gusto: Gusto;
	/** Compás donde empieza (desde 0) y largo en compases */
	start: number;
	length: number;
	/** Dibujo del clip: `d` de un <path> en un viewBox de (length × 16) × 40 */
	path: string;
}

/*
  Dibujos de los clips, en un viewBox de 16 unidades por compás × 40 de alto.
  Se generan al compilar (fijos por semilla): no cuestan nada en el navegador.
*/
function audioPath(seed: number, length: number) {
	let d = '';
	const n = length * 8; // 8 barras por compás
	for (let k = 0; k < n; k++) {
		// Golpe fuerte en cada tiempo, relleno más bajo entre medio
		const accent = k % 2 === 0 ? 0.7 + 0.3 * rand(seed + k, 1) : 0.25 + 0.45 * rand(seed + k, 2);
		const h = Math.max(1, accent * 17);
		d += `M${(k * 2 + 0.4).toFixed(1)} ${(20 - h).toFixed(1)}h1.2v${(h * 2).toFixed(1)}h-1.2z`;
	}
	return d;
}

function midiPath(seed: number, length: number) {
	let d = '';
	let beat = 0;
	while (beat < length * 4) {
		const dur = rand(seed + beat, 3) < 0.6 ? 1 : 2;
		if (rand(seed + beat, 4) > 0.2) {
			const pitch = Math.floor(rand(seed + beat, 5) * 6);
			const w = Math.min(dur, length * 4 - beat) * 4 - 0.8;
			d += `M${beat * 4 + 0.4} ${5 + pitch * 5}h${w}v5h-${w}z`;
		}
		beat += dur;
	}
	return d;
}

function autoPath(seed: number, length: number) {
	const pts: string[] = [];
	for (let beat = 0; beat <= length * 4; beat++) {
		const y = 20 + 12 * Math.sin(beat * 0.9 + seed) * (0.5 + 0.5 * rand(seed + beat, 6));
		pts.push(`${beat * 4},${y.toFixed(1)}`);
	}
	return `M${pts.join('L')}`;
}

/**
 * Arma el proyecto: cada pista con sus clips puestos uno tras otro (a veces
 * con un compás de silencio entre medio) y el largo total en compases,
 * redondeado a múltiplos de 4 y nunca menos de 16.
 */
export function arrange(gustos: Gusto[]) {
	let bars = 16;
	const rows = tracks
		.map((track) => ({ ...track, gustos: gustos.filter((g) => g.data.kind === track.kind) }))
		.filter((row) => row.gustos.length > 0)
		.map((row, ti) => {
			let at = Math.floor(rand(ti, 6) * 3); // cada pista entra en un compás distinto
			const clips: Clip[] = row.gustos.map((gusto, ci) => {
				const seed = ti * 101 + ci * 17;
				// Nombres largos, clips largos: entre 2 y 5 compases
				const length = Math.min(5, Math.max(2, Math.ceil(gusto.data.name.length / 4)));
				const path =
					row.type === 'midi'
						? midiPath(seed, length)
						: row.type === 'auto'
							? autoPath(seed, length)
							: audioPath(seed, length);
				const clip = { gusto, start: at, length, path };
				at += length + (rand(seed, 7) < 0.4 ? 1 : 0);
				return clip;
			});
			bars = Math.max(bars, Math.ceil(at / 4) * 4);
			return { ...row, clips };
		});
	return { rows, bars };
}
