/**
 * Motor de movimiento del sitio: Lenis (scroll con inercia) + GSAP.
 *
 * Reveals al hacer scroll, sin escribir JS:
 *   <div data-reveal>…</div>                 aparece al entrar en pantalla
 *   <div data-reveal data-reveal-delay="0.2">  con retraso (segundos)
 *   <ul data-reveal-stagger>…</ul>           sus hijos aparecen uno tras otro
 *
 * Para animaciones a medida, importa `gsap` y `lenis` desde este archivo.
 *
 * Los reveals usan IntersectionObserver (nativo del navegador) en vez de
 * ScrollTrigger: hacen lo mismo y la página carga ~40 KB menos de JS.
 * Si algún día hace falta animar ligado al scroll (parallax, pin…), se agrega:
 *   import { ScrollTrigger } from 'gsap/ScrollTrigger';
 *   gsap.registerPlugin(ScrollTrigger);
 *   lenis?.on('scroll', ScrollTrigger.update);
 */
import gsap from 'gsap';
import Lenis from 'lenis';

// Misma sensación que --ease-expo del CSS: arranca rápido, frena muy suave
gsap.defaults({ ease: 'expo.out', duration: 0.9 });

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export let lenis: Lenis | null = null;

if (!reduceMotion) {
	lenis = new Lenis({
		lerp: 0.1, // menor = más inercia
		anchors: true, // los enlaces #ancla también se deslizan con Lenis
	});

	// Un solo reloj para todo: el de GSAP también mueve a Lenis
	gsap.ticker.add((time) => lenis?.raf(time * 1000));
	gsap.ticker.lagSmoothing(0);
}

/*
  Reveals: aquí solo se marca data-revealed cuando el elemento entra en
  pantalla; la animación es CSS (ver "Reveals" en global.css), que el navegador
  corre en la tarjeta gráfica a la tasa de la pantalla. Antes la hacía GSAP
  cuadro a cuadro, y Safari limita el JavaScript a 60 fps (30 en bajo consumo).
*/
function initReveals() {
	const groups = document.querySelectorAll<HTMLElement>('[data-reveal], [data-reveal-stagger]');

	// Retrasos: data-reveal-delay (segundos) y 0.08s entre los hijos de un stagger
	groups.forEach((el) => {
		if (el.hasAttribute('data-reveal-stagger')) {
			Array.from(el.children).forEach((child, i) =>
				(child as HTMLElement).style.setProperty('--reveal-delay', `${i * 0.08}s`),
			);
		} else if (el.dataset.revealDelay) {
			el.style.setProperty('--reveal-delay', `${Number(el.dataset.revealDelay)}s`);
		}
	});

	// Con movimiento reducido no se espera al scroll: todo visible de inmediato
	if (reduceMotion) {
		groups.forEach((el) => el.setAttribute('data-revealed', ''));
		return;
	}

	// Cada elemento aparece una vez, cuando su borde superior pasa el 85% de la pantalla
	const observer = new IntersectionObserver(
		(entries) => {
			for (const { isIntersecting, target } of entries) {
				if (!isIntersecting) continue;
				observer.unobserve(target);
				target.setAttribute('data-revealed', '');
			}
		},
		{ rootMargin: '0px 0px -15% 0px' },
	);

	groups.forEach((el) => observer.observe(el));
}

initReveals();

export { gsap };
