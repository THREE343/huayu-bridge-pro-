// ============================================================
// 华语云桥实习管理系统 — 导师任务发布
// ============================================================

const Pages = window.Pages || {};

Pages.mentorTasks = function() {
  const store = window.store;
  const user = store.getUser();
  const projects = store.getProjects(user.id);

  // 收集所有任务（带项目信息）
  const allTasks = [];
  projects.forEach(p => {
    (p.tasks || []).forEach(t => {
      allTasks.push({ ...t, projectId: p.id, projectName: p.name });
    });
  });

  function groupByStatus(tasks) {
    return {
      pending: tasks.filter(t => t.status === 'pending'),
      in_progress: tasks.filter(t => t.status === 'in_progress'),
      completed: tasks.filter(t => t.status === 'completed')
    };
  }

  setTimeout(() => {
    let currentFilter = 'all'; // all or projectId

    // 项目筛选
    const projectFilter = document.getElementById('task-project-filter');
    if (projectFilter) {
      projectFilter.addEventListener('change', () => {
        currentFilter = projectFilter.value;
        renderBoard();
      });
    }

    // 新建任务按钮
    const addBtn = document.getElementById('add-task-btn');
    if (addBtn) addBtn.addEventListener('click', () => showTaskForm());

    function renderBoard() {
      let filtered = currentFilter === 'all'
        ? allTasks
        : allTasks.filter(t => t.projectId === currentFilter);

      const grouped = groupByStatus(filtered);

      ['pending', 'in_progress', 'completed'].forEach(status => {
        const col = document.getElementById(`kanban-${status}`);
        if (!col) return;
        const tasks = grouped[status];
        if (tasks.length === 0) {
          col.innerHTML = `<div class="empty-state" style="padding:var(--space-lg);"><p style="font-size:var(--font-size-sm);">暂无任务</p></div>`;
        } else {
          col.innerHTML = tasks.map(t => renderKanbanCard(t)).join('');
        }

        // 绑定卡片点击
        col.querySelectorAll('.kanban-card').forEach(card => {
          card.addEventListener('click', () => {
            const taskId = card.dataset.taskId;
            const projectId = card.dataset.projectId;
            const task = allTasks.find(t => t.id === taskId && t.projectId === projectId);
            if (task) showTaskDetail(task);
          });
        });
      });

      // 更新计数
      document.querySelectorAll('.col-count').forEach(el => {
        const s = el.dataset.status;
        el.textContent = grouped[s] ? grouped[s].length : 0;
      });
    }

    renderBoard();
    window._renderTaskBoard = renderBoard;
  }, 0);

  function renderKanbanCard(t) {
    const deadlineInfo = Utils.deadlineCountdown(t.deadline);
    const assigneeNames = (t.assignedTo || []).map(id => store.getIntern(id)).filter(Boolean).map(s => s.name);
    return `
      <div class="kanban-card" data-task-id="${t.id}" data-project-id="${t.projectId}">
        <div class="card-task-title">${Utils.escapeHtml(t.title)}</div>
        <div class="card-task-meta">
          <div class="mb-sm"><i class="fas fa-folder"></i> ${Utils.escapeHtml(t.projectName)}</div>
          ${t.desc ? `<div class="mb-sm truncate">${Utils.escapeHtml(t.desc)}</div>` : ''}
          <div class="flex items-center justify-between">
            <span style="color:${deadlineInfo.overdue ? 'var(--color-danger)' : deadlineInfo.urgent ? 'var(--color-warning)' : 'var(--color-text-muted)'};">
              <i class="fas fa-clock"></i> ${Utils.formatDate(t.deadline)}
              ${deadlineInfo.overdue ? ' ⚠️已逾期' : ''}
            </span>
          </div>
          ${assigneeNames.length > 0 ? `
            <div class="flex gap-sm mt-sm" style="flex-wrap:wrap;">
              ${assigneeNames.map(n => `<span class="tag">${Utils.escapeHtml(n)}</span>`).join('')}
            </div>
          ` : `<div class="mt-sm text-muted" style="font-size:11px;">未指派</div>`}
        </div>
      </div>
    `;
  }

  function showTaskDetail(task) {
    const p = store.getProject(task.projectId);
    const assignees = (task.assignedTo || []).map(id => store.getIntern(id)).filter(Boolean);
    const ts = Utils.getTaskStatus(task);

    const content = `
      <div class="mb-lg">
        <h3 style="margin-bottom:var(--space-xs);">${Utils.escapeHtml(task.title)}</h3>
        <div class="flex items-center gap-sm mb-sm">
          <span class="badge ${ts.cls}">${ts.label}</span>
          <span class="tag"><i class="fas fa-folder"></i> ${Utils.escapeHtml(task.projectName)}</span>
        </div>
        <p class="text-sm text-muted">${Utils.escapeHtml(task.desc || '暂无描述')}</p>
      </div>
      <div class="form-row mb-lg">
        <div>
          <label class="form-label">截止日期</label>
          <p class="text-sm"><i class="fas fa-calendar"></i> ${Utils.formatDate(task.deadline)}</p>
        </div>
        <div>
          <label class="form-label">指派人</label>
          <div class="flex gap-sm" style="flex-wrap:wrap;">
            ${assignees.length > 0
              ? assignees.map(s => `<span class="tag">${Utils.escapeHtml(s.name)}</span>`).join('')
              : '<span class="text-sm text-muted">暂无</span>'}
          </div>
        </div>
      </div>
    `;

    const footer = `
      <button class="btn btn-ghost" data-action="close">关闭</button>
      <button class="btn btn-outline" data-action="edit"><i class="fas fa-edit"></i> 编辑</button>
      ${task.status !== 'completed' ? `<button class="btn btn-success" data-action="complete"><i class="fas fa-check"></i> 标记完成</button>` : ''}
    `;

    const m = UI.modal('任务详情', content, {
      size: 'md',
      footer,
      onOpen: (modal) => {
        modal.querySelector('[data-action="close"]').addEventListener('click', () => m.close());
        modal.querySelector('[data-action="edit"]').addEventListener('click', () => {
          m.close();
          showTaskForm(task);
        });
        const completeBtn = modal.querySelector('[data-action="complete"]');
        if (completeBtn) {
          completeBtn.addEventListener('click', () => {
            store.updateTask(task.projectId, task.id, { status: 'completed' });
            UI.toast('任务已标记为完成', 'success');
            m.close();
            window.router.resolve();
          });
        }
      }
    });
  }

  function showTaskForm(existing = null) {
    const isEdit = !!existing;
    const title = isEdit ? '编辑任务' : '发布新任务';

    const allInterns = store.getInterns();
    const internOpts = allInterns.map(s => ({ value: s.id, label: `${s.name} — ${s.major}` }));

    // 多选指派人使用 checkbox
    const currentAssignees = existing ? existing.assignedTo : [];
    const assigneeCheckboxes = allInterns.map(s => `
      <label style="display:flex; align-items:center; gap:var(--space-xs); padding:4px 0; cursor:pointer;">
        <input type="checkbox" name="assignee_${s.id}" value="${s.id}"
          ${currentAssignees.includes(s.id) ? 'checked' : ''}>
        <span>${Utils.escapeHtml(s.name)} (${Utils.escapeHtml(s.major)})</span>
      </label>
    `).join('');

    const content = `
      <div class="form-row">
        ${UI.renderInput('项目', 'projectId', { type: 'select', required: true, value: existing ? existing.projectId : '', options: projects.map(p => ({ value: p.id, label: p.name })) })}
        ${UI.renderInput('任务标题', 'title', { required: true, value: existing ? existing.title : '', placeholder: '请输入任务标题' })}
      </div>
      ${UI.renderInput('任务描述', 'desc', { type: 'textarea', value: existing ? existing.desc || '' : '', placeholder: '详细描述任务内容和要求...' })}
      <div class="form-row">
        ${UI.renderInput('截止日期', 'deadline', { type: 'date', required: true, value: existing ? existing.deadline : '' })}
        ${UI.renderInput('状态', 'status', { type: 'select', value: existing ? existing.status : 'pending', options: [
          { value: 'pending', label: '未开始' },
          { value: 'in_progress', label: '进行中' },
          { value: 'completed', label: '已完成' }
        ]})}
      </div>
      <div class="form-group">
        <label class="form-label">指派人</label>
        <div style="max-height:160px; overflow-y:auto; border:1px solid var(--color-border); border-radius:var(--radius-md); padding:var(--space-sm) var(--space-md);">
          ${assigneeCheckboxes}
        </div>
        <div class="form-hint">可多选，至少选择一位实习生</div>
      </div>
    `;

    const footer = `
      <button class="btn btn-ghost" data-action="cancel">取消</button>
      <button class="btn btn-primary" data-action="save">
        <i class="fas fa-save"></i> ${isEdit ? '保存' : '发布任务'}
      </button>
    `;

    const m = UI.modal(title, content, {
      size: 'lg',
      footer,
      onOpen: (modal) => {
        modal.querySelector('[data-action="cancel"]').addEventListener('click', () => m.close());
        modal.querySelector('[data-action="save"]').addEventListener('click', () => {
          const formEl = modal.querySelector('.modal-body');
          const data = UI.getFormValues(formEl);

          // 收集选中的指派人
          const assignees = [];
          allInterns.forEach(s => {
            const cb = modal.querySelector(`input[name="assignee_${s.id}"]`);
            if (cb && cb.checked) assignees.push(s.id);
          });

          if (!data.title || !data.deadline || !data.projectId) {
            UI.toast('请填写必填字段', 'warning');
            return;
          }

          const taskData = {
            id: isEdit ? existing.id : 'T' + Utils.generateId(),
            title: data.title,
            desc: data.desc || '',
            deadline: data.deadline,
            assignedTo: assignees,
            status: data.status || 'pending',
            attachments: existing ? existing.attachments || [] : []
          };

          if (isEdit) {
            store.updateTask(existing.projectId, existing.id, taskData);
            // 如果项目变了，需要迁移
            if (existing.projectId !== data.projectId) {
              // 简单处理：从旧项目删除，添加到新项目
              const oldProject = store.getProject(existing.projectId);
              const newProject = store.getProject(data.projectId);
              if (oldProject && newProject) {
                oldProject.tasks = oldProject.tasks.filter(t => t.id !== existing.id);
                newProject.tasks.push(taskData);
                store.save();
              }
            }
            UI.toast('任务已更新', 'success');
          } else {
            store.addTask(data.projectId, taskData);
            UI.toast('任务发布成功！', 'success');
          }
          m.close();
          window.router.resolve();
        });
      }
    });
  }

  const total = allTasks.length;
  const grouped = groupByStatus(allTasks);

  return `
    <div class="page-content">

      <!-- 操作栏 -->
      <div class="flex items-center justify-between mb-lg">
        <h2 style="font-size:var(--font-size-xl); font-weight:600;">
          <i class="fas fa-tasks" style="color:var(--color-primary);"></i> 任务管理
        </h2>
        <div class="flex items-center gap-md">
          <select class="form-select" id="task-project-filter" style="width:200px;">
            <option value="all">全部项目</option>
            ${projects.map(p => `<option value="${p.id}">${Utils.escapeHtml(p.name)}</option>`).join('')}
          </select>
          <button class="btn btn-primary" id="add-task-btn">
            <i class="fas fa-plus"></i> 发布任务
          </button>
        </div>
      </div>

      <!-- 统计 -->
      <div class="stat-grid">
        ${UI.renderStatCard('clipboard-list', 'blue', total, '总任务数')}
        ${UI.renderStatCard('clock', 'gold', grouped.pending.length, '未开始')}
        ${UI.renderStatCard('spinner', 'red', grouped.in_progress.length, '进行中')}
        ${UI.renderStatCard('check-circle', 'green', grouped.completed.length, '已完成')}
      </div>

      <!-- 看板 -->
      <div class="kanban">
        <div class="kanban-col">
          <div class="col-header">
            <span>📋 未开始</span>
            <span class="col-count" data-status="pending">0</span>
          </div>
          <div id="kanban-pending"></div>
        </div>
        <div class="kanban-col">
          <div class="col-header">
            <span>🔄 进行中</span>
            <span class="col-count" data-status="in_progress">0</span>
          </div>
          <div id="kanban-in_progress"></div>
        </div>
        <div class="kanban-col">
          <div class="col-header">
            <span>✅ 已完成</span>
            <span class="col-count" data-status="completed">0</span>
          </div>
          <div id="kanban-completed"></div>
        </div>
      </div>
    </div>
  `;
};

window.Pages = Pages;
