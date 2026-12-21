import { saveTheme } from './storage.js';
import { updateThemeButton } from './ui.js';

export function createTheme(elements, state) {
  function apply() {
    document.documentElement.dataset.theme = state.theme;
    updateThemeButton(elements.themeToggle, state.theme);
    document.querySelector('meta[name="theme-color"]').content = state.theme === 'dark' ? '#111111' : '#ffffff';
  }

  function toggle() {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    apply();
    saveTheme(state.theme);
  }

  return { apply, toggle };
}
