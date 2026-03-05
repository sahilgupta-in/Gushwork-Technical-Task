/**
 * Sticky Header Module
 * Manages sticky header visibility based on hero section scroll position
 * Uses Intersection Observer API for optimized performance (avoids scroll events)
 */
const StickyHeaderModule = (function () {
  // Private variables
  let observer = null;
  let headerElement = null;
  let heroElement = null;

  /**
   * Initialize the sticky header functionality
   * @param {string} headerId - ID of the sticky header element
   * @param {string} heroSelector - CSS selector for the hero section
   */
  function init (headerId, heroSelector) {
    headerElement = document.getElementById(headerId);
    heroElement = document.querySelector(heroSelector);

    // Exit if required elements don't exist
    if (!headerElement || !heroElement) {
      console.warn('StickyHeader: Required elements not found');
      return;
    }

    setupIntersectionObserver();
    attachEventListeners();
  }

  /**
   * Set up Intersection Observer to detect when hero section is out of view
   * This is more performant than listening to scroll events
   */
  function setupIntersectionObserver () {
    const options = {
      root: null, // viewport
      rootMargin: '0px',
      threshold: 0 // Trigger when hero is completely out of view
    };

    observer = new IntersectionObserver(handleIntersection, options);
    observer.observe(heroElement);
  }

  /**
   * Handle intersection changes - show/hide sticky header
   * @param {IntersectionObserverEntry[]} entries - Observer entries
   */
  function handleIntersection (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) {
        // Hero section is out of view - show sticky header
        showHeader();
      } else {
        // Hero section is in view - hide sticky header
        hideHeader();
      }
    });
  }

  /**
   * Show the sticky header with animation
   */
  function showHeader () {
    headerElement.classList.add('visible');
    headerElement.setAttribute('aria-hidden', 'false');
  }

  /**
   * Hide the sticky header with animation
   */
  function hideHeader () {
    headerElement.classList.remove('visible');
    headerElement.setAttribute('aria-hidden', 'true');
  }

  /**
   * Attach event listeners for mobile menu and dropdowns
   */
  function attachEventListeners () {
    // Mobile menu toggle
    const menuToggle = headerElement.querySelector('.sticky-menu-toggle');
    const navMenu = headerElement.querySelector('.sticky-nav-menu');

    if (menuToggle && navMenu) {
      menuToggle.addEventListener('click', function () {
        navMenu.classList.toggle('active');
        updateAriaExpanded(menuToggle, navMenu.classList.contains('active'));
      });
    }

    // Dropdown toggle
    const dropdownToggle = headerElement.querySelector('.sticky-dropdown-toggle');
    const dropdownMenu = headerElement.querySelector('.sticky-dropdown-menu');

    if (dropdownToggle && dropdownMenu) {
      dropdownToggle.addEventListener('click', function (e) {
        e.preventDefault();
        const isVisible = dropdownMenu.style.display === 'flex';
        dropdownMenu.style.display = isVisible ? 'none' : 'flex';
        dropdownToggle.setAttribute('aria-expanded', !isVisible);
      });
    }
  }

  /**
   * Update ARIA expanded attribute for accessibility
   * @param {HTMLElement} element - Toggle button element
   * @param {boolean} isExpanded - Whether the menu is expanded
   */
  function updateAriaExpanded (element, isExpanded) {
    element.setAttribute('aria-expanded', isExpanded);
  }

  // Public API
  return {
    init: init
  };
})();


/**
 * Navigation Module
 * Handles main navbar dropdown and mobile menu functionality
 */
const NavigationModule = (function () {
  /**
   * Initialize navigation functionality
   */
  function init () {
    initDropdowns();
    initMobileMenu();
  }

  /**
   * Initialize dropdown menus
   */
  function initDropdowns () {
    const toggle = document.querySelector('.dropdown-toggle');
    const menu = document.querySelector('.dropdown-menu');

    if (toggle && menu) {
      toggle.addEventListener('click', function (e) {
        e.preventDefault();
        const isVisible = menu.style.display === 'block';
        menu.style.display = isVisible ? 'none' : 'block';
        toggle.setAttribute('aria-expanded', !isVisible);
      });

      // Close dropdown when clicking outside
      document.addEventListener('click', function (e) {
        if (!toggle.contains(e.target) && !menu.contains(e.target)) {
          menu.style.display = 'none';
          toggle.setAttribute('aria-expanded', 'false');
        }
      });
    }
  }

  /**
   * Initialize mobile menu toggle
   */
  function initMobileMenu () {
    const mobileBtn = document.querySelector('.menu-toggle');
    const navMenu = document.querySelector('.nav-menu');

    if (mobileBtn && navMenu) {
      mobileBtn.addEventListener('click', function () {
        navMenu.classList.toggle('active');
        mobileBtn.setAttribute('aria-expanded', navMenu.classList.contains('active'));
      });
    }
  }

  // Public API
  return {
    init: init
  };
})();


