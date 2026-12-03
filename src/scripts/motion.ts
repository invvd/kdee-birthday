/**
 * Motor de movimiento del sitio: Lenis (scroll con inercia) + GSAP/ScrollTrigger.
 *
 * Reveals al hacer scroll, sin escribir JS:
 *   <div data-reveal>…</div>                 aparece al entrar en pantalla
 *   <div data-reveal data-reveal-delay="0.2">  con retraso (segundos)
 *   <ul data-reveal-stagger>…</ul>           sus hijos aparecen uno tras otro
 *
 * Para animaciones a medida, importa `gsap` y `ScrollTrigger` desde este archivo
 * (ya vienen registrados y sincronizados con Lenis).
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

// Misma sensación que --ease-expo del CSS: arranca rápido, frena muy suave
gsap.defaults({ ease: 'expo.out', duration: 0.9 });

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export let lenis: Lenis | null = null;

if (!reduceMotion) {
	lenis = new Lenis({
		lerp: 0.1, // menor = más inercia
		anchors: true, // los enlaces #ancla también se deslizan con Lenis
	});

	// Un solo reloj para todo: GSAP mueve a Lenis y Lenis avisa a ScrollTrigger
	lenis.on('scroll', ScrollTrigger.update);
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

	gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
		gsap.fromTo(el, hidden, {
			...shown,
			delay: Number(el.dataset.revealDelay ?? 0),
			scrollTrigger: { trigger: el, start: 'top 85%', once: true },
		});
	});

	gsap.utils.toArray<HTMLElement>('[data-reveal-stagger]').forEach((group) => {
		gsap.fromTo(group.children, hidden, {
			...shown,
			stagger: 0.08,
			scrollTrigger: { trigger: group, start: 'top 85%', once: true },
		});
	});
}

initReveals();

export { gsap, ScrollTrigger };
