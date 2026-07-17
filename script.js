/* ==========================================================================
   Shreeji Physiotherapy Clinic - Interactive Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // --- Initialize Components ---
  initHeader();
  initMobileMenu();
  initScrollAnimations();
  initActiveNavHighlight();
  initServicesAccordion();
  initGalleryFilter();
  initGalleryLightbox();
  initReviewsSlider();
  initContactForm();
  initAllReviewsToggle();
});

/**
 * Header sticky effect on scroll
 */
function initHeader() {
  const header = document.querySelector('header');
  if (!header) return;

  const handleScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll);
  handleScroll(); // Trigger once on load
}

/**
 * Mobile navigation hamburger toggle
 */
function initMobileMenu() {
  const menuBtn = document.querySelector('.menu-btn');
  const nav = document.querySelector('nav');
  const navLinks = document.querySelectorAll('.nav-links a, .nav-btn');

  if (!menuBtn || !nav) return;

  const toggleMenu = () => {
    menuBtn.classList.toggle('active');
    nav.classList.toggle('active');
    // Prevent body scroll when menu is active
    document.body.style.overflow = nav.classList.contains('active') ? 'hidden' : '';
  };

  menuBtn.addEventListener('click', toggleMenu);

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (nav.classList.contains('active')) {
        toggleMenu();
      }
    });
  });
}

/**
 * Reveal elements as they enter viewport
 */
function initScrollAnimations() {
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length === 0) return;

  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15
  };

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target); // Animation runs only once
      }
    });
  }, observerOptions);

  reveals.forEach(element => {
    revealObserver.observe(element);
  });
}

/**
 * Spy scroll to update navigation active indicator
 */
function initActiveNavHighlight() {
  const sections = document.querySelectorAll('section, header');
  const navLinks = document.querySelectorAll('.nav-links a');

  if (sections.length === 0 || navLinks.length === 0) return;

  window.addEventListener('scroll', () => {
    let currentSectionId = '';
    const scrollPos = window.scrollY + window.innerHeight / 3;

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
        currentSectionId = section.getAttribute('id') || '';
      }
    });

    // Special case: if scrolled to the top
    if (window.scrollY < 100) {
      currentSectionId = 'home';
    }

    navLinks.forEach(link => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href === `#${currentSectionId}` || (href === '#' && currentSectionId === 'home')) {
        link.classList.add('active');
      }
    });
  });
}

/**
 * Quick details trigger on service cards (optional expand or alert for detailed inquiries)
 */
function initServicesAccordion() {
  const serviceCards = document.querySelectorAll('.service-card');
  serviceCards.forEach(card => {
    const link = card.querySelector('.service-link');
    if (link) {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const serviceName = card.querySelector('h3').textContent;
        // Smooth scroll to contact and autofill subject / message
        const contactSection = document.getElementById('contact');
        if (contactSection) {
          contactSection.scrollIntoView({ behavior: 'smooth' });
          const messageTextarea = document.getElementById('message');
          if (messageTextarea) {
            messageTextarea.value = `Hello! I would like to inquire about your "${serviceName}" physiotherapy services.`;
            messageTextarea.focus();
          }
        }
      });
    }
  });
}

/**
 * Filter items in the gallery grid
 */
function initGalleryFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');

  if (filterBtns.length === 0 || galleryItems.length === 0) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle active filter button style
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      galleryItems.forEach(item => {
        const itemCategories = item.getAttribute('data-category').split(' ');

        if (filterValue === 'all' || itemCategories.includes(filterValue)) {
          item.style.display = 'block';
          // Force reflow and animate in
          setTimeout(() => {
            item.style.opacity = '1';
            item.style.transform = 'scale(1)';
          }, 50);
        } else {
          item.style.opacity = '0';
          item.style.transform = 'scale(0.8)';
          setTimeout(() => {
            item.style.display = 'none';
          }, 300); // Match transition speed
        }
      });
    });
  });
}

/**
 * Lightbox modal viewer for the gallery
 */