/**
 * Image Gallery Module
 * Handles image carousel and zoom functionality
 */
const ImageGalleryModule = (function () {
  // Private variables
  let currentIndex = 0;
  let images = [];
  let elements = {};

  // Image configuration
  const CONFIG = {
    zoomLevel: 2.5,
    lensSize: 80,
    previewWidth: 350,
    previewHeight: 350,
    fadeTransitionDuration: 150
  };

  /**
   * Initialize the image gallery
   */
  function init () {
    cacheElements();
    loadImages();
    
    if (elements.mainImage) {
      attachEventListeners();
    }
  }

  /**
   * Cache DOM elements for performance
   */
  function cacheElements () {
    elements = {
      mainImage: document.getElementById('mainImage'),
      zoomImage: document.getElementById('zoomImage'),
      thumbnails: document.querySelectorAll('.thumb'),
      prevBtn: document.getElementById('prevBtn'),
      nextBtn: document.getElementById('nextBtn'),
      imageWrapper: document.getElementById('imageWrapper'),
      zoomLens: document.getElementById('zoomLens'),
      zoomPreview: document.getElementById('zoomPreview')
    };
  }

  /**
   * Load available images from thumbnails data
   */
  function loadImages () {
    if (elements.thumbnails) {
      images = Array.from(elements.thumbnails).map(function (thumb) {
        return thumb.src;
      });
    }
  }

  /**
   * Attach event listeners to gallery elements
   */
  function attachEventListeners () {
    // Thumbnail click handlers
    elements.thumbnails.forEach(function (thumb, index) {
      thumb.addEventListener('click', function () {
        updateImage(index);
      });
    });

    // Navigation buttons
    if (elements.prevBtn) {
      elements.prevBtn.addEventListener('click', showPreviousImage);
    }

    if (elements.nextBtn) {
      elements.nextBtn.addEventListener('click', showNextImage);
    }

    // Zoom functionality
    if (elements.imageWrapper) {
      elements.imageWrapper.addEventListener('mousemove', handleZoomMove);
      elements.imageWrapper.addEventListener('mouseenter', showZoomPreview);
      elements.imageWrapper.addEventListener('mouseleave', hideZoomPreview);
    }
  }

  /**
   * Update the main image and zoom preview
   * @param {number} index - Index of image to display
   */
  function updateImage (index) {
    // Fade out effect
    elements.mainImage.style.opacity = '0.5';

    setTimeout(function () {
      elements.mainImage.src = images[index];
      if (elements.zoomImage) {
        elements.zoomImage.src = images[index];
      }
      elements.mainImage.style.opacity = '1';
    }, CONFIG.fadeTransitionDuration);

    // Update thumbnail active state
    elements.thumbnails.forEach(function (thumb, i) {
      thumb.classList.toggle('active', i === index);
    });

    currentIndex = index;
  }

  /**
   * Show previous image in carousel
   */
  function showPreviousImage () {
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    updateImage(currentIndex);
  }

  /**
   * Show next image in carousel
   */
  function showNextImage () {
    currentIndex = (currentIndex + 1) % images.length;
    updateImage(currentIndex);
  }

  /**
   * Handle zoom lens movement on mousemove
   * @param {MouseEvent} e - Mouse event
   */
  function handleZoomMove (e) {
    const rect = elements.imageWrapper.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Calculate position as percentage
    let xPercent = (x / rect.width) * 100;
    let yPercent = (y / rect.height) * 100;

    // Constrain to image bounds
    xPercent = Math.max(0, Math.min(100, xPercent));
    yPercent = Math.max(0, Math.min(100, yPercent));

    // Position the zoom lens
    let lensX = x - CONFIG.lensSize / 2;
    let lensY = y - CONFIG.lensSize / 2;

    // Keep lens within bounds
    lensX = Math.max(0, Math.min(rect.width - CONFIG.lensSize, lensX));
    lensY = Math.max(0, Math.min(rect.height - CONFIG.lensSize, lensY));

    elements.zoomLens.style.left = lensX + 'px';
    elements.zoomLens.style.top = lensY + 'px';

    // Move zoomed image
    elements.zoomImage.style.transform = 'scale(' + CONFIG.zoomLevel + ')';
    elements.zoomImage.style.transformOrigin = xPercent + '% ' + yPercent + '%';
  }

  /**
   * Show zoom preview on mouseenter
   */
  function showZoomPreview () {
    const rect = elements.imageWrapper.getBoundingClientRect();

    // Position preview to the right of the image
    elements.zoomPreview.style.left = (rect.right + 20) + 'px';
    elements.zoomPreview.style.top = (rect.top + (rect.height - CONFIG.previewHeight) / 2) + 'px';

    elements.zoomLens.style.display = 'block';
    elements.zoomPreview.style.display = 'block';
  }

  /**
   * Hide zoom preview on mouseleave
   */
  function hideZoomPreview () {
    elements.zoomLens.style.display = 'none';
    elements.zoomPreview.style.display = 'none';
  }

  // Public API
  return {
    init: init
  };
})();


