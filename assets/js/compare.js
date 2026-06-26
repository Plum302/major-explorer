/* ============================================
   📊 Compare — Professional comparison tool
   ============================================ */
const Compare = (() => {
  const STORAGE_KEY = 'major_compare_list';
  let compareList = [];

  /**
   * Initialize compare from localStorage
   */
  function init() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      compareList = stored ? JSON.parse(stored) : [];
    } catch {
      compareList = [];
    }
    updateCompareUI();
  }

  /**
   * Add a major to comparison list
   */
  function addMajor(name, categoryId) {
    if (compareList.length >= 4) {
      alert('最多只能对比4个专业。请先移除一个再添加。');
      return false;
    }

    if (compareList.find(m => m.name === name)) {
      alert('该专业已在对比列表中');
      return false;
    }

    compareList.push({ name, categoryId, addedAt: Date.now() });

    // Add animation feedback
    const compareLink = document.querySelector('[data-link="compare"]');
    if (compareLink) {
      compareLink.classList.add('tag-active');
      setTimeout(() => compareLink.classList.remove('tag-active'), 400);
    }

    save();
    updateCompareUI();
    return true;
  }

  /**
   * Remove a major from comparison list
   */
  function removeMajor(name) {
    compareList = compareList.filter(m => m.name !== name);
    save();
    updateCompareUI();
  }

  /**
   * Clear all compared majors
   */
  function clearAll() {
    if (compareList.length === 0) return;
    compareList = [];
    save();
    updateCompareUI();
  }

  /**
   * Get compare list
   */
  function getList() {
    return [...compareList];
  }

  /**
   * Save to localStorage
   */
  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(compareList));
  }

  /**
   * Update compare count badge in nav
   */
  function updateCompareUI() {
    const badge = document.getElementById('compareBadge');
    if (badge) {
      badge.textContent = compareList.length;
      badge.style.display = compareList.length > 0 ? '' : 'none';
    }

    // Update compare page if active
    const comparePage = document.getElementById('comparePageContent');
    if (comparePage) {
      renderComparePage();
    }
  }

  /**
   * Render the compare page
   */
  async function renderComparePage() {
    const container = document.getElementById('comparePageContent');
    if (!container) return;

    if (compareList.length === 0) {
      container.innerHTML = `
        <div class="container" style="text-align:center;padding:var(--space-4xl) 0;">
          <div class="glass-card" style="padding:var(--space-3xl);max-width:500px;margin:0 auto;">
            <span style="font-size:3rem;">📊</span>
            <h2 style="margin:var(--space-md) 0;">还没有添加对比专业</h2>
            <p style="color:var(--text-secondary);margin-bottom:var(--space-xl);">在浏览专业时点击「加入对比」按钮，即可在此处进行并排对比分析。</p>
            <a href="index.html" class="btn btn-primary">去浏览专业 →</a>
          </div>
        </div>
      `;
      return;
    }

    // Load data for each compared major
    const categories = await DataLoader.getCategories();
    const majorsData = [];

    for (const item of compareList) {
      const cat = categories.find(c => c.id === item.categoryId);
      const catMajors = await DataLoader.getCategoryMajors(item.categoryId);
      const majorDetail = catMajors.majors?.find(m => m.name === item.name) || null;

      majorsData.push({
        name: item.name,
        category: cat?.name || item.categoryId,
        icon: cat?.icon || '📖',
        detail: majorDetail,
        categoryData: cat
      });
    }

    container.innerHTML = `
      <div class="container">
        <div class="breadcrumb">
          <a href="index.html">首页</a>
          <span class="separator">›</span>
          <span class="current">📊 专业对比</span>
        </div>

        <div class="compare-header animate-on-scroll" style="margin-bottom:var(--space-2xl);">
          <h1>专业对比分析</h1>
          <p>共 ${compareList.length} 个专业 · <button class="btn btn-ghost" onclick="Compare.clearAll()" style="color:var(--coral);">清空全部</button></p>
        </div>

        <!-- Comparison Table -->
        <div class="compare-table-wrapper glass-card animate-on-scroll" style="overflow-x:auto;">
          <table class="compare-table">
            <thead>
              <tr>
                <th class="compare-label-col">对比维度</th>
                ${majorsData.map(m => `
                  <th class="compare-major-col">
                    <div class="compare-major-header">
                      <span>${m.icon}</span>
                      <strong>${esc(m.name)}</strong>
                      <span class="tag">${esc(m.category)}</span>
                      <button class="btn btn-ghost btn-icon" onclick="Compare.removeMajor('${esc(m.name)}')" title="移除">✕</button>
                    </div>
                  </th>
                `).join('')}
              </tr>
            </thead>
            <tbody>
              <!-- 学位类型 -->
              <tr class="compare-row">
                <td class="compare-label">🎓 学位类型</td>
                ${majorsData.map(m => `<td>${esc(m.detail?.degree || m.categoryData?.subcategories?.[0]?.majors?.[0] || '详见招生简章')}</td>`).join('')}
              </tr>
              <!-- 学制 -->
              <tr class="compare-row">
                <td class="compare-label">⏱ 学制</td>
                ${majorsData.map(m => `<td>${m.detail?.duration || 4} 年</td>`).join('')}
              </tr>
              <!-- 就业率 -->
              <tr class="compare-row">
                <td class="compare-label">📈 就业率</td>
                ${majorsData.map(m => {
                  const rate = m.detail?.career?.employmentRate || m.categoryData?.employmentRate || 0;
                  return `<td class="${rate >= 0.9 ? 'compare-highlight-green' : ''}">${(rate * 100).toFixed(1)}%</td>`;
                }).join('')}
              </tr>
              <!-- 平均薪资 -->
              <tr class="compare-row">
                <td class="compare-label">💰 均薪（3年）</td>
                ${majorsData.map(m => {
                  const salary = m.detail?.career?.avgSalary3yr || m.categoryData?.avgSalary || 0;
                  return `<td class="${salary >= 200000 ? 'compare-highlight-green' : ''}">¥${(salary / 10000).toFixed(1)}万</td>`;
                }).join('')}
              </tr>
              <!-- 核心课程数 -->
              <tr class="compare-row">
                <td class="compare-label">📚 核心课程</td>
                ${majorsData.map(m => {
                  const courses = m.detail?.courses || [];
                  return `<td>${courses.length > 0 ? courses.slice(0, 4).map(c => esc(c.name)).join('、') + '等' : '数据采集中'}</td>`;
                }).join('')}
              </tr>
              <!-- 选科要求 -->
              <tr class="compare-row">
                <td class="compare-label">🔬 选科要求</td>
                ${majorsData.map(m => `<td>${m.detail?.requirements?.subjects?.join('、') || '详见各校简章'}</td>`).join('')}
              </tr>
              <!-- 竞争程度 -->
              <tr class="compare-row">
                <td class="compare-label">⚡ 竞争程度</td>
                ${majorsData.map(m => `<td>${esc(m.detail?.requirements?.competitiveLevel || '中等')}</td>`).join('')}
              </tr>
              <!-- 避坑 -->
              <tr class="compare-row">
                <td class="compare-label" style="color:var(--coral);">⚠️ 注意</td>
                ${majorsData.map(m => `<td style="font-size:var(--text-small);">${(m.detail?.pitfalls || ['请进一步了解该专业在目标院校的具体情况']).slice(0, 2).map(p => '• ' + esc(p)).join('<br>')}</td>`).join('')}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // Initialize on load
  init();

  return { addMajor, removeMajor, clearAll, getList, init, renderComparePage };
})();
