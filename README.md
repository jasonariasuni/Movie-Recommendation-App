# Movie Recommendation App

A simple movie recommendation/search app with a frontend and Express backend. The backend proxies requests to a movie API using an API key stored in `.env`.

Project structure

```
movie-recommendation-app/
│
├── server.js
├── package.json
├── .env
├── .gitignore
├── README.md
│
└── public/
    ├── index.html
    ├── style.css
    ├── app.js
    └── images/
        └── placeholder.png
```

What Each File Does

- `server.js`: Runs the backend server using Express. Handles API requests and proxies to the movie API using the API key in `.env`.
- `package.json`: Stores project info, dependencies, and scripts like `npm start`.
- `.env`: Stores private info like your movie API key. Do not commit this file.
- `.gitignore`: Lists files/folders to ignore (e.g. `.env`, `node_modules`).
- `README.md`: This file.
- `public/index.html`: Frontend HTML with the search bar, results, and favorites.
- `public/style.css`: App styling.
- `public/app.js`: Frontend logic: sends requests to the backend, displays movie cards, and manages favorites.
- `public/images/placeholder.png`: Shown when a movie poster is missing.

Simple Flow

1. User searches for a movie
2. `public/app.js` sends a request to `server.js`
3. `server.js` uses the API key from `.env` to call the movie API
4. Movie API returns data
5. `server.js` sends cleaned data to `public/app.js`
6. `public/app.js` displays movie cards in `index.html`

Quick start

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file with your API key, e.g.:

```
MOVIE_API_KEY=your_api_key_here
```

3. Start the server:

```bash
npm start
```

Notes

- Make sure `.env` is listed in `.gitignore` before committing.
- If you want, I can also scaffold a minimal `server.js` and frontend files next.
