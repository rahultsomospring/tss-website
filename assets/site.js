(function(){
  // Mobile menu
  var header = document.querySelector('.header');
  var btn = document.querySelector('.menu-btn');
  var menu = document.getElementById('mobile-nav');
  var openIcon = btn.querySelector('.icon-open');
  var closeIcon = btn.querySelector('.icon-close');
  function setMenu(open){
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('is-open', open);
    header.classList.toggle('is-menu', open);
    openIcon.hidden = open; closeIcon.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  }
  btn.addEventListener('click', function(){ setMenu(btn.getAttribute('aria-expanded') !== 'true'); });
  menu.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ setMenu(false); }); });
  window.addEventListener('resize', function(){ if (window.innerWidth > 1024) setMenu(false); });

  // Scroll progress bar
  var sprog = document.querySelector('.sprog i');
  if (sprog) {
    var progTick = false;
    function drawProg(){
      progTick = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var k = max > 0 ? Math.min(window.pageYOffset / max, 1) : 0;
      sprog.style.width = (k * 100).toFixed(2) + '%';
    }
    window.addEventListener('scroll', function(){
      if (!progTick) { progTick = true; requestAnimationFrame(drawProg); }
    }, { passive: true });
    window.addEventListener('resize', drawProg);
    drawProg();
  }

  // Stagger children of grids and lists so they cascade in
  var STAGGER = ['.tm__lead','.tm__crew','.tteams','.tpromise','.roles','.eng-grid','.incl','.rel-grid','.chips','.ccard-grid','.perk-grid','.svcard-grid','.offers','.factgrid','.prod-grid','.cinfo__list'];
  STAGGER.forEach(function(sel){
    document.querySelectorAll(sel).forEach(function(group){
      var kids = group.children;
      for (var i = 0; i < kids.length; i++) {
        if (!kids[i].classList.contains('reveal')) kids[i].classList.add('reveal-child');
        kids[i].style.setProperty('--rd', (Math.min(i, 11) * 0.07).toFixed(2) + 's');
      }
    });
  });

  // Reveal on scroll
  var items = document.querySelectorAll('.reveal, .reveal-child, .section-head');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    items.forEach(function(el){ io.observe(el); });
  } else {
    items.forEach(function(el){ el.classList.add('is-in'); });
  }

  // Mobile mega menu: accordion groups
  document.querySelectorAll('.mgroup__btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      var group = btn.parentElement, open = group.classList.contains('is-open');
      document.querySelectorAll('.mgroup').forEach(function(g){
        g.classList.remove('is-open');
        var b = g.querySelector('.mgroup__btn'); if (b) b.setAttribute('aria-expanded','false');
      });
      if (!open) { group.classList.add('is-open'); btn.setAttribute('aria-expanded','true'); }
    });
  });

  // Header on scroll
  function onScroll(){ header.classList.toggle('is-scrolled', window.scrollY > 24); }
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  // Hero video: respect reduced motion, pause when off screen
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var video = document.querySelector('.hero__video');
  if (video) {
    if (reduce) { video.removeAttribute('autoplay'); video.pause(); }
    else if ('IntersectionObserver' in window) {
      new IntersectionObserver(function(en){ en.forEach(function(e){ if (e.isIntersecting) { var p = video.play(); if (p && p.catch) p.catch(function(){}); } else { video.pause(); } }); }).observe(video);
    }
  }

  // Count-up numbers
  var counters = document.querySelectorAll('[data-count]');
  function runCount(el){
    var end = parseFloat(el.getAttribute('data-count')), dec = parseInt(el.getAttribute('data-decimals') || '0', 10), t0 = null, dur = 1600;
    function step(t){ if (!t0) t0 = t; var k = Math.min((t - t0) / dur, 1); var e = 1 - Math.pow(1 - k, 3); el.textContent = (end * e).toFixed(dec); if (k < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  if (!reduce && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function(en){ en.forEach(function(e){ if (e.isIntersecting) { runCount(e.target); co.unobserve(e.target); } }); }, { threshold: .6 });
    counters.forEach(function(el){ co.observe(el); });
  }

  // Services: stacking cards shrink and dim as the next one slides over
  var stackCards = Array.prototype.slice.call(document.querySelectorAll('.stack-card'));
  if (stackCards.length && !reduce) {
    var ticking = false;
    function updateStack(){
      ticking = false;
      var small = window.innerWidth <= 720;
      for (var i = 0; i < stackCards.length - 1; i++) {
        var card = stackCards[i];
        if (small) { card.style.transform = ''; card.style.setProperty('--dim', 0); continue; }
        card = stackCards[i], next = stackCards[i + 1];
        var r = card.getBoundingClientRect(), nr = next.getBoundingClientRect();
        var p = Math.min(Math.max(1 - (nr.top - r.top) / r.height, 0), 1);
        card.style.transform = 'scale(' + (1 - p * 0.06).toFixed(4) + ')';
        card.style.setProperty('--dim', (p * 0.28).toFixed(3));
      }
    }
    window.addEventListener('scroll', function(){ if (!ticking) { ticking = true; requestAnimationFrame(updateStack); } }, { passive: true });
    window.addEventListener('resize', updateStack);
    updateStack();
  }

  // Case studies: filter chips + cursor spotlight on the featured card
  var filterBtns = document.querySelectorAll('.cfilter__btn');
  var caseCards = document.querySelectorAll('.ccard');
  var featCase = document.querySelector('.feat-case');
  var emptyNote = document.querySelector('.cempty');
  if (filterBtns.length) {
    filterBtns.forEach(function(btn){
      btn.addEventListener('click', function(){
        var f = btn.getAttribute('data-filter');
        filterBtns.forEach(function(b){ b.classList.toggle('is-on', b === btn); b.setAttribute('aria-selected', b === btn ? 'true' : 'false'); });
        var shown = 0;
        caseCards.forEach(function(c){
          var on = f === 'all' || c.getAttribute('data-cat') === f;
          c.classList.toggle('is-hidden', !on);
          if (on) { shown++; c.style.animation = 'none'; void c.offsetWidth; c.style.animation = 'popIn .45s cubic-bezier(.2,.8,.2,1) both'; }
        });
        if (featCase) {
          var fon = f === 'all' || featCase.getAttribute('data-cat') === f;
          featCase.style.display = fon ? '' : 'none';
          if (fon) shown++;
        }
        if (emptyNote) emptyNote.hidden = shown > 0;
      });
    });
  }
  if (featCase && !reduce) {
    featCase.addEventListener('pointermove', function(e){
      var r = featCase.getBoundingClientRect();
      featCase.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      featCase.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  }

  // FAQ accordion (one open at a time, animated height)
  var fqs = document.querySelectorAll('.fq');
  fqs.forEach(function(item){
    var btn = item.querySelector('.fq__q');
    btn.addEventListener('click', function(){
      var open = item.classList.contains('is-open');
      fqs.forEach(function(other){ other.classList.remove('is-open'); other.querySelector('.fq__q').setAttribute('aria-expanded','false'); });
      if (!open) { item.classList.add('is-open'); btn.setAttribute('aria-expanded','true'); }
    });
  });

  // Case studies: filter chips + cursor spotlight on the featured card
  var filterBtns = document.querySelectorAll('.cfilter__btn');
  var caseCards = document.querySelectorAll('.ccard');
  var featCase = document.querySelector('.feat-case');
  var emptyNote = document.querySelector('.cempty');
  if (filterBtns.length) {
    filterBtns.forEach(function(btn){
      btn.addEventListener('click', function(){
        var f = btn.getAttribute('data-filter');
        filterBtns.forEach(function(b){ b.classList.toggle('is-on', b === btn); b.setAttribute('aria-selected', b === btn ? 'true' : 'false'); });
        var shown = 0;
        caseCards.forEach(function(c){
          var on = f === 'all' || c.getAttribute('data-cat') === f;
          c.classList.toggle('is-hidden', !on);
          if (on) { shown++; c.style.animation = 'none'; void c.offsetWidth; c.style.animation = 'popIn .45s cubic-bezier(.2,.8,.2,1) both'; }
        });
        if (featCase) {
          var fon = f === 'all' || featCase.getAttribute('data-cat') === f;
          featCase.style.display = fon ? '' : 'none';
          if (fon) shown++;
        }
        if (emptyNote) emptyNote.hidden = shown > 0;
      });
    });
  }
  if (featCase && !reduce) {
    featCase.addEventListener('pointermove', function(e){
      var r = featCase.getBoundingClientRect();
      featCase.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      featCase.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  }

  // Booking calendar (links every weekday to the scheduling page)
  var calGrid = document.getElementById('calGrid'), calTitle = document.getElementById('calTitle');
  if (calGrid) {
    var BOOK_URL = 'https://zcal.co/i/R4bZKgZv?embed=1&embedType=iframe', now = new Date(), view = new Date(now.getFullYear(), now.getMonth(), 1);
    var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    function drawCal(){
      var y = view.getFullYear(), m = view.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
      calTitle.textContent = MONTHS[m] + ' ' + y;
      var html = ['Mo','Tu','We','Th','Fr','Sa','Su'].map(function(d){ return '<span class="dow">' + d + '</span>'; }).join('');
      for (var i = 0; i < first; i++) html += '<span class="d"></span>';
      for (var d = 1; d <= days; d++) {
        var dt = new Date(y, m, d), wd = dt.getDay(), past = dt < new Date(now.getFullYear(), now.getMonth(), now.getDate());
        var isToday = dt.toDateString() === now.toDateString();
        if (wd === 0 || wd === 6 || past) html += '<span class="d">' + d + '</span>';
        else html += '<a class="' + (isToday ? 'today' : '') + '" href="' + BOOK_URL + '" target="_blank" rel="noopener" aria-label="Book ' + MONTHS[m] + ' ' + d + '">' + d + '</a>';
      }
      calGrid.innerHTML = html;
    }
    document.querySelectorAll('.calnav').forEach(function(b){ b.addEventListener('click', function(){ view.setMonth(view.getMonth() + parseInt(b.getAttribute('data-dir'), 10)); drawCal(); }); });
    drawCal();
  }

  // Video testimonials: set data-video="videos/client.mp4" on a .vcard to enable
  var modal = document.getElementById('vmodal');
  if (modal) {
    var mv = modal.querySelector('video');
    function closeModal(){ mv.pause(); mv.removeAttribute('src'); modal.hidden = true; document.body.style.overflow = ''; }
    document.querySelectorAll('.vcard').forEach(function(c){
      c.addEventListener('click', function(){ var src = c.getAttribute('data-video'); if (!src) return; mv.src = src; modal.hidden = false; document.body.style.overflow = 'hidden'; mv.play(); });
    });
    modal.querySelector('.vmodal__close').addEventListener('click', closeModal);
    modal.addEventListener('click', function(e){ if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !modal.hidden) closeModal(); });
  }

  // Team photos: drop a file into team/<slug>.jpg and it replaces the initials
  document.querySelectorAll('.tmc__ph img').forEach(function(img){
    function bad(){ img.style.display = 'none'; }
    if (img.complete && img.naturalWidth === 0) bad();
    img.addEventListener('error', bad);
  });

  // Year
  document.getElementById('year').textContent = new Date().getFullYear();
})();




document.querySelectorAll('[data-marquee]').forEach(function (track) {
    Array.from(track.children).forEach(function (card) {
      var clone = card.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });
  });

document.addEventListener('DOMContentLoaded', function () {
  const currentPage =
    window.location.pathname.split('/').pop() || 'index.html';
  document
    .querySelectorAll('.nav a[href], .mobile-nav a[href]')
    .forEach(function (link) {
      link.removeAttribute('aria-current');
      link.classList.remove('is-active');
    });
  document
    .querySelectorAll('.nav a[href], .mobile-nav a[href]')
    .forEach(function (link) {
      const href = link.getAttribute('href');
      if (
        !href ||
        href.startsWith('#') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        href.startsWith('http')
      ) {
        return;
      }
      const cleanHref = href.split('#')[0].split('?')[0];
      let linkPage = cleanHref.split('/').pop();
      if (!linkPage) {
        linkPage = 'index.html';
      }
      if (linkPage === currentPage) {
        link.setAttribute('aria-current', 'page');
        link.classList.add('is-active');
        const dropdown = link.closest('.nav__drop');
        if (dropdown) {
          const parentItem = dropdown.closest('.nav__item');
          if (parentItem) {
            const parentLink =
              parentItem.querySelector('.nav__parent');
            if (parentLink) {
              parentLink.classList.add('is-active');
              parentLink.setAttribute('aria-current', 'page');
            }
          }
        }
      }
    });
});



(function () {
  var row = document.getElementById('slabrow');
  if (!row) return;
  var staves = row.querySelectorAll('.stave');

  function open(target) {
    staves.forEach(function (s) {
      var on = s === target;
      s.classList.toggle('open', on);
      s.setAttribute('aria-expanded', on ? 'true' : 'false');
    });
  }

  staves.forEach(function (s) {
    s.addEventListener('click', function () { open(s); });
    s.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(s); }
    });
  });
})();




