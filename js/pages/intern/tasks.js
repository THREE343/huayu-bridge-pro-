// ============================================================
// 华语云桥实习管理系统 — 实习生教学任务
// ============================================================

const Pages = window.Pages || {};

Pages.internTasks = function() {
  const store = window.store;
  const user = store.getUser();
  const myTasks = store.getTasksForIntern(user.id);

  // 按项目分组
  const tasksByProject = {};
  myTasks.forEach(t => {
    const key = t.projectId;
    if (!tasksByProject[key]) tasksByProject[key] = { projectName: t.projectName, tasks: [] };
    tasksByProject[key].tasks.push(t);
  });

  // 当前查看状态
  let currentFilter = 'all'; // all | pending | in_progress | completed
  let expandedProject = null;

  setTimeout(() => {
    // Tab 筛选
    document.querySelectorAll('.task-filter-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        currentFilter = tab.dataset.filter;
        document.querySelectorAll('.task-filter-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        renderTasks();
      });
    });

    // 搜索
    const searchInput = document.getElementById('task-search');
    if (searchInput) {
      searchInput.addEventListener('input', Utils.debounce(() => {
        renderTasks(searchInput.value.toLowerCase());
      }, 200));
    }

    renderTasks();
  }, 0);

  function renderTasks(keyword = '') {
    const container = document.getElementById('intern-tasks-container');
    if (!container) return;

    let filtered = myTasks;
    if (currentFilter !== 'all') {
      if (currentFilter === 'overdue') {
        const now = new Date();
        filtered = filtered.filter(t => t.status !== 'completed' && new Date(t.deadline) < now);
      } else {
        filtered = filtered.filter(t => t.status === currentFilter);
      }
    }
    if (keyword) {
      filtered = filtered.filter(t =>
        t.title.toLowerCase().includes(keyword) ||
        t.projectName.toLowerCase().includes(keyword)
      );
    }

    // 按项目重新分组
    const grouped = {};
    filtered.forEach(t => {
      const key = t.projectId;
      if (!grouped[key]) grouped[key] = { projectName: t.projectName, tasks: [] };
      grouped[key].tasks.push(t);
    });

    const projectKeys = Object.keys(grouped);

    if (projectKeys.length === 0) {
      container.innerHTML = `<div class="empty-state"><i class="fas fa-inbox"></i><p>没有匹配的任务</p></div>`;
      return;
    }

    container.innerHTML = projectKeys.map(pk => {
      const group = grouped[pk];
      const isExpanded = expandedProject === pk || projectKeys.length === 1;
      const pending = group.tasks.filter(t => t.status === 'pending').length;
      const completed = group.tasks.filter(t => t.status === 'completed').length;

      return `
        <div class="card mb-md">
          <div class="card-header" style="cursor:pointer;" data-project="${pk}">
            <div class="card-title">
              <i class="fas ${isExpanded ? 'fa-chevron-down' : 'fa-chevron-right'}" style="font-size:12px; width:16px;"></i>
              <i class="fas fa-folder"></i> ${Utils.escapeHtml(group.projectName)}
            </div>
            <div class="flex items-center gap-sm">
              <span class="tag">${group.tasks.length} 个任务</span>
              <span class="badge badge-warning">${pending} 待完成</span>
              <span class="badge badge-success">${completed} 已完成</span>
            </div>
          </div>
          <div class="card-body task-group-body ${isExpanded ? '' : 'hidden'}" data-project-body="${pk}" style="padding:0;">
            ${group.tasks.map(t => renderTaskItem(t)).join('')}
          </div>
        </div>
      `;
    }).join('');

    // 绑定折叠事件
    container.querySelectorAll('.card-header[data-project]').forEach(header => {
      header.addEventListener('click', () => {
        const pk = header.dataset.project;
        expandedProject = expandedProject === pk ? null : pk;
        renderTasks(keyword);
      });
    });

    // 绑定任务操作
    container.querySelectorAll('.task-action').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const taskId = btn.dataset.taskId;
        const projectId = btn.dataset.projectId;
        const action = btn.dataset.action;
        handleTaskAction(projectId, taskId, action);
      });
    });
  }

  function renderTaskItem(t) {
    const ts = Utils.getTaskStatus(t);
    const deadlineInfo = Utils.deadlineCountdown(t.deadline);

    return `
      <div style="padding:var(--space-md); border-bottom:1px solid var(--color-border-light); display:flex; align-items:flex-start; gap:var(--space-md);">
        <!-- 状态指示 -->
        <div style="width:8px; height:8px; border-radius:50%; margin-top:6px; flex-shrink:0;
          background:${t.status === 'completed' ? 'var(--color-success)' : deadlineInfo.overdue ? 'var(--color-danger)' : deadlineInfo.urgent ? 'var(--color-warning)' : 'var(--color-border)'};">
        </div>
        <!-- 内容 -->
        <div style="flex:1;">
          <div class="flex items-center justify-between mb-sm">
            <b style="font-size:var(--font-size-sm);">${Utils.escapeHtml(t.title)}</b>
            <span class="badge ${ts.cls}">${ts.label}</span>
          </div>
          ${t.desc ? `<p class="text-sm text-muted mb-sm truncate">${Utils.escapeHtml(t.desc)}</p>` : ''}
          <div class="flex items-center justify-between text-sm">
            <span style="color:${deadlineInfo.overdue ? 'var(--color-danger)' : deadlineInfo.urgent ? 'var(--color-warning)' : 'var(--color-text-muted)'};">
              <i class="fas fa-calendar"></i> 截止：${Utils.formatDate(t.deadline)}
              ${deadlineInfo.overdue ? ' ⚠️已逾期' : ` (${deadlineInfo.text})`}
            </span>
            <div class="flex gap-sm">
              ${t.status === 'pending' ? `
                <button class="btn btn-sm btn-outline task-action" data-task-id="${t.id}" data-project-id="${t.projectId}" data-action="start">
                  <i class="fas fa-play"></i> 开始
                </button>
              ` : ''}
              ${t.status === 'in_progress' ? `
                <button class="btn btn-sm btn-success task-action" data-task-id="${t.id}" data-project-id="${t.projectId}" data-action="complete">
                  <i class="fas fa-check"></i> 完成
                </button>
              ` : ''}
              <button class="btn btn-sm btn-ghost task-action" data-task-id="${t.id}" data-project-id="${t.projectId}" data-action="detail">
                <i class="fas fa-eye"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function handleTaskAction(projectId, taskId, action) {
    const task = myTasks.find(t => t.id === taskId && t.projectId === projectId);
    if (!task) return;

    switch (action) {
      case 'start':
        store.updateTask(projectId, taskId, { status: 'in_progress' });
        UI.toast('任务已开始', 'success');
        window.router.resolve();
        break;
      case 'complete':
        UI.confirm('完成任务', `确认完成「${task.title}」？`, () => {
          store.updateTask(projectId, taskId, { status: 'completed' });
          UI.toast('任务已完成！👍', 'success');
          window.router.resolve();
        }, { confirmText: '确认完成', type: 'success' });
        break;
      case 'detail':
        showTaskDetail(task);
        break;
    }
  }

  function showTaskDetail(task) {
    const deadlineInfo = Utils.deadlineCountdown(task.deadline);
    const ts = Utils.getTaskStatus(task);

    const content = `
      <div class="mb-lg">
        <h3 style="margin-bottom:var(--space-xs);">${Utils.escapeHtml(task.title)}</h3>
        <div class="flex items-center gap-sm mb-sm">
          <span class="badge ${ts.cls}">${ts.label}</span>
          <span class="tag"><i class="fas fa-folder"></i> ${Utils.escapeHtml(task.projectName)}</span>
        </div>
        <p class="text-sm text-muted mb-md">${Utils.escapeHtml(task.desc || '暂无描述')}</p>

        <div class="card mb-md" style="background:${deadlineInfo.overdue ? '#FFF0F0' : deadlineInfo.urgent ? '#FFF8F0' : 'var(--color-bg)'};">
          <div class="card-body">
            <div class="flex items-center justify-between">
              <span class="text-sm"><i class="fas fa-calendar"></i> 截止日期：<b>${Utils.formatDate(task.deadline)}</b></span>
              <span style="color:${deadlineInfo.overdue ? 'var(--color-danger)' : deadlineInfo.urgent ? 'var(--color-warning)' : 'var(--color-success)'}; font-weight:600;">
                ${deadlineInfo.text}
              </span>
            </div>
          </div>
        </div>

        ${task.attachments && task.attachments.length > 0 ? `
          <div class="mb-md">
            <label class="form-label">附件</label>
            ${task.attachments.map(a => `<div class="text-sm"><i class="fas fa-paperclip"></i> ${Utils.escapeHtml(a)}</div>`).join('')}
          </div>
        ` : ''}
      </div>
    `;

    const footer = `
      <button class="btn btn-ghost" data-action="close">关闭</button>
      ${task.status === 'pending' ? `<button class="btn btn-outline" data-action="start"><i class="fas fa-play"></i> 开始任务</button>` : ''}
      ${task.status === 'in_progress' ? `<button class="btn btn-success" data-action="complete"><i class="fas fa-check"></i> 标记完成</button>` : ''}
    `;

    const m = UI.modal('任务详情', content, {
      size: 'md',
      footer,
      onOpen: (modal) => {
        modal.querySelector('[data-action="close"]').addEventListener('click', () => m.close());
        const startBtn = modal.querySelector('[data-action="start"]');
        if (startBtn) startBtn.addEventListener('click', () => {
          store.updateTask(task.projectId, task.id, { status: 'in_progress' });
          UI.toast('任务已开始', 'success');
          m.close();
          window.router.resolve();
        });
        const completeBtn = modal.querySelector('[data-action="complete"]');
        if (completeBtn) completeBtn.addEventListener('click', () => {
          store.updateTask(task.projectId, task.id, { status: 'completed' });
          UI.toast('任务已完成！', 'success');
          m.close();
          window.router.resolve();
        });
      }
    });
  }

  const pendingCount = myTasks.filter(t => t.status === 'pending').length;
  const inProgressCount = myTasks.filter(t => t.status === 'in_progress').length;
  const completedCount = myTasks.filter(t => t.status === 'completed').length;
  const now = new Date();
  const overdueCount = myTasks.filter(t => t.status !== 'completed' && new Date(t.deadline) < now).length;

  return `
    <div class="page-content">

      <!-- 标题 -->
      <div class="flex items-center justify-between mb-lg">
        <h2 style="font-size:var(--font-size-xl); font-weight:600;">
          <i class="fas fa-tasks" style="color:var(--color-primary);"></i> 教学任务
        </h2>
        <div style="position:relative;">
          <i class="fas fa-search" style="position:absolute; left:12px; top:50%; transform:translateY(-50%); color:var(--color-text-muted);"></i>
          <input type="text" class="form-input" id="task-search" placeholder="搜索任务..." style="width:220px; padding-left:36px;">
        </div>
      </div>

      <!-- 统计 -->
      <div class="stat-grid">
        ${UI.renderStatCard('clipboard-list', 'blue', myTasks.length, '全部任务')}
        ${UI.renderStatCard('clock', 'gold', pendingCount, '未开始')}
        ${UI.renderStatCard('spinner', 'red', inProgressCount, '进行中')}
        ${UI.renderStatCard('check-circle', 'green', completedCount, '已完成')}
      </div>

      <!-- Tab 筛选 -->
      <div class="tabs">
        <div class="tab-item task-filter-tab active" data-filter="all">
          <i class="fas fa-list"></i> 全部
          <span class="badge badge-gray" style="margin-left:4px;">${myTasks.length}</span>
        </div>
        <div class="tab-item task-filter-tab" data-filter="pending">
          <i class="fas fa-clock"></i> 未开始
          <span class="badge badge-warning" style="margin-left:4px;">${pendingCount}</span>
        </div>
        <div class="tab-item task-filter-tab" data-filter="in_progress">
          <i class="fas fa-spinner"></i> 进行中
          <span class="badge badge-primary" style="margin-left:4px;">${inProgressCount}</span>
        </div>
        <div class="tab-item task-filter-tab" data-filter="completed">
          <i class="fas fa-check-circle"></i> 已完成
          <span class="badge badge-success" style="margin-left:4px;">${completedCount}</span>
        </div>
        <div class="tab-item task-filter-tab" data-filter="overdue">
          <i class="fas fa-exclamation-triangle"></i> 已逾期
          <span class="badge badge-danger" style="margin-left:4px;">${overdueCount}</span>
        </div>
      </div>

      <!-- 任务列表 -->
      <div id="intern-tasks-container"></div>
    </div>
  `;
};

window.Pages = Pages;
