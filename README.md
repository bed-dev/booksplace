# booksplace

A small book catalogue built with HTML, CSS and JavaScript. It uses Open Library to search books and load work details, and stores saved books and the selected theme in localStorage.


## How to run the app

Requirements: Node.js 20.19+ or 22.12+.

Install dependencies:

npm install

Run the development server:

npm run dev

Build the production application:

npm run build

Preview the production build:

npm run preview

## Project structure

- `src/main.js` — application setup and event wiring.
- `src/dom.js` — references to page elements.
- `src/state.js` — shared application state and default search.
- `src/catalogue.js` — book search, debounce and author filtering.
- `src/book-details.js` — book detail view and browser navigation.
- `src/favorites.js` — saved books and favorite interactions.
- `src/theme.js` — theme switching and persistence.
- `src/open-library.js` — Open Library API requests and response mapping.
- `src/storage.js` — favorites and theme preferences in localStorage.
- `src/ui.js` — HTML rendering and shared UI updates.
- `src/styles.css` — layout, themes and responsive styles.
- `public/assets/` — the book favicon and supplied book, heart and search SVG icons, plus the shared icon sprite.

Vite is used for development and bundling. The production build keeps `index.html`, `app.js`, and the `assets/` folder together. Vite copies the public SVG icons into that folder.
