/* ============================================
   🧭 Router — SPA Hash-based Navigation
   支持浏览器前进/后退 + 视图切换
   ============================================ */
const Router = (() => {
  const routes = {};
  let currentView = 'home'; // 'home' | 'category' | 'major'
  let currentParams = {};

  /**
   * Register a route handler
   */
  function on(pattern, handler) {
    routes[pattern] = handler;
  }

  /**
   * Navigate to a path (updates hash, triggers route change)
   */
  function navigate(path) {
    window.location.hash = '#' + path;
  }

  /**
   * Match a route pattern against a path
   */
  function matchRoute(path, pattern) {
    const pathParts = path.split('/').filter(Boolean);
    const patternParts = pattern.split('/').filter(Boolean);
    if (pathParts.length !== patternParts.length) return null;
    const params = {};
    for (let i = 0; i < patternParts.length; i++) {
      if (patternParts[i].startsWith(':')) {
        params[patternParts[i].slice(1)] = decodeURIComponent(pathParts[i]);
      } else if (patternParts[i] !== pathParts[i]) {
        return null;
      }
    }
    return params;
  }

  /**
   * Get current route info
   */
  function getCurrentRoute() {
    const hash = window.location.hash.slice(1) || '/';
    const path = hash.startsWith('/') ? hash.slice(1) : hash;
    return { path };
  }

  /**
   * Handle hash change — dispatch to correct SPA view
   */
  async function handleRoute() {
    const hash = window.location.hash.slice(1) || '/';
    const path = hash.startsWith('/') ? hash.slice(1) : hash;

    const homeWrapper = document.getElementById('homeWrapper');
    const appContent = document.getElementById('appContent');

    if (!path || path === '/' || path === 'home') {
      // --- HOME VIEW ---
      if (homeWrapper) homeWrapper.style.display = '';
      if (appContent) appContent.style.display = 'none';
      currentView = 'home';
      currentParams = {};
      document.title = '找到属于你的专业 | 高考志愿专业探索';
      // Re-render home if needed (tag state preserved)
      await initHomePage();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // --- CATEGORY VIEW ---
    const catMatch = path.match(/^category\/([a-z-]+)$/);
    if (catMatch) {
      const categoryId = catMatch[1];
      if (homeWrapper) homeWrapper.style.display = 'none';
      if (appContent) {
        appContent.style.display = '';
        appContent.innerHTML = '<div class="container"><div class="skeleton" style="height:200px;margin-bottom:1.5rem;"></div><div class="skeleton" style="height:400px;"></div></div>';
      }
      currentView = 'category';
      currentParams = { categoryId };

      const category = await DataLoader.getCategory(categoryId);
      document.title = (category ? category.icon + ' ' + category.name : categoryId) + ' | 高考志愿专业探索';

      if (appContent) {
        await renderSPACategoryPage(appContent, categoryId);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(refreshScrollAnimations, 200);
      return;
    }

    // --- MAJOR VIEW ---
    const majorMatch = path.match(/^major\/([a-z-]+)\/(.+)$/);
    if (majorMatch) {
      const categoryId = majorMatch[1];
      const majorName = decodeURIComponent(majorMatch[2]);
      if (homeWrapper) homeWrapper.style.display = 'none';
      if (appContent) {
        appContent.style.display = '';
        appContent.innerHTML = '<div class="container"><div class="skeleton" style="height:150px;margin-bottom:1rem;"></div><div class="skeleton" style="height:300px;"></div></div>';
      }
      currentView = 'major';
      currentParams = { categoryId, majorName };
      document.title = majorName + ' | 高考志愿专业探索';

      if (appContent) {
        await renderSPAMajorPage(appContent, categoryId, majorName);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(refreshScrollAnimations, 300);
      return;
    }

    // Fallback: go home
    navigate('/');
  }

  /**
   * Get current view state
   */
  function getView() {
    return { view: currentView, params: currentParams };
  }

  /**
   * Initialize router
   */
  function init() {
    window.addEventListener('hashchange', handleRoute);
    // Handle initial route
    handleRoute();
  }

  // Expose globally
  window.navigateTo = function(path) {
    navigate(path);
  };

  return { on, navigate, init, handleRoute, getView };
})();
