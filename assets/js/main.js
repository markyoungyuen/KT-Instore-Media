// Small progressive enhancements. The page works without JavaScript;
// nothing here sends data anywhere.
(function () {
  // Messages follow the page language (<html lang>)
  var lang = document.documentElement.lang;
  var words = {
    th: {
      copied: 'คัดลอกโค้ดแล้ว',
      noCopy: 'คัดลอกไม่ได้ กรุณาแสดงโค้ดด้านบนที่จุดชำระเงิน',
      showCode: 'แสดงโค้ดด้านบนที่จุดชำระเงิน',
      linkCopied: 'คัดลอกลิงก์แล้ว',
      noLink: 'คัดลอกลิงก์ไม่ได้'
    },
    'zh-Hans': {
      copied: '优惠码已复制。',
      noCopy: '无法复制，请在收银台出示上方优惠码。',
      showCode: '请在收银台出示上方优惠码。',
      linkCopied: '链接已复制',
      noLink: '无法复制链接'
    },
    en: {
      copied: 'Code copied.',
      noCopy: 'Copy not available. Show the code above at the checkout.',
      showCode: 'Show the code above at the checkout.',
      linkCopied: 'Link copied',
      noLink: 'Could not copy the link'
    }
  };
  var msg = words[lang] || words.en;
  // Switching language keeps the shopper at the same section
  document.querySelectorAll('[data-lang]').forEach(function (link) {
    link.addEventListener('click', function () { link.hash = location.hash; });
  });
  // The language menu opens without JS; this closes it on an outside tap or Escape
  var langMenu = document.querySelector('[data-lang-menu]');
  if (langMenu) {
    document.addEventListener('click', function (e) {
      if (!langMenu.contains(e.target)) langMenu.open = false;
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && langMenu.open) {
        langMenu.open = false;
        langMenu.querySelector('summary').focus();
      }
    });
  }

  // Reveal coupon
  var reveal = document.querySelector('[data-reveal]');
  var coupon = document.getElementById('coupon');
  if (reveal && coupon) {
    // Without JS the coupon is simply shown; with JS it sits behind a button.
    coupon.hidden = true;
    reveal.hidden = false;
    reveal.addEventListener('click', function () {
      coupon.hidden = false;
      reveal.setAttribute('aria-expanded', 'true');
      reveal.hidden = true;
      var code = document.getElementById('coupon-code');
      if (code) { code.setAttribute('tabindex', '-1'); code.focus(); }
    });
  }
  // Copy coupon code
  var copyBtn = document.querySelector('[data-copy]');
  var status = document.querySelector('[data-copy-status]');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var text = copyBtn.getAttribute('data-copy');
      var done = function () { if (status) status.textContent = msg.copied; };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () {
          if (status) status.textContent = msg.noCopy;
        });
      } else if (status) {
        status.textContent = msg.showCode;
      }
    });
  }

  // Share (native share sheet on phones, copy link elsewhere).
  // The button stays hidden unless one of the two actually works.
  var shareBtn = document.querySelector('[data-share]');
  var toast = document.querySelector('[data-toast]');
  var canCopy = !!(navigator.clipboard && window.isSecureContext);
  function say(message) {
    if (!toast) return;
    toast.textContent = message;
    setTimeout(function () { toast.textContent = ''; }, 2500);
  }
  if (shareBtn && (navigator.share || canCopy)) {
    shareBtn.hidden = false;
    shareBtn.addEventListener('click', function () {
      var data = { title: document.title, url: location.href.split('#')[0] };
      if (navigator.share) {
        navigator.share(data).catch(function () {});
      } else {
        navigator.clipboard.writeText(data.url).then(
          function () { say(msg.linkCopied); },
          function () { say(msg.noLink); });
      }
    });
  }

  // Open the matching dropdown for jump taps and direct links (#how-to)
  function openTarget(hash) {
    var target = hash.length > 1 && document.getElementById(hash.slice(1));
    if (target && target.tagName === 'DETAILS') {
      target.open = true;
      return target;
    }
  }
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function () { openTarget(link.getAttribute('href')); });
  });
  function openFromAddress() {
    var target = openTarget(location.hash);
    if (target) target.scrollIntoView();
  }
  window.addEventListener('hashchange', openFromAddress);
  openFromAddress();

  // Hide the pinned button while the top button or the offer is on screen
  var sticky = document.querySelector('[data-sticky]');
  var watched = [document.querySelector('.hero .btn'), document.getElementById('offer')].filter(Boolean);
  if (sticky && watched.length && 'IntersectionObserver' in window) {
    var onScreen = new Set();
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && e.intersectionRatio >= 0.15) onScreen.add(e.target);
        else onScreen.delete(e.target);
      });
      sticky.classList.toggle('is-hidden', onScreen.size > 0);
    }, { threshold: [0, 0.15] });
    watched.forEach(function (el) { observer.observe(el); });
  }

  // Highlight the jump link for the part of the page being read
  if ('IntersectionObserver' in window) {
    var jumps = {};
    document.querySelectorAll('.jump a').forEach(function (a) { jumps[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        Object.keys(jumps).forEach(function (id) { jumps[id].removeAttribute('aria-current'); });
        var link = jumps[e.target.id];
        if (!link) return;
        link.setAttribute('aria-current', 'true');
        var bar = link.parentNode;
        bar.scrollLeft = link.offsetLeft - (bar.clientWidth - link.offsetWidth) / 2;
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { spy.observe(s); });

    // Gentle fade-up as blocks arrive. Content is only hidden once JS is running.
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var rise = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('is-in'); rise.unobserve(e.target); }
        });
      }, { threshold: 0.08 });
      document.querySelectorAll('.accordion > details, .linkcard, .offer__card, .channels li').forEach(function (el) {
        if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add('rise'); rise.observe(el); }
      });
    }
  }

  // Review carousel: swiping works without this; it adds arrows and a counter
  var carousel = document.querySelector('[data-carousel]');
  if (carousel) {
    var track = carousel.querySelector('.carousel__track');
    var slides = track.children;
    var nav = carousel.querySelector('.carousel__nav');
    var prev = nav.querySelector('[data-prev]');
    var next = nav.querySelector('[data-next]');
    var count = nav.querySelector('.carousel__count');
    var current = function () {
      var best = 0;
      for (var i = 1; i < slides.length; i++) {
        var d = Math.abs(slides[i].offsetLeft - track.scrollLeft);
        if (d < Math.abs(slides[best].offsetLeft - track.scrollLeft)) best = i;
      }
      // At the far end the last slide counts, even if it cannot reach the left edge
      if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 2) best = slides.length - 1;
      return best;
    };
    var update = function () {
      var i = current();
      var text = (i + 1) + ' / ' + slides.length;
      if (count.textContent !== text) count.textContent = text;
      prev.disabled = i === 0;
      next.disabled = i === slides.length - 1;
    };
    var go = function (step) {
      var i = Math.max(0, Math.min(slides.length - 1, current() + step));
      track.scrollTo({ left: slides[i].offsetLeft });
    };
    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    nav.hidden = false;
    update();
  }
})();
