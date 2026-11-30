/* Hover texts of every DynaSage page (blog, admin, landing page): one frosted label that floats along with the pointer,
   in place of the browser's own. It shows an element's title, and in the blog's collapsed menu the name of the item
   (there also beside the item with the keyboard's focus). Style: .tip in m3.css, admin.css and the landing page's style.css. */
(function () {
  'use strict';
  if (!window.PointerEvent) return;
  var menu = document.querySelector('.navigation-menu'), box = document.getElementById('offnav-menu');
  var wide = window.matchMedia('(min-width:641px)'), tip = null, over = null, text = '', held = '', timer = 0, frame = 0, x = 0, y = 0;

  function shown() { return !!tip && tip.classList.contains('show'); }
  function item(t) { // an item of the collapsed menu
    var l = menu && box && box.checked && wide.matches && t.closest('.navigation-menu .link');
    return l && l.parentNode.parentNode === menu ? l : null;
  }
  function name(l) {
    var n = l.querySelector('span.name');
    return (n ? n.textContent : l.getAttribute('data-name') || '').trim();
  }
  function titled(t) { var e = t.closest('[title]'); return e && !/^(IFRAME|OBJECT|EMBED)$/.test(e.tagName) ? e : null; }
  function take() { // keeps the browser from showing the title as well; given back when the pointer leaves
    var t = over && over.getAttribute('title');
    if (t) { held = t; over.setAttribute('title', ''); }
    return t;
  }
  function move(left, top) { tip.style.transform = 'translate3d(' + Math.round(left) + 'px,' + Math.round(top) + 'px,0)'; }
  function beside() { // right below the pointer; above it near the lower edge
    frame = 0;
    if (!over || !tip) return;
    if (!over.isConnected) return hide();
    var h = tip.offsetHeight, low = y + 18 + h > window.innerHeight - 8;
    move(Math.max(8, Math.min(x + 16, window.innerWidth - tip.offsetWidth - 8)), low ? y - h - 12 : y + 18);
  }
  function show(place) {
    if (!over || !text) return;
    if (!tip) {
      tip = document.createElement('div');
      tip.className = 'tip notranslate'; tip.setAttribute('translate', 'no'); tip.setAttribute('aria-hidden', 'true');
      document.body.appendChild(tip);
    }
    tip.textContent = text;
    place();
    if (!shown()) { tip.offsetWidth; tip.classList.add('show'); } // fades in where it belongs, and moves smoothly from there
  }
  function hide() {
    clearTimeout(timer);
    if (over && held && over.getAttribute('title') === '') over.setAttribute('title', held);
    over = null; held = '';
    if (tip) tip.classList.remove('show');
  }

  document.addEventListener('pointerover', function (e) {
    if (e.pointerType === 'touch' || !e.target.closest) return;
    var l = item(e.target), t = l || titled(e.target);
    if (t && !l && t !== over && !t.getAttribute('title').trim()) t = null;
    x = e.clientX; y = e.clientY;
    if (t === over) return;
    var was = shown();
    hide();
    if (!t) return;
    over = t; take(); text = l ? name(l) : held.trim();
    if (l || was) show(beside); else timer = setTimeout(function () { show(beside); }, 350);
  });
  document.addEventListener('pointermove', function (e) {
    if (!over || e.pointerType === 'touch') return;
    x = e.clientX; y = e.clientY;
    if (take() && !item(over)) { text = held.trim(); if (shown()) tip.textContent = text; } // it was changed meanwhile
    if (shown() && !frame) frame = requestAnimationFrame(beside);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', hide);
  document.addEventListener('pointerdown', function () { clearTimeout(timer); if (over && !item(over) && tip) tip.classList.remove('show'); });
  window.addEventListener('blur', hide);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
  if (!menu || !box) return;
  box.addEventListener('change', hide);
  menu.addEventListener('focusin', function (e) {
    var l = item(e.target);
    if (!l || !e.target.matches(':focus-visible')) return;
    hide(); over = l; text = name(l);
    show(function () { var r = l.getBoundingClientRect(); move(r.right + 10, r.top + (r.height - tip.offsetHeight) / 2); });
  });
  menu.addEventListener('focusout', hide);
  // the names are not displayed in the collapsed menu: screen readers get them this way
  [].forEach.call(menu.querySelectorAll('a.link'), function (l) { if (!l.hasAttribute('aria-label') && name(l)) l.setAttribute('aria-label', name(l)); });
})();
