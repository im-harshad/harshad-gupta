/**
 * Harshad Gupta Portfolio — Interactive & Motion Controller
 */
document.addEventListener('DOMContentLoaded', () => {
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  initScrollChrome();
  initThemeToggle();
  initMobileDrawer();
  initProjectFilters();
  initCaseStudyModals();
  initCopyTriggers();
  initCommandPalette();
  initContactForm();
  initSpotlightCards();
  initMetricCounters();
  initScrollReveal();
  syncFooterYear();

  function initScrollChrome() {
    const scrollProgress = document.getElementById('scroll-progress');
    const navbar = document.getElementById('navbar');
    const backToTopBtn = document.getElementById('back-to-top-btn');
    const sections = document.querySelectorAll('main section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    let ticking = false;

    const updateOnScroll = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;

      if (scrollProgress) {
        const pct = totalHeight > 0 ? Math.min(100, (scrollY / totalHeight) * 100) : 0;
        scrollProgress.style.width = `${pct}%`;
      }

      if (navbar) {
        navbar.classList.toggle('scrolled', scrollY > 16);
      }

      if (backToTopBtn) {
        backToTopBtn.classList.toggle('visible', scrollY > 480);
      }

      let currentSectionId = '';
      sections.forEach((section) => {
        const top = section.offsetTop - 150;
        if (scrollY >= top && scrollY < top + section.offsetHeight) {
          currentSectionId = section.id;
        }
      });

      navLinks.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === `#${currentSectionId}`);
      });

      ticking = false;
    };

    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          requestAnimationFrame(updateOnScroll);
          ticking = true;
        }
      },
      { passive: true }
    );
    updateOnScroll();

    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    }
  }

  function toggleTheme() {
    const root = document.documentElement;
    const toggleBtn = document.getElementById('theme-toggle');
    const nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', nextTheme);
    localStorage.setItem('theme', nextTheme);
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', String(nextTheme === 'dark'));
    }
  }

  function initThemeToggle() {
    const toggleBtn = document.getElementById('theme-toggle');
    const root = document.documentElement;
    const savedTheme = localStorage.getItem('theme') || 'dark';
    root.setAttribute('data-theme', savedTheme);

    if (!toggleBtn) return;
    toggleBtn.setAttribute('aria-pressed', String(savedTheme === 'dark'));
    toggleBtn.addEventListener('click', toggleTheme);
  }

  function initMobileDrawer() {
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileLinks = document.querySelectorAll('.mobile-link, .btn-mobile-resume');
    if (!hamburgerBtn || !mobileMenu) return;

    const setMenuState = (open) => {
      hamburgerBtn.classList.toggle('active', open);
      mobileMenu.classList.toggle('active', open);
      hamburgerBtn.setAttribute('aria-expanded', String(open));
      mobileMenu.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    };

    hamburgerBtn.addEventListener('click', () => {
      setMenuState(!mobileMenu.classList.contains('active'));
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('active')) {
        setMenuState(false);
        hamburgerBtn.focus();
      }
    });
  }

  function initProjectFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = Array.from(document.querySelectorAll('.project-card'));
    if (!filterButtons.length) return;

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const filterValue = btn.getAttribute('data-filter');
        filterButtons.forEach((b) => b.classList.toggle('active', b === btn));

        if (prefersReducedMotion) {
          projectCards.forEach((card) => {
            const matches = filterValue === 'all' || card.getAttribute('data-category') === filterValue;
            card.style.display = matches ? 'flex' : 'none';
          });
          return;
        }

        projectCards.forEach((card) => {
          const matches = filterValue === 'all' || card.getAttribute('data-category') === filterValue;
          if (!matches) {
            card.classList.add('is-filtering-out');
            setTimeout(() => {
              if (card.classList.contains('is-filtering-out')) {
                card.style.display = 'none';
              }
            }, 220);
          } else {
            card.style.display = 'flex';
            card.classList.add('is-filtering-out');
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                card.classList.remove('is-filtering-out');
              });
            });
          }
        });
      });
    });
  }

  function initCaseStudyModals() {
    const openButtons = document.querySelectorAll('.open-modal');
    const overlays = document.querySelectorAll('.modal-overlay');
    let lastTrigger = null;

    const openModal = (modalId, trigger) => {
      const modal = document.getElementById(modalId);
      if (!modal) return;
      lastTrigger = trigger || null;
      modal.classList.add('active');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';

      const closeBtn = modal.querySelector('.modal-close');
      if (closeBtn) closeBtn.focus();
    };

    const closeModal = (modal) => {
      if (!modal) return;
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
        lastTrigger = null;
      }
    };

    openButtons.forEach((btn) => {
      btn.addEventListener('click', () => openModal(btn.getAttribute('data-modal'), btn));
    });

    overlays.forEach((overlay) => {
      overlay.addEventListener('click', (e) => {
        if (
          e.target === overlay ||
          e.target.closest('.modal-close') ||
          e.target.closest('.modal-close-action')
        ) {
          closeModal(overlay);
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        overlays.forEach((overlay) => {
          if (overlay.classList.contains('active')) closeModal(overlay);
        });
      }
    });
  }

  function initCopyTriggers() {
    document.querySelectorAll('.copy-trigger').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const value = btn.getAttribute('data-copy');
        const label = btn.querySelector('span') || btn;
        const original = label.textContent;
        if (!value) return;

        try {
          await navigator.clipboard.writeText(value);
          label.textContent = 'Copied';
          setTimeout(() => {
            label.textContent = original;
          }, 1800);
        } catch {
          label.textContent = value;
        }
      });
    });
  }

  function initCommandPalette() {
    const trigger = document.getElementById('cmd-trigger');
    const overlay = document.getElementById('cmd-palette');
    const input = document.getElementById('cmd-input');
    const items = Array.from(document.querySelectorAll('.cmd-item'));
    if (!overlay || !input) return;

    let selectedIdx = 0;

    const getVisibleItems = () => items.filter((item) => item.style.display !== 'none');

    const syncSelected = () => {
      const visible = getVisibleItems();
      items.forEach((item) => item.classList.remove('selected'));
      if (visible.length) {
        selectedIdx = Math.max(0, Math.min(selectedIdx, visible.length - 1));
        visible[selectedIdx].classList.add('selected');
      }
    };

    const openPalette = () => {
      overlay.classList.add('active');
      overlay.setAttribute('aria-hidden', 'false');
      input.value = '';
      selectedIdx = 0;
      items.forEach((item) => {
        item.style.display = 'flex';
      });
      syncSelected();
      setTimeout(() => input.focus(), 40);
    };

    const closePalette = () => {
      overlay.classList.remove('active');
      overlay.setAttribute('aria-hidden', 'true');
    };

    if (trigger) trigger.addEventListener('click', openPalette);

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (overlay.classList.contains('active')) closePalette();
        else openPalette();
        return;
      }

      if (!overlay.classList.contains('active')) return;

      if (e.key === 'Escape') {
        closePalette();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedIdx += 1;
        syncSelected();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedIdx -= 1;
        syncSelected();
      } else if (e.key === 'Enter') {
        const visible = getVisibleItems();
        if (visible[selectedIdx]) {
          e.preventDefault();
          visible[selectedIdx].click();
        }
      }
    });

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closePalette();
    });

    input.addEventListener('input', () => {
      const q = input.value.trim().toLowerCase();
      selectedIdx = 0;
      items.forEach((item) => {
        const match = item.textContent.toLowerCase().includes(q);
        item.style.display = match ? 'flex' : 'none';
      });
      syncSelected();
    });

    items.forEach((item) => {
      item.addEventListener('click', async () => {
        const action = item.getAttribute('data-action');
        if (action === 'scroll') {
          const target = document.querySelector(item.getAttribute('data-target'));
          closePalette();
          if (target) target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        } else if (action === 'copy') {
          const val = item.getAttribute('data-value');
          if (val) await navigator.clipboard.writeText(val).catch(() => {});
          closePalette();
        } else if (action === 'theme') {
          toggleTheme();
          closePalette();
        } else {
          closePalette();
        }
      });
    });
  }

  function initSpotlightCards() {
    if (prefersReducedMotion || window.matchMedia('(pointer: coarse)').matches) return;

    const surfaces = document.querySelectorAll(
      '.project-card, .exp-panel, .comp-card, .cred-panel, .contact-card'
    );

    surfaces.forEach((surface) => {
      surface.classList.add('spotlight-surface');
      surface.addEventListener('mousemove', (e) => {
        const rect = surface.getBoundingClientRect();
        surface.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        surface.style.setProperty('--my', `${e.clientY - rect.top}px`);
      });
    });
  }

  function initMetricCounters() {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) return;

    const counters = document.querySelectorAll('.hero-metrics strong, .exp-kpis strong');
    const animateCounter = (el) => {
      const text = el.textContent.trim();
      const match = text.match(/^(\d+)(\+| Products)?$/);
      if (!match) return;

      const target = parseInt(match[1], 10);
      const suffix = match[2] || '';
      const duration = 850;
      const start = performance.now();

      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 4);
        const current = Math.max(1, Math.round(target * eased));
        el.textContent = `${current}${suffix}`;
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = text;
        }
      };

      requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((el) => observer.observe(el));
  }

  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const nameInput = document.getElementById('fullName');
    const emailInput = document.getElementById('email');
    const topicInput = document.getElementById('topic');
    const messageInput = document.getElementById('message');
    const honeypotInput = document.getElementById('honeypot');
    const statusBox = document.getElementById('form-status');
    const submitBtn = document.getElementById('submit-btn');

    const nameError = document.getElementById('name-error');
    const emailError = document.getElementById('email-error');
    const messageError = document.getElementById('message-error');

    const setStatus = (type, text) => {
      if (!statusBox) return;
      statusBox.textContent = text;
      statusBox.className = `form-status ${type}`;
    };

    const validate = () => {
      let valid = true;
      const nameVal = nameInput.value.trim();
      const emailVal = emailInput.value.trim();
      const messageVal = messageInput.value.trim();

      nameError.style.display = nameVal.length < 2 ? 'block' : 'none';
      if (nameVal.length < 2) valid = false;

      emailError.style.display = !EMAIL_REGEX.test(emailVal) ? 'block' : 'none';
      if (!EMAIL_REGEX.test(emailVal)) valid = false;

      messageError.style.display = messageVal.length < 10 ? 'block' : 'none';
      if (messageVal.length < 10) valid = false;

      return valid;
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (statusBox) {
        statusBox.textContent = '';
        statusBox.className = 'form-status';
      }

      if (!validate()) return;

      const labelEl = submitBtn.querySelector('.btn-label');
      const originalLabel = labelEl ? labelEl.textContent : 'Send Message';
      if (labelEl) labelEl.textContent = 'Sending...';
      submitBtn.disabled = true;

      try {
        const response = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: nameInput.value.trim(),
            email: emailInput.value.trim(),
            topic: topicInput ? topicInput.value : 'General Inquiry',
            message: messageInput.value.trim(),
            honeypot: honeypotInput ? honeypotInput.value : '',
          }),
        });

        const result = await response.json();

        if (response.ok && result.success) {
          setStatus('success', result.message || 'Message delivered successfully.');
          form.reset();
        } else {
          setStatus('error', result.message || 'Unable to send message. Please email harshadgupta66@gmail.com directly.');
        }
      } catch {
        setStatus('error', 'Network error reaching mail server. Please email harshadgupta66@gmail.com directly.');
      } finally {
        if (labelEl) labelEl.textContent = originalLabel;
        submitBtn.disabled = false;
      }
    });
  }

  function initScrollReveal() {
    if (!('IntersectionObserver' in window) || prefersReducedMotion) {
      return;
    }

    const staggerGroups = [
      '.projects-grid .project-card',
      '.competency-grid .comp-card',
      '.cred-grid .cred-panel',
    ];

    staggerGroups.forEach((selector) => {
      document.querySelectorAll(selector).forEach((el, idx) => {
        el.style.setProperty('--reveal-delay', `${(idx % 3) * 75}ms`);
      });
    });

    const targets = document.querySelectorAll(
      '.project-card, .exp-panel, .process-strip, .comp-card, .cred-panel, .cv-bar, .contact-card'
    );

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    targets.forEach((el) => {
      el.classList.add('reveal');
      observer.observe(el);
    });
  }

  function syncFooterYear() {
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }
});
