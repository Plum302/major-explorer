/* ============================================
   ✨ Animations — Scroll & interaction animations
   ============================================ */

/**
 * Initialize scroll-based animations using Intersection Observer
 */
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // For staggered children, also observe them
        const staggerContainer = entry.target.closest('.stagger-children');
        if (staggerContainer) {
          staggerContainer.querySelectorAll('.animate-on-scroll, .animate-on-scroll--left, .animate-on-scroll--right').forEach(child => {
            child.classList.add('visible');
          });
        }
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  document.querySelectorAll('.animate-on-scroll, .animate-on-scroll--left, .animate-on-scroll--right').forEach(el => {
    observer.observe(el);
  });

  return observer;
}

/**
 * Refresh scroll animations (call after dynamic content load)
 */
function refreshScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  document.querySelectorAll('.animate-on-scroll:not(.visible), .animate-on-scroll--left:not(.visible), .animate-on-scroll--right:not(.visible)').forEach(el => {
    observer.observe(el);
  });
}

/**
 * Ripple effect on click
 */
function createRipple(event) {
  const btn = event.currentTarget;
  if (!btn.classList.contains('ripple-container')) {
    btn.classList.add('ripple-container');
  }

  const ripple = document.createElement('span');
  ripple.className = 'ripple-effect';

  const rect = btn.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const x = event.clientX - rect.left - size / 2;
  const y = event.clientY - rect.top - size / 2;

  ripple.style.width = ripple.style.height = `${size}px`;
  ripple.style.left = `${x}px`;
  ripple.style.top = `${y}px`;

  btn.appendChild(ripple);

  ripple.addEventListener('animationend', () => {
    ripple.remove();
  });
}

/**
 * Number counting animation
 */
function animateCountUp(el, target, duration = 1500) {
  const start = performance.now();
  const from = 0;

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out expo
    const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
    const current = Math.floor(from + (target - from) * eased);

    el.textContent = current;

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.textContent = target;
    }
  }

  requestAnimationFrame(update);
}

/**
 * Parallax effect on scroll
 */
function initParallax() {
  const elements = document.querySelectorAll('[data-parallax]');

  function update() {
    const scrollY = window.scrollY;
    elements.forEach(el => {
      const speed = parseFloat(el.dataset.parallax) || 0.5;
      const offset = scrollY * speed;
      el.style.transform = `translateY(${offset}px)`;
    });
  }

  window.addEventListener('scroll', update, { passive: true });
}

/**
 * Staggered card entrance
 */
function staggerEntrance(container, delay = 80) {
  const children = container.children;
  Array.from(children).forEach((child, i) => {
    child.style.opacity = '0';
    child.style.transform = 'translateY(20px)';
    child.style.transition = `opacity 0.5s var(--ease-out-expo) ${i * delay}ms, transform 0.5s var(--ease-out-expo) ${i * delay}ms`;

    requestAnimationFrame(() => {
      child.style.opacity = '1';
      child.style.transform = 'translateY(0)';
    });
  });
}

// Attach ripple to all buttons
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', createRipple);
  });
});

// Expose globally
window.initScrollAnimations = initScrollAnimations;
window.refreshScrollAnimations = refreshScrollAnimations;
window.createRipple = createRipple;
window.animateCountUp = animateCountUp;
window.initParallax = initParallax;
window.staggerEntrance = staggerEntrance;
