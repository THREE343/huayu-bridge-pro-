// ============================================================
// 华语云桥实习管理系统 — 实习生工作台
// ============================================================

const Pages = window.Pages || {};

Pages.internDashboard = function() {
  const store = window.store;
  const user = store.getUser();
  const intern = store.getIntern(user.id);

  const myTasks = store.getTasksForIntern(user.id);
  const myReports = store.getReports({ internId: user.id });
  const myProjects = store.getProjectsForIntern(user.id);
  const myLeaves = store.getLeaves(user.id);
  const myPortfolio = store.getPortfolio(user.id);

  // 任务统计
  const pendingTasks = myTasks.filter(t => t.status === 'pending');
  const inProgressTasks = myTasks.filter(t => t.status === 'in_progress');
  const completedTasks = myTasks.filter(t => t.status === 'completed');
  const overdueTasks = myTasks.filter(t => {
    const now = new Date();
    return t.status !== 'completed' && new Date(t.deadline) < now;
  });

  // 报告统计
  const reviewedReports = myReports.filter(r => r.status === 'reviewed');
  const avgScore = reviewedReports.length > 0
    ? Math.round(reviewedReports.reduce((s, r) => s + (r.score || 0), 0) / reviewedReports.length)
    : null;

  setTimeout(() => {
    // 快捷操作跳转
    document.querySelectorAll('.quick-action').forEach(btn => {
      btn.addEventListener('click', () => {
        const route = btn.dataset.route;
        if (route) window.router.navigate(route);
      });
    });
  }, 0);

  return `
    <div class="page-content">

      <!-- 欢迎横幅 -->
      <div class="card mb-lg" style="background:linear-gradient(135deg, #1A1A2E, #2A2A4A); color:#fff; border:none;">
        <div class="card-body" style="display:flex; align-items:center; justify-content:space-between;">
          <div>
            <h2 style="font-size:var(--font-size-xl); margin-bottom:4px;">
              <i class="fas fa-hand-peace" style="color:var(--color-gold);"></i>
              欢迎回来，${Utils.escapeHtml(intern ? intern.name : user.name)}
            </h2>
            <p style="color:rgba(255,255,255,.6); margin:0;">
              ${intern ? intern.major + ' · ' + intern.grade : ''} · 今天是 ${Utils.formatDate(new Date().toISOString())}
            </p>
          </div>
          <div style="text-align:right; color:rgba(255,255,255,.5); font-size:var(--font-size-sm);">
            ${avgScore !== null ? `<div>平均评分 <b style="color:var(--color-gold); font-size:var(--font-size-xl);">${avgScore}</b> 分</div>` : '<div>尚未获得评分</div>'}
          </div>
        </div>
      </div>

      <!-- 统计卡片 -->
      <div class="stat-grid">
        ${UI.renderStatCard('tasks', 'blue', myTasks.length, '我的任务')}
        ${UI.renderStatCard('spinner', 'red', inProgressTasks.length, '进行中')}
        ${UI.renderStatCard('check-circle', 'green', completedTasks.length, '已完成')}
        ${UI.renderStatCard('file-alt', 'gold', myReports.length, '提交报告')}
      </div>

      <!-- 第二行统计 -->
      <div class="stat-grid">
        ${UI.renderStatCard('folder-open', 'blue', myProjects.length, '参与项目')}
        ${UI.renderStatCard('exclamation-triangle', overdueTasks.length > 0 ? 'red' : 'green', overdueTasks.length, '逾期任务')}
        ${UI.renderStatCard('calendar-check', 'gold', myLeaves.filter(l => l.status === 'approved').length, '已批假期')}
        ${UI.renderStatCard('star', 'green', myPortfolio.length, '作品集条目')}
      </div>

      <div class="grid-2">
        <!-- 左侧：近期任务 -->
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i class="fas fa-tasks"></i>近期任务</div>
            <button class="btn btn-sm btn-outline quick-action" data-route="#/intern/tasks">全部任务 <i class="fas fa-arrow-right"></i></button>
          </div>
          <div class="card-body" style="padding:0;">
            ${myTasks.length === 0 ? `
              <div class="empty-state" style="padding:var(--space-xl);"><i class="fas fa-inbox"></i><p>暂无任务</p></div>
            ` : `
              ${myTasks.sort((a, b) => new Date(a.deadline) - new Date(b.deadline)).slice(0, 6).map(t => {
                const ts = Utils.getTaskStatus(t);
                const deadlineInfo = Utils.deadlineCountdown(t.deadline);
                return `
                  <div style="padding:var(--space-md); border-bottom:1px solid var(--color-border-light); cursor:pointer;"
                       class="quick-action" data-route="#/intern/tasks"
                       onmouseover="this.style.background='var(--color-bg)'" onmouseout="this.style.background=''">
                    <div class="flex items-center justify-between mb-sm">
                      <b style="font-size:var(--font-size-sm);">${Utils.escapeHtml(t.title)}</b>
                      <span class="badge ${ts.cls}">${ts.label}</span>
                    </div>
                    <div class="flex items-center justify-between text-sm text-muted">
                      <span><i class="fas fa-folder"></i> ${Utils.escapeHtml(t.projectName)}</span>
                      <span style="color:${deadlineInfo.overdue ? 'var(--color-danger)' : deadlineInfo.urgent ? 'var(--color-warning)' : ''};">
                        <i class="fas fa-clock"></i> ${deadlineInfo.text}
                      </span>
                    </div>
                  </div>
                `;
              }).join('')}
            `}
          </div>
        </div>

        <!-- 右侧：近期报告 + 快捷操作 -->
        <div style="display:flex; flex-direction:column; gap:var(--space-md);">
          <!-- 近期报告 -->
          <div class="card" style="flex:1;">
            <div class="card-header">
              <div class="card-title"><i class="fas fa-file-alt"></i>近期报告</div>
              <button class="btn btn-sm btn-outline quick-action" data-route="#/intern/reports">全部报告 <i class="fas fa-arrow-right"></i></button>
            </div>
            <div class="card-body" style="padding:0;">
              ${myReports.length === 0 ? `
                <div class="empty-state" style="padding:var(--space-lg);"><i class="fas fa-pen"></i><p>暂无报告</p></div>
              ` : `
                ${myReports.slice(0, 5).map(r => `
                  <div style="padding:var(--space-md); border-bottom:1px solid var(--color-border-light); cursor:pointer;"
                       class="quick-action" data-route="#/intern/reports"
                       onmouseover="this.style.background='var(--color-bg)'" onmouseout="this.style.background=''">
                    <div class="flex items-center justify-between">
                      <div>
                        <b style="font-size:var(--font-size-sm);">${Utils.escapeHtml(r.title)}</b>
                        <div class="text-sm text-muted">${r.week} · ${Utils.timeAgo(r.submitTime)}</div>
                      </div>
                      ${r.status === 'reviewed'
                        ? `<span class="badge badge-success">${r.score} 分</span>`
                        : '<span class="badge badge-warning">待批阅</span>'}
                    </div>
                  </div>
                `).join('')}
              `}
            </div>
          </div>

          <!-- 快捷操作 -->
          <div class="card">
            <div class="card-header">
              <div class="card-title"><i class="fas fa-bolt"></i>快捷操作</div>
            </div>
            <div class="card-body">
              <div class="grid-2">
                <button class="btn btn-outline quick-action" data-route="#/intern/reports" style="flex-direction:column; gap:var(--space-xs); padding:var(--space-md);">
                  <i class="fas fa-pen" style="font-size:20px;"></i>
                  <span>提交周报</span>
                </button>
                <button class="btn btn-outline quick-action" data-route="#/intern/schedule" style="flex-direction:column; gap:var(--space-xs); padding:var(--space-md);">
                  <i class="fas fa-calendar-plus" style="font-size:20px;"></i>
                  <span>管理课表</span>
                </button>
                <button class="btn btn-outline quick-action" data-route="#/intern/lesson-space" style="flex-direction:column; gap:var(--space-xs); padding:var(--space-md);">
                  <i class="fas fa-users-cog" style="font-size:20px;"></i>
                  <span>进入备课空间</span>
                </button>
                <button class="btn btn-outline quick-action" data-route="#/intern/matching" style="flex-direction:column; gap:var(--space-xs); padding:var(--space-md);">
                  <i class="fas fa-chart-bar" style="font-size:20px;"></i>
                  <span>查看能力分析</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
};

window.Pages = Pages;
