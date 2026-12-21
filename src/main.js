import './styles.css';
import { createBookDetails } from './book-details.js';
import { createCatalogue } from './catalogue.js';
import { elements } from './dom.js';
import { createFavorites } from './favorites.js';
import { createState } from './state.js';
import { createTheme } from './theme.js';
import { replaceBrokenCover } from './ui.js';

const state = createState();

function setMobileView(view) {
  const showFavorites = view === 'favorites';
  document.documentElement.dataset.mobileView = showFavorites ? 'favorites' : 'results';
  elements.mobileFavoritesToggle.setAttribute('aria-pressed', String(showFavorites));
  elements.mobileFavoritesToggle.setAttribute(
    'aria-label',
    showFavorites ? 'Back to search results' : `Show favorites (${state.favorites.length})`
  );

  if (history.state?.booksplaceView === 'catalogue') {
    history.replaceState({ ...history.state, mobileView: view }, '', location.href);
  }
}

const details = createBookDetails(elements, state, setMobileView);
const catalogue = createCatalogue(elements, state, setMobileView);
const favorites = createFavorites(
  elements,
  state,
  () => {
    catalogue.displayBooks();
    details.renderCurrentBook();
  },
  (bookId) => details.showBookPage(details.findBook(bookId))
);
const theme = createTheme(elements, state);

function handleCoverError(event) {
  const image = event.target;
  if (image instanceof HTMLImageElement && image.hasAttribute('data-cover')) {
    replaceBrokenCover(image);
  }
}

function handleMobileFavoritesToggle() {
  const currentView = document.documentElement.dataset.mobileView;
  setMobileView(currentView === 'favorites' ? 'results' : 'favorites');
}

function initializeHistory() {
  if (!history.state?.booksplaceView) {
    history.replaceState({ ...history.state, booksplaceView: 'catalogue', mobileView: 'results' }, '', location.href);
  }
}

function initializeEvents() {
  elements.searchInput.addEventListener('input', catalogue.handleSearchInput);
  elements.searchForm.addEventListener('submit', catalogue.handleSearchSubmit);
  elements.clearSearchButton.addEventListener('click', () => {
    elements.searchInput.value = '';
    catalogue.handleSearchInput();
    elements.searchInput.focus();
  });
  elements.authorFilter.addEventListener('input', catalogue.displayBooks);
  elements.bookGrid.addEventListener('click', favorites.handleGridClick);
  elements.favoritesList.addEventListener('click', favorites.handleListClick);
  elements.bookGrid.addEventListener('error', handleCoverError, true);
  elements.favoritesList.addEventListener('error', handleCoverError, true);
  elements.detailCover.addEventListener('error', handleCoverError, true);
  elements.detailFavorite.addEventListener('click', () => {
    if (state.currentBook) favorites.toggle(state.currentBook);
  });
  elements.detailBack.addEventListener('click', () => history.back());
  elements.mobileFavoritesToggle.addEventListener('click', handleMobileFavoritesToggle);
  elements.themeToggle.addEventListener('click', theme.toggle);
  window.addEventListener('popstate', details.handlePopState);
}

function initializePage() {
  initializeHistory();
  initializeEvents();
  theme.apply();
  favorites.render();

  if (history.state?.booksplaceView === 'detail' && history.state.bookId) {
    details.showBookPage(details.findBook(history.state.bookId), false, history.state.mobileView || 'results');
  }

  catalogue.loadDefault();
}

initializePage();
