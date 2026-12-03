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

const hidden = { autoAlpha: 0, y: 24, filter: 'blur(8px)' };
const shown = { autoAlpha: 1, y: 0, filter: 'blur(0px)' };

function initReveals() {
	if (reduceMotion) {
		const targets = document.querySelectorAll('[data-reveal], [data-reveal-stagger] > *');
		if (targets.length) gsap.set(targets, { autoAlpha: 1 });
		return;
	}

	// Cada elemento anima una sola vez, cuando su borde superior pasa el 85% de la pantalla
	const observer = new IntersectionObserver(
		(entries) => {
			for (const { isIntersecting, target } of entries) {
				if (!isIntersecting) continue;
				observer.unobserve(target);
				const el = target as HTMLElement;

				if (el.hasAttribute('data-reveal-stagger')) {
					gsap.fromTo(el.children, hidden, { ...shown, stagger: 0.08 });
				} else {
					gsap.fromTo(el, hidden, { ...shown, delay: Number(el.dataset.revealDelay ?? 0) });
				}
			}
		},
		{ rootMargin: '0px 0px -15% 0px' },
	);

	document
		.querySelectorAll('[data-reveal], [data-reveal-stagger]')
		.forEach((el) => observer.observe(el));
}

initReveals();

export { gsap };
