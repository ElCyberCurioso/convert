// Aplica el tema elegido antes de pintar la página (evita el destello claro al
// recargar en oscuro). Script clásico y en archivo propio: la CSP no admite código
// en línea y los módulos se ejecutan demasiado tarde.
window.applyTheme = () => {
  let theme = null;
  try { theme = JSON.parse(localStorage.getItem('converter:theme')); } catch { /* sin almacenamiento */ }
  const root = document.documentElement;
  if (theme === 'dark' || theme === 'light') root.dataset.theme = theme; else delete root.dataset.theme;
  // Color de la barra del navegador en móviles
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
    m.content = (root.dataset.theme ? root.dataset.theme === 'dark' : m.media.includes('dark')) ? '#141311' : '#f3efe6';
  });
};
window.applyTheme();
