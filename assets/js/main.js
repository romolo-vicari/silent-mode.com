/* Silent Mode – kleine Helfer, keine externen Abhängigkeiten */
(function () {
  // Mobile-Menü
  var t = document.querySelector('.menu-toggle');
  var nav = document.getElementById('nav');
  if (t && nav) {
    t.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      t.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Lösungs-Auswahl (Tabs)
  document.querySelectorAll('[data-selector]').forEach(function (root) {
    var btns = root.querySelectorAll('[role="tab"]');
    function show(btn) {
      btns.forEach(function (b) {
        var on = b === btn;
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.tabIndex = on ? 0 : -1;
        var p = document.getElementById(b.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { show(b); });
      b.addEventListener('keydown', function (e) {
        var k = e.key, n = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') n = btns[(i + 1) % btns.length];
        if (k === 'ArrowLeft' || k === 'ArrowUp') n = btns[(i - 1 + btns.length) % btns.length];
        if (n) { e.preventDefault(); show(n); n.focus(); }
      });
    });
  });

  // Projekt-Filter
  document.querySelectorAll('[data-filters]').forEach(function (bar) {
    var grid = document.getElementById(bar.getAttribute('data-filters'));
    if (!grid) return;
    bar.querySelectorAll('.filter').forEach(function (f) {
      f.addEventListener('click', function () {
        var cat = f.getAttribute('data-cat');
        bar.querySelectorAll('.filter').forEach(function (o) { o.setAttribute('aria-pressed', o === f ? 'true' : 'false'); });
        grid.querySelectorAll('[data-cat]').forEach(function (c) {
          c.hidden = !(cat === 'all' || c.getAttribute('data-cat').split(' ').indexOf(cat) > -1);
        });
      });
    });
  });

  // Formulare: ohne konfigurierten Endpunkt als E-Mail öffnen
  document.querySelectorAll('form[data-mailto]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      var action = form.getAttribute('action') || '';
      if (action && action.indexOf('[') === -1) return; // echter Endpunkt vorhanden
      e.preventDefault();
      if (!form.reportValidity()) return;
      var lines = [];
      form.querySelectorAll('input,select,textarea').forEach(function (el) {
        if (el.type === 'file' || el.type === 'checkbox' || el.type === 'submit' || !el.value) return;
        var lab = form.querySelector('label[for="' + el.id + '"]');
        lines.push((lab ? lab.textContent.trim() : el.name) + ': ' + el.value);
      });
      var hasFiles = form.querySelector('input[type=file]');
      if (hasFiles && hasFiles.files && hasFiles.files.length) lines.push('', form.getAttribute('data-files-note') || '');
      var subject = form.getAttribute('data-subject') || 'Anfrage';
      window.location.href = 'mailto:' + form.getAttribute('data-mailto') +
        '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
      var st = form.querySelector('.form-status');
      if (st) st.textContent = form.getAttribute('data-sent') || '';
    });
  });
})();
