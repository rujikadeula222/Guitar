/**
 * CHORDHAUS — Interactions
 * Handles nav, filtering, product modal, reveal animations, and form UX.
 */
(() => {
  'use strict';

  // ---------- Header / Nav ----------
  const header = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));

  const onScrollHeader = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 20);
  };
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
    });

    // Close menu when clicking a nav link
    navMenu.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', () => {
        navMenu.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Open menu');
      });
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
      if (!navMenu.classList.contains('open')) return;
      if (header && !header.contains(e.target)) {
        navMenu.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Open menu');
      }
    });

    // Reset on resize to desktop
    let resizeTimer;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (window.innerWidth > 980) {
          navMenu.classList.remove('open');
          navToggle.classList.remove('open');
          navToggle.setAttribute('aria-expanded', 'false');
        }
      }, 100);
    });
  }

  // ---------- Active nav link on scroll ----------
  const sections = Array.from(document.querySelectorAll('section[id]'));
  const setActiveLink = () => {
    const offset = 140;
    let currentId = '';
    sections.forEach((section) => {
      const top = section.offsetTop - offset;
      const bottom = top + section.offsetHeight;
      if (window.scrollY >= top && window.scrollY < bottom) {
        currentId = section.id;
      }
    });
    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      const isActive = href === '#' + currentId;
      link.classList.toggle('active', isActive);
    });
  };
  window.addEventListener('scroll', setActiveLink, { passive: true });
  setActiveLink();

  // ---------- Collection: filter / search / sort ----------
  const grid = document.getElementById('guitar-grid');
  const cards = grid ? Array.from(grid.querySelectorAll('.guitar-card')) : [];
  const filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  const searchInput = document.getElementById('search-input');
  const sortSelect = document.getElementById('sort-select');
  const resultsCount = document.getElementById('results-count');
  const noResults = document.getElementById('no-results');

  let activeFilter = 'all';

  function normalize(str) {
    return (str || '').toLowerCase().trim();
  }

  function applyFilters() {
    const query = normalize(searchInput ? searchInput.value : '');
    let visible = [];

    cards.forEach((card) => {
      const category = normalize(card.dataset.category);
      const name = normalize(card.dataset.name);
      const desc = normalize((card.querySelector('.card-desc') || {}).textContent);
      const haystack = name + ' ' + category + ' ' + desc;

      const matchesFilter = activeFilter === 'all' || category === activeFilter;
      const matchesSearch = !query || haystack.indexOf(query) !== -1;
      const show = matchesFilter && matchesSearch;

      card.classList.toggle('is-hidden', !show);
      if (show) visible.push(card);
    });

    // Sort visible cards in DOM
    const sortMode = sortSelect ? sortSelect.value : 'featured';
    visible.sort((a, b) => {
      if (sortMode === 'price-low') return Number(a.dataset.price) - Number(b.dataset.price);
      if (sortMode === 'price-high') return Number(b.dataset.price) - Number(a.dataset.price);
      if (sortMode === 'name') return (a.dataset.name || '').localeCompare(b.dataset.name || '');
      // featured (default) - by data-featured
      return Number(a.dataset.featured || 0) - Number(b.dataset.featured || 0);
    });
    visible.forEach((card) => grid.appendChild(card));

    if (resultsCount) resultsCount.textContent = String(visible.length);
    if (noResults) noResults.classList.toggle('show', visible.length === 0);
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter || 'all';
      filterBtns.forEach((b) => b.classList.toggle('active', b === btn));
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', applyFilters);
  }
  if (sortSelect) {
    sortSelect.addEventListener('change', applyFilters);
  }

  // Footer category links
  document.querySelectorAll('[data-footer-filter]').forEach((link) => {
    link.addEventListener('click', () => {
      const filter = link.getAttribute('data-footer-filter') || 'all';
      activeFilter = filter;
      filterBtns.forEach((b) => b.classList.toggle('active', b.dataset.filter === filter));
      applyFilters();
    });
  });

  // Initial count
  applyFilters();

  // ---------- Wishlist (visual toggle) ----------
  document.querySelectorAll('.wishlist-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const pressed = btn.getAttribute('aria-pressed') === 'true';
      btn.setAttribute('aria-pressed', String(!pressed));
      btn.classList.toggle('saved', !pressed);
      const icon = btn.querySelector('i');
      if (icon) {
        icon.className = !pressed ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
      }
    });
  });

  // ---------- Product Modal ----------
  const modal = document.getElementById('product-modal');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalClose = document.getElementById('modal-close');
  const modalImage = document.getElementById('modal-image');
  const modalThumbs = document.getElementById('modal-thumbs');
  const modalCategory = document.getElementById('modal-category');
  const modalTitle = document.getElementById('modal-title');
  const modalPrice = document.getElementById('modal-price');
  const modalDescription = document.getElementById('modal-description');
  const modalSpecs = document.getElementById('modal-specs');
  const modalAvailability = document.getElementById('modal-availability');
  const modalCartBtn = document.getElementById('modal-cart-btn');
  const modalCartNote = document.getElementById('modal-cart-note');
  const modalEnquireBtn = document.getElementById('modal-enquire-btn');

  let lastFocusedEl = null;

  function formatPrice(value) {
    const num = Number(value);
    if (Number.isNaN(num)) return value;
    return '$' + num.toLocaleString('en-US');
  }

  function openModal(data) {
    if (!modal) return;
    lastFocusedEl = document.activeElement;
    modalCategory.textContent = data.category || 'Guitar';
    modalTitle.textContent = data.name || 'Guitar';
    modalPrice.textContent = formatPrice(data.price);
    modalDescription.textContent = data.description || '';
    modalAvailability.textContent = data.availability || 'In Stock';

    // Availability dot color
    const dot = modal.querySelector('.availability-dot');
    if (dot) {
      dot.classList.toggle('limited', /limited/i.test(data.availability || ''));
    }

    // Specs
    modalSpecs.innerHTML = '';
    (data.specs || '').split('|').filter(Boolean).forEach((pair) => {
      const parts = pair.split(':');
      const label = (parts.shift() || '').trim();
      const value = parts.join(':').trim();
      const li = document.createElement('li');
      const l = document.createElement('span');
      l.className = 'spec-label';
      l.textContent = label;
      const v = document.createElement('span');
      v.className = 'spec-value';
      v.textContent = value;
      li.appendChild(l);
      li.appendChild(v);
      modalSpecs.appendChild(li);
    });

    // Gallery
    const gallery = (data.gallery || data.image || '').split('|').map(s => s.trim()).filter(Boolean);
    modalThumbs.innerHTML = '';
    const mainSrc = gallery[0] || data.image || '';
    modalImage.src = mainSrc;
    modalImage.alt = data.name || 'Guitar image';

    gallery.forEach((src, index) => {
      const btn = document.createElement('button');
      btn.className = 'modal-thumb' + (index === 0 ? ' active' : '');
      btn.type = 'button';
      btn.setAttribute('aria-label', 'View image ' + (index + 1));
      const img = document.createElement('img');
      img.src = src;
      img.alt = (data.name || 'Guitar') + ' view ' + (index + 1);
      img.loading = 'lazy';
      btn.appendChild(img);
      btn.addEventListener('click', () => {
        modalThumbs.querySelectorAll('.modal-thumb').forEach(t => t.classList.remove('active'));
        btn.classList.add('active');
        modalImage.classList.add('swap');
        const newSrc = src;
        setTimeout(() => {
          modalImage.src = newSrc;
          modalImage.classList.remove('swap');
        }, 120);
      });
      modalThumbs.appendChild(btn);
    });

    modalCartNote.textContent = '';
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');

    // Focus close button
    requestAnimationFrame(() => { if (modalClose) modalClose.focus(); });
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  document.querySelectorAll('.view-details-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      openModal({
        name: btn.dataset.name,
        category: btn.dataset.category,
        price: btn.dataset.price,
        image: btn.dataset.image,
        gallery: btn.dataset.gallery,
        description: btn.dataset.description,
        specs: btn.dataset.specs,
        availability: btn.dataset.availability
      });
    });
  });

  // Card body "View Details" links (always visible, mobile-friendly)
  document.querySelectorAll('.card-view-link').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const card = link.closest('.guitar-card');
      const btn = card ? card.querySelector('.view-details-btn') : null;
      if (btn) btn.click();
    });
  });

  // Make card image clickable to open details
  document.querySelectorAll('.guitar-card .card-media img').forEach((img) => {
    img.style.cursor = 'pointer';
    img.addEventListener('click', () => {
      const card = img.closest('.guitar-card');
      const btn = card ? card.querySelector('.view-details-btn') : null;
      if (btn) btn.click();
    });
  });

  if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalEnquireBtn) modalEnquireBtn.addEventListener('click', closeModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('open')) {
      closeModal();
    }
  });

  // Cart button (demo interaction)
  if (modalCartBtn) {
    modalCartBtn.addEventListener('click', () => {
      const name = modalTitle ? modalTitle.textContent : 'This guitar';
      modalCartNote.textContent = '"' + name + '" was added to your cart (demo).';
      modalCartBtn.disabled = true;
      modalCartBtn.style.opacity = '0.8';
      setTimeout(() => {
        modalCartBtn.disabled = false;
        modalCartBtn.style.opacity = '';
      }, 1200);
    });
  }

  // ---------- Contact form ----------
  const form = document.getElementById('contact-form');
  const formNote = document.getElementById('form-note');

  function showFormNote(msg, isError) {
    if (!formNote) return;
    formNote.textContent = msg;
    formNote.classList.toggle('error', !!isError);
  }

  function clearFieldError(field) {
    field.classList.remove('has-error');
  }

  if (form) {
    form.querySelectorAll('input, textarea').forEach((field) => {
      field.addEventListener('input', () => clearFieldError(field));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      showFormNote('', false);

      const name = form.querySelector('#name');
      const email = form.querySelector('#email');
      const message = form.querySelector('#message');
      let ok = true;

      [name, email, message].forEach((f) => { if (f) clearFieldError(f); });

      if (!name.value.trim()) { name.classList.add('has-error'); ok = false; }
      if (!email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
        email.classList.add('has-error'); ok = false;
      }
      if (!message.value.trim()) { message.classList.add('has-error'); ok = false; }

      if (!ok) {
        showFormNote('Please complete all fields with a valid email address.', true);
        return;
      }

      // Demo submit (no backend)
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      showFormNote('Sending your message...', false);

      setTimeout(() => {
        showFormNote('Thanks, ' + name.value.trim().split(/\s+/)[0] + '! Your message has been received. We\'ll get back to you soon.', false);
        form.reset();
        if (submitBtn) submitBtn.disabled = false;
      }, 700);
    });
  }

  // ---------- Scroll reveal ----------
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  // ---------- Back to top ----------
  const backToTop = document.getElementById('back-to-top');
  const toggleBackToTop = () => {
    if (!backToTop) return;
    backToTop.classList.toggle('visible', window.scrollY > 700);
  };
  window.addEventListener('scroll', toggleBackToTop, { passive: true });
  toggleBackToTop();
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();
