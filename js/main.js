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

  /* ---------- Contact form -> pre-filled email ----------
     No backend on this site, so the form assembles the message and
     hands it to the visitor's email app addressed to the shop. */
  const quoteForm = document.getElementById('quote-form');
  if (quoteForm) {
    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = quoteForm.querySelector('#qf-name')?.value.trim() || '';
      const phone = quoteForm.querySelector('#qf-phone')?.value.trim() || '';
      const vehicle = quoteForm.querySelector('#qf-vehicle')?.value.trim() || '';
      const message = quoteForm.querySelector('#qf-message')?.value.trim() || '';

      const subject = `Website inquiry from ${name || 'a customer'}`;
      let body = `Name: ${name}\nPhone: ${phone}\n`;
      if (vehicle) body += `Vehicle: ${vehicle}\n`;
      body += `\n${message}`;

      const mailUrl = `mailto:kernersvilletire@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailUrl;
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
