// PureNetX — shared interactions
(function () {
  var nav = document.getElementById('nav');
  if (nav) {
    addEventListener('scroll', function () {
      nav.classList.toggle('scrolled', scrollY > 8);
    }, { passive: true });
  }

  var mBtn = document.getElementById('menuBtn');
  var mNav = document.getElementById('mobileNav');
  if (mBtn && mNav) {
    mBtn.addEventListener('click', function () { mNav.classList.toggle('open'); });
    mNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { mNav.classList.remove('open'); });
    });
  }

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });

  // Contact form → Formspree (AJAX) + success state
  var form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = 'Sending…';
      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      }).then(function (r) {
        if (r.ok) {
          form.style.display = 'none';
          var ok = document.getElementById('formSuccess');
          if (ok) ok.classList.add('show');
        } else {
          throw new Error('send failed');
        }
      }).catch(function () {
        btn.disabled = false;
        btn.textContent = 'Send Inquiry';
        alert('Something went wrong. Please email purenetx.ai@gmail.com directly.');
      });
    });
  }

  // Offline experience: if the network drops, show the PurenetX offline page
  if ('serviceWorker' in navigator) {
    addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }
  if (location.pathname !== '/offline') {
    var bar;
    addEventListener('offline', function () {
      if (bar) return;
      bar = document.createElement('a');
      bar.href = '/offline';
      bar.setAttribute('role', 'status');
      bar.innerHTML = '<span style="width:8px;height:8px;border-radius:50%;background:#DC2626;display:inline-block;margin-right:10px;vertical-align:middle"></span>You\'re offline. Play <b style="color:#F87171;margin:0 4px">Pixels or context?</b> while you wait →';
      bar.style.cssText = 'position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:2000;background:#0A0A0A;color:#fff;font:600 14px/1.4 Inter,-apple-system,sans-serif;padding:13px 20px;border-radius:12px;text-decoration:none;box-shadow:0 10px 30px rgba(0,0,0,.25);max-width:calc(100% - 32px);text-align:center';
      document.body.appendChild(bar);
    });
    addEventListener('online', function () {
      if (bar) { bar.remove(); bar = null; }
    });
  }

  // Message for developers in the browser console (once per page load)
  if (!window.__pxConsole) {
    window.__pxConsole = true;
    try {
      console.log(
        '%cPurenet%cX%c\n\nYou look under the hood. So do we.\nPurenetX is building on-device context intelligence.\nInterested in on-device ML? We\'ll be hiring our first ML engineer: purenetx.ai@gmail.com',
        'font:800 20px Inter,-apple-system,sans-serif;color:#0A0A0A',
        'font:800 20px Inter,-apple-system,sans-serif;color:#DC2626',
        'font:13px/1.6 Inter,-apple-system,sans-serif;color:#404040'
      );
    } catch (e) {}
  }

})();
