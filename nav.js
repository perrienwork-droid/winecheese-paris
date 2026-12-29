// Shared nav behaviour — include on every page
(function() {
  const header = document.getElementById('site-header');
  if (!header) return;

  // Menu mobile (sous 768 px, voir RESPONSIVE dans shared.css)
  setupMenu(header);

  // L'accueil a ses propres scripts de defilement, de langue et d'apparition :
  // il charge ce fichier avec data-menu-only pour ne pas les doubler.
  if (document.currentScript && document.currentScript.hasAttribute('data-menu-only')) return;

  // Scroll handler
  window.addEventListener('scroll', function() {
    header.classList.toggle('scrolled', window.scrollY > 60);
  }, { passive: true });

  // Language toggle (simple version for inner pages)
  const toggle = document.getElementById('langToggle');
  if (!toggle) return;
  let lang = 'en';

  toggle.addEventListener('click', function() {
    lang = lang === 'en' ? 'fr' : 'en';
    this.textContent = lang === 'en' ? 'FR' : 'EN';
    this.setAttribute('aria-label', lang === 'en' ? 'Switch to French' : 'Passer en anglais');
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-en]').forEach(function(el) {
      var t = lang === 'en' ? el.dataset.en : el.dataset.fr;
      if (t) el.innerHTML = t;
    });
  });

  // Fade-in observer
  var observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -32px 0px' });

  document.querySelectorAll('.fade-in').forEach(function(el) {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.55s ease, transform 0.55s ease';
    observer.observe(el);
  });

  function setupMenu(header) {
    var button = header.querySelector('.nav-hamburger');
    var nav = header.querySelector('.main-nav');
    if (!button || !nav) return;

    // L'en-tete de l'accueil est transparent en haut de page : il devient plein
    // le temps de l'ouverture, pour que le menu reste lisible sur la photo.
    var alwaysSolid = header.classList.contains('solid');

    function isOpen() {
      return button.getAttribute('aria-expanded') === 'true';
    }

    function setOpen(open) {
      if (open === isOpen()) return;
      button.setAttribute('aria-expanded', String(open));
      header.classList.toggle('menu-open', open);
      if (!alwaysSolid) header.classList.toggle('solid', open);
    }

    // Le menu precede le bouton dans le DOM : sans ce deplacement du focus,
    // la touche Tab partirait dans la page au lieu d'entrer dans le menu.
    button.addEventListener('click', function() {
      setOpen(!isOpen());
      if (isOpen()) nav.querySelector('a').focus();
    });

    document.addEventListener('keydown', function(e) {
      if (e.key !== 'Escape' || !isOpen()) return;
      setOpen(false);
      button.focus();
    });

    // Un lien du menu, « Book Now » ou un clic hors de l'en-tete referment.
    document.addEventListener('click', function(e) {
      if (!header.contains(e.target) || e.target.closest('a, [data-book]')) setOpen(false);
    });

    // Le focus clavier qui sort de l'en-tete referme aussi.
    header.addEventListener('focusout', function(e) {
      if (e.relatedTarget && !header.contains(e.relatedTarget)) setOpen(false);
    });

    // Retour a la largeur de bureau, ou retour arriere vers une page en cache.
    window.matchMedia('(max-width:768px)').addEventListener('change', function() { setOpen(false); });
    window.addEventListener('pagehide', function() { setOpen(false); });
  }
})();
