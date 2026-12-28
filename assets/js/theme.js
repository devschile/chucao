/**
 * Theme toggle for the docs-site. Shared by index.html and forms.html.
 *
 * The persisted choice is applied by a tiny inline script in each page's
 * <head> (before the stylesheets) so there is no flash of the wrong theme;
 * this file only owns the control. It creates the button rather than leaving
 * dead markup in the HTML, so a page without JavaScript shows no inert toggle.
 */

(() => {
  const nav = document.querySelector('.top-nav');
  if (!nav) {
    return;
  }

  const root = document.documentElement;
  const STORAGE_KEY = 'chucao-theme';

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'theme-toggle';

  const current = () => (root.dataset.theme === 'light' ? 'light' : 'dark');

  function render() {
    const theme = current();
    const next = theme === 'light' ? 'dark' : 'light';
    button.textContent = `Tema: ${theme === 'light' ? 'claro' : 'oscuro'}`;
    button.setAttribute('aria-label', `Cambiar al tema ${next === 'light' ? 'claro' : 'oscuro'}`);
  }

  button.addEventListener('click', () => {
    const next = current() === 'light' ? 'dark' : 'light';
    if (next === 'light') {
      root.dataset.theme = 'light';
    } else {
      delete root.dataset.theme;
    }
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Private mode / disabled storage: the toggle still works for this page.
    }
    render();
  });

  nav.append(button);
  render();
})();
