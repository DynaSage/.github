/* DynaSage, www.dynasage.com. No libraries; every part works on its own and the page reads fine without any of it. */
(function () {
  'use strict';
  var html = document.documentElement, body = document.body;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var hasIO = 'IntersectionObserver' in window;
  function when(el, margin, fn) { /* once, when the element comes near the screen */
    if (!el) return;
    if (!hasIO) return fn();
    var io = new IntersectionObserver(function (list) {
      if (list.some(function (e) { return e.isIntersecting; })) { io.disconnect(); fn(); }
    }, { rootMargin: margin });
    io.observe(el);
  }

  /* preloader: goes when the page has loaded, or after 4 seconds */
  function ready() { html.classList.add('ready'); }
  if (document.readyState === 'complete') ready(); else window.addEventListener('load', ready);
  setTimeout(ready, 4000);

  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* dark and light mode, kept the way the blog keeps it ("darkmode" means light) */
  $$('[data-mode]').forEach(function (b) {
    b.addEventListener('click', function () {
      var dark = html.classList.toggle('dark-mode');
      try { localStorage.setItem('mode', dark ? 'light' : 'darkmode'); } catch (e) {}
      var m = $('meta[name=theme-color]');
      if (m) m.content = dark ? '#2d2d30' : '#fefefe';
    });
  });

  /* the menu on small screens */
  var drawer = $('#drawer'), opener = null;
  var behind = [$('#header'), $('#main'), $('.footbar'), $('.bottom')];
  function menu(open, from) {
    if (open === html.classList.contains('menu-open')) return;
    html.classList.toggle('menu-open', open);
    $$('[data-menu]').forEach(function (b) { b.setAttribute('aria-expanded', open); });
    behind.forEach(function (e) { if (e) e.inert = open; });
    if (open) { opener = from || null; $('.drawer-close', drawer).focus({ preventScroll: true }); }
    else if (opener) { opener.focus({ preventScroll: true }); opener = null; }
  }
  $$('[data-menu]').forEach(function (b) { b.addEventListener('click', function () { menu(true, b); }); });
  $$('[data-menu-close]').forEach(function (b) { b.addEventListener('click', function () { menu(false); }); });
  $$('a', drawer).forEach(function (a) { a.addEventListener('click', function () { opener = null; menu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') menu(false); });
  var wide = window.matchMedia('(min-width: 901px)');
  if (wide.addEventListener) wide.addEventListener('change', function (e) { if (e.matches) { opener = null; menu(false); } });

  /* the link of the section on screen; the hero's picture moves a little slower than the page; back to top */
  var links = $$('.bar a, .drawer .link'), hero = $('.hero-card'), bg = $('.hero-bg');
  var parts = ['home', 'about', 'services', 'blog', 'contact'].map(function (id) { return document.getElementById(id); }).filter(Boolean);
  var now = '', queued = false, fixedBar = window.matchMedia('(min-width: 641px)'); /* on phones the bar scrolls away with the picture */
  function scrolled() {
    queued = false;
    var y = window.pageYOffset, line = window.innerHeight * 0.4, id = parts[0].id;
    parts.forEach(function (p) { if (p.getBoundingClientRect().top <= line) id = p.id; });
    if (window.innerHeight + y >= html.scrollHeight - 2) id = parts[parts.length - 1].id;
    if (id !== now) {
      now = id;
      links.forEach(function (a) {
        var on = a.getAttribute('href') === '#' + id;
        a.classList.toggle('on', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    }
    html.classList.toggle('at-top', y < 12 || !fixedBar.matches);
    html.classList.toggle('scrolled', y > 500);
    if (bg && !calm.matches && y < hero.offsetHeight + 120) bg.style.transform = 'translate3d(0,' + Math.min(90, y * 0.14).toFixed(1) + 'px,0)';
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(scrolled); } }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  scrolled();

  /* cards rise into place; those side by side follow one another */
  var rise = $$('[data-rise]');
  if (hasIO && !calm.matches) {
    html.classList.add('can-rise'); /* hidden until then only if this script runs */
    var io = new IntersectionObserver(function (list) {
      var n = 0;
      list.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.style.setProperty('--d', Math.min(n++ * 0.05, 0.3) + 's');
        e.target.classList.add('in'); io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    rise.forEach(function (e) { io.observe(e); });
  }

  /* the numbers count up once */
  when($('.stats'), '0px 0px -10% 0px', function () {
    if (calm.matches) return;
    $$('[data-count]').forEach(function (e) {
      var end = +e.getAttribute('data-count'), t0 = null;
      function step(t) {
        if (t0 === null) t0 = t;
        var k = Math.min(1, (t - t0) / 2000);
        e.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step); else e.textContent = end;
      }
      e.textContent = 0;
      requestAnimationFrame(step);
    });
  });

  /* copy the link of a post */
  var toast = $('#toast'), toastTimer;
  function say(s) {
    toast.textContent = s; toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2000);
  }
  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, no) {
      var t = document.createElement('textarea');
      t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0';
      body.appendChild(t); t.select();
      var done = false;
      try { done = document.execCommand('copy'); } catch (e) {}
      t.remove();
      if (done) ok(); else no();
    });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-copy]');
    if (!b) return;
    copy(b.getAttribute('data-copy')).then(function () {
      b.classList.add('done'); say('Link copied');
      setTimeout(function () { b.classList.remove('done'); }, 1500);
    }, function () { say('The link could not be copied'); });
  });

  /* load more: the newest posts of the blog, four at a time. Without its feed the button simply leads to the blog. */
  var more = $('#more'), list = $('#posts'), status = $('#status'), feed = null, busy = false, MAX = 16;
  var svg = function (id, cls) {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    s.setAttribute('class', cls); s.setAttribute('aria-hidden', 'true'); u.setAttribute('href', '#' + id); s.appendChild(u); return s;
  };
  var make = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  function link(href, text) { var a = make('a', '', text); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }
  function parse(item) {
    var get = function (t) { var e = item.getElementsByTagName(t)[0]; return e ? e.textContent.trim() : ''; };
    var url = get('link'), d = new Date(get('pubDate'));
    if (url.indexOf('https://blog.dynasage.com/') !== 0 || !get('title')) return null;
    var doc = new DOMParser().parseFromString(get('description'), 'text/html'), img = doc.querySelector('img[src^="https://"]'), p = doc.querySelector('p');
    var text = ((p || doc.body).textContent || '').replace(/\s+/g, ' ').trim();
    if (text.length > 190) text = text.slice(0, 190).replace(/\s+\S*$/, '') + '...';
    return {
      url: url, title: get('title'), text: text, img: img && img.getAttribute('src'),
      labels: Array.prototype.slice.call(item.getElementsByTagName('category'), 0, 2).map(function (c) { return c.textContent.trim(); }),
      date: isNaN(d) ? '' : d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: '2-digit' }), iso: isNaN(d) ? '' : d.toISOString()
    };
  }
  function card(p, i) {
    var a = make('article', 'post card in'), th = link(p.url), im, la, h, info, t, b;
    a.setAttribute('data-rise', ''); a.style.setProperty('--d', i * 0.05 + 's');
    th.className = 'post-thumb'; th.tabIndex = -1; th.setAttribute('aria-hidden', 'true');
    if (p.img) {
      im = make('img'); im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.referrerPolicy = 'no-referrer';
      im.onerror = function () { im.remove(); };
      im.src = p.img; th.appendChild(im);
    }
    la = make('p', 'post-label');
    p.labels.forEach(function (l) { la.appendChild(link('https://blog.dynasage.com/search/label/' + encodeURIComponent(l) + '/', l)); });
    h = make('h3', 'post-title'); h.appendChild(link(p.url, p.title));
    info = make('div', 'post-info'); t = make('time', '', p.date); if (p.iso) t.dateTime = p.iso;
    b = make('button', 'chip-btn'); b.type = 'button'; b.title = 'Copy link'; b.setAttribute('aria-label', 'Copy the link to this post'); b.setAttribute('data-copy', p.url);
    b.appendChild(svg('m-link', 'a')); b.appendChild(svg('m-check', 'b'));
    info.appendChild(t); info.appendChild(b);
    [th, la, h, make('p', 'post-text', p.text), info].forEach(function (x) { a.appendChild(x); });
    return a;
  }
  function addPosts() {
    var next = feed.splice(0, Math.min(4, MAX - list.children.length));
    next.forEach(function (p, i) { list.appendChild(card(p, i)); });
    status.textContent = next.length + ' more posts loaded';
    if (!feed.length || list.children.length >= MAX) { more.textContent = 'Visit the blog'; feed = []; more.target = '_blank'; more.rel = 'noopener'; }
    else more.textContent = 'Load more';
  }
  if (more && window.fetch && window.DOMParser) more.addEventListener('click', function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || (feed && !feed.length)) return; /* a plain link */
    e.preventDefault();
    if (busy) return;
    if (feed) return addPosts();
    busy = true; more.setAttribute('aria-busy', 'true'); more.textContent = 'Loading...';
    fetch('https://blog.dynasage.com/rss.xml').then(function (r) { if (!r.ok) throw r.status; return r.text(); }).then(function (x) {
      var have = $$('.post-title a', list).map(function (a) { return a.href; });
      feed = Array.prototype.slice.call(new DOMParser().parseFromString(x, 'text/xml').getElementsByTagName('item')).map(parse).filter(function (p) { return p && have.indexOf(p.url) < 0; });
      if (!feed.length) throw 0;
      addPosts();
    }).catch(function () { feed = []; more.textContent = 'Load more'; location.href = more.href; }).then(function () { busy = false; more.removeAttribute('aria-busy'); });
  });

  /* testimonials: swipe, arrows or dots */
  var track = $('.quotes-track');
  if (track) {
    var slides = $$('.quote', track), dots = $$('.dots button'), at = 0, autoTimer, paused = false;
    var go = function (i) { at = (i + slides.length) % slides.length; track.scrollTo({ left: at * track.clientWidth, behavior: calm.matches ? 'auto' : 'smooth' }); mark(); };
    var mark = function () {
      dots.forEach(function (d, i) { d.classList.toggle('on', i === at); if (i === at) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      slides.forEach(function (s, i) { s.setAttribute('aria-hidden', i !== at); });
    };
    var schedule = function () {
      clearTimeout(autoTimer);
      if (calm.matches || document.hidden || paused || slides.length < 2) return;
      autoTimer = setTimeout(function () { go(at + 1); schedule(); }, 9000);
    };
    var wait;
    track.addEventListener('scroll', function () {
      clearTimeout(wait);
      wait = setTimeout(function () { var i = Math.round(track.scrollLeft / track.clientWidth); if (i !== at) { at = i; mark(); } schedule(); }, 90);
    }, { passive: true });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); go(at + (e.key === 'ArrowRight' ? 1 : -1)); }
    });
    $('.side.prev').addEventListener('click', function () { go(at - 1); });
    $('.side.next').addEventListener('click', function () { go(at + 1); });
    dots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); }); });
    window.addEventListener('resize', function () { track.scrollTo({ left: at * track.clientWidth, behavior: 'auto' }); });
    $('.quotes').addEventListener('mouseenter', function () { paused = true; schedule(); });
    $('.quotes').addEventListener('mouseleave', function () { paused = false; schedule(); });
    $('.quotes').addEventListener('focusin', function () { paused = true; schedule(); });
    $('.quotes').addEventListener('focusout', function (e) { if (!e.currentTarget.contains(e.relatedTarget)) { paused = false; schedule(); } });
    document.addEventListener('visibilitychange', schedule);
    mark();
    schedule();
  }

  /* the booking calendar; loaded when it comes near (its colors are set in the stylesheet).
     Calendly's panel keeps its own height, in its own space: 66px above and 33px below it in a wide frame,
     none in a narrow one. The card stays as tall as it is; the panel is sized to leave the same room above and below. */
  var cal = $('#cal');
  if (cal) {
    var frame = null, tall = 0, high = 0, kind = 0, settle;
    var fit = function () {
      if (!frame || !tall) return;
      var w = cal.clientWidth, wide = w >= 900, above = wide ? 66 : 0, panel = tall - above - (wide ? 33 : 2);
      var room = wide ? 66 : w > 690 ? 40 : 0, card = Math.max(tall, parseFloat(getComputedStyle(cal).minHeight) || 0);
      high = Math.max(high, tall); /* the frame only grows: shrinking it makes Calendly measure again, without end */
      frame.style.height = high + 'px';
      cal.style.height = card + 'px';
      if (!room) { frame.style.transform = ''; return; } /* on phones the panel fills the card */
      var k = Math.max(0.85, Math.min(1.05, (card - 2 * room) / panel));
      frame.style.transform = 'translateY(' + ((card - panel * k) / 2 - above * k).toFixed(2) + 'px) scale(' + k.toFixed(4) + ')';
    };
    /* where there is room it opens wide, with the times of the next weekday beside the month
       (in a narrower frame Calendly would leave out the month and show a long list) */
    var day = function () {
      if (cal.clientWidth < 1130) return '';
      var d = new Date();
      do d.setDate(d.getDate() + 1); while (d.getDay() % 6 === 0);
      var two = function (n) { return (n < 10 ? '0' : '') + n; }, month = d.getFullYear() + '-' + two(d.getMonth() + 1);
      return '&month=' + month + '&date=' + month + '-' + two(d.getDate());
    };
    window.addEventListener('message', function (e) {
      if (!frame || e.origin !== 'https://calendly.com' || e.source !== frame.contentWindow || !e.data) return;
      if (e.data.event === 'calendly.event_type_viewed') cal.classList.add('ready');
      if (e.data.event !== 'calendly.page_height') return;
      var h = parseInt(e.data.payload && e.data.payload.height, 10);
      if (h > 300 && h < 3000) { tall = h; high = Math.max(high, h); frame.style.height = high + 'px'; clearTimeout(settle); settle = setTimeout(fit, 200); }
    });
    var started = false, script = $('#calendly-widget');
    function initCalendly() {
      if (started) return;
      started = true;
      if (!window.Calendly || typeof window.Calendly.initInlineWidget !== 'function') {
        cal.classList.add('error');
        console.error('Calendly widget API did not initialize.');
        return;
      }
      window.Calendly.initInlineWidget({
        url: cal.getAttribute('data-url') + '?embed_domain=' + encodeURIComponent(location.host || 'www.dynasage.com') + '&hide_landing_page_details=1&hide_gdpr_banner=1' + day(),
        parentElement: cal,
        resize: true
      });
      frame = $('iframe', cal);
      if (!frame) {
        cal.classList.add('error');
        console.error('Calendly did not create its booking frame.');
        return;
      }
      frame.title = 'Book an appointment';
      frame.loading = 'eager';
    }
    if (window.Calendly && typeof window.Calendly.initInlineWidget === 'function') initCalendly();
    else if (script) {
      script.addEventListener('load', initCalendly, { once: true });
      script.addEventListener('error', function () {
        cal.classList.add('error');
        console.error('Calendly widget script failed to load.');
      }, { once: true });
    } else {
      cal.classList.add('error');
      console.error('Calendly widget script is missing.');
    }
    window.addEventListener('resize', function () {
      var w = cal.clientWidth, k = w >= 1130 ? 3 : w >= 900 ? 2 : 1;
      if (kind && k !== kind && frame) { frame.style.height = cal.style.height = frame.style.transform = ''; tall = high = 0; } /* another layout: it measures itself afresh */
      kind = k;
      fit();
    });
    kind = cal.clientWidth >= 1130 ? 3 : cal.clientWidth >= 900 ? 2 : 1;
  }

  /* newsletter: follow.it answers in a new tab. A double click on the title opens the owner's new message page. */
  var form = $('#news');
  if (form) form.addEventListener('submit', function () { $('#news-note').textContent = 'Please confirm your subscription in the new tab.'; });
  var owner = $('#news-title');
  if (owner) owner.addEventListener('dblclick', function () { window.open('https://follow.it/offered-feed/dynasage/new-message', '_blank', 'noopener'); });
})();
