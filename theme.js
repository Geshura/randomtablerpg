const THEME_KEY = 'randomtablerpg-theme';
const LEGACY_THEME_KEY = 'kosc-i-los-theme';
const root = document.documentElement;
function applyTheme(theme) {
  const dark = theme === 'dark';
  root.dataset.theme = dark ? 'dark' : 'light';
  document.querySelectorAll('[data-theme-toggle]').forEach(button => {
    button.setAttribute('aria-label', dark ? 'W\u0142\u0105cz jasny motyw' : 'W\u0142\u0105cz ciemny motyw');
    button.setAttribute('aria-pressed', String(dark));
    const icon = button.querySelector('.theme-toggle-icon');
    const label = button.querySelector('.theme-toggle-label');
    if (icon) icon.textContent = dark ? '\u2600' : '\u263e';
    if (label) label.textContent = dark ? 'Jasny motyw' : 'Ciemny motyw';
  });
}
let savedTheme = 'light';
try {
  const storedTheme = localStorage.getItem(THEME_KEY) || localStorage.getItem(LEGACY_THEME_KEY);
  if (storedTheme && !localStorage.getItem(THEME_KEY)) localStorage.setItem(THEME_KEY, storedTheme);
  savedTheme = storedTheme === 'dark' ? 'dark' : 'light';
} catch {}
applyTheme(savedTheme);
document.querySelectorAll('[data-theme-toggle]').forEach(button => button.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem(THEME_KEY, next); } catch {}
  applyTheme(next);
}));
