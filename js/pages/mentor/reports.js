// ============================================================
// 华语云桥实习管理系统 — 导师报告批阅
// ============================================================

const Pages = window.Pages || {};

Pages.mentorReports = function() {
  const store = window.store;
  const allReports = store.getReports();
  const pendingReports = store.getPendingReports();
  const reviewedReports = allReports.filter(r => r.status === 'reviewed');

  let currentTab = 'pending'; // 'pending' | 'reviewed'

  setTimeout(() => {
    // Tab 切换
    document.querySelectorAll('.report-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        currentTab = tab.dataset.tab;
        document.querySelectorAll('.report-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById('report-list-pending').classList.toggle('hidden', currentTab !== 'pending');
        document.getElementById('report-list-reviewed').classList.toggle('hidden', currentTab !== 'reviewed');
      });
    });

    // 搜索
    const searchInput = document.getElementById('report-search');
    if (searchInput) {
      searchInput.addEventListener('input', Utils.debounce(() => {
        renderReportLists(searchInput.value.toLowerCase());
      }, 200));
    }

    renderReportLists('');
  }, 0);

  function renderReportLists(keyword) {
    const filterFn = (r) => {
      if (!keyword) return true;
      return r.title.toLowerCase().includes(keyword) ||
             r.internName.toLowerCase().includes(keyword) ||
             r.content.toLowerCase().includes(keyword);
    };

    const filteredPending = pendingReports.filter(filterFn);
    const filteredReviewed = reviewedReports.filter(filterFn);

    renderList('report-list-pending', filteredPending);
    renderList('report-list-reviewed', filteredReviewed);
  }

  function renderList(containerId, reports) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (reports.length === 0) {
      container.innerHTML = `<div class="empty-state" style="padding:var(--space-xl);"><i class="fas fa-inbox"></i><p>暂无报告</p></div>`;
      return;
    }

    container.innerHTML = reports.map(r => `
      <div class="report-item" style="padding:var(--space-md); border-bottom:1px solid var(--color-border-light); cursor:pointer; transition:background var(--transition);"
           data-id="${r.id}" onmouseover="this.style.background='var(--color-bg)'" onmouseout="this.style.background=''">
        <div class="flex items-center justify-between mb-sm">
          <div>
            <b>${Utils.escapeHtml(r.title)}</b>
            <div class="text-sm text-muted">${Utils.escapeHtml(r.internName)} · ${r.week} · ${Utils.timeAgo(r.submitTime)}</div>
          </div>
          ${r.status === 'pending'
            ? '<span class="badge badge-warning">待批阅</span>'
            : `<span class="badge badge-success">${r.score} 分</span>`}
        </div>
        <p class="text-sm text-muted truncate">${Utils.escapeHtml(r.content)}</p>
      </div>
    `).join('');

    // 绑定点击事件
    container.querySelectorAll('.report-item').forEach(item => {
      item.addEventListener('click', () => {
        const report = allReports.find(r => r.id === item.dataset.id);
        if (report) openReviewPanel(report);
      });
    });
  }

  function openReviewPanel(report) {
    // 移除已存在的面板
    const existing = document.querySelector('.review-panel');
    if (existing) existing.remove();

    const panel = document.createElement('div');
    panel.className = 'review-panel';
    panel.innerHTML = `
      <div class="panel-header">
        <h3><i class="fas fa-file-alt"></i> 报告批阅</h3>
        <button class="modal-close" id="panel-close">&times;</button>
      </div>
      <div class="panel-body">
        <div class="mb-md">
          <h4 style="margin-bottom:4px;">${Utils.escapeHtml(report.title)}</h4>
          <div class="flex items-center gap-sm text-sm text-muted">
            <span><i class="fas fa-user"></i> ${Utils.escapeHtml(report.internName)}</span>
            <span>${report.week}</span>
            <span>提交于 ${Utils.formatDateTime(report.submitTime)}</span>
          </div>
        </div>

        <div class="card mb-lg" style="background:var(--color-bg);">
          <div class="card-body">
            <div class="text-sm text-muted mb-sm">报告内容</div>
            <p style="white-space:pre-wrap; line-height:1.8;">${Utils.escapeHtml(report.content)}</p>
          </div>
        </div>

        ${report.status === 'reviewed' ? `
          <div class="card mb-lg" style="border-left:4px solid var(--color-success);">
            <div class="card-body">
              <div class="text-sm text-muted mb-sm">批阅结果</div>
              <div class="flex items-center gap-md mb-sm">
                <div style="font-size:var(--font-size-2xl); font-weight:700; color:var(--color-success);">${report.score}</div>
                <div class="text-sm text-muted">/ 100 分</div>
              </div>
              <div class="text-sm text-muted mb-sm">评语</div>
              <p style="white-space:pre-wrap;">${Utils.escapeHtml(report.comment || '无评语')}</p>
              <div class="text-sm text-muted mt-sm">批阅时间：${Utils.formatDateTime(report.reviewTime)}</div>
            </div>
          </div>
        ` : `
          <div class="card">
            <div class="card-body">
              <div class="text-sm text-muted mb-md">批阅评分</div>
              <div class="form-row mb-md">
                <div class="form-group">
                  <label class="form-label">评分 <span class="required">*</span></label>
                  <input type="number" class="form-input" id="review-score" min="0" max="100" placeholder="0-100" style="width:120px;">
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">评语</label>
                <textarea class="form-textarea" id="review-comment" placeholder="请输入评语和建议..." rows="4"></textarea>
              </div>
            </div>
          </div>
        `}
      </div>
      ${report.status === 'pending' ? `
        <div class="panel-footer">
          <button class="btn btn-ghost" id="panel-cancel">取消</button>
          <button class="btn btn-primary" id="panel-submit">
            <i class="fas fa-check"></i> 提交批阅
          </button>
        </div>
      ` : `
        <div class="panel-footer">
          <button class="btn btn-ghost" id="panel-cancel">关闭</button>
        </div>
      `}
    `;

    document.body.appendChild(panel);

    const closePanel = () => {
      panel.classList.add('closing');
      setTimeout(() => panel.remove(), 300);
    };

    panel.querySelector('#panel-close').addEventListener('click', closePanel);
    panel.querySelector('#panel-cancel').addEventListener('click', closePanel);

    const submitBtn = panel.querySelector('#panel-submit');
    if (submitBtn) {
      submitBtn.addEventListener('click', () => {
        const scoreInput = panel.querySelector('#review-score');
        const commentInput = panel.querySelector('#review-comment');
        const score = parseInt(scoreInput.value);

        if (isNaN(score) || score < 0 || score > 100) {
          UI.toast('请输入有效的评分（0-100）', 'warning');
          return;
        }

        store.reviewReport(report.id, score, commentInput.value || '');
        UI.toast('报告批阅完成！', 'success');
        closePanel();
        // 刷新页面
        window.router.resolve();
      });
    }
  }

  return `
    <div class="page-content">

      <!-- 标题 -->
      <div class="flex items-center justify-between mb-lg">
        <h2 style="font-size:var(--font-size-xl); font-weight:600;">
          <i class="fas fa-file-alt" style="color:var(--color-primary);"></i> 报告批阅
        </h2>
        <div style="position:relative;">
          <i class="fas fa-search" style="position:absolute; left:12px; top:50%; transform:translateY(-50%); color:var(--color-text-muted);"></i>
          <input type="text" class="form-input" id="report-search" placeholder="搜索报告..." style="width:240px; padding-left:36px;">
        </div>
      </div>

      <!-- 统计 -->
      <div class="stat-grid">
        ${UI.renderStatCard('file-alt', 'blue', allReports.length, '报告总数')}
        ${UI.renderStatCard('clock', 'gold', pendingReports.length, '待批阅')}
        ${UI.renderStatCard('check-circle', 'green', reviewedReports.length, '已批阅')}
        ${UI.renderStatCard('star', 'red',
          reviewedReports.length > 0 ? Math.round(reviewedReports.reduce((s, r) => s + (r.score || 0), 0) / reviewedReports.length) + ' 分' : '—',
          '平均评分')}
      </div>

      <!-- Tab 切换 -->
      <div class="tabs">
        <div class="tab-item report-tab active" data-tab="pending">
          <i class="fas fa-clock"></i> 待批阅
          <span class="badge badge-warning" style="margin-left:4px;">${pendingReports.length}</span>
        </div>
        <div class="tab-item report-tab" data-tab="reviewed">
          <i class="fas fa-check-circle"></i> 已批阅
          <span class="badge badge-success" style="margin-left:4px;">${reviewedReports.length}</span>
        </div>
      </div>

      <!-- 报告列表 -->
      <div class="card">
        <div class="card-body" style="padding:0;">
          <div id="report-list-pending"></div>
          <div id="report-list-reviewed" class="hidden"></div>
        </div>
      </div>
    </div>
  `;
};

window.Pages = Pages;
