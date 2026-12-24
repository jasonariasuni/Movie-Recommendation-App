require('dotenv').config();
const express = require('express');
const path = require('path');

const { PORT = 3000, MOVIE_API_KEY, TMDB_API_KEY } = process.env;
const app = express();

if (!MOVIE_API_KEY) {
	console.warn('MOVIE_API_KEY is missing from .env, so searches will fail');
}

// calls an api and gives back its json. params become the ?key=value part of the url.
// the timeout stops our server from hanging when the other api is slow.
async function getJson(url, params) {
	const res = await fetch(`${url}?${new URLSearchParams(params)}`, {
		signal: AbortSignal.timeout(8000)
	});
	return res.json();
}

// omdb is the main movie database. the key stays here on the server so the browser never sees it.
const omdb = params => getJson('https://www.omdbapi.com/', { apikey: MOVIE_API_KEY, ...params });

const tmdb = (route, params) =>
	getJson(`https://api.themoviedb.org/3/${route}`, { api_key: TMDB_API_KEY, ...params });

// omdb sends the text "N/A" when it has no value, so turn that into null
const clean = value => (value && value !== 'N/A' ? value : null);

// finds where a movie can be watched. tmdb uses its own ids, so look that up from the imdb id first.
// this is an extra, so any problem returns an empty list instead of breaking the details page.
async function getProviders(imdbId) {
	if (!TMDB_API_KEY) return [];
	try {
		const found = await tmdb(`find/${imdbId}`, { external_source: 'imdb_id' });
		const movie = found.movie_results?.[0];
		if (!movie) return [];

		const { results = {} } = await tmdb(`movie/${movie.id}/watch/providers`);
		const country = results.US || Object.values(results)[0] || {}; // us first, then any country
		return ['flatrate', 'rent', 'buy'].flatMap(type =>
			(country[type] || []).map(p => ({ provider: p.provider_name, type }))
		);
	} catch (err) {
		console.error('provider lookup failed:', err.message);
		return [];
	}
}

app.use(express.static(path.join(__dirname, 'public')));

// GET /api/search?q=alien -> a short list of matching movies
app.get('/api/search', async (req, res) => {
	const { q } = req.query;
	if (!q) return res.status(400).json({ error: 'Missing query parameter `q`' });

	try {
		const data = await omdb({ s: q, type: 'movie' });
		if (data.Error) return res.json({ results: [], error: data.Error });

		const results = data.Search.map(m => ({
			id: m.imdbID,
			title: m.Title,
			year: m.Year,
			poster: clean(m.Poster)
		}));
		res.json({ results });
	} catch (err) {
		console.error('search failed:', err.message);
		res.status(502).json({ error: 'The movie database did not respond' });
	}
});

// GET /api/movie?id=tt0078748 -> everything the details window shows
app.get('/api/movie', async (req, res) => {
	const { id } = req.query;
	if (!id) return res.status(400).json({ error: 'Missing id' });

	try {
		const data = await omdb({ i: id, plot: 'full' });
		if (data.Error) return res.status(404).json({ error: data.Error });

		const rotten = data.Ratings?.find(r => r.Source === 'Rotten Tomatoes');
		res.json({
			id: data.imdbID,
			title: data.Title,
			year: data.Year,
			poster: clean(data.Poster),
			runtime: clean(data.Runtime),
			genre: clean(data.Genre),
			plot: clean(data.Plot),
			imdbRating: clean(data.imdbRating),
			rottenTomatoes: rotten?.Value || null,
			providers: await getProviders(data.imdbID)
		});
	} catch (err) {
		console.error('details failed:', err.message);
		res.status(502).json({ error: 'The movie database did not respond' });
	}
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
