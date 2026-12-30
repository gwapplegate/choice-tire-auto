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

  /* ---------- "Ask a Question" drop-down box ---------- */
  const askToggles = document.querySelectorAll('[data-ask-toggle]');
  if (askToggles.length) {
    const box = document.createElement('div');
    box.className = 'ask-box';
    box.hidden = true;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-labelledby', 'ask-title');
    const field = 'w-full bg-ink-900 border border-ink-border rounded-lg px-3 py-2.5 text-sm text-white placeholder:text-steel-500 focus:outline-none focus:border-orange-500';
    box.innerHTML = `
      <div class="flex items-center justify-between mb-1">
        <h2 id="ask-title" class="font-heading text-lg">Ask a Question</h2>
        <button type="button" class="ask-close text-2xl leading-none text-steel-300 hover:text-white px-1" aria-label="Close">&times;</button>
      </div>
      <p class="text-steel-400 text-xs mb-4">Drop us a note and we'll get back to you.</p>
      <form class="space-y-3">
        <input type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" style="display:none" aria-hidden="true">
        <input name="name" required autocomplete="name" aria-label="Your name" placeholder="Your name" class="${field}">
        <input name="contact" required aria-label="Phone or email" placeholder="Phone or email" class="${field}">
        <textarea name="message" required rows="3" aria-label="Your question" placeholder="Your question" class="${field} resize-none"></textarea>
        <p class="ask-status text-sm" role="status" aria-live="polite"></p>
        <button type="submit" class="btn btn-primary w-full disabled:opacity-60">Send</button>
      </form>
      <p class="text-steel-500 text-[11px] text-center mt-3"><a href="privacy.html" class="hover:text-orange-400">Privacy Policy</a></p>`;
    document.body.appendChild(box);

    const form = box.querySelector('form');
    const note = box.querySelector('.ask-status');
    const send = form.querySelector('[type="submit"]');
    const setOpen = (open) => {
      box.hidden = !open;
      askToggles.forEach((t) => t.setAttribute('aria-expanded', String(open)));
      if (open) { note.textContent = ''; form.querySelector('[name="name"]').focus(); }
    };
    askToggles.forEach((t) => t.addEventListener('click', () => {
      const open = box.hidden;
      if (mobileMenu?.classList.contains('open')) menuBtn.click();
      setOpen(open);
    }));
    box.querySelector('.ask-close').addEventListener('click', () => setOpen(false));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !box.hidden) setOpen(false); });
    document.addEventListener('click', (e) => {
      if (!box.hidden && !box.contains(e.target) && !e.target.closest('[data-ask-toggle]')) setOpen(false);
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (form.elements.botcheck.checked) return;
      const name = form.elements.name.value.trim();
      const contact = form.elements.contact.value.trim();
      const message = form.elements.message.value.trim();
      send.disabled = true;
      send.textContent = 'Sending...';
      note.textContent = '';
      try {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: WEB3FORMS_KEY,
            subject: `Website question from ${name}`,
            from_name: 'Choice Tire Website',
            name,
            phone_or_email: contact,
            message,
            ...(/^\S+@\S+\.\S+$/.test(contact) ? { email: contact } : {}),
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) throw new Error('Request failed');
        form.reset();
        note.className = 'ask-status text-sm text-green-300';
        note.textContent = "Sent! We'll get back to you soon.";
      } catch (err) {
        note.className = 'ask-status text-sm text-red-300';
        note.textContent = "That didn't go through. Call or text (336) 992-9002.";
      } finally {
        send.disabled = false;
        send.textContent = 'Send';
      }
    });
  }

  /* ---------- Swap "Opening ..." once the opening time has passed ---------- */
  document.querySelectorAll('[data-opens]').forEach((el) => {
    if (Date.now() >= Date.parse(el.dataset.opens)) el.textContent = el.dataset.openText;
  });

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
