/* Choice Tire & Automotive — scroll interactions */
document.addEventListener('DOMContentLoaded', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Mobile menu ---------- */
  const menuBtn = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const menuIconOpen = document.getElementById('icon-menu-open');
  const menuIconClose = document.getElementById('icon-menu-close');
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
      menuIconOpen.classList.toggle('hidden', isOpen);
      menuIconClose.classList.toggle('hidden', !isOpen);
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
        menuIconOpen.classList.remove('hidden');
        menuIconClose.classList.add('hidden');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- Nav shrink / solidify on scroll ---------- */
  const nav = document.getElementById('site-nav');
  if (nav) {
    const onScroll = () => {
      nav.classList.toggle('nav-scrolled', window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Year in footer ---------- */
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  /* ---------- Accordion (services list) ---------- */
  document.querySelectorAll('[data-accordion-trigger]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const panel = trigger.nextElementSibling;
      const isOpen = trigger.getAttribute('aria-expanded') === 'true';
      document.querySelectorAll('[data-accordion-trigger]').forEach((t) => {
        t.setAttribute('aria-expanded', 'false');
        t.nextElementSibling.style.maxHeight = null;
        t.classList.remove('accordion-open');
      });
      if (!isOpen) {
        trigger.setAttribute('aria-expanded', 'true');
        trigger.classList.add('accordion-open');
        panel.style.maxHeight = panel.scrollHeight + 'px';
      }
    });
  });

  /* ---------- Contact form -> delivered to the shop's inbox ----------
     Posts from the browser to Web3Forms, which emails the inquiry to the
     address the access key was created with. The key is public by design.
     Until a real key is pasted in, falls back to opening the visitor's
     email app so the form never silently fails. */
  const WEB3FORMS_KEY = '77f77a47-ee11-4f13-96ab-4519bd18d79e';
  const quoteForm = document.getElementById('quote-form');
  if (quoteForm) {
    const status = document.getElementById('qf-status');
    const submitBtn = document.getElementById('qf-submit');
    const submitLabel = document.getElementById('qf-submit-label');

    const showStatus = (ok, text) => {
      status.textContent = text;
      status.className = 'text-sm rounded-lg px-4 py-3 border ' + (ok
        ? 'bg-green-500/10 border-green-500/30 text-green-300'
        : 'bg-red-500/10 border-red-500/30 text-red-300');
    };

    quoteForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const val = (sel) => quoteForm.querySelector(sel)?.value.trim() || '';
      const name = val('#qf-name');
      const phone = val('#qf-phone');
      const email = val('#qf-email');
      const vehicle = val('#qf-vehicle');
      const message = val('#qf-message');
      const subject = `Website inquiry from ${name || 'a customer'}`;

      if (WEB3FORMS_KEY.startsWith('YOUR_')) {
        let body = `Name: ${name}\nPhone: ${phone}\n`;
        if (email) body += `Email: ${email}\n`;
        if (vehicle) body += `Vehicle: ${vehicle}\n`;
        body += `\n${message}`;
        window.location.href = `mailto:services@choicetire-auto.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        return;
      }

      if (quoteForm.querySelector('[name="botcheck"]')?.checked) return;

      submitBtn.disabled = true;
      submitLabel.textContent = 'Sending...';
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: WEB3FORMS_KEY,
            subject,
            from_name: 'Choice Tire Website',
            name,
            phone,
            vehicle,
            message,
            ...(email ? { email } : {}),
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) throw new Error(data.message || data.body?.message || 'Request failed');
        quoteForm.reset();
        showStatus(true, "Thanks! Your message was sent. We'll get back to you soon.");
      } catch (err) {
        showStatus(false, "Sorry, that didn't go through. Please call or text us at (336) 992-9002.");
      } finally {
        submitBtn.disabled = false;
        submitLabel.textContent = 'Send Message';
      }
    });
  }

  /* ---------- Scroll reveal animations ---------- */
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    if (reduceMotion) {
      gsap.set('.reveal, .reveal-scale, .reveal-left, .reveal-right', { opacity: 1, x: 0, y: 0, scale: 1 });
    } else {
      const groups = document.querySelectorAll('[data-stagger]');
      groups.forEach((group) => {
        const items = group.querySelectorAll('.reveal, .reveal-scale, .reveal-left, .reveal-right');
        gsap.to(items, {
          opacity: 1,
          y: 0,
          x: 0,
          scale: 1,
          duration: 0.7,
          ease: 'power3.out',
          stagger: 0.12,
          scrollTrigger: {
            trigger: group,
            start: 'top 82%',
            once: true,
          },
        });
      });

      const ungrouped = document.querySelectorAll(
        '.reveal:not([data-stagger] .reveal), .reveal-scale:not([data-stagger] .reveal-scale), .reveal-left:not([data-stagger] .reveal-left), .reveal-right:not([data-stagger] .reveal-right)'
      );
      ungrouped.forEach((el) => {
        gsap.to(el, {
          opacity: 1,
          y: 0,
          x: 0,
          scale: 1,
          duration: 0.7,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            once: true,
          },
        });
      });

      const heroImg = document.querySelector('[data-parallax]');
      if (heroImg) {
        gsap.to(heroImg, {
          yPercent: 12,
          ease: 'none',
          scrollTrigger: {
            trigger: heroImg,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    }
  } else {
    document.querySelectorAll('.reveal, .reveal-scale, .reveal-left, .reveal-right').forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
  }

  /* ---------- Safety net ---------- */
  window.addEventListener('load', () => {
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  });
  setTimeout(() => {
    document.querySelectorAll('.reveal, .reveal-scale, .reveal-left, .reveal-right').forEach((el) => {
      if (getComputedStyle(el).opacity !== '1') {
        el.style.opacity = '1';
        el.style.transform = 'none';
      }
    });
  }, 2500);
});

/* ---------- Holiday closing bubble (removes itself after Christmas Day) ---------- */
(() => {
  const ENDS = Date.parse('2026-12-26T00:00:00-05:00');
  if (Date.now() >= ENDS) return;
  try { if (sessionStorage.getItem('holiday-2026-closed')) return; } catch (e) {}

  const show = () => {
    const bubble = document.createElement('aside');
    bubble.className = 'holiday-bubble';
    bubble.setAttribute('role', 'status');
    bubble.innerHTML = `
      <button type="button" class="holiday-close" aria-label="Close holiday notice">&times;</button>
      <svg class="holiday-tree" viewBox="0 0 48 56" aria-hidden="true">
        <path fill="#ffd54a" d="M24 1l2.2 4.6 5 .7-3.6 3.5.9 5L24 12.4l-4.5 2.4.9-5-3.6-3.5 5-.7z"/>
        <path fill="#2e9e55" d="M24 10l12 15h-6l11 13h-8l10 11H5l10-11H7l11-13h-6z"/>
        <rect x="20" y="49" width="8" height="6" fill="#7a4a24"/>
        <circle cx="21" cy="26" r="2.4" fill="#e5383b"/><circle cx="29" cy="35" r="2.4" fill="#ffd54a"/><circle cx="17" cy="43" r="2.4" fill="#ffd54a"/><circle cx="31" cy="44" r="2.4" fill="#e5383b"/>
      </svg>
      <div>
        <p class="holiday-title">Merry Christmas!</p>
        <p class="holiday-text">We will be closed on <strong>Christmas Eve</strong> and <strong>Christmas Day</strong>.</p>
      </div>`;
    bubble.querySelector('.holiday-close').addEventListener('click', () => {
      bubble.remove();
      try { sessionStorage.setItem('holiday-2026-closed', '1'); } catch (e) {}
    });
    document.body.appendChild(bubble);
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show);
  else show();
})();
