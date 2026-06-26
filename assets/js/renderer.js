/* ============================================
   🎨 Renderer — Dynamic DOM + SPA views
   多选标签云 | 匹配度排序 | 大类/专业详情
   ============================================ */

function esc(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ============ STATE ============
let selectedTags = new Set();
let allCategoriesCache = null;
let allTagMapCache = null; // tag → [categoryIds]

// ============ TAG CLOUD (MULTI-SELECT) ============

async function renderTagCloud(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const { tags, tagCategories } = await DataLoader.getAllTags();
  allTagMapCache = tagCategories;

  container.innerHTML = '';
  tags.forEach(tag => {
    const el = document.createElement('span');
    el.className = 'tag';
    if (selectedTags.has(tag)) el.classList.add('active');
    el.textContent = tag;
    el.dataset.tag = tag;
    el.addEventListener('click', () => {
      // Toggle multi-select
      if (selectedTags.has(tag)) {
        selectedTags.delete(tag);
        el.classList.remove('active');
      } else {
        selectedTags.add(tag);
        el.classList.add('active');
      }
      updateMatchDisplay();
    });
    container.appendChild(el);
  });

  updateMatchDisplay();
  setupClearTagsButton();
}

function setupClearTagsButton() {
  const btn = document.getElementById('btnClearTags');
  const hint = document.getElementById('selectedTagsHint');
  if (btn) {
    btn.onclick = () => {
      selectedTags.clear();
      document.querySelectorAll('#tagCloud .tag').forEach(t => t.classList.remove('active'));
      updateMatchDisplay();
    };
  }
}

function updateMatchDisplay() {
  // Update hint bar
  const hint = document.getElementById('selectedTagsHint');
  const display = document.getElementById('selectedTagsDisplay');
  if (hint && display) {
    if (selectedTags.size > 0) {
      hint.style.display = '';
      display.innerHTML = Array.from(selectedTags).map(t =>
        `<span class="tag tag--pink" style="cursor:pointer" onclick="selectedTags.delete('${esc(t)}');updateMatchDisplay();document.querySelector('#tagCloud .tag[data-tag=\\'${esc(t)}\\']')?.classList.remove('active')">${esc(t)} ✕</span>`
      ).join(' ');
    } else {
      hint.style.display = 'none';
    }
  }

  // Calculate and apply match scores
  if (selectedTags.size === 0) {
    resetCategoryCards();
    updateSectionTitles(0);
    return;
  }

  sortAndHighlightCategories();
}

// ============ MATCH SCORING ============

async function sortAndHighlightCategories() {
  const container = document.getElementById('categoryGrid');
  if (!container) return;

  const categories = allCategoriesCache || await DataLoader.getCategories();
  allCategoriesCache = categories;

  // Calculate match score for each category
  const scored = categories.map(cat => {
    const catTags = cat.tags || [];
    const matchedTags = catTags.filter(t => selectedTags.has(t));
    const score = catTags.length > 0 ? matchedTags.length / catTags.length : 0;
    const matchCount = matchedTags.length;
    return { ...cat, score, matchCount, matchedTags };
  });

  // Sort: highest score first, then alphabetically for ties
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.matchCount !== a.matchCount) return b.matchCount - a.matchCount;
    return a.name.localeCompare(b.name);
  });

  const hasMatches = scored.some(c => c.score > 0);
  updateSectionTitles(hasMatches ? scored.filter(c => c.score > 0).length : scored.length);

  // Re-render the card grid in sorted order
  const fragment = document.createDocumentFragment();
  scored.forEach(cat => {
    const totalMajors = cat.subcategories.reduce((sum, sub) => sum + sub.majors.length, 0);
    const pct = Math.round(cat.score * 100);

    const card = document.createElement('div');
    card.className = 'category-card card-hover-lift';
    card.dataset.categoryId = cat.id;
    card.dataset.matchScore = pct;

    if (selectedTags.size > 0) {
      if (pct >= 50) {
        card.classList.add('highlight-card', 'top-match');
      } else if (pct > 0) {
        card.classList.add('highlight-card');
      } else {
        card.classList.add('dimmed-card');
      }
    }

    card.addEventListener('click', () => {
      Router.navigate('category/' + cat.id);
    });

    card.innerHTML = `
      ${pct > 0 ? `<span class="category-match-badge">匹配 ${pct}%</span>` : ''}
      <div class="category-card-content">
        <span class="category-card-icon">${cat.icon}</span>
        <h3 class="category-card-name">${esc(cat.name)}</h3>
        <p class="category-card-desc">${esc(cat.description)}</p>
        ${pct > 0 ? `<p class="category-match-detail">命中兴趣: ${cat.matchedTags.map(t => esc(t)).join('、')}</p>` : ''}
      </div>
      <div class="category-card-tags">
        ${cat.tags.map(t => {
          const isMatched = selectedTags.has(t);
          return `<span class="tag${isMatched ? ' tag--pink' : ''}">${esc(t)}</span>`;
        }).join('')}
      </div>
      <span class="category-card-count">${totalMajors} 个细分专业 · ${cat.subcategories.length} 个专业类</span>
    `;

    fragment.appendChild(card);
  });

  container.innerHTML = '';
  container.appendChild(fragment);
  setTimeout(refreshScrollAnimations, 150);
}

