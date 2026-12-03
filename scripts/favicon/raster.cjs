/**
 * Saca favicon.ico (16/32/48, logo en tinta sin fondo) y apple-touch-icon.png
 * (180, logo blanco sobre fondo oscuro) de public/favicon.svg.
 *
 * Uso (desde la raíz; con pnpm, sharp no se importa directo desde el proyecto):
 *   NODE_PATH="<ruta absoluta a node_modules/.pnpm/sharp@VERSION/node_modules>" node scripts/favicon/raster.cjs
 */
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');

const pub = path.resolve(__dirname, '../../public');
const svg = fs.readFileSync(path.join(pub, 'favicon.svg'), 'utf8');

// Render nítido: densidad proporcional al tamaño final
const render = (src, size) =>
	sharp(Buffer.from(src), { density: (72 * size * 4) / 64 }).resize(size, size).png().toBuffer();

/** ICO con PNGs adentro (formato aceptado por todos los navegadores actuales). */
function ico(pngs) {
	const header = Buffer.alloc(6);
	header.writeUInt16LE(0, 0);
	header.writeUInt16LE(1, 2);
	header.writeUInt16LE(pngs.length, 4);
	const dir = Buffer.alloc(16 * pngs.length);
	let offset = 6 + dir.length;
	pngs.forEach(({ size, data }, i) => {
		const o = i * 16;
		dir.writeUInt8(size % 256, o);
		dir.writeUInt8(size % 256, o + 1);
		dir.writeUInt16LE(1, o + 4); // planos
		dir.writeUInt16LE(32, o + 6); // bits por píxel
		dir.writeUInt32LE(data.length, o + 8);
		dir.writeUInt32LE(offset, o + 12);
		offset += data.length;
	});
	return Buffer.concat([header, dir, ...pngs.map((p) => p.data)]);
}

(async () => {
	const pngs = [];
	for (const size of [16, 32, 48]) pngs.push({ size, data: await render(svg, size) });
	fs.writeFileSync(path.join(pub, 'favicon.ico'), ico(pngs));

	// iPhone no acepta transparencia (la rellena de negro): logo blanco sobre el
	// fondo oscuro del sitio, con margen; iOS redondea las esquinas solo
	const logo = await render(svg.replace(/#111111/g, '#ffffff'), 150);
	await sharp({ create: { width: 180, height: 180, channels: 4, background: '#151714' } })
		.composite([{ input: logo, gravity: 'center' }])
		.png()
		.toFile(path.join(pub, 'apple-touch-icon.png'));

	for (const f of ['favicon.svg', 'favicon.ico', 'apple-touch-icon.png'])
		console.log(f, fs.statSync(path.join(pub, f)).size, 'bytes');
})();
