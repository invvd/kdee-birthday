/**
 * Genera src/assets/images/invite-stairs.jpg: el fondo de la sección "Invite".
 * Son las mismas escaleras de concreto del hero, pero vacías: la franja
 * izquierda de hero.jpg, donde no hay nadie.
 * (Ponerla al lado de su reflejo para hacerla más ancha deja una simetría al
 * centro que se nota: mejor la franja sola, y que el CSS la agrande.)
 *
 * Uso (desde la raíz):
 *   NODE_PATH="<ruta absoluta a node_modules/.pnpm/sharp@VERSION/node_modules>" node scripts/invite-bg/stairs.cjs
 */
const path = require('node:path');
const sharp = require('sharp');

const ROOT = path.resolve(__dirname, '../..');
const SRC = path.join(ROOT, 'src/assets/images/hero.jpg');
const OUT = path.join(ROOT, 'src/assets/images/invite-stairs.jpg');

const WIDTH = 860; // franja sin persona (la chaqueta empieza en x ≈ 900)

(async () => {
	const { height } = await sharp(SRC).metadata();
	const { size } = await sharp(SRC)
		.extract({ left: 0, top: 0, width: WIDTH, height })
		.jpeg({ quality: 90, mozjpeg: true })
		.toFile(OUT);

	console.log(`${OUT} (${WIDTH}×${height}, ${size} bytes)`);
})();
