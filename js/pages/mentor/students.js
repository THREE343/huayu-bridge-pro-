// ============================================================
// 华语云桥实习管理系统 — 导师名单管理
// ============================================================

const Pages = window.Pages || {};

Pages.mentorStudents = function() {
  const store = window.store;
  const interns = store.getInterns();

  setTimeout(() => {
    // 搜索过滤
    const searchInput = document.getElementById('student-search');
    const gradeFilter = document.getElementById('grade-filter');
    const statusFilter = document.getElementById('status-filter');

    const renderTable = () => {
      const keyword = (searchInput.value || '').toLowerCase();
      const grade = gradeFilter ? gradeFilter.value : '';
      const status = statusFilter ? statusFilter.value : '';

      let filtered = interns;
      if (keyword) {
        filtered = filtered.filter(s =>
          s.name.toLowerCase().includes(keyword) ||
          s.major.toLowerCase().includes(keyword) ||
          s.email.toLowerCase().includes(keyword)
        );
      }
      if (grade) filtered = filtered.filter(s => s.grade === grade);
      if (status) filtered = filtered.filter(s => s.status === status);

      const tbody = document.getElementById('students-tbody');
      if (!tbody) return;

      if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="8"><div class="empty-state" style="padding:var(--space-lg);"><i class="fas fa-user-slash"></i><p>没有匹配的实习生</p></div></td></tr>`;
        return;
      }

      tbody.innerHTML = filtered.map(s => `
        <tr>
          <td>
            <div class="flex items-center gap-sm">
              <div class="avatar" style="width:32px;height:32px;font-size:12px;">${s.name.charAt(0)}</div>
              <b>${Utils.escapeHtml(s.name)}</b>
            </div>
          </td>
          <td>${Utils.escapeHtml(s.email)}</td>
          <td>${Utils.escapeHtml(s.phone)}</td>
          <td>${Utils.escapeHtml(s.major)}</td>
          <td><span class="tag">${Utils.escapeHtml(s.grade)}</span></td>
          <td>${Utils.getStatusBadge(s.status)}</td>
          <td>
            <div class="actions">
              <button class="btn btn-sm btn-outline view-student" data-id="${s.id}" title="查看详情">
                <i class="fas fa-eye"></i>
              </button>
              <button class="btn btn-sm btn-ghost delete-student" data-id="${s.id}" data-name="${Utils.escapeHtml(s.name)}" title="删除" style="color:var(--color-danger);">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </td>
        </tr>
      `).join('');

      // 绑定查看详情
      tbody.querySelectorAll('.view-student').forEach(btn => {
        btn.addEventListener('click', () => viewStudent(btn.dataset.id));
      });

      // 绑定删除
      tbody.querySelectorAll('.delete-student').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.id;
          const name = btn.dataset.name;
          UI.confirm('删除实习生', `确定要删除实习生 <b>${name}</b> 吗？此操作不可恢复。`, () => {
            store.deleteIntern(id);
            UI.toast(`已删除实习生 ${name}`, 'success');
            // 重新渲染整个页面
            window.router.resolve();
          }, { confirmText: '删除', type: 'danger' });
        });
      });
    };

    searchInput.addEventListener('input', Utils.debounce(renderTable, 200));
    if (gradeFilter) gradeFilter.addEventListener('change', renderTable);
    if (statusFilter) statusFilter.addEventListener('change', renderTable);

    // 添加实习生按钮
    const addBtn = document.getElementById('add-student-btn');
    if (addBtn) {
      addBtn.addEventListener('click', () => showAddForm());
    }

    renderTable();
  }, 0);

  // 查看实习生详情
  function viewStudent(internId) {
    const s = store.getIntern(internId);
    if (!s) return;

    const tasks = store.getTasksForIntern(internId);
    const reports = store.getReports({ internId });
    const leaves = store.getLeaves(internId);

    const content = `
      <div style="display:flex; gap:var(--space-lg); margin-bottom:var(--space-lg);">
        <div class="avatar" style="width:64px;height:64px;font-size:24px;flex-shrink:0;">${s.name.charAt(0)}</div>
        <div>
          <h3 style="margin-bottom:4px;">${Utils.escapeHtml(s.name)}</h3>
          <p class="text-sm text-muted">${Utils.escapeHtml(s.major)} · ${Utils.escapeHtml(s.grade)}</p>
          <p class="text-sm text-muted"><i class="fas fa-envelope"></i> ${Utils.escapeHtml(s.email)} &nbsp; <i class="fas fa-phone"></i> ${Utils.escapeHtml(s.phone)}</p>
        </div>
      </div>
      <div class="stat-grid" style="margin-bottom:var(--space-md);">
        ${UI.renderStatCard('tasks', 'blue', tasks.length, '关联任务')}
        ${UI.renderStatCard('file-alt', 'gold', reports.length, '提交报告')}
        ${UI.renderStatCard('calendar-check', 'green', leaves.filter(l => l.status === 'approved').length, '已批假期')}
      </div>
      ${tasks.length > 0 ? `
        <h4 class="mb-sm">最近任务</h4>
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>任务</th><th>项目</th><th>截止日期</th><th>状态</th></tr></thead>
            <tbody>
              ${tasks.slice(0, 5).map(t => {
                const ts = Utils.getTaskStatus(t);
                return `
                  <tr>
                    <td>${Utils.escapeHtml(t.title)}</td>
                    <td class="text-sm text-muted">${Utils.escapeHtml(t.projectName)}</td>
                    <td>${Utils.formatDate(t.deadline)}</td>
                    <td><span class="badge ${ts.cls}">${ts.label}</span></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      ` : ''}
    `;

    UI.modal('实习生详情', content, { size: 'lg' });
  }

  // 添加实习生表单
  function showAddForm() {
    const content = `
      <div class="form-row">
        ${UI.renderInput('姓名', 'name', { required: true, placeholder: '请输入姓名' })}
        ${UI.renderInput('邮箱', 'email', { type: 'email', required: true, placeholder: 'student@example.com' })}
      </div>
      <div class="form-row">
        ${UI.renderInput('手机号', 'phone', { placeholder: '请输入手机号' })}
        ${UI.renderInput('专业', 'major', { placeholder: '如：汉语国际教育' })}
      </div>
      <div class="form-row">
        ${UI.renderInput('年级', 'grade', { type: 'select', options: [
          { value: '大一', label: '大一' }, { value: '大二', label: '大二' },
          { value: '大三', label: '大三' }, { value: '大四', label: '大四' },
          { value: '研一', label: '研一' }, { value: '研二', label: '研二' }, { value: '研三', label: '研三' }
        ]})}
        ${UI.renderInput('状态', 'status', { type: 'select', value: 'active', options: [
          { value: 'active', label: '在岗' }, { value: 'inactive', label: '离岗' }
        ]})}
      </div>
    `;

    const footer = `
      <button class="btn btn-ghost" data-action="cancel">取消</button>
      <button class="btn btn-primary" data-action="save">
        <i class="fas fa-plus"></i> 添加
      </button>
    `;

    const m = UI.modal('添加实习生', content, {
      size: 'lg',
      footer,
      onOpen: (modal) => {
        modal.querySelector('[data-action="cancel"]').addEventListener('click', () => m.close());
        modal.querySelector('[data-action="save"]').addEventListener('click', () => {
          const formEl = modal.querySelector('.modal-body');
          const data = UI.getFormValues(formEl);
          if (!data.name || !data.email) {
            UI.toast('请填写姓名和邮箱', 'warning');
            return;
          }
          const newIntern = {
            id: 'S' + Utils.generateId(),
            name: data.name,
            email: data.email,
            phone: data.phone || '',
            major: data.major || '',
            grade: data.grade || '',
            status: data.status || 'active'
          };
          store.addIntern(newIntern);
          UI.toast(`实习生 ${data.name} 添加成功！`, 'success');
          m.close();
          window.router.resolve();
        });
      }
    });
  }

  return `
    <div class="page-content">

      <!-- 操作栏 -->
      <div class="card mb-lg">
        <div class="card-body">
          <div class="flex items-center justify-between" style="flex-wrap:wrap; gap:var(--space-md);">
            <div class="flex items-center gap-md">
              <div class="search-box" style="position:relative;">
                <i class="fas fa-search" style="position:absolute; left:12px; top:50%; transform:translateY(-50%); color:var(--color-text-muted);"></i>
                <input type="text" class="form-input" id="student-search" placeholder="搜索姓名、专业、邮箱..."
                       style="width:280px; padding-left:36px;">
              </div>
              <select class="form-select" id="grade-filter" style="width:120px;">
                <option value="">全部年级</option>
                <option value="大一">大一</option>
                <option value="大二">大二</option>
                <option value="大三">大三</option>
                <option value="大四">大四</option>
                <option value="研一">研一</option>
                <option value="研二">研二</option>
                <option value="研三">研三</option>
              </select>
              <select class="form-select" id="status-filter" style="width:120px;">
                <option value="">全部状态</option>
                <option value="active">在岗</option>
                <option value="inactive">离岗</option>
              </select>
            </div>
            <button class="btn btn-primary" id="add-student-btn">
              <i class="fas fa-user-plus"></i> 添加实习生
            </button>
          </div>
        </div>
      </div>

      <!-- 实习生表格 -->
      <div class="card">
        <div class="card-header">
          <div class="card-title"><i class="fas fa-users"></i>实习生名单</div>
          <span class="tag">共 ${interns.length} 人</span>
        </div>
        <div class="card-body" style="padding:0;">
          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr>
                  <th>姓名</th>
                  <th>邮箱</th>
                  <th>手机号</th>
                  <th>专业</th>
                  <th>年级</th>
                  <th>状态</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody id="students-tbody"></tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;
};

window.Pages = Pages;