function resetCategoryCards() {
  const container = document.getElementById('categoryGrid');
  if (!container) return;
  // Re-render without sorting (original order)
  renderCategoryCardsGrid();
  updateSectionTitles(0);
}

function updateSectionTitles(matchCount) {
  const title = document.getElementById('categoryGridTitle');
  const subtitle = document.getElementById('categoryGridSubtitle');
  if (title && subtitle) {
    if (matchCount > 0) {
      title.textContent = `🎯 为你推荐 (${matchCount}个匹配)`;
      subtitle.textContent = '按兴趣标签匹配度排序，越靠前越适合你';
    } else {
      title.textContent = '全部学科门类';
      subtitle.textContent = '共14个学科门类，点击进入查看细分专业';
    }
  }
}

// ============ HOME GRID (no scoring, original order) ============

async function renderCategoryCardsGrid() {
  const container = document.getElementById('categoryGrid');
  if (!container) return;

  const categories = allCategoriesCache || await DataLoader.getCategories();
  allCategoriesCache = categories;

  container.innerHTML = '';
  categories.forEach(cat => {
    const totalMajors = cat.subcategories.reduce((sum, sub) => sum + sub.majors.length, 0);

    const card = document.createElement('div');
    card.className = 'category-card card-hover-lift';
    card.dataset.categoryId = cat.id;
    card.addEventListener('click', () => {
      Router.navigate('category/' + cat.id);
    });

    card.innerHTML = `
      <div class="category-card-content">
        <span class="category-card-icon">${cat.icon}</span>
        <h3 class="category-card-name">${esc(cat.name)}</h3>
        <p class="category-card-desc">${esc(cat.description)}</p>
      </div>
      <div class="category-card-tags">
        ${cat.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}
      </div>
      <span class="category-card-count">${totalMajors} 个细分专业 · ${cat.subcategories.length} 个专业类</span>
    `;

    container.appendChild(card);
  });
}

// ============ SPA: CATEGORY DETAIL PAGE ============