// Portfolio filter: home (link) + portfolio page (load more)
document.addEventListener("DOMContentLoaded", function () {
  const grid = document.querySelector(".ccard-grid");
  if (!grid) return;

  const BATCH = 6;

  const filters = document.querySelectorAll(".work-filter");
  const loadBtn = document.querySelector("#portfolio-show-more"); // exists only on portfolio page
  const moreWrap = document.querySelector(".portfolio-more");
  const ctaCard = grid.querySelector(".ccard--cta");
  const cards = Array.from(grid.querySelectorAll(".ccard:not(.ccard--cta)"));
  const loadMoreMode = !!loadBtn;

  // Stop CSS from hiding cards; only the `hidden` property is used from now on
  cards.forEach(function (c) { c.removeAttribute("data-hidden-project"); });

  let activeFilter = "all";
  let limit = BATCH;

  let emptyMessage = document.querySelector(".cempty");
  if (!emptyMessage) {
    emptyMessage = document.createElement("p");
    emptyMessage.className = "cempty";
    emptyMessage.textContent = "No projects in this category yet.";
    emptyMessage.hidden = true;
    grid.after(emptyMessage);
  }

  function render() {
    const isAll = activeFilter === "all";
    const matching = cards.filter(function (c) {
      return isAll || c.dataset.cat === activeFilter;
    });

    cards.forEach(function (card) {
      const index = matching.indexOf(card);
      const show = index !== -1 && index < limit;
      card.hidden = !show;
      if (show) card.classList.add("is-in"); // keeps .reveal cards visible
    });

    const allShown = limit >= matching.length;

    // CTA card: only on "All" (portfolio page: after everything is loaded)
    if (ctaCard) {
      ctaCard.hidden = !(isAll && (!loadMoreMode || allShown));
    }

    if (moreWrap) {
      if (loadMoreMode) {
        moreWrap.hidden = allShown;            // load more until nothing is left
      } else {
        moreWrap.hidden = matching.length <= BATCH; // home: link to portfolio page
      }
    }

    emptyMessage.hidden = matching.length !== 0;
  }

  filters.forEach(function (filter) {
    filter.addEventListener("click", function () {
      activeFilter = filter.dataset.filter;
      limit = BATCH; // reset to first 6 for every new filter

      filters.forEach(function (btn) {
        const active = btn === filter;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });

      render();
    });
  });

  if (loadBtn) {
    loadBtn.addEventListener("click", function (event) {
      event.preventDefault();
      const scrollPosition = window.scrollY;
      limit += BATCH;
      render();
      requestAnimationFrame(function () {
        window.scrollTo(0, scrollPosition);
      });
    });
  }

  render();
});