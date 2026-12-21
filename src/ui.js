function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function coverMarkup(book, compact = false) {
  if (!book.coverId) {
    return `<div class="cover-placeholder${compact ? ' cover-placeholder--compact' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="./assets/icons.svg#book" /></svg>${compact ? '' : '<span>No cover</span>'}</div>`;
  }

  const coverUrl = `https://covers.openlibrary.org/b/id/${book.coverId}.jpg`;
  const alt = compact ? '' : `Cover of ${escapeHTML(book.title)}`;
  return `<img data-cover data-compact="${compact}" src="${coverUrl}" alt="${alt}" loading="lazy" decoding="async">`;
}

function bookCard(book, isSaved) {
  const id = escapeHTML(book.id);
  const title = escapeHTML(book.title);
  const authors = escapeHTML(book.authors.length ? book.authors.join(', ') : 'Unknown author');
  const year = book.firstPublishYear ? ` · ${book.firstPublishYear}` : '';

  return `
    <article class="book-card">
      <a class="book-open" href="#book=${encodeURIComponent(book.id)}" data-action="open-book" data-book-id="${id}">
        <div class="book-cover">${coverMarkup(book)}</div>
        <div class="book-copy">
          <h3 class="book-title">${title}</h3>
          <p class="book-author">${authors}${year}</p>
        </div>
      </a>
      <button class="favorite-toggle${isSaved ? ' is-saved' : ''}" type="button" data-action="toggle-favorite" data-book-id="${id}" aria-pressed="${isSaved}" aria-label="${isSaved ? 'Remove' : 'Add'} ${title} ${isSaved ? 'from' : 'to'} favorites" title="${isSaved ? 'Remove from favorites' : 'Add to favorites'}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><use href="./assets/icons.svg#${isSaved ? 'heart-filled' : 'heart'}" /></svg>
      </button>
    </article>
  `;
}

function favoriteItem(book) {
  const id = escapeHTML(book.id);
  const title = escapeHTML(book.title);
  const authors = escapeHTML(book.authors.length ? book.authors.join(', ') : 'Unknown author');
  const year = book.firstPublishYear ? ` · ${book.firstPublishYear}` : '';

  return `
    <article class="favorite-book">
      <a class="favorite-book-open" href="#book=${encodeURIComponent(book.id)}" data-action="open-book" data-book-id="${id}">
        <div class="favorite-book-cover">${coverMarkup(book, true)}</div>
        <div class="favorite-book-info">
          <h3>${title}</h3>
          <p>${authors}${year}</p>
        </div>
      </a>
      <button class="remove-favorite" type="button" data-action="remove-favorite" data-book-id="${id}" aria-label="Remove ${title} from favorites" title="Remove from favorites">
        <svg viewBox="0 0 24 24" aria-hidden="true"><use href="./assets/icons.svg#close" /></svg>
      </button>
    </article>
  `;
}

export function renderBooks(grid, books, favorites) {
  const favoriteIds = new Set(favorites.map((book) => book.id));
  grid.innerHTML = books.map((book) => bookCard(book, favoriteIds.has(book.id))).join('');
}

export function renderFavorites(list, favorites) {
  list.innerHTML = favorites.length
    ? favorites.map(favoriteItem).join('')
    : '<p class="favorites-empty">No saved books yet.</p>';
}

export function renderBookDetail(elements, book, details, isSaved, status = 'ready') {
  const title = details?.title || book.title || 'Book details';
  const authors = book.authors.length ? book.authors.join(', ') : 'Unknown author';
  const date = typeof details?.firstPublishDate === 'string' ? details.firstPublishDate : '';
  const year = book.firstPublishYear || (date.match(/\b\d{4}\b/) || [])[0] || '';
  const coverId = book.coverId || details?.coverId || null;

  elements.cover.innerHTML = coverMarkup({ ...book, title, coverId });
  elements.title.textContent = title;
  elements.authors.textContent = authors;
  elements.year.textContent = year ? `First published ${year}` : '';
  elements.description.textContent = status === 'loading'
    ? 'Loading book details…'
    : status === 'error'
      ? 'More information is not available right now.'
      : details?.description || 'No description is available for this book.';
  elements.subjects.textContent = details?.subjects?.length ? `Subjects: ${details.subjects.join(', ')}` : '';
  elements.subjects.hidden = !details?.subjects?.length;
  elements.openLibrary.href = `https://openlibrary.org${book.key || book.id}`;

  elements.favorite.dataset.bookId = book.id;
  elements.favorite.setAttribute('aria-pressed', String(isSaved));
  elements.favorite.setAttribute('aria-label', `${isSaved ? 'Remove' : 'Add'} ${title} ${isSaved ? 'from' : 'to'} favorites`);
  elements.favorite.classList.toggle('is-saved', isSaved);
  elements.favorite.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="./assets/icons.svg#${isSaved ? 'heart-filled' : 'heart'}" /></svg><span>${isSaved ? 'Saved to favorites' : 'Add to favorites'}</span>`;
}

export function showStatus(status, grid, message, type = 'empty') {
  status.className = `status-message status-message--${type}`;
  status.textContent = message;
  status.setAttribute('role', type === 'error' ? 'alert' : 'status');
  status.hidden = false;
  grid.hidden = true;
}

export function clearStatus(status, grid) {
  status.hidden = true;
  grid.hidden = false;
}

export function replaceBrokenCover(image) {
  const compact = image.dataset.compact === 'true';
  const placeholder = document.createElement('div');
  placeholder.className = `cover-placeholder${compact ? ' cover-placeholder--compact' : ''}`;
  placeholder.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="./assets/icons.svg#book" /></svg>${compact ? '' : '<span>No cover</span>'}`;
  image.replaceWith(placeholder);
}

export function updateThemeButton(button, theme) {
  const isDark = theme === 'dark';
  const icon = isDark ? 'moon' : 'sun';
  const nextTheme = isDark ? 'light' : 'dark';

  button.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="./assets/icons.svg#${icon}" /></svg>`;
  button.setAttribute('aria-label', `Switch to ${nextTheme} mode`);
  button.setAttribute('aria-pressed', String(isDark));
  button.title = `${isDark ? 'Dark' : 'Light'} mode`;
}

export function updateFavoritesCount(countElement, mobileCountElement, total) {
  countElement.textContent = String(total);
  mobileCountElement.textContent = String(total);
  mobileCountElement.hidden = total === 0;
}