async function renderSPACategoryPage(container, categoryId) {
  const category = await DataLoader.getCategory(categoryId);
  if (!category) {
    container.innerHTML = '<div class="container" style="text-align:center;padding:var(--space-4xl);"><p>未找到该学科门类。<a href="#/">返回首页</a></p></div>';
    return;
  }

  const totalMajors = category.subcategories.reduce((sum, sub) => sum + sub.majors.length, 0);

  container.innerHTML = `
    <div class="container">
      <div class="breadcrumb">
        <a href="#/">首页</a>
        <span class="separator">›</span>
        <span class="current">${esc(category.icon)} ${esc(category.name)}</span>
      </div>

      <!-- Category Overview -->
      <div class="category-overview glass-card animate-on-scroll" style="margin-bottom: var(--space-2xl);">
        <div class="category-overview-header">
          <span class="category-overview-icon">${category.icon}</span>
          <div>
            <h1 class="category-overview-title">${esc(category.name)}</h1>
            <p class="category-overview-meta">${totalMajors} 个细分专业 · ${category.subcategories.length} 个专业类 · ${category.majorCount} 备案专业</p>
          </div>
        </div>
        <div class="category-overview-body">
          <div class="category-overview-section">
            <h4>💡 第一性原理</h4>
            <p>${esc(category.firstPrinciple)}</p>
          </div>
          <div class="category-overview-section">
            <h4>🎯 适合人群</h4>
            <p>${category.suitableFor.map(s => esc(s)).join('、')}</p>
          </div>
          <div class="category-overview-section">
            <h4>💼 主要就业方向</h4>
            <p>${esc(category.careerDirection)}</p>
          </div>
          <div class="category-overview-stats">
            <span class="stat-badge">就业率: ${(category.employmentRate * 100).toFixed(0)}%</span>
            ${category.avgSalary ? `<span class="stat-badge">均薪: ¥${(category.avgSalary / 10000).toFixed(1)}万/年</span>` : ''}
          </div>
        </div>
      </div>

      <!-- Filters -->
      <div class="filter-bar animate-on-scroll" style="margin-bottom: var(--space-xl);">
        <input type="text" class="filter-input" id="subcategoryFilter" placeholder="🔍 在当前类别内搜索专业..." oninput="filterSubcategoryMajors()">
        <div class="filter-tags" id="catTagFilters">
          ${category.tags.map(t => `<span class="tag" data-tag="${esc(t)}" onclick="this.classList.toggle('active');filterSubcategoryMajors()">${esc(t)}</span>`).join('')}
        </div>
        <select class="filter-select" id="sortMajors" onchange="filterSubcategoryMajors()">
          <option value="default">默认排序</option>
          <option value="alpha">按字母排序</option>
        </select>
      </div>

      <!-- Subcategory Sections -->
      <div id="subcategorySections">
        ${category.subcategories.map((sub, idx) => `
          <div class="subcategory-block animate-on-scroll" data-subcategory="${esc(sub.name)}" style="animation-delay: ${idx * 0.08}s">
            <h2 class="subcategory-title">${esc(sub.name)} <span class="subcategory-count">${sub.majors.length}个专业</span></h2>
            <div class="card-grid card-grid--small">
              ${sub.majors.map(major => `
                <div class="major-mini-card glass-card card-hover-lift" data-major="${esc(major)}" onclick="Router.navigate('major/${categoryId}/${encodeURIComponent(major)}')">
                  <span class="major-mini-icon">📖</span>
                  <span class="major-mini-name">${esc(major)}</span>
                  <span class="major-mini-arrow">→</span>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function filterSubcategoryMajors() {
  const filterText = document.getElementById('subcategoryFilter')?.value?.toLowerCase() || '';
  document.querySelectorAll('.subcategory-block').forEach(block => {
    const cards = block.querySelectorAll('.major-mini-card');
    let visibleCount = 0;
    cards.forEach(card => {
      const majorName = card.dataset.major.toLowerCase();
      const visible = !filterText || majorName.includes(filterText);
      card.style.display = visible ? '' : 'none';
      if (visible) visibleCount++;
    });
    block.style.display = visibleCount > 0 ? '' : 'none';
  });
}
window.filterSubcategoryMajors = filterSubcategoryMajors;

// ============ SPA: MAJOR DETAIL PAGE ============

async function renderSPAMajorPage(container, categoryId, majorName) {
  const category = await DataLoader.getCategory(categoryId);
  const majorData = await DataLoader.getCategoryMajors(categoryId);
  const reviews = await DataLoader.getReviews();
  const majorDetail = majorData.majors?.find(m => m.name === majorName) || null;
  const majorReviews = reviews.filter(r => r.major === majorName);

  const safeMajorName = esc(majorName);
  const safeCatId = esc(categoryId);

  container.innerHTML = `
    <div class="container">
      <div class="breadcrumb">
        <a href="#/">首页</a>
        <span class="separator">›</span>
        <a href="#/category/${safeCatId}">${category?.icon || ''} ${category?.name || categoryId}</a>
        <span class="separator">›</span>
        <span class="current">${safeMajorName}</span>
      </div>

      <!-- Major Hero -->
      <div class="major-hero glass-card animate-on-scroll" style="margin-bottom: var(--space-2xl);">
        <div class="major-hero-header">
          <h1 class="major-hero-name">${safeMajorName}</h1>
          <div class="major-hero-meta">
            <span class="tag">${esc(category?.name || '')}</span>
            ${majorDetail?.degree ? `<span class="tag tag--pink">${esc(majorDetail.degree)}</span>` : ''}
            ${majorDetail?.duration ? `<span class="tag">${majorDetail.duration}年制</span>` : ''}
          </div>
        </div>
        <div class="major-hero-tags">
          ${(majorDetail?.tags || category?.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join('')}
        </div>
      </div>

      <div class="major-content-grid">
        <!-- First Principle -->
        <section class="major-section glass-card animate-on-scroll">
          <h2 class="major-section-title">💡 第一性原理</h2>
          <div class="major-section-body">
            <p class="major-principle-text">${esc(majorDetail?.firstPrinciple || category?.firstPrinciple || '暂无数据')}</p>
          </div>
        </section>

        <!-- Core Courses -->
        <section class="major-section glass-card animate-on-scroll">
          <h2 class="major-section-title">📚 核心课程</h2>
          <div class="major-section-body">
            ${majorDetail?.courses?.length ? `
              <div class="course-list">
                ${majorDetail.courses.map(c => `
                  <div class="course-item">
                    <span class="course-name">${esc(c.name)}</span>
                    <span class="course-difficulty">${'⭐'.repeat(c.difficulty || 3)}</span>
                    <span class="course-semester">第${c.semester || '?'}学期</span>
                  </div>
                `).join('')}
              </div>
            ` : '<p class="text-muted">核心课程数据采集中，敬请期待...</p>'}
          </div>
        </section>

        <!-- Admission Requirements -->
        <section class="major-section glass-card animate-on-scroll">
          <h2 class="major-section-title">📋 录取要求</h2>
          <div class="major-section-body">
            <div class="requirement-blocks">
              <div class="req-block">
                <h4>选科要求</h4>
                <p>${majorDetail?.requirements?.subjects?.map(s => esc(s)).join('、') || '以各高校招生简章为准'}</p>
              </div>
              <div class="req-block">
                <h4>分数区间（参考）</h4>
                <p>${majorDetail?.requirements?.scoreRange ? `${majorDetail.requirements.scoreRange.min} - ${majorDetail.requirements.scoreRange.max} 分` : '以各省份实际录取为准'}</p>
              </div>
              <div class="req-block">
                <h4>竞争激烈程度</h4>
                <p class="competition-level">${esc(majorDetail?.requirements?.competitiveLevel || '中等')}</p>
              </div>
            </div>
          </div>
        </section>

        <!-- Career & Salary -->
        <section class="major-section glass-card animate-on-scroll">
          <h2 class="major-section-title">💰 就业前景与薪资</h2>
          <div class="major-section-body">
            ${majorDetail?.career ? `
              <div class="career-stats">
                <div class="career-stat">
                  <span class="career-stat-value">${(majorDetail.career.employmentRate * 100).toFixed(1)}%</span>
                  <span class="career-stat-label">就业率</span>
                </div>
                <div class="career-stat">
                  <span class="career-stat-value">¥${(majorDetail.career.avgSalary3yr / 10000).toFixed(1)}万</span>
                  <span class="career-stat-label">毕业3年均薪</span>
                </div>
                <div class="career-stat">
                  <span class="career-stat-value">¥${(majorDetail.career.avgSalary5yr / 10000).toFixed(1)}万</span>
                  <span class="career-stat-label">毕业5年均薪</span>
                </div>
              </div>
              <div class="career-directions">
                <h4>主要就业方向</h4>
                <div class="direction-tags">
                  ${majorDetail.career.directions.map(d => `<span class="tag tag--pink">${esc(d)}</span>`).join('')}
                </div>
              </div>
              <div class="salary-chart" style="margin-top:var(--space-lg);">
                <h4>薪资走势（示意）</h4>
                <div class="chart-bars">
                  ${[
                    { year: '应届', salary: majorDetail.career.avgSalary3yr * 0.7 },
                    { year: '3年', salary: majorDetail.career.avgSalary3yr },
                    { year: '5年', salary: majorDetail.career.avgSalary5yr },
                    { year: '10年', salary: majorDetail.career.avgSalary5yr * 1.5 }
                  ].map((d, i) => `
                    <div class="chart-bar-group">
                      <div class="chart-bar" style="height:${Math.min(d.salary / 500000 * 100, 100)}%;animation-delay:${i * 0.15}s">
                        <span class="chart-bar-value">¥${(d.salary / 10000).toFixed(1)}万</span>
                      </div>
                      <span class="chart-bar-label">${d.year}</span>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : `<div class="career-stats">
              <div class="career-stat"><span class="career-stat-value">${category ? (category.employmentRate * 100).toFixed(1) : '--'}%</span><span class="career-stat-label">大类平均就业率</span></div>
              <div class="career-stat"><span class="career-stat-value">${category?.avgSalary ? '¥' + (category.avgSalary / 10000).toFixed(1) + '万' : '--'}</span><span class="career-stat-label">大类平均薪资</span></div>
            </div>`}
          </div>
        </section>

        <!-- Pitfalls -->
        <section class="major-section glass-card animate-on-scroll pitfall-section">
          <h2 class="major-section-title" style="color:var(--coral);">⚠️ 避坑专区</h2>
          <div class="major-section-body">
            <ul class="pitfall-list">
              ${majorDetail?.pitfalls?.length ? majorDetail.pitfalls.map(p => `<li class="pitfall-item">⚠️ ${esc(p)}</li>`).join('') : `
                <li class="pitfall-item">⚠️ 请确认该专业在目标院校的实际情况（师资、实验条件、培养方案）</li>
                <li class="pitfall-item">⚠️ 注意区分名称相似但内容差异大的专业（如「信息与计算科学」属于数学类而非计算机类）</li>
                <li class="pitfall-item">⚠️ 参考近3年录取位次变化趋势，避免只看分数不看位次</li>
              `}
            </ul>
          </div>
        </section>

        <!-- Reviews -->
        <section class="major-section glass-card animate-on-scroll">
          <h2 class="major-section-title">🗣 学长学姐说</h2>
          <div class="major-section-body">
            ${majorReviews.length > 0 ? `
              <div class="review-list">
                ${majorReviews.map(r => `
                  <div class="review-card">
                    <div class="review-header">
                      <span class="review-source">${esc(r.source)}</span>
                      <span class="review-rating">${'⭐'.repeat(r.rating)}</span>
                    </div>
                    <p class="review-content">${esc(r.content)}</p>
                  </div>
                `).join('')}
              </div>
            ` : `<div class="review-list">
              <div class="review-card"><div class="review-header"><span class="review-source">数据说明</span></div><p class="review-content">该专业学长学姐评价正在收集中。欢迎贡献你的真实体验！热门专业评价优先更新。</p></div>
            </div>`}
          </div>
        </section>

        <!-- Video -->
        <section class="major-section glass-card animate-on-scroll">
          <h2 class="major-section-title">🎬 视频讲解</h2>
          <div class="major-section-body">
            ${majorDetail?.videoId ? `
              <div class="video-embed">
                <iframe src="https://player.bilibili.com/player.html?bvid=${esc(majorDetail.videoId)}&page=1&high_quality=1"
                  allowfullscreen style="width:100%;height:400px;border-radius:var(--radius-md);border:none;"></iframe>
              </div>
            ` : `<div class="video-placeholder"><p>📹 该专业讲解视频搜索中...</p><p class="text-muted">我们将从B站和YouTube搜索该专业的优质讲解视频</p></div>`}
            <button class="btn btn-outline tts-btn" onclick="TTS.speak('${esc(majorDetail?.firstPrinciple || category?.firstPrinciple || majorName)}', '${safeMajorName}')">
              🔊 TTS语音播报
            </button>
          </div>
        </section>
      </div>

      <!-- Actions -->
      <div class="major-actions" style="margin-top:var(--space-2xl);margin-bottom:var(--space-3xl);text-align:center;">
        <button class="btn btn-primary" onclick="Compare.addMajor('${safeMajorName}', '${safeCatId}')">📊 加入对比</button>
        <button class="btn btn-outline" onclick="Router.navigate('category/${safeCatId}')">← 返回大类</button>
      </div>
    </div>
  `;

  setTimeout(refreshScrollAnimations, 200);
}

// ============ EXPOSE GLOBALLY ============
window.renderTagCloud = renderTagCloud;
window.renderCategoryCardsGrid = renderCategoryCardsGrid;
window.renderSPACategoryPage = renderSPACategoryPage;
window.renderSPAMajorPage = renderSPAMajorPage;
window.updateMatchDisplay = updateMatchDisplay;
window.selectedTags = selectedTags;
