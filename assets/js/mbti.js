/* ============================================
   🧠 MBTI / Interest Test — Personality-profession matching
   ============================================ */
const MBTITest = (() => {
  // Quick test (12 questions)
  const quickQuestions = [
    { id: 'q1', text: '在团队项目中，你更倾向于？', options: [
      { text: '提出创意和想法', score: { N: 2, P: 1 } },
      { text: '制定计划和执行', score: { S: 2, J: 1 } }
    ]},
    { id: 'q2', text: '周末你更喜欢？', options: [
      { text: '和朋友聚会、参加活动', score: { E: 2 } },
      { text: '在家看书、独处充电', score: { I: 2 } }
    ]},
    { id: 'q3', text: '学习新知识时，你更看重？', options: [
      { text: '理论框架和底层原理', score: { N: 2, T: 1 } },
      { text: '实际应用和操作步骤', score: { S: 2, F: 1 } }
    ]},
    { id: 'q4', text: '做决定时，你更依赖？', options: [
      { text: '数据分析和逻辑推理', score: { T: 2 } },
      { text: '直觉和他人感受', score: { F: 2 } }
    ]},
    { id: 'q5', text: '面对一个新项目，你通常？', options: [
      { text: '先制定详细计划再行动', score: { J: 2 } },
      { text: '边做边调整，保持灵活', score: { P: 2 } }
    ]},
    { id: 'q6', text: '在社交场合，你通常是？', options: [
      { text: '主动认识新朋友，精力充沛', score: { E: 2 } },
      { text: '和熟悉的人待在一起，保持低调', score: { I: 2 } }
    ]},
    { id: 'q7', text: '解决难题时，你倾向于？', options: [
      { text: '系统分析，找到最优解', score: { T: 2, J: 1 } },
      { text: '头脑风暴，尝试多种可能', score: { F: 1, P: 2 } }
    ]},
    { id: 'q8', text: '你更容易被什么打动？', options: [
      { text: '一个逻辑严密、数据扎实的论点', score: { T: 2 } },
      { text: '一个感人至深、引发共鸣的故事', score: { F: 2 } }
    ]},
    { id: 'q9', text: '对于未来的规划，你？', options: [
      { text: '有清晰的5年目标和路径', score: { J: 2, S: 1 } },
      { text: '有大概方向，保持开放心态', score: { P: 2, N: 1 } }
    ]},
    { id: 'q10', text: '哪种活动更让你感到满足？', options: [
      { text: '动手制作、修理、搭建实物', score: { S: 2 } },
      { text: '构思创意、写作、设计概念', score: { N: 2 } }
    ]},
    { id: 'q11', text: '团队讨论中，你的角色通常是？', options: [
      { text: '活跃的发言者和推动者', score: { E: 2 } },
      { text: '专注的倾听者和思考者', score: { I: 2 } }
    ]},
    { id: 'q12', text: '面对规则和传统，你的态度是？', options: [
      { text: '尊重规则，按既定流程办事', score: { S: 1, J: 2 } },
      { text: '质疑规则，寻找更好的方式', score: { N: 1, P: 2 } }
    ]}
  ];

  // Full test additional questions (28 total = 12 quick + 16 extra)
  const fullQuestions = [
    ...quickQuestions,
    { id: 'q13', text: '阅读一本书时，你更关注？', options: [
      { text: '具体情节、人物和细节描写', score: { S: 2 } },
      { text: '主题思想、隐喻和深层含义', score: { N: 2 } }
    ]},
    { id: 'q14', text: '面对冲突，你倾向于？', options: [
      { text: '直接面对，理性沟通解决', score: { T: 1, E: 1 } },
      { text: '先缓一缓，照顾各方情绪', score: { F: 2, I: 1 } }
    ]},
    { id: 'q15', text: '你的桌面/房间通常是？', options: [
      { text: '整洁有序，东西各归其位', score: { J: 2 } },
      { text: '创意性混乱，但我知道东西在哪', score: { P: 2 } }
    ]},
    { id: 'q16', text: '哪种工作环境更适合你？', options: [
      { text: '稳定、有明确职责和晋升路径', score: { S: 1, J: 2 } },
      { text: '灵活、可以不断尝试新事物的创业氛围', score: { N: 1, P: 2 } }
    ]},
    { id: 'q17', text: '当朋友遇到困难时，你首先会？', options: [
      { text: '帮ta分析问题，给出解决方案', score: { T: 2 } },
      { text: '倾听和理解，给予情感支持', score: { F: 2 } }
    ]},
    { id: 'q18', text: '你更喜欢哪种学习方式？', options: [
      { text: '听讲座、看视频、阅读教材', score: { I: 1 } },
      { text: '小组讨论、动手实验、实地考察', score: { E: 1, S: 1 } }
    ]},
    { id: 'q19', text: '旅行时，你更倾向于？', options: [
      { text: '提前做好攻略，按计划走', score: { J: 2 } },
      { text: '随心所欲，走到哪玩到哪', score: { P: 2 } }
    ]},
    { id: 'q20', text: '你更欣赏哪种类型的人？', options: [
      { text: '理性客观、有一说一', score: { T: 2 } },
      { text: '温暖体贴、善解人意', score: { F: 2 } }
    ]},
    { id: 'q21', text: '对于新技术/新工具，你通常？', options: [
      { text: '喜欢研究原理，了解底层机制', score: { N: 2 } },
      { text: '快速上手使用，在实践中学习', score: { S: 2 } }
    ]},
    { id: 'q22', text: '哪种类型的任务让你更有成就感？', options: [
      { text: '完成一个有明确标准和deadline的项目', score: { J: 2 } },
      { text: '探索一个开放性问题，找到创新解决方案', score: { P: 2, N: 1 } }
    ]},
    { id: 'q23', text: '在信息过载时，你通常？', options: [
      { text: '抓取关键数据和事实', score: { S: 1, T: 1 } },
      { text: '感知整体趋势和模式', score: { N: 2 } }
    ]},
    { id: 'q24', text: '你的好朋友会形容你是？', options: [
      { text: '热情外向，聚会中的焦点', score: { E: 2 } },
      { text: '安静内敛，值得信赖的倾听者', score: { I: 2 } }
    ]},
    { id: 'q25', text: '对于不确定的事情，你？', options: [
      { text: '感到不安，尽快做出决定', score: { J: 2 } },
      { text: '享受可能性，保持开放选项', score: { P: 2 } }
    ]},
    { id: 'q26', text: '你更擅长？', options: [
      { text: '记住具体的事实、数字和细节', score: { S: 2 } },
      { text: '记住概念、理论和抽象模式', score: { N: 2 } }
    ]},
    { id: 'q27', text: '做选择时，你优先考虑？', options: [
      { text: '公平和一致性', score: { T: 2 } },
      { text: '同理心和个人情况', score: { F: 2 } }
    ]},
    { id: 'q28', text: '空闲时间，你更容易？', options: [
      { text: '按计划完成待办清单', score: { J: 2 } },
      { text: '随性而为，做当下想做的事', score: { P: 2 } }
    ]}
  ];

  // MBTI type to category mapping
  const mbtiCategoryMap = {
    'INTJ': ['science', 'engineering', 'interdisciplinary'],
    'INTP': ['science', 'philosophy', 'engineering'],
    'ENTJ': ['management', 'economics', 'law'],
    'ENTP': ['engineering', 'economics', 'law'],
    'INFJ': ['education', 'literature', 'psychology_science'],
    'INFP': ['literature', 'art', 'philosophy'],
    'ENFJ': ['education', 'management', 'literature'],
    'ENFP': ['literature', 'art', 'education'],
    'ISTJ': ['management', 'economics', 'engineering'],
    'ISFJ': ['medicine', 'education', 'management'],
    'ESTJ': ['management', 'law', 'military'],
    'ESFJ': ['medicine', 'education', 'management'],
    'ISTP': ['engineering', 'agriculture', 'science'],
    'ISFP': ['art', 'medicine', 'agriculture'],
    'ESTP': ['economics', 'management', 'military'],
    'ESFP': ['art', 'education', 'literature']
  };

  let currentQuestions = [];
  let currentAnswers = {};
  let currentQuestionIndex = 0;
  let testMode = 'quick'; // 'quick' | 'full'

  /**
   * Start a test
   */
  function startTest(mode = 'quick') {
    testMode = mode;
    currentQuestions = mode === 'full' ? fullQuestions : quickQuestions;
    currentAnswers = {};
    currentQuestionIndex = 0;
    renderQuestion();
  }

  /**
   * Render current question
   */
  function renderQuestion() {
    const container = document.getElementById('testContainer');
    if (!container) return;

    if (currentQuestionIndex >= currentQuestions.length) {
      showResults();
      return;
    }

    const q = currentQuestions[currentQuestionIndex];
    const progress = ((currentQuestionIndex / currentQuestions.length) * 100).toFixed(0);

    container.innerHTML = `
      <div class="test-progress" style="margin-bottom:var(--space-xl);">
        <div class="test-progress-bar">
          <div class="progress-bar-fill" style="width:${progress}%;background:var(--gradient-primary-vivid);height:6px;border-radius:var(--radius-full);transition:width 0.5s var(--ease-out-expo);"></div>
        </div>
        <span class="test-progress-text">${currentQuestionIndex + 1} / ${currentQuestions.length}</span>
      </div>
      <div class="test-question glass-card scale-in" style="padding:var(--space-2xl);text-align:center;">
        <h3 style="font-size:var(--text-subcategory);margin-bottom:var(--space-xl);">${esc(q.text)}</h3>
        <div class="test-options" style="display:flex;flex-direction:column;gap:var(--space-md);max-width:500px;margin:0 auto;">
          ${q.options.map((opt, i) => `
            <button class="btn btn-outline test-option" style="padding:1rem 1.5rem;text-align:left;font-weight:500;animation:slide-up 0.4s var(--ease-out-back) ${i * 0.1}s forwards;opacity:0;"
              onclick="MBTITest.answer('${q.id}', ${i})">
              ${esc(opt.text)}
            </button>
          `).join('')}
        </div>
      </div>
      <div style="text-align:center;margin-top:var(--space-lg);">
        <button class="btn btn-ghost" onclick="MBTITest.prevQuestion()" ${currentQuestionIndex === 0 ? 'disabled' : ''}>
          ← 上一题
        </button>
      </div>
    `;
  }

  /**
   * Answer a question and advance
   */
  function answer(questionId, optionIndex) {
    const q = currentQuestions.find(q => q.id === questionId);
    if (!q) return;

    currentAnswers[questionId] = q.options[optionIndex].score;
    currentQuestionIndex++;

    if (currentQuestionIndex < currentQuestions.length) {
      renderQuestion();
    } else {
      showResults();
    }
  }

  /**
   * Go to previous question
   */
  function prevQuestion() {
    if (currentQuestionIndex > 0) {
      currentQuestionIndex--;
      renderQuestion();
    }
  }

  /**
   * Calculate MBTI type from scores
   */
  function calculateType() {
    const scores = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };

    Object.values(currentAnswers).forEach(scoreObj => {
      Object.entries(scoreObj).forEach(([key, val]) => {
        scores[key] = (scores[key] || 0) + val;
      });
    });

    const type = [
      scores.E >= scores.I ? 'E' : 'I',
      scores.S > scores.N ? 'S' : 'N',
      scores.T > scores.F ? 'T' : 'F',
      scores.J > scores.P ? 'J' : 'P'
    ].join('');

    return { type, scores };
  }

  /**
   * Show test results
   */
  async function showResults() {
    const container = document.getElementById('testContainer');
    if (!container) return;

    const { type, scores } = calculateType();
    const recommendedCategories = mbtiCategoryMap[type] || ['management', 'literature', 'education'];
    const categories = await DataLoader.getCategories();

    const matchedCategories = recommendedCategories
      .map(id => categories.find(c => c.id === id))
      .filter(Boolean);

    // Type descriptions
    const typeDescriptions = {
      'INTJ': '建筑师 — 战略思维者，独立、果断、有远见',
      'INTP': '逻辑学家 — 创新思辨者，安静、分析力强',
      'ENTJ': '指挥官 — 大胆领导，善于组织和执行',
      'ENTP': '辩论家 — 聪明好奇，擅长发现可能性',
      'INFJ': '提倡者 — 安静神秘，有坚定的理想',
      'INFP': '调停者 — 诗意善良，追求意义和价值',
      'ENFJ': '主人公 — 富有魅力，激励他人成长',
      'ENFP': '竞选者 — 热情创造，享受社交和探索',
      'ISTJ': '物流师 — 务实可靠，注重事实和秩序',
      'ISFJ': '守卫者 — 专注奉献，保护所爱之人',
      'ESTJ': '总经理 — 出色管理者，注重效率和规则',
      'ESFJ': '执政官 — 热心周到，乐于助人',
      'ISTP': '鉴赏家 — 大胆实践，精通工具和技术',
      'ISFP': '探险家 — 灵活迷人，享受探索新事物',
      'ESTP': '企业家 — 精明务实，享受冒险和行动',
      'ESFP': '表演者 — 自发热情，热爱生活和舞台'
    };

    container.innerHTML = `
      <div class="test-results fade-in">
        <!-- MBTI Type Card -->
        <div class="glass-card scale-in" style="text-align:center;padding:var(--space-3xl);margin-bottom:var(--space-2xl);max-width:500px;margin-left:auto;margin-right:auto;">
          <span style="font-size:4rem;display:block;margin-bottom:var(--space-md);">🧠</span>
          <h1 style="font-size:3rem;font-weight:800;background:var(--gradient-primary-vivid);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;">${type}</h1>
          <p style="font-size:var(--text-subcategory);color:var(--text-secondary);margin-bottom:var(--space-md);">${typeDescriptions[type] || '独特的你'}</p>
          <p style="color:var(--text-muted);font-size:var(--text-small);">测试模式：${testMode === 'full' ? '专业型28题' : '趣味型12题'}</p>
        </div>

        <!-- Dimension Scores -->
        <div class="glass-card animate-on-scroll" style="padding:var(--space-xl);margin-bottom:var(--space-2xl);">
          <h3 style="margin-bottom:var(--space-lg);">各维度得分</h3>
          <div class="dimension-bars">
            ${[
              { left: '外向 E', right: '内向 I', e: scores.E, i: scores.I },
              { left: '实感 S', right: '直觉 N', e: scores.S, i: scores.N },
              { left: '思考 T', right: '情感 F', e: scores.T, i: scores.F },
              { left: '判断 J', right: '感知 P', e: scores.J, i: scores.P }
            ].map(d => {
              const total = d.e + d.i || 1;
              const leftPct = (d.e / total * 100).toFixed(0);
              const rightPct = (d.i / total * 100).toFixed(0);
              return `
                <div class="dimension-bar-row" style="margin-bottom:var(--space-md);">
                  <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
                    <span style="font-size:var(--text-small);font-weight:600;">${d.left}</span>
                    <span style="font-size:var(--text-small);font-weight:600;">${d.right}</span>
                  </div>
                  <div style="display:flex;height:8px;border-radius:var(--radius-full);overflow:hidden;background:var(--border-soft);">
                    <div class="progress-bar-fill" style="width:${leftPct}%;background:var(--blue-mid);border-radius:var(--radius-full) 0 0 var(--radius-full);"></div>
                    <div class="progress-bar-fill" style="width:${rightPct}%;background:var(--pink-mid);border-radius:0 var(--radius-full) var(--radius-full) 0;animation-delay:0.3s;"></div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Recommended Categories -->
        <div class="animate-on-scroll" style="margin-bottom:var(--space-2xl);">
          <h2 style="margin-bottom:var(--space-lg);">🎯 推荐学科方向</h2>
          <div class="card-grid stagger-children">
            ${matchedCategories.map((cat, i) => {
              const totalMajors = cat.subcategories.reduce((sum, sub) => sum + sub.majors.length, 0);
              const matchPct = Math.max(95 - i * 10, 60);
              return `
                <div class="category-card card-hover-lift" onclick="Router.navigate('/category/${cat.id}')" style="animation-delay:${i * 0.1}s">
                  <div class="category-card-content">
                    <span class="category-card-icon">${cat.icon}</span>
                    <h3 class="category-card-name">${esc(cat.name)}</h3>
                    <p class="category-card-desc">${esc(cat.description)}</p>
                    <span style="color:var(--pink-deep);font-weight:700;">匹配度: ${matchPct}%</span>
                  </div>
                  <div class="category-card-tags">
                    ${cat.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Actions -->
        <div style="text-align:center;margin-bottom:var(--space-3xl);">
          <button class="btn btn-primary" onclick="MBTITest.startTest('${testMode}')">🔄 重新测试</button>
          ${testMode === 'quick' ? `<button class="btn btn-outline" onclick="MBTITest.startTest('full')">📋 做专业版28题</button>` : ''}
        </div>
      </div>
    `;
  }

  return { startTest, answer, prevQuestion };
})();
