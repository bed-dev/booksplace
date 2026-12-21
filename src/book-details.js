import { getBookDetails } from './open-library.js';
import { renderBookDetail } from './ui.js';

export function createBookDetails(elements, state, setMobileView) {
  function findBook(bookId) {
    return state.books.find((book) => book.id === bookId)
      || state.favorites.find((book) => book.id === bookId)
      || (state.currentBook?.id === bookId ? state.currentBook : null)
      || { id: bookId, key: bookId, title: 'Book details', authors: [], firstPublishYear: null, coverId: null };
  }

  function renderCurrentBook() {
    if (!state.currentBook) return;

    document.title = `${state.detailData?.title || state.currentBook.title} — booksplace`;
    renderBookDetail(
      {
        cover: elements.detailCover,
        title: elements.detailTitle,
        authors: elements.detailAuthors,
        year: elements.detailYear,
        favorite: elements.detailFavorite,
        description: elements.detailDescription,
        subjects: elements.detailSubjects,
        openLibrary: elements.detailOpenLibrary
      },
      state.currentBook,
      state.detailData,
      state.favorites.some((favorite) => favorite.id === state.currentBook.id),
      state.detailStatus
    );
  }

  function showCatalogue(mobileView = state.returnMobileView) {
    state.detailController?.abort();
    state.detailController = null;
    state.currentBook = null;
    state.detailData = null;
    state.detailRequestId += 1;
    document.documentElement.dataset.page = 'catalogue';
    document.title = 'booksplace — Discover your next read';
    elements.contentLayout.hidden = false;
    elements.bookDetail.hidden = true;
    elements.searchForm.hidden = false;
    setMobileView(mobileView);
  }

  async function showBookPage(book, pushHistory = true, mobileView = document.documentElement.dataset.mobileView) {
    if (!book?.id) return;

    if (pushHistory) {
      state.returnMobileView = mobileView;
      history.pushState(
        { booksplaceView: 'detail', bookId: book.id, mobileView },
        '',
        `#book=${encodeURIComponent(book.id)}`
      );
    } else {
      state.returnMobileView = mobileView || 'results';
    }

    state.detailController?.abort();
    const controller = new AbortController();
    const requestId = ++state.detailRequestId;
    state.detailController = controller;
    state.currentBook = { ...book, authors: Array.isArray(book.authors) ? book.authors : [] };
    state.detailData = null;
    state.detailStatus = 'loading';

    document.documentElement.dataset.page = 'detail';
    elements.contentLayout.hidden = true;
    elements.bookDetail.hidden = false;
    elements.searchForm.hidden = true;
    renderCurrentBook();

    try {
      const details = await getBookDetails(state.currentBook, controller.signal);
      if (requestId !== state.detailRequestId) return;

      state.detailData = details;
      state.detailStatus = 'ready';
      renderCurrentBook();
    } catch {
      if (controller.signal.aborted || requestId !== state.detailRequestId) return;

      state.detailStatus = 'error';
      renderCurrentBook();
    } finally {
      if (requestId === state.detailRequestId) state.detailController = null;
    }
  }

  function handlePopState(event) {
    if (event.state?.booksplaceView === 'detail') {
      showBookPage(findBook(event.state.bookId), false, event.state.mobileView || 'results');
      return;
    }

    showCatalogue(event.state?.mobileView || state.returnMobileView || 'results');
  }

  return {
    findBook,
    handlePopState,
    renderCurrentBook,
    showBookPage,
    showCatalogue
  };
}
