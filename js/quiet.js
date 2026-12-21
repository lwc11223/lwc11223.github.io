(() => {
  function initQuietTheme() {
    const toggle = document.getElementById('quiet-theme-toggle');
    if (toggle && !toggle.dataset.bound) {
      toggle.dataset.bound = 'true';
      toggle.addEventListener('click', () => {
        const original = document.getElementById('darkmode');
        if (original) original.click();
        else {
          const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
          document.documentElement.dataset.theme = next;
          localStorage.setItem('theme', next);
        }
      });
    }
    const here = location.pathname;
    document.querySelectorAll('#nav .menus_item > a').forEach(link => {
      link.classList.toggle('quiet-active', link.getAttribute('href') === here);
    });
  }
  document.addEventListener('DOMContentLoaded', initQuietTheme);
  document.addEventListener('pjax:complete', initQuietTheme);
  initQuietTheme();
})();
