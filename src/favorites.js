import { renderFavorites, updateFavoritesCount } from './ui.js';
import { saveFavorites } from './storage.js';

export function createFavorites(elements, state, onChange, onBookOpen) {
  function render() {
    renderFavorites(elements.favoritesList, state.favorites);
    updateFavoritesCount(elements.favoritesCount, elements.mobileFavoritesCount, state.favorites.length);
  }

  function save() {
    elements.storageMessage.hidden = saveFavorites(state.favorites);
    render();
    onChange();
  }

  function toggle(book) {
    const saved = state.favorites.some((favorite) => favorite.id === book.id);
    state.favorites = saved
      ? state.favorites.filter((favorite) => favorite.id !== book.id)
      : [{ ...book, authors: [...book.authors] }, ...state.favorites];
    save();
  }

  function remove(bookId) {
    state.favorites = state.favorites.filter((book) => book.id !== bookId);
    save();
  }

  function handleGridClick(event) {
    const button = event.target.closest('[data-action="toggle-favorite"]');
    if (button) {
      const book = state.books.find((item) => item.id === button.dataset.bookId);
      if (book) toggle(book);
      return;
    }

    const link = event.target.closest('[data-action="open-book"]');
    if (link) {
      event.preventDefault();
      onBookOpen(link.dataset.bookId);
    }
  }

  function handleListClick(event) {
    const button = event.target.closest('[data-action="remove-favorite"]');
    if (button) {
      remove(button.dataset.bookId);
      return;
    }

    const link = event.target.closest('[data-action="open-book"]');
    if (link) {
      event.preventDefault();
      onBookOpen(link.dataset.bookId);
    }
  }

  return { handleGridClick, handleListClick, render, toggle };
}