function initGalleryLightbox() {
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.querySelector('.lightbox-modal');
  
  if (!lightbox) return;

  const lightboxImg = lightbox.querySelector('.lightbox-img');
  const lightboxCaption = lightbox.querySelector('.lightbox-caption');
  const lightboxCategory = lightbox.querySelector('.lightbox-category');
  const closeBtn = lightbox.querySelector('.lightbox-close');
  const prevBtn = lightbox.querySelector('.lightbox-prev');
  const nextBtn = lightbox.querySelector('.lightbox-next');

  let activeIndex = -1;
  const visibleItems = [];

  // Helper to compile currently visible items in the gallery based on filter
  const updateVisibleItemsList = () => {
    visibleItems.length = 0; // Clear array
    galleryItems.forEach(item => {
      if (item.style.display !== 'none') {
        visibleItems.push(item);
      }
    });
  };

  const showLightboxImage = (index) => {
    if (index < 0 || index >= visibleItems.length) return;
    
    activeIndex = index;
    const currentItem = visibleItems[activeIndex];
    const imgSource = currentItem.querySelector('img').getAttribute('src');
    const title = currentItem.querySelector('h4').textContent;
    const category = currentItem.getAttribute('data-category');

    lightboxImg.setAttribute('src', imgSource);
    lightboxCaption.textContent = title;
    lightboxCategory.textContent = category.replace('-', ' ');
  };

  const openLightbox = (e, index) => {
    e.preventDefault();
    updateVisibleItemsList();
    
    const clickedItem = e.currentTarget;
    const visibleIndex = visibleItems.indexOf(clickedItem);

    if (visibleIndex !== -1) {
      showLightboxImage(visibleIndex);
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden'; // Stop body scrolling
    }
  };

  const closeLightbox = () => {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
  };

  const nextImage = () => {
    if (visibleItems.length <= 1) return;
    let nextIdx = activeIndex + 1;
    if (nextIdx >= visibleItems.length) {
      nextIdx = 0;
    }
    showLightboxImage(nextIdx);
  };

  const prevImage = () => {
    if (visibleItems.length <= 1) return;
    let prevIdx = activeIndex - 1;
    if (prevIdx < 0) {
      prevIdx = visibleItems.length - 1;
    }
    showLightboxImage(prevIdx);
  };

  // Wire up events
  galleryItems.forEach((item, index) => {
    item.addEventListener('click', (e) => openLightbox(e, index));
  });

  closeBtn.addEventListener('click', closeLightbox);
  nextBtn.addEventListener('click', nextImage);
  prevBtn.addEventListener('click', prevImage);

  // Close when background is clicked
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox || e.target.classList.contains('lightbox-content-wrapper')) {
      closeLightbox();
    }
  });

  // Keyboard controls
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    
    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'ArrowRight') {
      nextImage();
    } else if (e.key === 'ArrowLeft') {
      prevImage();
    }
  });
}

/**
 * Testimonial carousel controls
 */
function initReviewsSlider() {
  const slides = document.querySelectorAll('.review-slide');
  const prevBtn = document.querySelector('.carousel-btn.prev');
  const nextBtn = document.querySelector('.carousel-btn.next');
  const dotsContainer = document.querySelector('.carousel-dots');

  if (slides.length === 0) return;

  let currentSlide = 0;
  let slideInterval;

  // Create dot paginations
  slides.forEach((_, index) => {
    const dot = document.createElement('div');
    dot.classList.add('dot');
    if (index === 0) dot.classList.add('active');
    dot.addEventListener('click', () => {
      goToSlide(index);
      resetAutoPlay();
    });
    dotsContainer.appendChild(dot);
  });

  const dots = document.querySelectorAll('.dot');

  const updateSliderState = () => {
    slides.forEach((slide, idx) => {
      if (idx === currentSlide) {
        slide.classList.add('active');
      } else {
        slide.classList.remove('active');
      }
    });

    dots.forEach((dot, idx) => {
      if (idx === currentSlide) {
        dot.classList.add('active');
      } else {
        dot.classList.remove('active');
      }
    });
  };

  const goToSlide = (index) => {
    currentSlide = index;
    updateSliderState();
  };

  const nextSlide = () => {
    let nextIdx = currentSlide + 1;
    if (nextIdx >= slides.length) {
      nextIdx = 0;
    }
    goToSlide(nextIdx);
  };

  const prevSlide = () => {
    let prevIdx = currentSlide - 1;
    if (prevIdx < 0) {
      prevIdx = slides.length - 1;
    }
    goToSlide(prevIdx);
  };

  const startAutoPlay = () => {
    slideInterval = setInterval(nextSlide, 6000); // Slide every 6 seconds
  };

  const resetAutoPlay = () => {
    clearInterval(slideInterval);
    startAutoPlay();
  };

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      nextSlide();
      resetAutoPlay();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      prevSlide();
      resetAutoPlay();
    });
  }

  // Swipe/touch controls for mobile devices
  let startX = 0;
  const carouselWrapper = document.querySelector('.reviews-carousel-wrapper');
  
  if (carouselWrapper) {
    carouselWrapper.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
    }, { passive: true });

    carouselWrapper.addEventListener('touchend', (e) => {
      const endX = e.changedTouches[0].clientX;
      const difference = startX - endX;

      if (Math.abs(difference) > 50) { // minimum threshold for swipe
        if (difference > 0) {
          nextSlide();
        } else {
          prevSlide();
        }
        resetAutoPlay();
      }
    }, { passive: true });
  }

  // Initialize
  updateSliderState();
  startAutoPlay();
}

