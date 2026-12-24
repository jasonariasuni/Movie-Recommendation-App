// scroll animations. this file only works out how far the page has scrolled and saves it
// as css variables from 0 to 1. style.css decides what each one moves:
//   --h  how far the theater sign has scrolled away
//   --x  how far along the film reel is
//   --q  where a reel frame is on screen, 0 entering on the right, 1 gone on the left

const calm = matchMedia('(prefers-reduced-motion: reduce)');
const hero = document.querySelector('.hero');
const moods = document.querySelector('.moods');
const reel = document.querySelector('.reel');
const frames = [...document.querySelectorAll('.frame')];
const clamp = n => Math.min(1, Math.max(0, n));

// split the sign title into letters so each one can drop in and fall off by itself.
// screen readers get the whole sentence from aria-label instead of single letters.
const title = document.getElementById('signTitle');
const words = title.textContent.split(' ');
title.setAttribute('aria-label', title.textContent);
let count = 0;
title.replaceChildren(...words.flatMap(word => {
	const wordBox = document.createElement('span');
	wordBox.className = 'word';
	wordBox.setAttribute('aria-hidden', 'true');
	for (const letter of word) {
		const span = document.createElement('span');
		span.textContent = letter;
		span.style.setProperty('--i', count);
		span.style.setProperty('--r', (count * 7) % 10); // mixed up number so letters fall unevenly
		wordBox.append(span);
		count++;
	}
	return [wordBox, ' '];
}));

let queued = false;
let reelWidth = 0; // how many pixels the reel has to slide to show its last frame

function measure() {
	reelWidth = Math.max(0, reel.scrollWidth - reel.parentElement.clientWidth);
	reel.style.setProperty('--slide', `${-reelWidth}px`);
	update();
}

function update() {
	queued = false;
	if (calm.matches) return;

	hero.style.setProperty('--h', clamp(scrollY / hero.offsetHeight).toFixed(3));

	const travel = moods.offsetHeight - innerHeight; // scroll distance while the reel is pinned
	const x = clamp(-moods.getBoundingClientRect().top / travel);
	reel.style.setProperty('--x', x.toFixed(4));
	for (const frame of frames) {
		const left = frame.offsetLeft - x * reelWidth;
		frame.style.setProperty('--q', clamp((innerWidth - left) / (innerWidth + frame.offsetWidth)).toFixed(3));
	}
}

// scroll events fire very often, so do the work at most once per screen refresh
addEventListener('scroll', () => {
	if (queued) return;
	queued = true;
	requestAnimationFrame(update);
}, { passive: true });

// tabbing to a movie that is off screen scrolls the page until its frame is showing
reel.addEventListener('focusin', event => {
	if (calm.matches || !event.target.matches(':focus-visible')) return;
	const x = clamp(event.target.closest('.frame').offsetLeft / reelWidth);
	const top = moods.getBoundingClientRect().top + scrollY;
	scrollTo({ top: top + x * (moods.offsetHeight - innerHeight) });
});

// favorites rise into place the first time they come into view
const seen = new IntersectionObserver(entries => {
	for (const entry of entries) {
		if (entry.isIntersecting) entry.target.classList.add('seen');
	}
}, { threshold: 0.1 });
seen.observe(document.getElementById('favoritesSection'));

// the moving styles only apply under .motion, so reduced motion gets a normal page
function setMotion() {
	document.documentElement.classList.toggle('motion', !calm.matches);
	measure();
}

new ResizeObserver(measure).observe(document.body);
calm.addEventListener('change', setMotion);
setMotion();