/**
 * FAQ Module
 * Handles FAQ accordion functionality
 */
const FAQModule = (function () {
  /**
   * Initialize FAQ functionality
   */
  function init () {
    const items = document.querySelectorAll('.faq-item');

    items.forEach(function (item) {
      item.addEventListener('click', function () {
        // Close other items
        items.forEach(function (el) {
          if (el !== item) {
            el.classList.remove('active');
          }
        });

        // Toggle current item
        item.classList.toggle('active');
      });
    });
  }

  // Public API
  return {
    init: init
  };
})();


/**
 * Slider Module
 * Handles various slider functionalities (industry, testimonial, process)
 */
const SliderModule = (function () {
  // Private variables
  let industryPosition = 0;
  let testimonialPosition = 0;
  
  const CARD_WIDTHS = {
    industry: 344,
    testimonial: 364
  };

  /**
   * Initialize all sliders
   */
  function init () {
    initIndustrySlider();
    initTestimonialSlider();
    initProcessTabs();
  }

  /**
   * Initialize industry slider
   */
  function initIndustrySlider () {
    const track = document.querySelector('.industry-track');
    const nextBtn = document.querySelector('.slider-buttons .next');
    const prevBtn = document.querySelector('.slider-buttons .prev');

    if (track && nextBtn && prevBtn) {
      nextBtn.addEventListener('click', function () {
        industryPosition -= CARD_WIDTHS.industry;
        track.style.transform = 'translateX(' + industryPosition + 'px)';
      });

      prevBtn.addEventListener('click', function () {
        industryPosition += CARD_WIDTHS.industry;
        track.style.transform = 'translateX(' + industryPosition + 'px)';
      });
    }
  }

  /**
   * Initialize testimonial slider
   */
  function initTestimonialSlider () {
    const track = document.querySelector('.testimonial-track');
    const nextBtn = document.querySelector('.testimonial-slider .next');
    const prevBtn = document.querySelector('.testimonial-slider .prev');

    if (track && nextBtn && prevBtn) {
      nextBtn.addEventListener('click', function () {
        testimonialPosition -= CARD_WIDTHS.testimonial;
        track.style.transform = 'translateX(' + testimonialPosition + 'px)';
      });

      prevBtn.addEventListener('click', function () {
        testimonialPosition += CARD_WIDTHS.testimonial;
        track.style.transform = 'translateX(' + testimonialPosition + 'px)';
      });
    }
  }

  /**
   * Initialize process tabs
   */
  function initProcessTabs () {
    const tabs = document.querySelectorAll('.tab');

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) {
          t.classList.remove('active');
        });
        tab.classList.add('active');
      });
    });
  }

  // Public API
  return {
    init: init
  };
})();


/**
 * Form Module
 * Handles form submissions
 */
const FormModule = (function () {
  /**
   * Initialize form handling
   */
  function init () {
    const form = document.querySelector('.cta-form');

    if (form) {
      form.addEventListener('submit', handleSubmit);
    }
  }

  /**
   * Handle form submission
   * @param {Event} e - Submit event
   */
  function handleSubmit (e) {
    e.preventDefault();
    // Show success message (replace with actual form submission logic)
    alert('Thank you! Our team will contact you shortly.');
    
    // Reset form after submission
    e.target.reset();
  }

  // Public API
  return {
    init: init
  };
})();


/**
 * Application Initialization
 * Initializes all modules when DOM is ready
 */
document.addEventListener('DOMContentLoaded', function () {
  // Initialize all modules
  StickyHeaderModule.init('stickyHeader', '.product');
  NavigationModule.init();
  ImageGalleryModule.init();
  FAQModule.init();
  SliderModule.init();
  FormModule.init();
});

