# Movie Recommendation App

Search for any movie, get a pick based on your mood, see ratings and where to watch it, and save your favorites.

Built with Node, Express and plain HTML, CSS and JavaScript. There is no front end framework and no build step.

## Run it

You need Node 18.11 or newer.

1. Install the packages:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and add your keys:

   | Key | Needed? | What it does |
   | --- | --- | --- |
   | `MOVIE_API_KEY` | Yes | Search, plots, ratings and posters from [OMDb](https://www.omdbapi.com/apikey.aspx) |
   | `TMDB_API_KEY` | No | "Where to watch" from [TMDB](https://www.themoviedb.org/settings/api) |

3. Start it, then open http://localhost:3000:

   ```bash
   npm start
   ```

   `npm run dev` does the same and restarts when `server.js` changes.

## How it works

1. The browser sends a search to our own server, not to OMDb.
2. `server.js` adds the secret key and asks OMDb. This keeps the key out of the browser.
3. The server sends back only the fields the page needs.
4. `app.js` turns each movie into a card.

Favorites are saved in the browser with `localStorage`, so there is no database.

| File | Job |
| --- | --- |
| `server.js` | Serves the page and has two routes: `/api/search?q=` and `/api/movie?id=` |
| `public/app.js` | Search, favorites and the details window |
| `public/picks.js` | The hand picked movies for each mood |
| `public/motion.js` | Turns scroll position into CSS variables for the animations |
| `public/style.css` | The look, and what each animation moves |

The animations turn off for visitors whose device asks for reduced motion.
