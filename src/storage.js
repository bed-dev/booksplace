const FAVORITES_KEY = 'booksplace:favorites';
const THEME_KEY = 'booksplace:theme';

export function loadFavorites() {
  try {
    const saved = localStorage.getItem(FAVORITES_KEY) ?? localStorage.getItem('bookroom:favorites');
    const books = JSON.parse(saved ?? '[]');
    if (!Array.isArray(books)) return [];

    return books.flatMap((book) => {
      const rawId = book?.id || book?.key;
      if (typeof rawId !== 'string' || !rawId.trim() || typeof book.title !== 'string' || !book.title.trim()) return [];
      const id = /^OL\d+W$/.test(rawId.trim()) ? `/works/${rawId.trim()}` : rawId.trim();

      const year = book.firstPublishYear ?? book.year;
      const authors = Array.isArray(book.authors)
        ? [...new Set(book.authors.filter((author) => typeof author === 'string').map((author) => author.trim()).filter(Boolean))]
        : [];

      return [{
        id: id.trim(),
        key: id.trim(),
        title: book.title.trim(),
        authors,
        firstPublishYear: Number.isInteger(year) ? year : null,
        coverId: Number.isInteger(book.coverId) && book.coverId > 0 ? book.coverId : null
      }];
    });
  } catch {
    return [];
  }
}

export function saveFavorites(books) {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(books));
    return true;
  } catch {
    return false;
  }
}

export function loadTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY) ?? localStorage.getItem('bookroom:theme');
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
    return true;
  } catch {
    return false;
  }
}
