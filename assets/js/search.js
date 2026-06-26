/* ============================================
   🔍 Search — Global search with fuzzy matching
   ============================================ */
const Search = (() => {
  let searchIndex = [];
  let initialized = false;

  /**
   * Initialize search index
   */
  async function init() {
    if (initialized) return;
    searchIndex = await DataLoader.getSearchIndex();
    initialized = true;
  }

  /**
   * Simple fuzzy search (substring + scoring)
   */
  function fuzzyMatch(text, query) {
    if (!query) return 1;
    const lower = text.toLowerCase();
    const q = query.toLowerCase();

    // Exact match
    if (lower === q) return 10;
    // Starts with
    if (lower.startsWith(q)) return 8;
    // Contains
    if (lower.includes(q)) return 5;
    // Fuzzy: check if all characters appear in order
    let qi = 0;
    for (let i = 0; i < lower.length && qi < q.length; i++) {
      if (lower[i] === q[qi]) qi++;
    }
    if (qi === q.length) return 2;
    return 0;
  }

  /**
   * Search majors by query
   */
  async function search(query) {
    await init();
    if (!query || query.trim().length < 1) return [];

    const trimmed = query.trim();

    const results = searchIndex
      .map(item => {
        const nameScore = fuzzyMatch(item.name, trimmed) * 3;
        const catScore = fuzzyMatch(item.category, trimmed);
        const subScore = fuzzyMatch(item.subcategory, trimmed);
        const tagScore = item.tags.reduce((s, t) => s + fuzzyMatch(t, trimmed), 0);

        return {
          ...item,
          score: nameScore + catScore + subScore + tagScore
        };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 15);

    return results;
  }

  /**
   * Render search results dropdown
   */
  function renderResults(results, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!results || results.length === 0) {
      container.innerHTML = '<div class="search-result-item"><span class="text-muted">未找到匹配的专业，请尝试其他关键词</span></div>';
      container.classList.add('open');
      return;
    }

    container.innerHTML = results.map(r => `
      <div class="search-result-item" onclick="Router.navigate('/category/${r.categoryId}')">
        <span class="search-result-icon">${r.icon}</span>
        <div class="search-result-info">
          <span class="search-result-name">${esc(r.name)}</span>
          <span class="search-result-category">${esc(r.category)} · ${esc(r.subcategory)}</span>
          <div class="search-result-tags">
            ${r.tags?.slice(0, 3).map(t => `<span class="tag">${esc(t)}</span>`).join('') || ''}
          </div>
        </div>
        <span style="color:var(--pink-mid);font-weight:700;font-size:0.8rem;">${Math.round(r.score)}分</span>
      </div>
    `).join('');

    container.classList.add('open');
  }

  /**
   * Close search dropdown
   */
  function closeDropdown(containerId) {
    const container = document.getElementById(containerId);
    if (container) container.classList.remove('open');
  }

  return { init, search, renderResults, closeDropdown };
})();
