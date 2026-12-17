// Nova Digital Media - Interactive Scripts

const themeStorageKey = 'nova-digital-media-theme';

try {
  const savedTheme = window.localStorage.getItem(themeStorageKey);
  if (savedTheme === 'light' || savedTheme === 'dark') {
    document.documentElement.dataset.theme = savedTheme;
  }
} catch (error) {
  console.warn('Theme preference could not be loaded from local storage.', error);
}

document.addEventListener('DOMContentLoaded', () => {
  // Warm light is the default; saved preferences persist across pages.
  const themeToggle = document.getElementById('themeToggle');
  const setTheme = (theme) => {
    document.documentElement.dataset.theme = theme;
    if (!themeToggle) return;

    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    const themeLabel = theme === 'dark' ? 'Light mode' : 'Dark mode';
    const icon = themeToggle.querySelector('span[aria-hidden="true"]');
    themeToggle.setAttribute('aria-label', `Switch to ${nextTheme} theme`);
    themeToggle.setAttribute('title', `Switch to ${nextTheme} theme`);
    themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
    themeToggle.querySelector('.theme-label').textContent = themeLabel;
    if (icon) icon.textContent = theme === 'dark' ? '☼' : '◐';
  };

  if (themeToggle) {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
    themeToggle.addEventListener('click', () => {
      const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      setTheme(nextTheme);
      try {
        window.localStorage.setItem(themeStorageKey, nextTheme);
      } catch (error) {
        console.warn('Theme preference could not be saved to local storage.', error);
      }
    });
  }

  // Mobile Navigation Toggle
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    });

    navLinks.addEventListener('click', (event) => {
      if (event.target.closest('a')) {
        navLinks.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.setAttribute('aria-label', 'Open navigation menu');
      }
    });
  }

  // Reveal content as it enters the viewport, with visible content as a fallback.
  const cards = document.querySelectorAll('.card');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.body.classList.add('has-motion-observer');
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    cards.forEach((card) => revealObserver.observe(card));
  } else {
    cards.forEach((card) => card.classList.add('is-visible'));
  }

  // Hero design carousel
  const heroCarousel = document.querySelector('[data-hero-carousel]');
  if (heroCarousel) {
    const slides = Array.from(heroCarousel.querySelectorAll('.hero-gallery-slide'));
    const stage = heroCarousel.querySelector('[data-carousel-stage]');
    const previousButton = heroCarousel.querySelector('[data-carousel-previous]');
    const nextButton = heroCarousel.querySelector('[data-carousel-next]');
    const rotationToggle = heroCarousel.querySelector('[data-carousel-toggle]');
    const status = heroCarousel.querySelector('[data-carousel-status]');
    let activeSlide = 0;
    let pointerStart = null;
    let rotationPaused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rotationTimer = null;

    const showSlide = (index, direction = 1) => {
      activeSlide = (index + slides.length) % slides.length;

      slides.forEach((slide, slideIndex) => {
        slide.dataset.direction = direction < 0 ? 'previous' : 'next';
        slide.setAttribute('aria-hidden', String(slideIndex !== activeSlide));
      });

      status.textContent = `${activeSlide + 1} of ${slides.length}`;
    };

    const stopRotation = () => {
      if (rotationTimer !== null) {
        window.clearInterval(rotationTimer);
        rotationTimer = null;
      }
    };

    const startRotation = () => {
      stopRotation();
      if (rotationPaused || document.hidden || heroCarousel.matches(':hover') || heroCarousel.contains(document.activeElement)) return;
      rotationTimer = window.setInterval(() => showSlide(activeSlide + 1, 1), 5000);
    };

    const updateRotation = () => {
      rotationToggle.textContent = rotationPaused ? 'Play' : 'Pause';
      rotationToggle.setAttribute('aria-label', rotationPaused ? 'Start slideshow' : 'Pause slideshow');
      rotationToggle.setAttribute('aria-pressed', String(rotationPaused));
      startRotation();
    };

    previousButton.addEventListener('click', () => showSlide(activeSlide - 1, -1));
    nextButton.addEventListener('click', () => showSlide(activeSlide + 1, 1));
    rotationToggle.addEventListener('click', () => {
      rotationPaused = !rotationPaused;
      updateRotation();
    });

    heroCarousel.addEventListener('mouseenter', stopRotation);
    heroCarousel.addEventListener('mouseleave', startRotation);
    heroCarousel.addEventListener('focusin', stopRotation);
    heroCarousel.addEventListener('focusout', (event) => {
      if (!heroCarousel.contains(event.relatedTarget)) startRotation();
    });
    document.addEventListener('visibilitychange', startRotation);

    stage.addEventListener('pointerdown', (event) => {
      pointerStart = { x: event.clientX, y: event.clientY };
    });

    stage.addEventListener('pointerup', (event) => {
      if (!pointerStart) return;

      const deltaX = event.clientX - pointerStart.x;
      const deltaY = event.clientY - pointerStart.y;
      pointerStart = null;

      if (Math.abs(deltaX) < 40 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
      const direction = deltaX < 0 ? 1 : -1;
      showSlide(activeSlide + direction, direction);
    });

    stage.addEventListener('pointercancel', () => {
      pointerStart = null;
    });

    showSlide(activeSlide);
    updateRotation();
  }

  // Portfolio Filter
  const filterButtons = document.querySelectorAll('.filter-btn');
  const portfolioItems = document.querySelectorAll('.portfolio-item');

  if (filterButtons.length > 0) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-filter');

        portfolioItems.forEach((item) => {
          const cat = item.getAttribute('data-category');
          if (filter === 'all' || cat === filter) {
            item.style.display = 'block';
          } else {
            item.style.display = 'none';
          }
        });
      });
    });
  }

  const imageViewer = document.getElementById('portfolioImageViewer');
  const imageViewerImage = imageViewer ? imageViewer.querySelector('.image-viewer-image') : null;
  const imageViewerClose = document.getElementById('portfolioImageViewerClose');
  let imageViewerTrigger = null;

  if (imageViewer && imageViewerImage && imageViewerClose) {
    portfolioItems.forEach((item) => {
      const itemImage = item.querySelector('img');
      if (!itemImage) return;

      const openImageViewer = () => {
        imageViewerTrigger = item;
        imageViewerImage.src = itemImage.currentSrc || itemImage.src;
        imageViewerImage.alt = itemImage.alt;
        imageViewer.setAttribute('aria-label', `Full-size image: ${item.dataset.title || itemImage.alt}`);
        imageViewer.classList.add('open');
        imageViewer.setAttribute('aria-hidden', 'false');
        document.body.classList.add('image-viewer-open');
        imageViewerClose.focus();
      };

      item.addEventListener('click', openImageViewer);
      item.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openImageViewer();
        }
      });
    });

    const closeImageViewer = () => {
      imageViewer.classList.remove('open');
      imageViewer.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('image-viewer-open');
      if (imageViewerTrigger) imageViewerTrigger.focus();
    };

    imageViewerClose.addEventListener('click', closeImageViewer);
    imageViewer.addEventListener('click', (event) => {
      if (event.target === imageViewer) closeImageViewer();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && imageViewer.classList.contains('open')) {
        closeImageViewer();
      }
    });
  }

  // Pre-fill package from URL query param on contact.html
  const params = new URLSearchParams(window.location.search);
  const selectedPlan = params.get('plan');
  const planSelect = document.getElementById('packageSelect');
  if (selectedPlan && planSelect) {
    planSelect.value = selectedPlan;
  }

  // Contact Form Submission with WhatsApp Redirect Link
  const contactForm = document.getElementById('contactForm');
  const formSuccess = document.getElementById('formSuccess');

  if (contactForm && formSuccess) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('clientName').value.trim();
      const phone = document.getElementById('clientPhone').value.trim();
      const business = document.getElementById('businessName').value.trim();
      const pkg = document.getElementById('packageSelect').value;
      const msg = document.getElementById('clientMessage').value.trim();

      // Replace with your real WhatsApp number (with country code, no +)
      const agencyWhatsApp = '917745036055';
      const whatsappText = encodeURIComponent(
        `Hello Nova Digital Media!\nName: ${name}\nBusiness: ${business}\nPhone: ${phone}\nInterested Package or Service: ${pkg}\nMessage: ${msg}`
      );
      const waLink = `https://wa.me/${agencyWhatsApp}?text=${whatsappText}`;

      formSuccess.style.display = 'block';
      formSuccess.innerHTML = `
        <strong>Thank you, ${name}!</strong> Your inquiry about <strong>${pkg}</strong> has been prepared.<br><br>
        <a href="${waLink}" target="_blank" class="btn btn-primary" style="font-size:0.9rem;">Send Inquiry on WhatsApp</a>
      `;
      contactForm.reset();
    });
  }
});
