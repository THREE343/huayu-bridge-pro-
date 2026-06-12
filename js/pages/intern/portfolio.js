// ============================================================
// 华语云桥实习管理系统 — 实习生实习成果
// ============================================================

const Pages = window.Pages || {};

Pages.internPortfolio = function() {
  const store = window.store;
  const user = store.getUser();

  const items = store.getPortfolio(user.id);
  const myReports = store.getReports({ internId: user.id });
  const myTasks = store.getTasksForIntern(user.id);

  // 统计数据
  const typeCounts = {};
  items.forEach(item => {
    typeCounts[item.type] = (typeCounts[item.type] || 0) + 1;
  });

  const reviewedReports = myReports.filter(r => r.status === 'reviewed');
  const avgScore = reviewedReports.length > 0
    ? Math.round(reviewedReports.reduce((s, r) => s + (r.score || 0), 0) / reviewedReports.length)
    : null;
  const completedTasks = myTasks.filter(t => t.status === 'completed').length;

  // 按时间排序
  const sortedItems = [...items].sort((a, b) => new Date(b.date) - new Date(a.date));

  // 按类型筛选
  let filterType = 'all';

  setTimeout(() => {
    const filterBtns = document.querySelectorAll('.portfolio-filter');
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterType = btn.dataset.type;
        filterBtns.forEach(b => {
          b.classList.remove('btn-primary');
          b.classList.add('btn-ghost');
        });
        btn.classList.remove('btn-ghost');
        btn.classList.add('btn-primary');
        renderTimeline();
      });
    });

    renderTimeline();

    // 能力雷达图
    const abilityRadar = store.getAbilityRadar(user.id);
    if (abilityRadar) drawRadarChart('portfolio-radar', abilityRadar);
  }, 100);

  function renderTimeline() {
    const container = document.getElementById('portfolio-timeline');
    if (!container) return;

    const filtered = filterType === 'all' ? sortedItems : sortedItems.filter(i => i.type === filterType);

    if (filtered.length === 0) {
      container.innerHTML = `<div class="empty-state" style="padding:var(--space-lg);"><i class="fas fa-archive"></i><p>暂无该类型的成果</p></div>`;
      return;
    }

    container.innerHTML = filtered.map((item, idx) => {
      const typeColors = {
        '教案': 'var(--color-primary)',
        '反思': 'var(--color-info)',
        '报告': 'var(--color-success)',
        '课件': 'var(--color-warning)',
        '视频': 'var(--color-danger)'
      };
      const color = typeColors[item.type] || 'var(--color-primary)';

      return `
        <div class="timeline-item">
          <div class="tl-date">${Utils.formatDate(item.date)}</div>
          <div class="tl-title">${Utils.escapeHtml(item.title)}</div>
          <div class="tl-type">
            <span class="tag" style="border-color:${color}; color:${color};">${Utils.escapeHtml(item.type)}</span>
            <span class="text-sm text-muted"> · ${Utils.escapeHtml(item.projectName)}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  function drawRadarChart(canvasId, data) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const labels = Object.keys(data);
    const values = Object.values(data);
    const count = labels.length;
    const maxVal = 100;

    const size = Math.min(canvas.parentElement.clientWidth, 300);
    canvas.width = size;
    canvas.height = size;
    const cx = size / 2;
    const cy = size / 2;
    const radius = size * 0.32;
    const angleStep = (Math.PI * 2) / count;

    ctx.clearRect(0, 0, size, size);

    // 网格
    for (let level = 1; level <= 5; level++) {
      const r = (radius / 5) * level;
      ctx.beginPath();
      for (let i = 0; i <= count; i++) {
        const angle = angleStep * i - Math.PI / 2;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = '#E0E0D8';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // 轴线
    for (let i = 0; i < count; i++) {
      const angle = angleStep * i - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle));
      ctx.strokeStyle = '#E0E0D8';
      ctx.stroke();
    }

    // 数据区域
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const angle = angleStep * i - Math.PI / 2;
      const r = (values[i] / maxVal) * radius;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(196, 30, 58, 0.12)';
    ctx.fill();
    ctx.strokeStyle = '#C41E3A';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 数据点
    for (let i = 0; i < count; i++) {
      const angle = angleStep * i - Math.PI / 2;
      const r = (values[i] / maxVal) * radius;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#C41E3A';
      ctx.fill();
    }

    // 标签
    ctx.fillStyle = '#2C2C2C';
    ctx.font = '11px Microsoft YaHei, sans-serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < count; i++) {
      const angle = angleStep * i - Math.PI / 2;
      const labelR = radius + 20;
      const x = cx + labelR * Math.cos(angle);
      const y = cy + labelR * Math.sin(angle) + 4;
      ctx.fillText(labels[i], x, y);
    }
  }

  const uniqueTypes = [...new Set(items.map(i => i.type))];

  return `
    <div class="page-content">

      <h2 style="font-size:var(--font-size-xl); font-weight:600; margin-bottom:var(--space-lg);">
        <i class="fas fa-chart-line" style="color:var(--color-primary);"></i> 实习成果
      </h2>

      <!-- 统计 -->
      <div class="stat-grid">
        ${UI.renderStatCard('archive', 'red', items.length, '成果总数')}
        ${UI.renderStatCard('check-circle', 'green', completedTasks, '完成任务')}
        ${UI.renderStatCard('file-alt', 'blue', reviewedReports.length, '已批报告')}
        ${UI.renderStatCard('star', 'gold', avgScore !== null ? avgScore + ' 分' : '—', '平均评分')}
      </div>

      <div class="grid-2" style="margin-bottom:var(--space-lg);">
        <!-- 成果类型分布 -->
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i class="fas fa-chart-pie"></i>成果类型分布</div>
          </div>
          <div class="card-body">
            ${Object.keys(typeCounts).length === 0 ? `
              <div class="empty-state" style="padding:var(--space-md);"><p>暂无数据</p></div>
            ` : `
              <div style="display:flex; flex-direction:column; gap:var(--space-sm);">
                ${Object.entries(typeCounts).map(([type, count]) => `
                  <div class="flex items-center gap-md">
                    <span style="width:50px; text-align:right; font-size:var(--font-size-sm);">${Utils.escapeHtml(type)}</span>
                    <div class="progress-bar" style="flex:1;">
                      <div class="progress-fill primary" style="width:${(count / items.length) * 100}%;"></div>
                    </div>
                    <span class="text-sm font-bold" style="width:24px;">${count}</span>
                  </div>
                `).join('')}
              </div>
            `}
          </div>
        </div>

        <!-- 能力雷达 -->
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i class="fas fa-chart-pie"></i>能力维度</div>
          </div>
          <div class="card-body" style="display:flex; justify-content:center;">
            ${store.getAbilityRadar(user.id) ? `
              <div class="chart-box">
                <canvas id="portfolio-radar"></canvas>
              </div>
            ` : `
              <div class="empty-state" style="padding:var(--space-md);">
                <i class="fas fa-chart-pie"></i>
                <p>暂无能力数据</p>
              </div>
            `}
          </div>
        </div>
      </div>

      <!-- 成果时间线 -->
      <div class="card">
        <div class="card-header">
          <div class="card-title"><i class="fas fa-history"></i>成果时间线</div>
          <div class="flex items-center gap-sm">
            <button class="btn btn-sm portfolio-filter ${filterType === 'all' ? 'btn-primary' : 'btn-ghost'} active" data-type="all">全部</button>
            ${uniqueTypes.map(t => `
              <button class="btn btn-sm portfolio-filter btn-ghost" data-type="${Utils.escapeHtml(t)}">${Utils.escapeHtml(t)}</button>
            `).join('')}
          </div>
        </div>
        <div class="card-body">
          <div class="timeline" id="portfolio-timeline"></div>
        </div>
      </div>
    </div>
  `;
};

window.Pages = Pages;
