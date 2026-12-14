/* Bot Traffic Shield documentation: sidebar search, active section, mobile menu, copy buttons. */
(function () {
  'use strict';

  var sidebar = document.querySelector('.sidebar');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.sidebar a[href^="#"]'));
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll('.toc a[href^="#"]'));

  /* Mobile menu */
  var toggle = document.querySelector('.menu-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = document.body.classList.toggle('nav-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }
  navLinks.forEach(function (a) {
    a.addEventListener('click', function () { document.body.classList.remove('nav-open'); });
  });

  /* Sidebar search: filters the menu by title and by the text of each section */
  var search = document.querySelector('.search');
  var sectionText = {};
  navLinks.forEach(function (a) {
    var id = a.getAttribute('href').slice(1);
    var el = document.getElementById(id);
    var text = a.textContent;
    if (el) {
      var node = el, parts = [el.textContent];
      // Collect text until the next heading of the same or higher level.
      var level = /^H(\d)$/.test(el.tagName) ? Math.max(2, parseInt(el.tagName.slice(1), 10)) : 2;
      node = el.nextElementSibling;
      while (node) {
        var m = /^H(\d)$/.exec(node.tagName);
        if (m && parseInt(m[1], 10) <= level) break;
        parts.push(node.textContent);
        node = node.nextElementSibling;
      }
      text += ' ' + parts.join(' ');
    }
    sectionText[id] = text.toLowerCase();
  });
  if (search) {
    search.addEventListener('input', function () {
      var q = search.value.trim().toLowerCase();
      var any = false;
      document.querySelectorAll('.nav-group').forEach(function (group) {
        var shown = 0;
        group.querySelectorAll('li').forEach(function (li) {
          var a = li.querySelector('a');
          var id = a.getAttribute('href').slice(1);
          var hit = !q || (sectionText[id] || '').indexOf(q) !== -1;
          li.style.display = hit ? '' : 'none';
          if (hit) shown++;
        });
        group.style.display = shown ? '' : 'none';
        if (shown) any = true;
      });
      var empty = document.querySelector('.nav-empty');
      if (empty) empty.style.display = any ? 'none' : 'block';
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === '/' && document.activeElement !== search && !/input|textarea/i.test(document.activeElement.tagName)) {
        e.preventDefault();
        search.focus();
      }
    });
  }

  /* Highlight the section being read */
  var ids = navLinks.map(function (a) { return a.getAttribute('href').slice(1); })
    .concat(tocLinks.map(function (a) { return a.getAttribute('href').slice(1); }));
  var targets = ids.filter(function (v, i) { return ids.indexOf(v) === i; })
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean)
    .sort(function (a, b) { return a.getBoundingClientRect().top - b.getBoundingClientRect().top; });

  function setActive() {
    var y = window.scrollY + 110;
    var current = null;
    targets.forEach(function (t) { if (t.offsetTop <= y) current = t.id; });
    navLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + current); });
    // On-this-page list follows the nearest h2.
    var h2 = null;
    targets.forEach(function (t) { if (t.tagName === 'H2' && t.offsetTop <= y) h2 = t.id; });
    tocLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + h2); });
    var act = sidebar && sidebar.querySelector('a.active');
    if (act && sidebar.scrollHeight > sidebar.clientHeight) {
      var r = act.getBoundingClientRect(), s = sidebar.getBoundingClientRect();
      if (r.top < s.top + 40 || r.bottom > s.bottom - 40) sidebar.scrollTop += r.top - s.top - s.height / 3;
    }
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(function () { setActive(); ticking = false; }); ticking = true; }
  });
  setActive();

  /* Copy buttons on code blocks */
  document.querySelectorAll('pre').forEach(function (pre) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.textContent = 'Copy';
    btn.addEventListener('click', function () {
      var text = pre.querySelector('code') ? pre.querySelector('code').innerText : pre.innerText;
      var done = function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = 'Copy'; }, 1500); };
      if (navigator.clipboard) { navigator.clipboard.writeText(text).then(done, function () {}); }
    });
    pre.appendChild(btn);
  });
})();
