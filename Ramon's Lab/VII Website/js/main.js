// ===== LANGUAGE SWITCHING =====
var currentLang = localStorage.getItem('lang') || 'en';

function getVal(obj, path) {
  var keys = path.split('.');
  var val = obj;
  for (var i = 0; i < keys.length; i++) {
    if (val == null) return undefined;
    val = val[keys[i]];
  }
  return val;
}

function applyLang(lang) {
  var t = translations[lang];
  if (!t) return;

  // Simple text content
  var textEls = document.querySelectorAll('[data-i18n]');
  for (var i = 0; i < textEls.length; i++) {
    var el = textEls[i];
    var key = el.getAttribute('data-i18n');
    var val = getVal(t, key);
    if (val !== undefined) el.textContent = val;
  }

  // Inner HTML (elements with nested tags like hero title)
  var htmlEls = document.querySelectorAll('[data-i18n-html]');
  for (var i = 0; i < htmlEls.length; i++) {
    var el = htmlEls[i];
    var key = el.getAttribute('data-i18n-html');
    var val = getVal(t, key);
    if (val !== undefined) el.innerHTML = val;
  }

  // Placeholder attributes
  var phEls = document.querySelectorAll('[data-i18n-placeholder]');
  for (var i = 0; i < phEls.length; i++) {
    var el = phEls[i];
    var key = el.getAttribute('data-i18n-placeholder');
    var val = getVal(t, key);
    if (val !== undefined) el.placeholder = val;
  }

  // aria-label attributes
  var ariaEls = document.querySelectorAll('[data-i18n-aria]');
  for (var i = 0; i < ariaEls.length; i++) {
    var el = ariaEls[i];
    var key = el.getAttribute('data-i18n-aria');
    var val = getVal(t, key);
    if (val !== undefined) el.setAttribute('aria-label', val);
  }

  // data-suffix for counter spans
  var suffixEls = document.querySelectorAll('[data-i18n-suffix]');
  for (var i = 0; i < suffixEls.length; i++) {
    var el = suffixEls[i];
    var key = el.getAttribute('data-i18n-suffix');
    var val = getVal(t, key);
    if (val !== undefined) el.setAttribute('data-suffix', val);
  }

  // Marquee text spans
  var marqueeEls = document.querySelectorAll('[data-i18n-marquee]');
  for (var i = 0; i < marqueeEls.length; i++) {
    var el = marqueeEls[i];
    var idx = parseInt(el.getAttribute('data-i18n-marquee'), 10);
    if (t.marquee && t.marquee[idx] !== undefined) {
      el.textContent = ' ' + t.marquee[idx];
    }
  }

  // Update html lang attribute
  document.documentElement.lang = lang;

  // Toggle button label
  var btn = document.getElementById('langToggle');
  if (btn) btn.textContent = lang === 'en' ? 'ES' : 'EN';

  currentLang = lang;
  localStorage.setItem('lang', lang);
}

document.getElementById('langToggle').addEventListener('click', function() {
  applyLang(currentLang === 'en' ? 'es' : 'en');
});

applyLang(currentLang);


// ===== NAVBAR SCROLL EFFECT =====
var navbar = document.querySelector('.navbar');
window.addEventListener('scroll', function() {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

// ===== MOBILE MENU =====
var hamburger = document.getElementById('hamburger');
var mobileMenu = document.getElementById('mobileMenu');
var mobileClose = document.getElementById('mobileClose');

hamburger.addEventListener('click', function() { mobileMenu.classList.add('open'); });
mobileClose.addEventListener('click', function() { mobileMenu.classList.remove('open'); });
mobileMenu.querySelectorAll('a').forEach(function(a) {
  a.addEventListener('click', function() { mobileMenu.classList.remove('open'); });
});

// ===== SCROLL ANIMATIONS =====
var observer = new IntersectionObserver(function(entries) {
  entries.forEach(function(e) {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('[data-animate]').forEach(function(el) { observer.observe(el); });

// ===== COUNTER ANIMATION =====
function animateCounter(el) {
  var target = parseInt(el.getAttribute('data-target'), 10);
  var suffix = el.getAttribute('data-suffix') || '';
  var prefix = el.getAttribute('data-prefix') || '';
  var duration = 1800;
  var start = performance.now();

  function update(now) {
    var elapsed = now - start;
    var progress = Math.min(elapsed / duration, 1);
    var ease = 1 - Math.pow(1 - progress, 3);
    var value = Math.round(ease * target);
    el.textContent = prefix + value.toLocaleString() + suffix;
    if (progress < 1) requestAnimationFrame(update);
  }

  requestAnimationFrame(update);
}

var counterObserver = new IntersectionObserver(function(entries) {
  entries.forEach(function(e) {
    if (e.isIntersecting) {
      animateCounter(e.target);
      counterObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('[data-target]').forEach(function(el) { counterObserver.observe(el); });

// ===== FORM SUBMIT =====
var form = document.getElementById('contactForm');
if (form) {
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    var btn = document.getElementById('submitBtn');
    var t = translations[currentLang];

    btn.textContent = getVal(t, 'contact.sending');
    btn.disabled = true;

    var formData = new FormData(form);

    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      body: formData
    })
    .then(function(res) { return res.json(); })
    .then(function(data) {
      if (data.success) {
        btn.textContent = getVal(t, 'contact.sent');
        btn.style.background = '#10B981';
        form.reset();
        setTimeout(function() {
          btn.textContent = getVal(t, 'contact.submit');
          btn.style.background = '';
          btn.disabled = false;
        }, 3000);
      } else {
        btn.textContent = 'Error — try again';
        btn.style.background = '#EF4444';
        btn.disabled = false;
      }
    })
    .catch(function() {
      btn.textContent = 'Error — try again';
      btn.style.background = '#EF4444';
      btn.disabled = false;
    });
  });
}
