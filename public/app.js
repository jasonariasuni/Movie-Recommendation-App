(() => {
	const API_BASE = '/api';
	const placeholder = 'images/placeholder.png';

	const el = id => document.getElementById(id);
	const searchInput = el('searchInput');
	const searchBtn = el('searchBtn');
	const results = el('results');
	const favorites = el('favorites');
	const cardTemplate = document.getElementById('cardTemplate');

	function tplToCard(movie) {
		const node = cardTemplate.content.cloneNode(true);
		const card = node.querySelector('.card');
		const img = node.querySelector('.poster');
		const title = node.querySelector('.title');
		const year = node.querySelector('.year');
		const detailsBtn = node.querySelector('.details');
		const favBtn = node.querySelector('.fav');

		img.src = movie.poster || placeholder;
		img.alt = movie.title + ' poster';
		title.textContent = movie.title;
		year.textContent = movie.year || '';

		detailsBtn.addEventListener('click', async () => {
			try {
				const res = await fetch(`${API_BASE}/movie?id=${movie.id}`);
				const data = await res.json();
				showDetails(data);
			} catch (err) {
				alert('Could not load details');
			}
		});

		favBtn.addEventListener('click', () => toggleFavorite(movie));
		card.dataset.id = movie.id;
		return node;
	}

	function renderResults(list) {
		results.innerHTML = '';
		if (!list || list.length === 0) {
			results.textContent = 'No results';
			return;
		}
		const frag = document.createDocumentFragment();
		list.forEach(m => frag.appendChild(tplToCard(m)));
		results.appendChild(frag);
	}

	function loadFavorites() {
		try {
			return JSON.parse(localStorage.getItem('favorites') || '[]');
		} catch { return []; }
	}

	function saveFavorites(list) {
		localStorage.setItem('favorites', JSON.stringify(list));
		renderFavorites();
	}

	function toggleFavorite(movie) {
		const list = loadFavorites();
		const exists = list.find(m => m.id === movie.id);
		if (exists) {
			saveFavorites(list.filter(m => m.id !== movie.id));
		} else {
			list.unshift(movie);
			saveFavorites(list);
		}
	}

	function renderFavorites() {
		const list = loadFavorites();
		favorites.innerHTML = '';
		if (!list.length) { favorites.textContent = 'No favorites yet'; return; }
		const frag = document.createDocumentFragment();
		list.forEach(m => frag.appendChild(tplToCard(m)));
		favorites.appendChild(frag);
	}

	async function doSearch(q) {
		if (!q) return;
		results.textContent = 'Searching...';
		try {
			const res = await fetch(`${API_BASE}/search?q=${encodeURIComponent(q)}`);
			const data = await res.json();
			renderResults(data.results || []);
		} catch (err) {
			results.textContent = 'Search failed';
		}
	}

	searchBtn.addEventListener('click', () => doSearch(searchInput.value.trim()));
	searchInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSearch(searchInput.value.trim()); });

	// initial
	renderFavorites();

	// Details modal
	function showDetails(data) {
		let modal = document.getElementById('detailsModal');
		if (!modal) {
			modal = document.createElement('div');
			modal.id = 'detailsModal';
			modal.className = 'modal';
			modal.innerHTML = `
				<div class="modal-content">
					<button class="modal-close">×</button>
					<div class="modal-body"></div>
				</div>`;
			document.body.appendChild(modal);
			modal.querySelector('.modal-close').addEventListener('click', () => modal.classList.remove('open'));
			modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });
		}
		const body = modal.querySelector('.modal-body');
		const providers = (data.providers || []).map(p => `${p.provider} (${p.type})`).join(', ') || 'Not available on streaming services';
		const rt = data.rottenTomatoes || 'N/A';
		const imdb = data.imdbRating || 'N/A';
		body.innerHTML = `
			<div class="details-grid">
				<div class="details-poster"><img src="${data.poster || 'images/placeholder.png'}" alt="${data.title} poster"></div>
				<div class="details-meta">
					<h2>${data.title} <small>(${data.year})</small></h2>
					<p><strong>Runtime:</strong> ${data.runtime || 'N/A'}</p>
					<p><strong>Genre:</strong> ${data.genre || 'N/A'}</p>
					<p><strong>IMDb:</strong> ${imdb} &nbsp; <strong>Rotten Tomatoes:</strong> ${rt}</p>
					<p><strong>Where to watch:</strong> ${providers}</p>
					<h3>Plot</h3>
					<p>${data.plot || ''}</p>
				</div>
			</div>`;
		modal.classList.add('open');
	}

})();

