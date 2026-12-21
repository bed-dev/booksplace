import { loadFavorites, loadTheme } from './storage.js';

export const DEFAULT_QUERY = 'classic literature';

export function createState() {
  return {
    books: [],
    favorites: loadFavorites(),
    query: DEFAULT_QUERY,
    theme: loadTheme(),
    requestId: 0,
    controller: null,
    debounceTimer: null,
    currentBook: null,
    detailData: null,
    detailStatus: 'ready',
    detailRequestId: 0,
    detailController: null,
    returnMobileView: 'results'
  };
}
