/* ==========================================================================
   Bot Traffic Shield – Documentation Scripts
   ========================================================================== */

(function () {
  'use strict';

  var header = document.querySelector('.site-header');
  var sidebar = document.querySelector('.sidebar');
  var backdrop = document.getElementById('sidebarBackdrop');
  var toggle = document.querySelector('.menu-toggle');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.sidebar a[href^="#"]'));
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.toc a[href^="#"]'));

  /* ---------- Mobile Navigation Drawer ---------- */
  function setNavOpen(open) {
    document.body.classList.toggle('nav-open', open);
    if (toggle) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    }
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      setNavOpen(!document.body.classList.contains('nav-open'));
    });
  }

  if (backdrop) {
    backdrop.addEventListener('click', function () {
      setNavOpen(false);
    });
  }

  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      setNavOpen(false);
    });
  });

  /* ---------- Sidebar Search ---------- */
  var searchBox = document.querySelector('.search-box');
  var searchInput = document.querySelector('.search');
  var searchClear = document.querySelector('.search-clear');
  var sectionText = {};

  navLinks.forEach(function (link) {
    var id = link.getAttribute('href').slice(1);
    var el = document.getElementById(id);
    var text = link.textContent;

    if (el) {
      var parts = [el.textContent];
      var level = /^H(\d)$/.test(el.tagName) ? Math.max(2, parseInt(el.tagName.slice(1), 10)) : 2;
      var node = el.nextElementSibling;

      while (node) {
        var match = /^H(\d)$/.exec(node.tagName);
        if (match && parseInt(match[1], 10) <= level) break;
        parts.push(node.textContent);
        node = node.nextElementSibling;
      }

      text += ' ' + parts.join(' ');
    }

    sectionText[id] = text.toLowerCase();
  });

  function filterNav() {
    if (!searchInput) return;

    var q = searchInput.value.trim().toLowerCase();
    var anyVisible = false;

    if (searchBox) {
      searchBox.classList.toggle('has-value', searchInput.value.length > 0);
    }

    document.querySelectorAll('.nav-group').forEach(function (group) {
      var shown = 0;

      group.querySelectorAll('li').forEach(function (li) {
        var a = li.querySelector('a');
        var id = a ? a.getAttribute('href').slice(1) : '';
        var hit = !q || (sectionText[id] || '').indexOf(q) !== -1;
        li.style.display = hit ? '' : 'none';
        if (hit) shown++;
      });

      group.style.display = shown ? '' : 'none';
      if (shown) anyVisible = true;
    });

    var empty = document.querySelector('.nav-empty');
    if (empty) {
      empty.style.display = anyVisible ? 'none' : 'block';
    }
  }

  if (searchInput) {
    searchInput.addEventListener('input', filterNav);

    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (searchInput.value) {
          searchInput.value = '';
          filterNav();
        } else {
          searchInput.blur();
        }
      }
    });

    if (searchClear) {
      searchClear.addEventListener('click', function () {
        searchInput.value = '';
        filterNav();
        searchInput.focus();
      });
    }

    document.addEventListener('keydown', function (e) {
      var activeTag = document.activeElement ? document.activeElement.tagName : '';
      var isTyping = /input|textarea|select/i.test(activeTag) || (document.activeElement && document.activeElement.isContentEditable);

      if ((e.key === '/' && !isTyping) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
      }
    });
  }

  /* ---------- Active Section Highlighting & Scroll UI ---------- */
  var allIds = navLinks.map(function (a) { return a.getAttribute('href').slice(1); })
    .concat(tocLinks.map(function (a) { return a.getAttribute('href').slice(1); }));

  var targets = allIds
    .filter(function (v, i) { return allIds.indexOf(v) === i; })
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean)
    .sort(function (a, b) {
      return (a.getBoundingClientRect().top + window.scrollY) - (b.getBoundingClientRect().top + window.scrollY);
    });

  var backToTop = document.querySelector('.back-to-top');

  function updateOnScroll() {
    var scrollY = window.scrollY;
    var y = scrollY + 120;

    if (header) {
      header.classList.toggle('scrolled', scrollY > 8);
    }

    if (backToTop) {
      backToTop.classList.toggle('visible', scrollY > 420);
    }

    var current = targets.length ? targets[0].id : null;
    var h2 = null;

    targets.forEach(function (el) {
      var top = el.getBoundingClientRect().top + scrollY;
      if (top <= y) {
        current = el.id;
        if (el.tagName === 'H2') {
          h2 = el.id;
        }
      }
    });

    // If user scrolled to the very bottom of the page, highlight the last heading
    if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 24 && targets.length) {
      current = targets[targets.length - 1].id;
      for (var i = targets.length - 1; i >= 0; i--) {
        if (targets[i].tagName === 'H2') {
          h2 = targets[i].id;
          break;
        }
      }
    }

    navLinks.forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });

    tocLinks.forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === '#' + h2);
    });

    var activeNav = sidebar && sidebar.querySelector('a.active');
    if (activeNav && sidebar.scrollHeight > sidebar.clientHeight) {
      var rect = activeNav.getBoundingClientRect();
      var sideRect = sidebar.getBoundingClientRect();
      if (rect.top < sideRect.top + 44 || rect.bottom > sideRect.bottom - 44) {
        sidebar.scrollTop += rect.top - sideRect.top - sideRect.height / 3;
      }
    }
  }

  var scrollTicking = false;
  window.addEventListener('scroll', function () {
    if (!scrollTicking) {
      window.requestAnimationFrame(function () {
        updateOnScroll();
        scrollTicking = false;
      });
      scrollTicking = true;
    }
  }, { passive: true });
  updateOnScroll();

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- Copy Code Buttons ---------- */
  function copyText(text, onSuccess) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(onSuccess, function () {});
      return;
    }

    var textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      onSuccess();
    } catch (err) {
      // Ignore copy errors in restricted contexts
    }
    document.body.removeChild(textarea);
  }

  document.querySelectorAll('pre').forEach(function (pre) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.setAttribute('aria-label', 'Copy code snippet');
    btn.textContent = 'Copy';

    btn.addEventListener('click', function () {
      var codeEl = pre.querySelector('code');
      var text = codeEl ? codeEl.innerText : pre.innerText;

      copyText(text, function () {
        btn.textContent = 'Copied';
        btn.classList.add('copied');
        setTimeout(function () {
          btn.textContent = 'Copy';
          btn.classList.remove('copied');
        }, 1600);
      });
    });

    pre.appendChild(btn);
  });

  /* ---------- Section Heading Anchor Links ---------- */
  document.querySelectorAll('.article h2[id]').forEach(function (heading) {
    var anchor = document.createElement('a');
    anchor.className = 'heading-anchor';
    anchor.href = '#' + heading.id;
    anchor.setAttribute('aria-label', 'Link to ' + heading.textContent.trim());
    anchor.textContent = '#';
    heading.appendChild(anchor);
  });

  /* ---------- Screenshot Lightbox ---------- */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightboxImg');
  var lightboxCaption = document.getElementById('lightboxCaption');
  var lightboxClose = document.getElementById('lightboxClose');

  function openLightbox(img) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt || '';

    var fig = img.closest('figure');
    var cap = fig ? fig.querySelector('figcaption') : null;
    lightboxCaption.textContent = cap ? cap.textContent : (img.alt || '');

    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.article figure img').forEach(function (img) {
    img.addEventListener('click', function () {
      openLightbox(img);
    });
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });
  }

  /* ---------- Global Escape Handler ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (lightbox && lightbox.classList.contains('open')) {
        closeLightbox();
      } else if (document.body.classList.contains('nav-open')) {
        setNavOpen(false);
      }
    }
  });
})();
