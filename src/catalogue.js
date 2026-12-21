import { normalizeQuery, searchBooks } from './open-library.js';
import { clearStatus, renderBooks, showStatus } from './ui.js';
import { DEFAULT_QUERY } from './state.js';

export function createCatalogue(elements, state, setMobileView) {
  function setLoading(loading) {
    elements.searchForm.setAttribute('aria-busy', String(loading));
  }

  function cancelSearch() {
    window.clearTimeout(state.debounceTimer);
    state.controller?.abort();
    state.controller = null;
    state.debounceTimer = null;
    state.requestId += 1;
    setLoading(false);
  }

  function resetAuthorFilter() {
    elements.authorFilter.value = '';
    elements.authorFilter.hidden = true;
  }

  function displayBooks() {
    if (state.controller || state.debounceTimer) return;

    const authorQuery = normalizeQuery(elements.authorFilter.value).toLocaleLowerCase();
    const visibleBooks = authorQuery
      ? state.books.filter((book) => book.authors.some((author) => author.toLocaleLowerCase().includes(authorQuery)))
      : state.books;

    elements.resultsCount.textContent = String(visibleBooks.length);

    if (!visibleBooks.length) {
      const message = authorQuery
        ? `No books found by “${elements.authorFilter.value.trim()}”.`
        : `No books found for “${state.query}”.`;
      showStatus(elements.statusMessage, elements.bookGrid, message);
      return;
    }

    clearStatus(elements.statusMessage, elements.bookGrid);
    renderBooks(elements.bookGrid, visibleBooks, state.favorites);
  }

  async function runSearch(rawQuery) {
    const query = normalizeQuery(rawQuery);

    if (!query) {
      showStatus(elements.statusMessage, elements.bookGrid, 'Enter a title, author or keyword.');
      return;
    }

    state.controller?.abort();
    const controller = new AbortController();
    const requestId = ++state.requestId;
    state.controller = controller;
    state.books = [];
    state.query = query;
    elements.resultsHeading.textContent = query === DEFAULT_QUERY ? 'Popular' : query;
    elements.resultsCount.textContent = '…';
    resetAuthorFilter();
    showStatus(elements.statusMessage, elements.bookGrid, 'Searching…', 'loading');
    setLoading(true);

    try {
      state.books = await searchBooks(query, controller.signal);
      if (requestId !== state.requestId) return;

      state.controller = null;
      elements.authorFilter.hidden = !state.books.some((book) => book.authors.length);
      displayBooks();
    } catch {
      if (controller.signal.aborted || requestId !== state.requestId) return;

      state.books = [];
      resetAuthorFilter();
      elements.resultsCount.textContent = '0';
      showStatus(
        elements.statusMessage,
        elements.bookGrid,
        'Could not load books. Check your connection and try again.',
        'error'
      );
    } finally {
      if (requestId === state.requestId) {
        state.controller = null;
        setLoading(false);
      }
    }
  }

  function showEmptySearch() {
    state.books = [];
    state.query = DEFAULT_QUERY;
    elements.resultsHeading.textContent = 'Popular';
    elements.resultsCount.textContent = '0';
    resetAuthorFilter();
    showStatus(elements.statusMessage, elements.bookGrid, 'Enter a title, author or keyword.', 'error');
  }

  function handleSearchInput() {
    cancelSearch();

    const query = normalizeQuery(elements.searchInput.value);
    elements.clearSearchButton.hidden = !elements.searchInput.value;

    if (!query) {
      showEmptySearch();
      return;
    }

    setMobileView('results');
    state.books = [];
    state.query = query;
    elements.resultsHeading.textContent = query;
    elements.resultsCount.textContent = '…';
    resetAuthorFilter();
    showStatus(elements.statusMessage, elements.bookGrid, 'Searching…', 'loading');
    state.debounceTimer = window.setTimeout(() => {
      state.debounceTimer = null;
      runSearch(query);
    }, 350);
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    cancelSearch();

    const query = normalizeQuery(elements.searchInput.value);
    if (!query) {
      showEmptySearch();
      elements.searchInput.focus();
      return;
    }

    setMobileView('results');
    return runSearch(query);
  }

  function loadDefault() {
    return runSearch(DEFAULT_QUERY);
  }

  return {
    cancelSearch,
    displayBooks,
    handleSearchInput,
    handleSearchSubmit,
    loadDefault
  };
}
