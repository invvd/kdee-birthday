/**
 * Genera src/assets/images/hero-tinted.jpg: la foto del hero con el tinte
 * verde ya aplicado, para no mezclar una capa con mix-blend-mode encima en
 * cada cuadro (caro en iPhone mientras la foto aparece y hace zoom).
 *
 * Por qué da exactamente lo mismo: la foto se ve sobre negro con opacidad α
 * (≤ 0.48), así que cada canal visible es b = α·foto < 0.5. En ese rango el
 * modo "overlay" con el color g es 2·b·g = α·(foto·2g): una simple
 * multiplicación por canal. Se guarda foto·2g/máx(2g) (para no recortar
 * luces) y en el CSS la opacidad pasa de 0.40 a 0.40·máx(2g).
 *
 * Uso (desde la raíz):
 *   NODE_PATH="<ruta absoluta a node_modules/.pnpm/sharp@VERSION/node_modules>" node scripts/hero/tint.cjs
 */
const path = require('node:path');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '../..');
const SRC = path.join(ROOT, 'src/assets/images/hero.jpg');
const OUT = path.join(ROOT, 'src/assets/images/hero-tinted.jpg');

const TINT = '#8a9a7e'; // --color-faded-green
const OPACITY = 0.4; // opacidad con la que se veía la foto

const g = [1, 3, 5].map((i) => (2 * parseInt(TINT.slice(i, i + 2), 16)) / 255);
const max = Math.max(...g);

sharp(SRC)
	.linear(g.map((c) => c / max), [0, 0, 0])
	.jpeg({ quality: 92, mozjpeg: true })
	.toFile(OUT)
	.then(({ size }) => {
		console.log(`${OUT} (${size} bytes)`);
		console.log(`Opacidad para el CSS: ${(OPACITY * max).toFixed(3)}`);
	});
