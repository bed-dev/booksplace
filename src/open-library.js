const SEARCH_URL = 'https://openlibrary.org/search.json';
const SEARCH_FIELDS = 'key,title,author_name,first_publish_year,cover_i';
const WORK_PATH = /^\/works\/OL\d+W$/;

function normalizeWorkKey(value) {
  const key = String(value ?? '').trim();
  if (/^OL\d+W$/.test(key)) return `/works/${key}`;
  return key;
}

export function normalizeQuery(value) {
  return String(value ?? '').trim().replace(/\s+/g, ' ');
}

export async function searchBooks(query, signal) {
  const params = new URLSearchParams({
    q: normalizeQuery(query),
    limit: '30',
    fields: SEARCH_FIELDS
  });

  const response = await fetch(`${SEARCH_URL}?${params}`, { signal });
  if (!response.ok) throw new Error(`Open Library returned ${response.status}.`);

  const data = await response.json();
  if (!Array.isArray(data.docs)) throw new Error('Open Library returned an invalid response.');

  const books = [];
  const seen = new Set();

  for (const item of data.docs) {
    if (!item || typeof item.key !== 'string' || typeof item.title !== 'string') continue;

    const id = normalizeWorkKey(item.key);
    const title = item.title.trim();
    if (!WORK_PATH.test(id) || !title || seen.has(id)) continue;

    seen.add(id);
    books.push({
      id,
      key: id,
      title,
      authors: Array.isArray(item.author_name)
        ? [...new Set(item.author_name.filter((author) => typeof author === 'string').map((author) => author.trim()).filter(Boolean))]
        : [],
      firstPublishYear: Number.isInteger(item.first_publish_year) ? item.first_publish_year : null,
      coverId: Number.isInteger(item.cover_i) && item.cover_i > 0 ? item.cover_i : null
    });
  }

  return books;
}

export async function getBookDetails(book, signal) {
  const key = normalizeWorkKey(book.key || book.id);
  if (typeof key !== 'string' || !WORK_PATH.test(key)) throw new Error('Invalid book reference.');

  const response = await fetch(`https://openlibrary.org${key}.json`, { signal });
  if (!response.ok) throw new Error(`Open Library returned ${response.status}.`);

  const data = await response.json();
  const description = typeof data.description === 'string'
    ? data.description
    : typeof data.description?.value === 'string'
      ? data.description.value
      : '';

  return {
    title: typeof data.title === 'string' ? data.title : book.title,
    description: description.trim(),
    firstPublishDate: typeof data.first_publish_date === 'string' ? data.first_publish_date : '',
    subjects: Array.isArray(data.subjects)
      ? [...new Set(data.subjects.filter((subject) => typeof subject === 'string').map((subject) => subject.trim()).filter(Boolean))].slice(0, 10)
      : [],
    coverId: Array.isArray(data.covers) ? data.covers.find((id) => Number.isInteger(id) && id > 0) ?? null : null
  };
}
