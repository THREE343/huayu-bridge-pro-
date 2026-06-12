// ============================================================
// 华语云桥实习管理系统 — 导师工作台
// ============================================================

const Pages = window.Pages || {};

Pages.mentorDashboard = function() {
  const store = window.store;
  const user = store.getUser();
  const mentor = store.getMentor(user.id);

  // 统计数据
  const interns = store.getInterns();
  const projects = store.getProjects(user.id);
  const activeProjects = projects.filter(p => p.status === 'active');
  const pendingReports = store.getPendingReports();
  const resources = store.getResources();

  // 快捷操作
  setTimeout(() => {
    const quickActions = document.querySelectorAll('.quick-action');
    quickActions.forEach(btn => {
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
              欢迎回来，${Utils.escapeHtml(mentor ? mentor.name : user.name)}老师
            </h2>
            <p style="color:rgba(255,255,255,.6); margin:0;">
              ${mentor ? mentor.department : ''} · 今天是 ${Utils.formatDate(new Date().toISOString())}
            </p>
          </div>
          <div style="text-align:right; color:rgba(255,255,255,.5); font-size:var(--font-size-sm);">
            <div>进行中项目 <b style="color:var(--color-gold); font-size:var(--font-size-xl);">${activeProjects.length}</b></div>
          </div>
        </div>
      </div>

      <!-- 统计卡片 -->
      <div class="stat-grid">
        ${UI.renderStatCard('users', 'blue', interns.filter(s => s.status === 'active').length, '在岗实习生')}
        ${UI.renderStatCard('folder-open', 'red', activeProjects.length, '进行中项目')}
        ${UI.renderStatCard('file-alt', 'gold', pendingReports.length, '待批阅报告')}
        ${UI.renderStatCard('book', 'green', resources.length, '教案资源')}
      </div>

      <div class="grid-2">
        <!-- 左侧：项目概览 -->
        <div class="card">
          <div class="card-header">
            <div class="card-title"><i class="fas fa-folder-open"></i>项目概览</div>
            <button class="btn btn-sm btn-outline quick-action" data-route="#/mentor/projects">全部项目 <i class="fas fa-arrow-right"></i></button>
          </div>
          <div class="card-body" style="padding:0;">
            ${projects.length === 0 ? `<div class="empty-state" style="padding:var(--space-xl);"><i class="fas fa-folder-open"></i><p>暂无项目</p></div>` : `
              <div class="table-wrap">
                <table class="table">
                  <thead>
                    <tr>
                      <th>项目名称</th>
                      <th>时间</th>
                      <th>实习生</th>
                      <th>状态</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${projects.map(p => {
                      const statusInfo = p.status === 'active' ? { label: '进行中', cls: 'badge-primary' }
                                       : p.status === 'completed' ? { label: '已完成', cls: 'badge-success' }
                                       : { label: p.status, cls: 'badge-gray' };
                      return `
                        <tr style="cursor:pointer;" class="quick-action" data-route="#/mentor/projects">
                          <td><b>${Utils.escapeHtml(p.name)}</b></td>
                          <td class="text-sm text-muted">${Utils.formatDate(p.startDate)} ~ ${Utils.formatDate(p.endDate)}</td>
                          <td><span class="badge badge-info">${p.internIds.length} 人</span></td>
                          <td><span class="badge ${statusInfo.cls}">${statusInfo.label}</span></td>
                        </tr>
                      `;
                    }).join('')}
                  </tbody>
                </table>
              </div>
            `}
          </div>
        </div>

        <!-- 右侧：近期报告 + 快捷操作 -->
        <div style="display:flex; flex-direction:column; gap:var(--space-md);">
          <!-- 近期报告 -->
          <div class="card" style="flex:1;">
            <div class="card-header">
              <div class="card-title"><i class="fas fa-file-alt"></i>近期待批报告</div>
              <button class="btn btn-sm btn-outline quick-action" data-route="#/mentor/reports">全部报告 <i class="fas fa-arrow-right"></i></button>
            </div>
            <div class="card-body" style="padding:0;">
              ${pendingReports.length === 0 ? `<div class="empty-state" style="padding:var(--space-lg);"><i class="fas fa-check-circle" style="color:var(--color-success);"></i><p>暂无待批阅报告 🎉</p></div>` : `
                <div style="padding:0;">
                  ${pendingReports.slice(0, 5).map(r => `
                    <div style="padding:var(--space-md); border-bottom:1px solid var(--color-border-light); cursor:pointer; transition:background var(--transition);" class="quick-action" data-route="#/mentor/reports"
                         onmouseover="this.style.background='var(--color-bg)'" onmouseout="this.style.background=''">
                      <div class="flex items-center justify-between">
                        <div>
                          <b style="font-size:var(--font-size-sm);">${Utils.escapeHtml(r.title)}</b>
                          <div class="text-sm text-muted">${Utils.escapeHtml(r.internName)} · ${r.week} · ${Utils.timeAgo(r.submitTime)}</div>
                        </div>
                        <span class="badge badge-warning">待批阅</span>
                      </div>
                    </div>
                  `).join('')}
                </div>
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
                <button class="btn btn-outline quick-action" data-route="#/mentor/tasks" style="flex-direction:column; gap:var(--space-xs); padding:var(--space-md);">
                  <i class="fas fa-plus-circle" style="font-size:20px;"></i>
                  <span>发布新任务</span>
                </button>
                <button class="btn btn-outline quick-action" data-route="#/mentor/resources" style="flex-direction:column; gap:var(--space-xs); padding:var(--space-md);">
                  <i class="fas fa-upload" style="font-size:20px;"></i>
                  <span>上传教案资源</span>
                </button>
                <button class="btn btn-outline quick-action" data-route="#/mentor/students" style="flex-direction:column; gap:var(--space-xs); padding:var(--space-md);">
                  <i class="fas fa-user-plus" style="font-size:20px;"></i>
                  <span>管理实习生</span>
                </button>
                <button class="btn btn-outline quick-action" data-route="#/mentor/certificates" style="flex-direction:column; gap:var(--space-xs); padding:var(--space-md);">
                  <i class="fas fa-certificate" style="font-size:20px;"></i>
                  <span>发放实习证明</span>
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
