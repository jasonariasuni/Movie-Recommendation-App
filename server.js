(function(){
const express = require('express');
const fetch = require('node-fetch');
require('dotenv').config();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.MOVIE_API_KEY;

if (!API_KEY) {
	console.warn('Warning: MOVIE_API_KEY is not set in .env — API requests will fail');
}

app.use(express.static(path.join(__dirname, 'public')));

// Search movies by title (uses OMDB)
app.get('/api/search', async (req, res) => {
	const q = req.query.q;
	if (!q) return res.status(400).json({ error: 'Missing query parameter `q`' });
	try {
		const url = `http://www.omdbapi.com/?apikey=${API_KEY}&s=${encodeURIComponent(q)}&type=movie`;
		const r = await fetch(url);
		const data = await r.json();
		if (data.Error) return res.json({ results: [], error: data.Error });
		const results = (data.Search || []).map(item => ({
			id: item.imdbID,
			title: item.Title,
			year: item.Year,
			poster: item.Poster === 'N/A' ? null : item.Poster
		}));
		res.json({ results });
	} catch (err) {
		console.error(err);
		res.status(500).json({ error: 'Server error' });
	}
});

// Get movie details by imdb ID (includes ratings and optional streaming providers via TMDB)
app.get('/api/movie', async (req, res) => {
	const id = req.query.id;
	if (!id) return res.status(400).json({ error: 'Missing id' });
	try {
		const url = `http://www.omdbapi.com/?apikey=${API_KEY}&i=${encodeURIComponent(id)}&plot=full`;
		const r = await fetch(url);
		const data = await r.json();
		if (data.Error) return res.status(404).json({ error: data.Error });

		const rotten = (data.Ratings || []).find(r => r.Source === 'Rotten Tomatoes');

		const cleaned = {
			id: data.imdbID,
			title: data.Title,
			year: data.Year,
			poster: data.Poster === 'N/A' ? null : data.Poster,
			runtime: data.Runtime,
			genre: data.Genre,
			plot: data.Plot,
			imdbRating: data.imdbRating || null,
			rottenTomatoes: rotten ? rotten.Value : null,
			providers: []
		};

		// If TMDB_API_KEY is set, try to fetch watch providers from TMDB using the imdb id
		const TMDB_KEY = process.env.TMDB_API_KEY;
		if (TMDB_KEY) {
			try {
				// Find TMDB movie id by external imdb id
				const findUrl = `https://api.themoviedb.org/3/find/${encodeURIComponent(data.imdbID)}?api_key=${TMDB_KEY}&external_source=imdb_id`;
				const findRes = await fetch(findUrl);
				const findData = await findRes.json();
				const movieResult = (findData.movie_results || [])[0];
				if (movieResult && movieResult.id) {
					const tmdbId = movieResult.id;
					const provUrl = `https://api.themoviedb.org/3/movie/${tmdbId}/watch/providers?api_key=${TMDB_KEY}`;
					const provRes = await fetch(provUrl);
					const provData = await provRes.json();
					// prefer US results when available
					const country = provData.results && (provData.results.US ? 'US' : Object.keys(provData.results || {})[0]);
					if (country && provData.results[country]) {
						const countryObj = provData.results[country];
						const gather = (type) => (countryObj[type] || []).map(p => ({ provider: p.provider_name, type }));
						const providers = [];
						providers.push(...gather('flatrate'));
						providers.push(...gather('rent'));
						providers.push(...gather('buy'));
						cleaned.providers = providers;
					}
				}
			} catch (err) {
				// Non-fatal: just log and continue without providers
				console.error('TMDB provider lookup failed', err && err.message ? err.message : err);
			}
		}

		res.json(cleaned);
	} catch (err) {
		console.error(err);
		res.status(500).json({ error: 'Server error' });
	}
});

app.listen(PORT, () => {
	console.log(`Server running on http://localhost:${PORT}`);
});

})();