/**
 * Handle contact form submission and validation
 */
function initContactForm() {
  const form = document.getElementById('clinic-contact-form');
  const feedback = document.querySelector('.form-feedback');

  if (!form || !feedback) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Reset feedback states
    feedback.className = 'form-feedback';
    feedback.style.display = 'none';

    // Get input values
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const service = document.getElementById('service-select').value;
    const message = document.getElementById('message').value.trim();

    // Validation checks
    if (!name || !email || !phone || !message) {
      showFeedback('Please fill in all required fields.', 'error');
      return;
    }

    if (!validateEmail(email)) {
      showFeedback('Please enter a valid email address.', 'error');
      return;
    }

    if (!validatePhone(phone)) {
      showFeedback('Please enter a valid 10-digit mobile number.', 'error');
      return;
    }

    // Submit animation simulation
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `
      <svg class="animate-spin" style="animation: spin 1s linear infinite; width: 18px; height: 18px; fill: currentColor;" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" stroke-width="4" fill="none"></circle>
        <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      Sending Inquiry...
    `;

    // Inject temporary inline CSS for the loader spin
    const style = document.createElement('style');
    style.innerHTML = '@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }';
    document.head.appendChild(style);

    setTimeout(() => {
      // Success response simulation
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
      
      showFeedback(`Thank you, ${name}! Your inquiry about "${service}" has been received. Dr. Niraj or Dr. Kamini will get back to you shortly.`, 'success');
      form.reset();
    }, 1800);
  });

  const showFeedback = (msg, type) => {
    feedback.textContent = msg;
    feedback.classList.add(type);
    feedback.style.display = 'block';
    
    // Auto-scroll feedback into view if not visible
    feedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const validateEmail = (email) => {
    const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return re.test(email);
  };

  const validatePhone = (phone) => {
    // Basic phone validation (allowing digits, spaces, dashes or parentheses, length check)
    const digits = phone.replace(/\D/g, '');
    return digits.length >= 10 && digits.length <= 15;
  };
}

/**
 * Toggle display of all 80 Google Reviews
 */
function initAllReviewsToggle() {
  const viewAllBtn = document.getElementById('view-all-reviews-btn');
  const collapseBtn = document.getElementById('collapse-reviews-btn');
  const gridWrapper = document.getElementById('all-reviews-grid-wrapper');

  if (!viewAllBtn || !collapseBtn || !gridWrapper) return;

  viewAllBtn.addEventListener('click', () => {
    // Show grid
    gridWrapper.style.display = 'block';
    // Small delay to trigger transition opacity
    setTimeout(() => {
      gridWrapper.classList.add('active');
    }, 50);

    // Hide the 'Show All' button wrapper
    viewAllBtn.parentElement.style.display = 'none';

    // Trigger updates for elements inside the grid to show them
    const reviewsReveals = gridWrapper.querySelectorAll('.reveal');
    reviewsReveals.forEach(el => {
      el.classList.add('active');
    });
  });

  collapseBtn.addEventListener('click', () => {
    // Fade out
    gridWrapper.classList.remove('active');
    
    // Smooth scroll back to reviews section start
    document.getElementById('reviews').scrollIntoView({ behavior: 'smooth' });

    // Hide grid after transition delay
    setTimeout(() => {
      gridWrapper.style.display = 'none';
      // Show the 'Show All' button wrapper again
      viewAllBtn.parentElement.style.display = 'block';
    }, 300);
  });
}

