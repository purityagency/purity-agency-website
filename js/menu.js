// Secours pour les navigateurs sans invoker commands (command / commandfor).
// Quand l'API est presente, ce fichier ne fait que tenir aria-expanded a jour.
(function () {
  var burger = document.querySelector('.burger');
  var menu = document.getElementById('menu');
  if (!burger || !menu) return;

  var hasPopover = HTMLElement.prototype.hasOwnProperty('popover');
  var hasCommand = 'command' in HTMLButtonElement.prototype;

  // Boutons internes au menu (le x de fermeture) : meme dependance aux invoker commands.
  var closers = Array.prototype.filter.call(document.querySelectorAll('[commandfor="menu"]'), function (b) { return b !== burger; });

  // Un lien suivi ferme le menu sans renvoyer le focus au burger.
  var closingViaLink = false;

  function isOpen() {
    if (menu.classList.contains('is-open')) return true;
    try { return menu.matches(':popover-open'); } catch (e) { return false; }
  }

  function focusables() {
    return Array.prototype.filter.call(
      menu.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'),
      function (el) { return el.getClientRects().length > 0; }
    );
  }

  function onOpened() {
    var items = focusables();
    if (items.length) items[0].focus({ preventScroll: true });
  }

  function onClosed() {
    var active = document.activeElement;
    if (!closingViaLink && (!active || active === document.body || menu.contains(active))) burger.focus();
    closingViaLink = false;
  }

  // Le menu ouvert couvre tout l'ecran : la tabulation reste dedans au lieu de
  // partir sur la page masquee derriere.
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab' || !isOpen()) return;
    var items = focusables();
    if (!items.length) return;
    var first = items[0];
    var last = items[items.length - 1];
    var active = document.activeElement;
    if (!menu.contains(active)) {
      e.preventDefault();
      (e.shiftKey ? last : first).focus();
    } else if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  });

  if (hasPopover && !hasCommand) {
    burger.addEventListener('click', function () {
      menu.togglePopover();
    });
    closers.forEach(function (b) {
      b.addEventListener('click', function () { menu.hidePopover(); });
    });
  }

  if (hasPopover) {
    menu.addEventListener('toggle', function (e) {
      var open = e.newState === 'open';
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
      if (open) onOpened(); else onClosed();
    });
    // Un lien d'ancre ne referme pas le popover de lui-meme.
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        closingViaLink = true;
        menu.hidePopover();
      }
    });
  } else {
    // Sans Popover API : bascule par classe, plus fermeture Echap.
    menu.classList.add('menu--fallback');
    burger.addEventListener('click', function () {
      var open = menu.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) onOpened(); else onClosed();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) burger.click();
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        closingViaLink = true;
        burger.click();
      }
    });
    closers.forEach(function (b) {
      b.addEventListener('click', function () {
        if (menu.classList.contains('is-open')) burger.click();
      });
    });
  }
})();

// Barre de progression de lecture / scroll globale.
(function () {
  var bar = document.createElement('span');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<span class="scroll-progress__bar"></span>';
  document.body.prepend(bar);

  var raf = 0;

  function clamp(value) {
    return Math.max(0, Math.min(1, value));
  }

  function paint() {
    raf = 0;
    var doc = document.documentElement;
    var max = Math.max(1, doc.scrollHeight - window.innerHeight);
    doc.style.setProperty('--scroll-progress', clamp(window.scrollY / max).toFixed(4));
  }

  function requestPaint() {
    if (!raf) raf = requestAnimationFrame(paint);
  }

  window.addEventListener('scroll', requestPaint, { passive: true });
  window.addEventListener('resize', requestPaint);
  paint();
})();

// L'offre de lancement est terminée : aucune barre ni espace réservé.
document.documentElement.style.setProperty('--promo-h', '0px');
document.documentElement.style.setProperty('--promo-vis', '0px');

// Lien d'evitement : premier element tabulable de chaque page, vers le contenu principal.
(function () {
  var main = document.querySelector('main');
  if (!main) return;
  if (!main.id) main.id = 'contenu';
  if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
  // Lien déjà présent dans le HTML (fonctionne sans JS) : on le remet seulement
  // avant la barre d'offre, pour qu'il reste le premier élément tabulable.
  var existing = document.querySelector('.skip-link');
  if (existing) {
    if (existing.getAttribute('href') !== '#' + main.id) existing.setAttribute('href', '#' + main.id);
    document.body.insertBefore(existing, document.body.firstChild);
    return;
  }
  var skip = document.createElement('a');
  skip.className = 'skip-link';
  skip.href = '#' + main.id;
  skip.textContent = 'Aller au contenu';
  document.body.insertBefore(skip, document.body.firstChild);
})();

// Consentement + mesure d'audience, chargé sur toutes les pages.
(() => {
  if (document.querySelector('script[src^="/js/consent.js"]')) return;
  const s = document.createElement('script');
  s.src = '/js/consent.js?v=4';
  s.defer = true;
  document.head.appendChild(s);
})();
