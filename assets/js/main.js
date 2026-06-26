/* ============================================
   🚀 Main — SPA Application Entry Point
   ============================================ */

document.addEventListener('DOMContentLoaded', async () => {
  console.log('🎓 MajorExplorer SPA initializing...');

  // --- Common initialization ---
  initScrollAnimations();
  initParallax();
  setupGlobalSearch();

  // --- Initialize SPA Router ---
  Router.init();

  // --- Update compare badge ---
  updateCompareBadge();

  // --- Nav logo click returns home ---
  document.getElementById('navLogo')?.addEventListener('click', (e) => {
    e.preventDefault();
    Router.navigate('/');
  });
  document.getElementById('navHome')?.addEventListener('click', (e) => {
    e.preventDefault();
    Router.navigate('/');
  });

  console.log('✅ MajorExplorer SPA ready');
});

/**
 * Initialize the home page (called by router or on first load)
 */
async function initHomePage() {
  // Render tag cloud (preserves selectedTags state)
  await renderTagCloud('tagCloud');

  // Render category cards (uses scoring if tags selected)
  if (selectedTags.size > 0) {
    await sortAndHighlightCategories();
  } else {
    await renderCategoryCardsGrid();
  }

  // Refresh scroll animations
  setTimeout(refreshScrollAnimations, 150);

  // Animate stat numbers once
  animateStatsOnce();
}

let statsAnimated = false;
function animateStatsOnce() {
  if (statsAnimated) return;
  const statsSection = document.getElementById('statsSection');
  if (!statsSection) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCountUp(document.getElementById('statMajors'), 14, 1200);
        animateCountUp(document.getElementById('statSubcategories'), 92, 1200);
        animateCountUp(document.getElementById('statMajorsTotal'), 816, 1500);
        statsAnimated = true;
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  observer.observe(statsSection);
}

/**
 * Setup global search bar
 */
function setupGlobalSearch() {
  const input = document.getElementById('globalSearchInput');
  const dropdown = document.getElementById('searchDropdown');
  if (!input || !dropdown) return;

  let debounceTimer;
  input.addEventListener('input', async () => {
    clearTimeout(debounceTimer);
    const query = input.value.trim();
    if (query.length < 1) {
      Search.closeDropdown('searchDropdown');
      return;
    }
    debounceTimer = setTimeout(async () => {
      const results = await Search.search(query);
      Search.renderResults(results, 'searchDropdown');
    }, 250);
  });

  input.addEventListener('focus', () => {
    if (input.value.trim().length >= 1) {
      input.dispatchEvent(new Event('input'));
    }
  });

  document.addEventListener('click', (e) => {
    if (!input.contains(e.target) && !dropdown.contains(e.target)) {
      Search.closeDropdown('searchDropdown');
    }
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      Search.closeDropdown('searchDropdown');
      input.blur();
    }
  });
}

/**
 * Update the compare badge in nav
 */
function updateCompareBadge() {
  const badge = document.getElementById('compareBadge');
  if (!badge) return;
  const list = Compare.getList();
  if (list.length > 0) {
    badge.textContent = list.length;
    badge.style.display = '';
  }
}

// Expose globally
window.initHomePage = initHomePage;
