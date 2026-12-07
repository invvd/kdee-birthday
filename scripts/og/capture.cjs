/**
 * Genera public/og.jpg (1200×630): una captura del hero tal como se ve en la
 * página, pero solo con el logo del header (sin las opciones del menú) y sin
 * el botón del vinilo ni el del beat. Las animaciones se apagan para capturar
 * el estado final, y se salta el pase de entrada (como si ya hubieran entrado).
 *
 * Abre un Chromium sin ventana y lo controla por el protocolo de DevTools
 * (WebSocket nativo de Node), sin instalar nada extra.
 *
 * Uso, con el servidor corriendo (astro dev o astro preview):
 *   NODE_PATH="<ruta absoluta a node_modules/.pnpm/sharp@VERSION/node_modules>" \
 *   CHROME_PATH="<ruta a chrome.exe>" node scripts/og/capture.cjs [url]
 *
 * url por defecto: http://localhost:4321/
 */
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const sharp = require('sharp');

const URL_TO_CAPTURE = process.argv[2] ?? 'http://localhost:4321/';
const OUT = path.resolve(__dirname, '../../public/og.jpg');
const WIDTH = 1200;
const HEIGHT = 630;
const SCALE = 2; // se captura al doble y se reduce: texto y bordes más nítidos
const PORT = 9333;

// Lo que se oculta o se fija para la captura
const CAPTURE_CSS = `
  *, *::before, *::after { animation: none !important; transition: none !important; }
  [data-header] ul, [data-header] [data-menu-toggle], #mobile-menu { display: none !important; }
  div:has(> [data-vinyl-cta]) { display: none !important; }
  [data-beat] { display: none !important; }
  astro-dev-toolbar { display: none !important; }
`;

const chrome =
	process.env.CHROME_PATH ??
	[
		'C:/Program Files/Google/Chrome/Application/chrome.exe',
		'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
		'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
		'/usr/bin/google-chrome',
	].find((p) => fs.existsSync(p));

if (!chrome) {
	console.error('No encontré Chrome: pasa su ruta en CHROME_PATH.');
	process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
	const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'og-capture-'));
	const browser = spawn(chrome, [
		'--headless=new',
		`--remote-debugging-port=${PORT}`,
		`--user-data-dir=${profile}`,
		'--hide-scrollbars',
		'--no-first-run',
		'about:blank',
	]);

	try {
		// Esperar a que DevTools responda y tomar la pestaña abierta
		let page;
		for (let i = 0; i < 50 && !page; i++) {
			try {
				const targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
				page = targets.find((t) => t.type === 'page');
			} catch {}
			if (!page) await sleep(200);
		}
		if (!page) throw new Error('Chrome no abrió DevTools');

		const ws = new WebSocket(page.webSocketDebuggerUrl);
		await new Promise((resolve, reject) => {
			ws.onopen = resolve;
			ws.onerror = reject;
		});

		let id = 0;
		const pending = new Map();
		const listeners = new Map();
		ws.onmessage = ({ data }) => {
			const msg = JSON.parse(data);
			if (msg.id && pending.has(msg.id)) {
				const { resolve, reject } = pending.get(msg.id);
				pending.delete(msg.id);
				msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
			} else if (msg.method && listeners.has(msg.method)) {
				listeners.get(msg.method)(msg.params);
				listeners.delete(msg.method);
			}
		};
		const send = (method, params = {}) =>
			new Promise((resolve, reject) => {
				pending.set(++id, { resolve, reject });
				ws.send(JSON.stringify({ id, method, params }));
			});
		const once = (method) => new Promise((resolve) => listeners.set(method, resolve));

		await send('Page.enable');
		await send('Emulation.setDeviceMetricsOverride', {
			width: WIDTH,
			height: HEIGHT,
			deviceScaleFactor: SCALE,
			mobile: false,
		});
		// Saltarse el pase de entrada (Pase.astro lo recuerda en sessionStorage)
		await send('Page.addScriptToEvaluateOnNewDocument', {
			source: 'try { sessionStorage.setItem("kdee-pase", "1") } catch {}',
		});
		// Sin "reducir movimiento" ni modo oscuro forzado: la página tal cual
		const loaded = once('Page.loadEventFired');
		await send('Page.navigate', { url: URL_TO_CAPTURE });
		await loaded;

		// Inyectar el CSS, dejar la foto en su estado final y esperar fuentes e imagen
		const { result, exceptionDetails } = await send('Runtime.evaluate', {
			awaitPromise: true,
			returnByValue: true,
			expression: `(async () => {
				const style = document.createElement('style');
				style.textContent = ${JSON.stringify(CAPTURE_CSS)};
				document.head.append(style);
				const img = document.querySelector('[data-hero-image]');
				if (!img) throw new Error('No encontré la foto del hero');
				img.setAttribute('data-loaded', '');
				await img.decode().catch(() => {});
				await document.fonts.ready;
				window.scrollTo(0, 0);
				await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
				return img.currentSrc;
			})()`,
		});
		if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? 'Error en la página');
		await sleep(300);

		const shot = await send('Page.captureScreenshot', {
			format: 'png',
			clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT, scale: 1 },
		});
		await sharp(Buffer.from(shot.data, 'base64'))
			.resize(WIDTH, HEIGHT)
			.jpeg({ quality: 86, mozjpeg: true })
			.toFile(OUT);

		console.log(`${OUT} (${fs.statSync(OUT).size} bytes) · foto: ${result.value}`);
		ws.close();
	} finally {
		browser.kill();
		await sleep(300);
		fs.rmSync(profile, { recursive: true, force: true });
	}
}

main().catch((error) => {
	console.error(error);
	process.exit(1);
});
