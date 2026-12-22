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

  // Formulare: Versand über FormSubmit (AJAX, mit Dateien) an info@forcotech.com.
  // Klappt der Versand nicht, öffnet sich als Ersatz das E-Mail-Programm mit den Angaben.
  var FT = {
    de: { sending: 'Wird gesendet …', ok: 'Vielen Dank – Ihre Anfrage ist bei uns eingegangen. Wir melden uns in der Regel innerhalb von zwei Werktagen.', big: 'Die Dateien sind zusammen zu groß (max. 10 MB). Bitte kleinere Dateien wählen oder sie nach dem Absenden per E-Mail an info@forcotech.com schicken.', fail: 'Der automatische Versand hat nicht geklappt – Ihr E-Mail-Programm wird geöffnet.' },
    en: { sending: 'Sending …', ok: 'Thank you – we have received your enquiry. We usually reply within two working days.', big: 'The files are too large together (max. 10 MB). Please choose smaller files or send them by e-mail to info@forcotech.com after submitting.', fail: 'Automatic sending did not work – your e-mail program will open.' },
    fr: { sending: 'Envoi en cours …', ok: 'Merci – nous avons bien reçu votre demande. Nous répondons en général sous deux jours ouvrés.', big: 'Les fichiers sont trop volumineux ensemble (max. 10 Mo). Choisissez des fichiers plus petits ou envoyez-les par e-mail à info@forcotech.com après l’envoi.', fail: 'L’envoi automatique n’a pas fonctionné – votre messagerie va s’ouvrir.' },
    it: { sending: 'Invio in corso …', ok: 'Grazie – abbiamo ricevuto la vostra richiesta. Di solito rispondiamo entro due giorni lavorativi.', big: 'I file insieme sono troppo grandi (max. 10 MB). Scegliete file più piccoli o inviateli per e-mail a info@forcotech.com dopo l’invio.', fail: 'L’invio automatico non è riuscito – si apre il vostro programma di posta.' },
    es: { sending: 'Enviando …', ok: 'Gracias: hemos recibido su consulta. Normalmente respondemos en dos días laborables.', big: 'Los archivos juntos son demasiado grandes (máx. 10 MB). Elija archivos más pequeños o envíelos por correo a info@forcotech.com después de enviar.', fail: 'El envío automático no ha funcionado: se abrirá su programa de correo.' }
  };
  var FL = FT[(document.documentElement.lang || 'de').slice(0, 2)] || FT.de;
  function mailFallback(form) {
    var lines = [];
    form.querySelectorAll('input,select,textarea').forEach(function (el) {
      if (el.type === 'file' || el.type === 'checkbox' || el.type === 'submit' || el.type === 'hidden' || el.name === '_honey' || !el.value) return;
      var lab = form.querySelector('label[for="' + el.id + '"]');
      lines.push((lab ? lab.textContent.trim() : el.name) + ': ' + el.value);
    });
    var hasFiles = form.querySelector('input[type=file]');
    if (hasFiles && hasFiles.files && hasFiles.files.length) lines.push('', form.getAttribute('data-files-note') || '');
    var subject = form.getAttribute('data-subject') || 'Anfrage';
    window.location.href = 'mailto:' + form.getAttribute('data-mailto') +
      '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
  }
  document.querySelectorAll('form[data-mailto]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var st = form.querySelector('.form-status'), btn = form.querySelector('button[type=submit]');
      var action = form.getAttribute('action') || '';
      if (!action || action.indexOf('formsubmit.co/') === -1 || !window.fetch || !window.FormData) {
        mailFallback(form); if (st) st.textContent = form.getAttribute('data-sent') || ''; return;
      }
      var hp = form.querySelector('[name=_honey]');
      if (hp && hp.value) return;
      var fd = new FormData(), size = 0;
      form.querySelectorAll('input,select,textarea').forEach(function (el) {
        if (el.type === 'checkbox' || el.type === 'submit' || el.name === '_honey' || !el.name) return;
        if (el.type === 'file') {
          Array.prototype.forEach.call(el.files || [], function (f, i) { size += f.size; fd.append(i ? 'attachment_' + (i + 1) : 'attachment', f, f.name); });
          return;
        }
        if (!el.value) return;
        var lab = el.type === 'hidden' ? null : form.querySelector('label[for="' + el.id + '"]');
        fd.append(lab ? lab.textContent.trim() : el.name, el.value);
      });
      var mail = form.querySelector('input[type=email]');
      if (mail && mail.value) fd.append('_replyto', mail.value);
      fd.append('Website', location.hostname + location.pathname);
      if (size > 10 * 1024 * 1024) { if (st) st.textContent = FL.big; return; }
      var label = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = FL.sending; }
      if (st) st.textContent = '';
      fetch(action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), { method: 'POST', headers: { Accept: 'application/json' }, body: fd })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (j) {
            if (!r.ok || j.success === false || j.success === 'false') throw new Error(j.message || r.status);
            form.reset();
            if (st) st.textContent = FL.ok;
          });
        })
        .catch(function () { if (st) st.textContent = FL.fail; mailFallback(form); })
        .then(function () { if (btn) { btn.disabled = false; btn.textContent = label; } });
    });
  });
})();

/* KI-Assistent (Bereiche Technik und Projektberatung, Text und Sprache über ElevenLabs).
   Lädt /assets/ki-assistent/ki-assistent.js; die ElevenLabs-Bibliothek wird erst beim ersten Gespräch nachgeladen. */
(function () {
  if (document.querySelector('script[data-ki-assistent]')) return;
  var s = document.createElement('script');
  s.type = 'module';
  s.src = '/assets/ki-assistent/ki-assistent.js';
  s.setAttribute('data-ki-assistent', '');
  s.setAttribute('data-agent-id', 'agent_2201macyjpycepjtvwxzcmw0hm0h');
  s.setAttribute('data-voice-beratung', 'QT6va3HQK8j63EC2r9cw');
  s.setAttribute('data-site', 'silent-mode.com');
  s.setAttribute('data-accent', '#C1121F');
  document.body.appendChild(s);
})();
