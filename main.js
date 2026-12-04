// Small progressive enhancements. The page works without JavaScript;
// nothing here sends data anywhere.
(function () {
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
      var done = function () { if (status) status.textContent = 'Code copied.'; };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, function () {
          if (status) status.textContent = 'Copy not available. Show the code above at the checkout.';
        });
      } else if (status) {
        status.textContent = 'Show the code above at the checkout.';
      }
    });
  }

  // Share (native share sheet on phones, copy link elsewhere)
  var shareBtn = document.querySelector('[data-share]');
  if (shareBtn) {
    shareBtn.addEventListener('click', function () {
      var data = { title: document.title, url: location.href.split('#')[0] };
      if (navigator.share) {
        navigator.share(data).catch(function () {});
      } else if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(data.url).then(function () {
          shareBtn.setAttribute('aria-label', 'Link copied');
          setTimeout(function () { shareBtn.setAttribute('aria-label', 'Share this page'); }, 2000);
        });
      }
    });
  }

  // Open the matching dropdown when a jump link points at it
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function () {
      var target = document.getElementById(link.getAttribute('href').slice(1));
      if (target && target.tagName === 'DETAILS') target.open = true;
    });
  });

  // Hide the sticky offer button once the offer section is visible
  var sticky = document.querySelector('[data-sticky]');
  var offer = document.getElementById('offer');
  if (sticky && offer && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      sticky.classList.toggle('is-hidden', entries[0].isIntersecting);
    }, { threshold: 0.15 }).observe(offer);
  }
})();
