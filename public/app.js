// search, mood picks, favorites and the details window

const $ = id => document.getElementById(id);
const dialog = $('details');
let openMovie = null; // the movie the details window is showing

// asks our own server for data and turns any error reply into a thrown error
async function api(route) {
	const res = await fetch(`/api/${route}`);
	const data = await res.json();
	if (!res.ok) throw new Error(data.error);
	return data;
}

/* posters and cards */

// shows the poster image. if there is none, or it fails to load, the title is printed instead.
function setPoster(box, movie) {
	box.replaceChildren(movie.title);
	if (!movie.poster) return;
	const img = new Image();
	img.alt = '';
	img.onload = () => box.replaceChildren(img);
	img.src = movie.poster;
}

// textContent is used everywhere so text from the api can never run as html
function makeCard(movie, index) {
	const card = $('cardTemplate').content.cloneNode(true).firstElementChild;
	card.style.setProperty('--i', index); // css uses this to deal the cards in one by one
	setPoster(card.querySelector('.poster'), movie);
	card.querySelector('.title').textContent = movie.title;
	card.querySelector('.year').textContent = movie.year;
	card.querySelector('.open').onclick = () => showDetails(movie);

	const heart = card.querySelector('.heart');
	heart.dataset.id = movie.id;
	heart.setAttribute('aria-label', `Save ${movie.title} to favorites`);
	heart.onclick = () => toggleFavorite(movie);
	return card;
}

/* favorites, kept in localStorage so they survive a refresh */

function loadFavorites() {
	try {
		return JSON.parse(localStorage.getItem('favorites')) || [];
	} catch {
		return []; // storage is blocked or holds broken data
	}
}

let favorites = loadFavorites();
const isFavorite = id => favorites.some(m => m.id === id);

function toggleFavorite({ id, title, year, poster }) {
	favorites = isFavorite(id)
		? favorites.filter(m => m.id !== id)
		: [{ id, title, year, poster }, ...favorites];
	try {
		localStorage.setItem('favorites', JSON.stringify(favorites));
	} catch {
		// storage is blocked, so favorites only last until the page closes
	}
	renderFavorites();
}

function renderFavorites() {
	$('favorites').replaceChildren(...favorites.map(makeCard));
	$('noFavorites').hidden = favorites.length > 0;
	syncHearts();
}

// makes every heart and the save button match the saved list
function syncHearts() {
	document.querySelectorAll('.heart').forEach(heart => {
		heart.setAttribute('aria-pressed', isFavorite(heart.dataset.id));
	});
	if (openMovie) {
		$('detailsSave').textContent = isFavorite(openMovie.id) ? 'Remove from favorites' : 'Save to favorites';
	}
}

/* search */

$('searchForm').onsubmit = async event => {
	event.preventDefault(); // stop the form from reloading the page
	const q = $('searchInput').value.trim();
	if (!q) return;

	const button = event.target.querySelector('button');
	button.disabled = true; // one search at a time, so an old reply can't replace a newer one
	$('resultsSection').hidden = false;
	$('results').replaceChildren();
	$('status').textContent = 'Searching...';

	try {
		const { results, error } = await api(`search?q=${encodeURIComponent(q)}`);
		$('results').replaceChildren(...results.map(makeCard));
		$('status').textContent = error || `Movies matching "${q}"`;
		syncHearts();
	} catch (err) {
		$('status').textContent = `Search failed. ${err.message}`;
	}
	button.disabled = false;
	$('resultsSection').scrollIntoView();
};

/* details window */

async function showDetails(movie) {
	fillDetails(movie, 'Loading...'); // open right away with what we already know
	dialog.showModal();
	try {
		const full = await api(`movie?id=${encodeURIComponent(movie.id)}`);
		if (openMovie === movie) fillDetails(full, full.plot || 'No plot listed.');
	} catch (err) {
		if (openMovie === movie) $('detailsPlot').textContent = `Could not load details. ${err.message}`;
	}
}

function fillDetails(movie, plot) {
	openMovie = movie;
	setPoster(dialog.querySelector('.poster'), movie);
	$('detailsTitle').textContent = movie.title;
	$('detailsFacts').textContent = [movie.year, movie.runtime, movie.genre].filter(Boolean).join(' / ');
	$('detailsPlot').textContent = plot;

	// lists the services for one type once each, like "Netflix, Hulu"
	const watch = type =>
		[...new Set((movie.providers || []).filter(p => p.type === type).map(p => p.provider))].join(', ');

	const rows = {
		'IMDb': movie.imdbRating,
		'Rotten Tomatoes': movie.rottenTomatoes,
		'Stream': watch('flatrate'),
		'Rent': watch('rent'),
		'Buy': watch('buy')
	};
	$('detailsRatings').replaceChildren(...Object.entries(rows)
		.filter(([, value]) => value) // skip anything the api did not have
		.map(([label, value]) => {
			const row = document.createElement('div');
			const dt = document.createElement('dt');
			const dd = document.createElement('dd');
			dt.textContent = label;
			dd.textContent = value;
			row.append(dt, dd);
			return row;
		}));
	syncHearts();
}

$('detailsSave').onclick = () => toggleFavorite(openMovie);
dialog.querySelector('.close').onclick = () => dialog.close();
dialog.onclick = event => { if (event.target === dialog) dialog.close(); }; // click outside to close
dialog.onclose = () => { openMovie = null; };

/* mood picks */

document.querySelectorAll('.frame').forEach(frame => {
	const items = PICKS[frame.dataset.mood].map(movie => {
		const li = document.createElement('li');
		const button = document.createElement('button');
		const year = document.createElement('span');
		year.textContent = movie.year;
		button.append(movie.title, ' ', year);
		button.onclick = () => showDetails(movie);
		li.append(button);
		return li;
	});
	frame.querySelector('ul').append(...items);
});

$('surprise').onclick = () => {
	const all = Object.values(PICKS).flat();
	showDetails(all[Math.floor(Math.random() * all.length)]);
};

renderFavorites();
