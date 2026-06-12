window.Pages = window.Pages || {};

// ==== login.js ====
// ============================================================
// 华语云桥实习管理系统 — 登录页
// ============================================================

// merged

window.Pages.login = function() {
  const mentors = window.store.data.mentors;
  const interns = window.store.data.interns;

  setTimeout(() => {
    const roleCards = document.querySelectorAll('.role-card');
    const mentorSelect = document.getElementById('mentor-select');
    const internSelect = document.getElementById('intern-select');
    const loginBtn = document.getElementById('login-btn');

    let selectedRole = null;
    let selectedAccount = null;

    roleCards.forEach(card => {
      card.addEventListener('click', () => {
        roleCards.forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        selectedRole = card.dataset.role;
        mentorSelect.classList.toggle('hidden', selectedRole !== 'mentor');
        internSelect.classList.toggle('hidden', selectedRole !== 'intern');
        selectedAccount = null;
        loginBtn.disabled = true;
      });
    });

    mentorSelect.addEventListener('change', (e) => {
      selectedAccount = e.target.value;
      loginBtn.disabled = !selectedAccount;
    });

    internSelect.addEventListener('change', (e) => {
      selectedAccount = e.target.value;
      loginBtn.disabled = !selectedAccount;
    });

    loginBtn.addEventListener('click', () => {
      if (!selectedRole || !selectedAccount) return;
      let user;
      if (selectedRole === 'mentor') {
        const m = mentors.find(m => m.id === selectedAccount);
        user = { ...m, role: 'mentor' };
      } else {
        const s = interns.find(s => s.id === selectedAccount);
        user = { ...s, role: 'intern' };
      }
      window.store.setCurrentUser(user);
      UI.toast(`欢迎回来，${user.name}！`, 'success');
      const dash = selectedRole === 'mentor' ? '#/mentor/dashboard' : '#/intern/dashboard';
      setTimeout(() => window.router.navigate(dash), 400);
      setTimeout(() => window.router.resolve(), 450);
    });
  }, 0);

  return `
    <div class="login-page">
      <div class="login-container">
        <div class="login-logo">
          <div class="logo-icon"><i class="fas fa-cloud"></i></div>
          <h1>华语<span>云桥</span></h1>
          <p>实习管理系统</p>
        </div>
        <div class="login-card">
          <h2>选择身份登录</h2>
          <div class="role-select">
            <div class="role-card" data-role="mentor">
              <i class="fas fa-chalkboard-teacher"></i>
              <div class="role-name">导师</div>
              <div class="role-desc">项目管理与教学指导</div>
            </div>
            <div class="role-card" data-role="intern">
              <i class="fas fa-user-graduate"></i>
              <div class="role-name">实习教师</div>
              <div class="role-desc">教学实践与成长记录</div>
            </div>
          </div>
          <div class="account-select hidden" id="mentor-select">
            <select class="form-select">
              <option value="">选择导师账号...</option>
              ${mentors.map(m => `<option value="${m.id}">${m.name} — ${m.department}</option>`).join('')}
            </select>
          </div>
          <div class="account-select hidden" id="intern-select">
            <select class="form-select">
              <option value="">选择实习生账号...</option>
              ${interns.map(s => `<option value="${s.id}">${s.name} — ${s.major} ${s.grade}</option>`).join('')}
            </select>
          </div>
          <button class="btn btn-primary login-btn" id="login-btn" disabled>
            <i class="fas fa-sign-in-alt"></i> 进入系统
          </button>
        </div>
      </div>
    </div>
  `;
};




// ==== mentor/dashboard.js ====
// ============================================================
// 华语云桥实习管理系统 — 导师工作台
// ============================================================

// merged

window.Pages.mentorDashboard = function() {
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




// ==== mentor/students.js ====
// ============================================================
// 华语云桥实习管理系统 — 导师名单管理
// ============================================================

// merged

window.Pages.mentorStudents = function() {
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




// ==== mentor/projects.js ====
// ============================================================
// 华语云桥实习管理系统 — 导师项目管理（含外国学生导入）
// ============================================================

window.Pages = window.Pages || {};

window.window.Pages.mentorProjects = function() {
  var store = window.store;
  var user = store.getUser();
  var projects = store.getProjects(user.id);

  function calcProgress(p) {
    if (!p.tasks || p.tasks.length === 0) return 0;
    var done = p.tasks.filter(function(t) { return t.status === 'completed'; }).length;
    return Math.round((done / p.tasks.length) * 100);
  }

  setTimeout(function() {
    var addBtn = document.getElementById('add-project-btn');
    if (addBtn) addBtn.addEventListener('click', function() { showProjectForm(); });

    document.querySelectorAll('.view-project').forEach(function(btn) {
      btn.addEventListener('click', function() { viewProject(btn.dataset.id); });
    });

    document.querySelectorAll('.edit-project').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var p = store.getProject(btn.dataset.id);
        if (p) showProjectForm(p);
      });
    });
  }, 0);

  // ===== 新建/编辑项目 =====
  function showProjectForm(existing) {
    var isEdit = !!existing;
    var title = isEdit ? '编辑项目' : '新建项目';
    var allInterns = store.getInterns();
    var internOpts = allInterns.map(function(s) { return { value: s.id, label: s.name + ' — ' + s.major + ' ' + s.grade }; });

    var content = '<div class="form-row">' +
      UI.renderInput('项目名称', 'name', { required: true, value: existing ? existing.name : '', placeholder: '请输入项目名称' }) +
      '</div>' +
      '<div class="form-row">' +
      UI.renderInput('开始日期', 'startDate', { type: 'date', required: true, value: existing ? existing.startDate : '' }) +
      UI.renderInput('结束日期', 'endDate', { type: 'date', required: true, value: existing ? existing.endDate : '' }) +
      '</div>' +
      '<div class="form-row">' +
      UI.renderInput('状态', 'status', { type: 'select', value: existing ? existing.status : 'active', options: [
        { value: 'active', label: '进行中' }, { value: 'completed', label: '已完成' }, { value: 'planning', label: '规划中' }
      ]}) +
      '</div>' +
      UI.renderInput('项目描述', 'description', { type: 'textarea', value: existing ? existing.description || '' : '', placeholder: '描述项目的目标、内容和要求...' });

    var footer = '<button class="btn btn-ghost" data-action="cancel">取消</button>' +
      '<button class="btn btn-primary" data-action="save"><i class="fas fa-save"></i> ' + (isEdit ? '保存修改' : '创建项目') + '</button>';

    var m = UI.modal(title, content, {
      size: 'lg', footer: footer,
      onOpen: function(modal) {
        modal.querySelector('[data-action="cancel"]').addEventListener('click', function() { m.close(); });
        modal.querySelector('[data-action="save"]').addEventListener('click', function() {
          var data = UI.getFormValues(modal.querySelector('.modal-body'));
          if (!data.name || !data.startDate || !data.endDate) { UI.toast('请填写必填字段', 'warning'); return; }
          if (isEdit) {
            store.updateProject(existing.id, { name: data.name, startDate: data.startDate, endDate: data.endDate, status: data.status, description: data.description });
            UI.toast('项目已更新', 'success');
          } else {
            store.addProject({
              id: 'P' + Utils.generateId(), name: data.name, mentorId: user.id,
              startDate: data.startDate, endDate: data.endDate,
              description: data.description || '', internIds: [], status: data.status || 'active', tasks: []
            });
            UI.toast('项目创建成功！', 'success');
          }
          m.close(); window.router.resolve();
        });
      }
    });
  }

  // ===== 项目详情（含外国学生管理）=====
  function viewProject(projectId) {
    var p = store.getProject(projectId);
    if (!p) return;

    var interns = p.internIds.map(function(id) { return store.getIntern(id); }).filter(Boolean);
    var progress = calcProgress(p);
    var done = p.tasks ? p.tasks.filter(function(t) { return t.status === 'completed'; }).length : 0;
    var total = p.tasks ? p.tasks.length : 0;
    var projectStudents = store.getProjectStudents(projectId);
    var matchStats = store.getProjectMatchStats(projectId);

    var taskRows = (p.tasks && p.tasks.length > 0)
      ? p.tasks.map(function(t) {
          var ts = Utils.getTaskStatus(t);
          var assignees = t.assignedTo.map(function(id) { return store.getIntern(id); }).filter(Boolean).map(function(s) { return s.name; }).join('、');
          return '<tr><td><b>' + Utils.escapeHtml(t.title) + '</b></td>' +
            '<td>' + (assignees || '—') + '</td><td>' + Utils.formatDate(t.deadline) + '</td>' +
            '<td><span class="badge ' + ts.cls + '">' + ts.label + '</span></td></tr>';
        }).join('')
      : '<tr><td colspan="4"><div class="empty-state" style="padding:var(--space-md);"><p>暂无任务</p></div></td></tr>';

    var studentRows = projectStudents.length > 0
      ? projectStudents.map(function(s) {
          var matchedIntern = s.matchedInternId ? store.getIntern(s.matchedInternId) : null;
          return '<tr><td><b>' + Utils.escapeHtml(s.name) + '</b></td>' +
            '<td>' + Utils.escapeHtml(s.gender || '—') + '</td>' +
            '<td>' + Utils.escapeHtml(s.chineseLevel || '—') + '</td>' +
            '<td>' + Utils.escapeHtml(s.nationality || '—') + '</td>' +
            '<td>' + (matchedIntern
              ? '<span class="badge badge-success">已匹配：' + Utils.escapeHtml(matchedIntern.name) + '</span>'
              : '<span class="badge badge-warning">待匹配</span>') + '</td>' +
            '<td><button class="btn btn-sm btn-ghost delete-student-btn" data-sid="' + s.id + '" data-sname="' + Utils.escapeHtml(s.name) + '" style="color:var(--color-danger);"><i class="fas fa-trash"></i></button></td></tr>';
        }).join('')
      : '<tr><td colspan="6"><div class="empty-state" style="padding:var(--space-md);"><p>暂未导入学生</p></div></td></tr>';

    var content = '<div class="mb-lg">' +
      '<h3 style="margin-bottom:var(--space-xs);">' + Utils.escapeHtml(p.name) + '</h3>' +
      '<div class="flex items-center gap-sm mb-sm">' +
        Utils.getStatusBadge(p.status) +
        '<span class="tag">' + Utils.formatDate(p.startDate) + ' ~ ' + Utils.formatDate(p.endDate) + '</span>' +
      '</div>' +
      '<p class="text-sm text-muted">' + Utils.escapeHtml(p.description || '暂无描述') + '</p>' +
    '</div>' +

    '<div class="stat-grid" style="margin-bottom:var(--space-md);">' +
      UI.renderStatCard('users', 'blue', interns.length, '参与实习生') +
      UI.renderStatCard('user-graduate', 'gold', matchStats.total, '外国学生') +
      UI.renderStatCard('check-circle', 'green', done, '已完成任务') +
      '<div class="stat-card">' +
        '<div class="stat-icon ' + (progress >= 80 ? 'green' : progress >= 40 ? 'gold' : 'red') + '"><i class="fas fa-chart-line"></i></div>' +
        '<div class="stat-info" style="flex:1;">' +
          '<div class="stat-value">' + progress + '%</div><div class="stat-label">整体进度</div>' +
          '<div class="progress-bar mt-sm"><div class="progress-fill ' + (progress >= 80 ? 'success' : progress >= 40 ? 'warning' : 'primary') + '" style="width:' + progress + '%;"></div></div>' +
        '</div>' +
      '</div>' +
    '</div>' +

    // 外国学生管理区
    '<div class="card mb-md" style="border:1px solid var(--color-border);">' +
      '<div class="card-header">' +
        '<div class="card-title"><i class="fas fa-user-graduate"></i>外国学生</div>' +
        '<div class="flex items-center gap-sm">' +
          '<span class="tag">共 ' + matchStats.total + ' 人 · 已匹配 ' + matchStats.matched + '</span>' +
          '<button class="btn btn-sm btn-primary import-students-btn" data-pid="' + projectId + '"><i class="fas fa-upload"></i> 导入学生</button>' +
        '</div>' +
      '</div>' +
      '<div class="card-body" style="padding:0;">' +
        '<div class="table-wrap"><table class="table">' +
          '<thead><tr><th>姓名</th><th>性别</th><th>中文水平</th><th>国籍</th><th>匹配状态</th><th>操作</th></tr></thead>' +
          '<tbody>' + studentRows + '</tbody>' +
        '</table></div>' +
      '</div>' +
    '</div>' +

    '<h4 class="mb-sm">参与实习生</h4>' +
    (interns.length > 0
      ? '<div class="flex gap-sm mb-lg" style="flex-wrap:wrap;">' +
          interns.map(function(s) {
            return '<div class="tag" style="display:flex;align-items:center;gap:var(--space-xs);">' +
              '<div class="avatar" style="width:24px;height:24px;font-size:10px;">' + Utils.escapeHtml(s.name.charAt(0)) + '</div>' +
              Utils.escapeHtml(s.name) + ' · ' + Utils.escapeHtml(s.major) + '</div>';
          }).join('') + '</div>'
      : '<p class="text-sm text-muted mb-lg">暂无实习生参与</p>') +

    '<h4 class="mb-sm">任务列表 (' + total + ')</h4>' +
    '<div class="table-wrap"><table class="table">' +
      '<thead><tr><th>任务名称</th><th>指派人</th><th>截止日期</th><th>状态</th></tr></thead>' +
      '<tbody>' + taskRows + '</tbody>' +
    '</table></div>';

    var m = UI.modal('项目详情', content, { size: 'lg' });

    setTimeout(function() {
      var importBtn = document.querySelector('.import-students-btn');
      if (importBtn) importBtn.addEventListener('click', function() { m.close(); showImportForm(projectId); });
      document.querySelectorAll('.delete-student-btn').forEach(function(btn) {
        btn.addEventListener('click', function(e) {
          e.stopPropagation();
          UI.confirm('删除学生', '确定要删除 <b>' + btn.dataset.sname + '</b> 吗？', function() {
            store.deleteForeignStudent(btn.dataset.sid);
            UI.toast('已删除', 'info');
            viewProject(projectId);
          }, { confirmText: '删除', type: 'danger' });
        });
      });
    }, 100);
  }

  // ===== 批量导入学生 =====
  function showImportForm(projectId) {
    var p = store.getProject(projectId);
    var content = '<div class="mb-md">' +
      '<p class="text-sm text-muted mb-md">导入到项目：<b>' + Utils.escapeHtml(p ? p.name : '') + '</b></p>' +
      '<div class="form-group">' +
        '<label class="form-label">批量录入 <span class="required">*</span></label>' +
        '<textarea class="form-textarea" id="import-textarea" rows="10" placeholder="每行一个学生，格式：姓名,性别,中文水平,HSK等级,国籍,年龄,兴趣方向&#10;&#10;示例：&#10;Tom (汤姆),男,中级,HSK4,美国,22,中国文化、书法&#10;Lisa (丽莎),女,初级,HSK3,英国,20,中文歌曲、旅游"></textarea>' +
        '<div class="form-hint">用英文逗号分隔7个字段。导入后可在项目详情中查看和删除。</div>' +
      '</div></div>';

    var footer = '<button class="btn btn-ghost" data-action="cancel">取消</button>' +
      '<button class="btn btn-primary" data-action="save"><i class="fas fa-upload"></i> 导入</button>';

    var im = UI.modal('导入外国学生', content, {
      size: 'md', footer: footer,
      onOpen: function(modal) {
        modal.querySelector('[data-action="cancel"]').addEventListener('click', function() { im.close(); });
        modal.querySelector('[data-action="save"]').addEventListener('click', function() {
          var raw = modal.querySelector('#import-textarea').value.trim();
          if (!raw) { UI.toast('请输入学生信息', 'warning'); return; }
          var lines = raw.split('\n').filter(function(l) { return l.trim(); });
          var studentList = [];
          lines.forEach(function(line) {
            var parts = line.split(',');
            if (parts.length < 4) return;
            studentList.push({
              name: (parts[0] || '').trim(), gender: (parts[1] || '').trim(),
              chineseLevel: (parts[2] || '').trim(), hskLevel: (parts[3] || '').trim(),
              nationality: (parts[4] || '').trim(), age: (parts[5] || '').trim(),
              interests: (parts[6] || '').trim()
            });
          });
          if (studentList.length === 0) { UI.toast('未识别到有效数据，请检查格式', 'warning'); return; }
          var count = store.importStudents(projectId, studentList);
          UI.toast('成功导入 ' + count + ' 名学生！', 'success');
          im.close(); window.router.resolve();
        });
      }
    });
  }

  // ===== 页面 HTML =====
  return '<div class="page-content">' +
    '<div class="flex items-center justify-between mb-lg">' +
      '<h2 style="font-size:var(--font-size-xl); font-weight:600;">' +
        '<i class="fas fa-folder-open" style="color:var(--color-primary);"></i> 项目管理' +
      '</h2>' +
      '<div class="flex items-center gap-md">' +
        '<button class="btn btn-outline" id="batch-import-btn" title="批量导入外国学生到项目">' +
          '<i class="fas fa-upload"></i> 导入学生</button>' +
        '<button class="btn btn-primary" id="add-project-btn">' +
          '<i class="fas fa-plus"></i> 新建项目</button>' +
      '</div>' +
    '</div>' +

    (projects.length === 0
      ? '<div class="empty-state"><i class="fas fa-folder-open"></i><p>暂无项目</p>' +
          '<button class="btn btn-primary" id="add-project-btn-empty"><i class="fas fa-plus"></i> 创建第一个项目</button></div>'
      : '<div class="grid-2">' +
          projects.map(function(p) {
            var progress = calcProgress(p);
            var interns = p.internIds.map(function(id) { return store.getIntern(id); }).filter(Boolean);
            var studentCount = store.getProjectStudents(p.id).length;
            return '<div class="card" style="cursor:default;">' +
              '<div class="card-header">' +
                '<div class="card-title">' + Utils.escapeHtml(p.name) + '</div>' +
                Utils.getStatusBadge(p.status) +
              '</div>' +
              '<div class="card-body">' +
                '<p class="text-sm text-muted mb-md">' + Utils.escapeHtml(p.description || '暂无描述') + '</p>' +
                '<div class="flex items-center justify-between text-sm text-muted mb-sm">' +
                  '<span><i class="fas fa-calendar"></i> ' + Utils.formatDate(p.startDate) + ' ~ ' + Utils.formatDate(p.endDate) + '</span>' +
                  '<span><i class="fas fa-users"></i> ' + interns.length + ' 名实习生</span>' +
                '</div>' +
                '<div class="flex items-center justify-between text-sm mb-sm">' +
                  '<span>任务: ' + (p.tasks ? p.tasks.filter(function(t) { return t.status === 'completed'; }).length : 0) + '/' + (p.tasks ? p.tasks.length : 0) + '</span>' +
                  '<span class="font-bold" style="color:' + (progress >= 80 ? 'var(--color-success)' : progress >= 40 ? 'var(--color-warning)' : 'var(--color-primary)') + ';">' + progress + '%</span>' +
                '</div>' +
                '<div class="progress-bar mb-md"><div class="progress-fill ' + (progress >= 80 ? 'success' : progress >= 40 ? 'warning' : 'primary') + '" style="width:' + progress + '%;"></div></div>' +
                (studentCount > 0 ? '<div class="text-sm text-muted mb-sm"><i class="fas fa-user-graduate"></i> ' + studentCount + ' 名外国学生</div>' : '') +
                (interns.length > 0 ? '<div class="flex gap-sm" style="flex-wrap:wrap;">' +
                  interns.map(function(s) { return '<span class="tag">' + Utils.escapeHtml(s.name) + '</span>'; }).join('') + '</div>' : '') +
              '</div>' +
              '<div class="card-footer" style="display:flex;gap:var(--space-sm);">' +
                '<button class="btn btn-sm btn-outline view-project" data-id="' + p.id + '"><i class="fas fa-eye"></i> 查看详情</button>' +
                '<button class="btn btn-sm btn-ghost edit-project" data-id="' + p.id + '"><i class="fas fa-edit"></i> 编辑</button>' +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>') +
  '</div>';
};


// ==== mentor/tasks.js ====
// ============================================================
// 华语云桥实习管理系统 — 导师任务发布
// ============================================================

// merged

window.Pages.mentorTasks = function() {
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




// ==== mentor/resources.js ====
// ============================================================
// 华语云桥实习管理系统 — 导师教案资源库
// ============================================================

// merged

window.Pages.mentorResources = function() {
  const store = window.store;
  const resources = store.getResources();

  setTimeout(() => {
    const searchInput = document.getElementById('res-search');
    const categoryFilter = document.getElementById('res-category');
    const typeFilter = document.getElementById('res-type');

    const renderGrid = () => {
      const keyword = (searchInput.value || '').toLowerCase();
      const category = categoryFilter ? categoryFilter.value : '';
      const type = typeFilter ? typeFilter.value : '';

      let filtered = resources;
      if (keyword) {
        filtered = filtered.filter(r =>
          r.title.toLowerCase().includes(keyword) ||
          r.author.toLowerCase().includes(keyword) ||
          r.topic.toLowerCase().includes(keyword)
        );
      }
      if (category) filtered = filtered.filter(r => r.category === category);
      if (type) filtered = filtered.filter(r => r.type === type);

      // 置顶优先
      filtered = [...filtered].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

      const grid = document.getElementById('resources-grid');
      if (!grid) return;

      if (filtered.length === 0) {
        grid.innerHTML = `<div class="empty-state"><i class="fas fa-book"></i><p>没有匹配的教案资源</p></div>`;
        return;
      }

      grid.innerHTML = filtered.map(r => `
        <div class="card resource-card" style="cursor:pointer;">
          <div class="card-body">
            <div class="flex items-center justify-between mb-sm">
              <div class="flex items-center gap-sm">
                <span class="tag tag-featured" style="font-size:11px;">${Utils.escapeHtml(r.type)}</span>
                <span class="tag" style="font-size:11px;">${Utils.escapeHtml(r.category)}</span>
              </div>
              <div class="flex items-center gap-sm">
                ${r.featured ? '<span class="tag tag-featured" style="font-size:10px;"><i class="fas fa-star"></i> 推荐</span>' : ''}
                ${r.pinned ? '<span class="tag tag-pinned" style="font-size:10px;"><i class="fas fa-thumbtack"></i></span>' : ''}
              </div>
            </div>
            <h4 class="mb-sm" style="font-size:var(--font-size-md);">${Utils.escapeHtml(r.title)}</h4>
            <div class="flex items-center justify-between text-sm text-muted">
              <span><i class="fas fa-user"></i> ${Utils.escapeHtml(r.author)}</span>
              <span><i class="fas fa-download"></i> ${r.downloads}</span>
            </div>
            <div class="flex items-center justify-between text-sm text-muted mt-sm">
              <span><i class="fas fa-tag"></i> ${Utils.escapeHtml(r.topic)} · ${Utils.escapeHtml(r.ageGroup)}</span>
              <span>${Utils.timeAgo(r.time)}</span>
            </div>
          </div>
          <div class="card-footer" style="display:flex; gap:var(--space-sm);">
            <button class="btn btn-sm btn-outline view-res" data-id="${r.id}">
              <i class="fas fa-eye"></i> 查看
            </button>
            <button class="btn btn-sm btn-ghost download-res" data-id="${r.id}">
              <i class="fas fa-download"></i> 下载
            </button>
            <button class="btn btn-sm btn-ghost pin-res" data-id="${r.id}" style="color:${r.pinned ? 'var(--color-gold-dark)' : ''};">
              <i class="fas fa-thumbtack"></i>
            </button>
          </div>
        </div>
      `).join('');

      // 绑定事件
      grid.querySelectorAll('.view-res').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          viewResource(btn.dataset.id);
        });
      });
      grid.querySelectorAll('.download-res').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const r = resources.find(r => r.id === btn.dataset.id);
          if (r) {
            r.downloads++;
            store.save();
            UI.toast(`正在下载：${r.title}`, 'info');
          }
        });
      });
      grid.querySelectorAll('.pin-res').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          store.togglePin(btn.dataset.id);
          UI.toast('已更新置顶状态', 'success');
          renderGrid();
        });
      });
    };

    searchInput.addEventListener('input', Utils.debounce(renderGrid, 200));
    if (categoryFilter) categoryFilter.addEventListener('change', renderGrid);
    if (typeFilter) typeFilter.addEventListener('change', renderGrid);

    // 上传按钮
    const uploadBtn = document.getElementById('upload-res-btn');
    if (uploadBtn) uploadBtn.addEventListener('click', () => showUploadForm());

    renderGrid();
  }, 0);

  function viewResource(resId) {
    const r = store.data.resources.find(r => r.id === resId);
    if (!r) return;

    const content = `
      <div class="mb-lg">
        <div class="flex items-center gap-sm mb-sm">
          <span class="tag tag-featured">${Utils.escapeHtml(r.type)}</span>
          <span class="tag">${Utils.escapeHtml(r.category)}</span>
          ${r.featured ? '<span class="tag tag-featured"><i class="fas fa-star"></i> 推荐</span>' : ''}
          ${r.pinned ? '<span class="tag tag-pinned"><i class="fas fa-thumbtack"></i> 置顶</span>' : ''}
        </div>
        <h3 class="mb-sm">${Utils.escapeHtml(r.title)}</h3>
        <div class="form-row text-sm text-muted mb-md">
          <div><b>作者：</b>${Utils.escapeHtml(r.author)}</div>
          <div><b>主题：</b>${Utils.escapeHtml(r.topic)}</div>
          <div><b>适用年龄：</b>${Utils.escapeHtml(r.ageGroup)}</div>
          <div><b>上传时间：</b>${Utils.formatDate(r.time)}</div>
        </div>
        <div class="upload-zone" style="text-align:center; cursor:default;">
          <i class="fas fa-file-pdf" style="font-size:48px; color:var(--color-primary);"></i>
          <p style="margin-top:var(--space-sm);"><b>${Utils.escapeHtml(r.title)}</b></p>
          <p class="text-sm text-muted">下载次数：${r.downloads} 次</p>
        </div>
      </div>
    `;

    const footer = `
      <button class="btn btn-ghost" data-action="close">关闭</button>
      <button class="btn btn-primary" data-action="download">
        <i class="fas fa-download"></i> 下载文件
      </button>
    `;

    const m = UI.modal('资源详情', content, {
      size: 'md',
      footer,
      onOpen: (modal) => {
        modal.querySelector('[data-action="close"]').addEventListener('click', () => m.close());
        modal.querySelector('[data-action="download"]').addEventListener('click', () => {
          r.downloads++;
          store.save();
          UI.toast(`正在下载：${r.title}`, 'info');
          m.close();
        });
      }
    });
  }

  function showUploadForm() {
    const content = `
      <div class="form-row">
        ${UI.renderInput('资源标题', 'title', { required: true, placeholder: '请输入资源标题' })}
        ${UI.renderInput('资源类型', 'type', { type: 'select', options: [
          { value: '教案', label: '教案' }, { value: '课件', label: '课件' },
          { value: '视频', label: '视频' }, { value: '文档', label: '文档' },
          { value: '习题', label: '习题' }, { value: '其他', label: '其他' }
        ]})}
      </div>
      <div class="form-row">
        ${UI.renderInput('HSK等级', 'category', { type: 'select', options: [
          { value: 'HSK1', label: 'HSK1' }, { value: 'HSK2', label: 'HSK2' },
          { value: 'HSK3', label: 'HSK3' }, { value: 'HSK4', label: 'HSK4' },
          { value: 'HSK5', label: 'HSK5' }, { value: 'HSK6', label: 'HSK6' }
        ]})}
        ${UI.renderInput('主题', 'topic', { type: 'select', options: [
          { value: '文化', label: '文化' }, { value: '生活', label: '生活' },
          { value: '基础', label: '基础' }, { value: '阅读', label: '阅读' },
          { value: '语音', label: '语音' }, { value: '教学法', label: '教学法' }
        ]})}
      </div>
      <div class="form-row">
        ${UI.renderInput('适用年龄段', 'ageGroup', { type: 'select', options: [
          { value: '儿童', label: '儿童' }, { value: '青少年', label: '青少年' }, { value: '成人', label: '成人' }
        ]})}
      </div>
      <div class="upload-zone" id="upload-zone" style="margin-top:var(--space-sm);">
        <i class="fas fa-cloud-upload-alt"></i>
        <p>点击或拖拽文件到此处上传</p>
        <p class="text-sm text-muted">支持 PDF、PPT、Word、视频等格式</p>
      </div>
    `;

    const footer = `
      <button class="btn btn-ghost" data-action="cancel">取消</button>
      <button class="btn btn-primary" data-action="save">
        <i class="fas fa-upload"></i> 上传资源
      </button>
    `;

    const m = UI.modal('上传教案资源', content, {
      size: 'lg',
      footer,
      onOpen: (modal) => {
        modal.querySelector('[data-action="cancel"]').addEventListener('click', () => m.close());

        const uploadZone = modal.querySelector('#upload-zone');
        if (uploadZone) {
          uploadZone.addEventListener('click', () => UI.toast('原型演示：模拟文件选择', 'info'));
          uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.classList.add('dragover');
          });
          uploadZone.addEventListener('dragleave', () => {
            uploadZone.classList.remove('dragover');
          });
          uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadZone.classList.remove('dragover');
            UI.toast('原型演示：文件已接收', 'success');
          });
        }

        modal.querySelector('[data-action="save"]').addEventListener('click', () => {
          const formEl = modal.querySelector('.modal-body');
          const data = UI.getFormValues(formEl);
          if (!data.title) {
            UI.toast('请填写资源标题', 'warning');
            return;
          }
          const user = store.getUser();
          const newRes = {
            id: 'R' + Utils.generateId(),
            title: data.title,
            category: data.category || 'HSK1',
            topic: data.topic || '',
            ageGroup: data.ageGroup || '成人',
            author: user ? user.name : '未知',
            time: new Date().toISOString().slice(0, 10),
            pinned: false,
            featured: false,
            type: data.type || '文档',
            downloads: 0
          };
          store.addResource(newRes);
          UI.toast('资源上传成功！', 'success');
          m.close();
          window.router.resolve();
        });
      }
    });
  }

  // 统计分类数
  const categories = [...new Set(resources.map(r => r.category))];
  const types = [...new Set(resources.map(r => r.type))];

  return `
    <div class="page-content">

      <!-- 操作栏 -->
      <div class="flex items-center justify-between mb-lg">
        <h2 style="font-size:var(--font-size-xl); font-weight:600;">
          <i class="fas fa-book" style="color:var(--color-primary);"></i> 教案资源库
        </h2>
        <button class="btn btn-primary" id="upload-res-btn">
          <i class="fas fa-upload"></i> 上传资源
        </button>
      </div>

      <!-- 统计 -->
      <div class="stat-grid">
        ${UI.renderStatCard('book-open', 'red', resources.length, '资源总数')}
        ${UI.renderStatCard('layer-group', 'blue', categories.length, 'HSK分类')}
        ${UI.renderStatCard('file', 'green', types.length, '资源类型')}
        ${UI.renderStatCard('star', 'gold', resources.filter(r => r.featured).length, '推荐资源')}
      </div>

      <!-- 搜索过滤 -->
      <div class="card mb-lg">
        <div class="card-body">
          <div class="flex items-center gap-md" style="flex-wrap:wrap;">
            <div style="position:relative; flex:1; min-width:240px;">
              <i class="fas fa-search" style="position:absolute; left:12px; top:50%; transform:translateY(-50%); color:var(--color-text-muted);"></i>
              <input type="text" class="form-input" id="res-search" placeholder="搜索标题、作者、主题..."
                     style="padding-left:36px;">
            </div>
            <select class="form-select" id="res-category" style="width:140px;">
              <option value="">全部等级</option>
              <option value="HSK1">HSK1</option>
              <option value="HSK2">HSK2</option>
              <option value="HSK3">HSK3</option>
              <option value="HSK4">HSK4</option>
              <option value="HSK5">HSK5</option>
              <option value="HSK6">HSK6</option>
            </select>
            <select class="form-select" id="res-type" style="width:120px;">
              <option value="">全部类型</option>
              <option value="教案">教案</option>
              <option value="课件">课件</option>
              <option value="视频">视频</option>
              <option value="文档">文档</option>
              <option value="习题">习题</option>
            </select>
          </div>
        </div>
      </div>

      <!-- 资源网格 -->
      <div class="grid-3" id="resources-grid"></div>
    </div>
  `;
};




// ==== mentor/reports.js ====
// ============================================================
// 华语云桥实习管理系统 — 导师报告批阅
// ============================================================

// merged

window.Pages.mentorReports = function() {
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




// ==== mentor/certificates.js ====
// ============================================================
// 华语云桥实习管理系统 — 导师实习证明
// ============================================================

// merged

window.Pages.mentorCertificates = function() {
  const store = window.store;
  const certificates = store.getCertificates();
  const interns = store.getInterns();
  const projects = store.getProjects();

  setTimeout(() => {
    // 生成新证书
    const issueBtn = document.getElementById('issue-cert-btn');
    if (issueBtn) issueBtn.addEventListener('click', () => showIssueForm());

    // 查看证书
    document.querySelectorAll('.view-cert').forEach(btn => {
      btn.addEventListener('click', () => previewCertificate(btn.dataset.id));
    });

    // 搜索
    const searchInput = document.getElementById('cert-search');
    if (searchInput) {
      searchInput.addEventListener('input', Utils.debounce(() => {
        renderCertList(searchInput.value.toLowerCase());
      }, 200));
    }
  }, 0);

  function renderCertList(keyword) {
    const tbody = document.getElementById('cert-tbody');
    if (!tbody) return;

    let filtered = certificates;
    if (keyword) {
      filtered = filtered.filter(c =>
        c.internName.toLowerCase().includes(keyword) ||
        c.projectName.toLowerCase().includes(keyword) ||
        c.verifyCode.toLowerCase().includes(keyword)
      );
    }

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state" style="padding:var(--space-lg);"><i class="fas fa-certificate"></i><p>暂无实习证明</p></div></td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(c => `
      <tr>
        <td>
          <div class="flex items-center gap-sm">
            <div class="avatar" style="width:28px;height:28px;font-size:11px;">${c.internName.charAt(0)}</div>
            <b>${Utils.escapeHtml(c.internName)}</b>
          </div>
        </td>
        <td>${Utils.escapeHtml(c.projectName)}</td>
        <td>${Utils.formatDate(c.issueDate)}</td>
        <td>${Utils.getStatusBadge(c.status)}</td>
        <td><code style="background:var(--color-bg); padding:2px 6px; border-radius:var(--radius-sm); font-size:11px;">${Utils.escapeHtml(c.verifyCode)}</code></td>
        <td>
          <div class="actions">
            <button class="btn btn-sm btn-outline view-cert" data-id="${c.id}">
              <i class="fas fa-eye"></i> 查看
            </button>
            <button class="btn btn-sm btn-ghost" onclick="navigator.clipboard.writeText('${c.verifyCode}'); UI.toast('验证码已复制','info');">
              <i class="fas fa-copy"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('');

    // 重新绑定
    tbody.querySelectorAll('.view-cert').forEach(btn => {
      btn.addEventListener('click', () => previewCertificate(btn.dataset.id));
    });
  }

  function previewCertificate(certId) {
    const cert = certificates.find(c => c.id === certId);
    if (!cert) return;

    const intern = store.getIntern(cert.internId);

    const content = `
      <div class="certificate-preview">
        <div style="text-align:right; font-size:var(--font-size-sm); color:var(--color-text-muted); margin-bottom:var(--space-lg);">
          编号：${Utils.escapeHtml(cert.verifyCode)}
        </div>
        <div class="cert-title">实 习 证 明</div>
        <div class="cert-body">
          <p>兹证明</p>
          <p style="font-size:22px; font-weight:700; color:var(--color-primary); margin:var(--space-md) 0;">
            ${Utils.escapeHtml(cert.internName)}
          </p>
          ${intern ? `<p style="font-size:var(--font-size-sm); color:var(--color-text-secondary);">${Utils.escapeHtml(intern.major)} · ${Utils.escapeHtml(intern.grade)}</p>` : ''}
          <p style="margin-top:var(--space-lg);">
            于 <b>${Utils.escapeHtml(cert.projectName)}</b> 项目中
          </p>
          <p>完成汉语教学实习，表现优秀，特此证明。</p>
        </div>
        <div style="margin-top:var(--space-xl);">
          <div class="cert-seal">
            <div style="text-align:center; line-height:1.4;">
              华语云桥<br>实习管理<br>专用章
            </div>
          </div>
          <p style="margin-top:var(--space-lg); font-weight:600;">华语云桥实习管理中心</p>
          <p style="color:var(--color-text-secondary);">${Utils.formatDate(cert.issueDate)}</p>
        </div>
        <div class="cert-qr" style="margin-top:var(--space-lg);">
          <span>验证码<br>${Utils.escapeHtml(cert.verifyCode.slice(-6))}</span>
        </div>
      </div>
    `;

    const footer = `
      <button class="btn btn-ghost" data-action="close">关闭</button>
      <button class="btn btn-outline" data-action="print" onclick="window.print()">
        <i class="fas fa-print"></i> 打印
      </button>
    `;

    UI.modal('实习证明预览', content, {
      size: 'md',
      footer,
      onOpen: (modal) => {
        modal.querySelector('[data-action="close"]').addEventListener('click', () => {
          document.querySelector('.modal-overlay')?.remove();
        });
      }
    });
  }

  function showIssueForm() {
    // 已完成项目中的实习生
    const completedProjects = projects.filter(p => p.status === 'completed');
    const completedInternIds = new Set();
    completedProjects.forEach(p => p.internIds.forEach(id => completedInternIds.add(id)));
    const eligibleInterns = interns.filter(s => completedInternIds.has(s.id));

    if (eligibleInterns.length === 0) {
      UI.toast('暂无可发放证书的实习生（需要已完成项目）', 'warning');
      return;
    }

    const internOpts = eligibleInterns.map(s => ({ value: s.id, label: `${s.name} — ${s.major}` }));

    // 项目选项（已完成的项目）
    const projectOpts = completedProjects.map(p => ({ value: p.id, label: p.name }));

    const content = `
      ${UI.renderInput('实习生', 'internId', { type: 'select', required: true, options: internOpts })}
      ${UI.renderInput('关联项目', 'projectId', { type: 'select', required: true, options: projectOpts })}
      <div class="card mt-md" style="background:var(--color-bg);">
        <div class="card-body text-sm text-muted">
          <p><i class="fas fa-info-circle"></i> 证书生成后将自动包含：</p>
          <ul style="margin-top:var(--space-xs); padding-left:var(--space-lg);">
            <li>实习生姓名及专业信息</li>
            <li>参与项目的名称和时间</li>
            <li>唯一验证码，用于在线验证真伪</li>
          </ul>
        </div>
      </div>
    `;

    const footer = `
      <button class="btn btn-ghost" data-action="cancel">取消</button>
      <button class="btn btn-primary" data-action="save">
        <i class="fas fa-certificate"></i> 生成证书
      </button>
    `;

    const m = UI.modal('发放实习证明', content, {
      size: 'md',
      footer,
      onOpen: (modal) => {
        modal.querySelector('[data-action="cancel"]').addEventListener('click', () => m.close());
        modal.querySelector('[data-action="save"]').addEventListener('click', () => {
          const formEl = modal.querySelector('.modal-body');
          const data = UI.getFormValues(formEl);
          if (!data.internId || !data.projectId) {
            UI.toast('请选择实习生和项目', 'warning');
            return;
          }

          const intern = store.getIntern(data.internId);
          const project = store.getProject(data.projectId);
          if (!intern || !project) return;

          // 检查是否已有证书
          const exists = certificates.find(c => c.internId === data.internId && c.projectId === data.projectId);
          if (exists) {
            UI.toast(`${intern.name} 在此项目中已有证书`, 'warning');
            return;
          }

          const verifyCode = 'HY' + new Date().getFullYear() + '-C' +
            Utils.generateId().slice(0, 6).toUpperCase();

          const newCert = {
            id: 'C' + Utils.generateId(),
            internId: data.internId,
            internName: intern.name,
            projectId: data.projectId,
            projectName: project.name,
            issueDate: new Date().toISOString().slice(0, 10),
            status: 'issued',
            verifyCode: verifyCode
          };

          store.issueCertificate(newCert);
          UI.toast(`已为 ${intern.name} 生成实习证明！`, 'success');
          m.close();
          window.router.resolve();
        });
      }
    });
  }

  renderCertList('');

  return `
    <div class="page-content">

      <!-- 标题栏 -->
      <div class="flex items-center justify-between mb-lg">
        <h2 style="font-size:var(--font-size-xl); font-weight:600;">
          <i class="fas fa-certificate" style="color:var(--color-primary);"></i> 实习证明
        </h2>
        <div class="flex items-center gap-md">
          <div style="position:relative;">
            <i class="fas fa-search" style="position:absolute; left:12px; top:50%; transform:translateY(-50%); color:var(--color-text-muted);"></i>
            <input type="text" class="form-input" id="cert-search" placeholder="搜索姓名、验证码..." style="width:220px; padding-left:36px;">
          </div>
          <button class="btn btn-primary" id="issue-cert-btn">
            <i class="fas fa-plus"></i> 发放证明
          </button>
        </div>
      </div>

      <!-- 统计 -->
      <div class="stat-grid">
        ${UI.renderStatCard('certificate', 'red', certificates.length, '已发放证书')}
        ${UI.renderStatCard('users', 'blue', [...new Set(certificates.map(c => c.internId))].length, '获证实习生')}
        ${UI.renderStatCard('folder-open', 'green', [...new Set(certificates.map(c => c.projectId))].length, '关联项目')}
      </div>

      <!-- 证书列表 -->
      <div class="card">
        <div class="card-header">
          <div class="card-title"><i class="fas fa-list"></i>证书列表</div>
          <span class="tag">共 ${certificates.length} 份</span>
        </div>
        <div class="card-body" style="padding:0;">
          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr>
                  <th>实习生</th>
                  <th>项目</th>
                  <th>发放日期</th>
                  <th>状态</th>
                  <th>验证码</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody id="cert-tbody"></tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;
};




// ==== intern/dashboard.js ====
// ============================================================
// 华语云桥实习管理系统 — 实习生工作台
// ============================================================

// merged

window.Pages.internDashboard = function() {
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




// ==== intern/tasks.js ====
// ============================================================
// 华语云桥实习管理系统 — 实习生教学任务
// ============================================================

// merged

window.Pages.internTasks = function() {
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




// ==== intern/matching.js ====
// ============================================================
// 华语云桥实习管理系统 — 实习生智能匹配（优化版）
// 先到先得机制 · 仅显示本项目学生 · 实时匹配状态
// ============================================================

window.Pages = window.Pages || {};

window.window.Pages.internMatching = function() {
  var store = window.store;
  var user = store.getUser();
  var internId = user.id;

  // ---- 数据 ----
  var allMyStudents = store.getStudentsForIntern(internId);
  var myMatch = store.getMyMatchedStudent(internId);
  var myProfile = store.getMatchingProfile(internId);
  var scoreTrend = store.getScoreTrend(internId);
  var abilityRadar = store.getAbilityRadar(internId);
  var myProjects = store.getProjectsForIntern(internId);

  // 按项目分组学生
  var studentsByProject = {};
  allMyStudents.forEach(function(s) {
    var key = s.projectId;
    if (!studentsByProject[key]) {
      var p = store.getProject(key);
      studentsByProject[key] = { projectName: p ? p.name : key, students: [] };
    }
    studentsByProject[key].students.push(s);
  });

  var projectKeys = Object.keys(studentsByProject);
  var currentProjectFilter = 'all';

  // 统计
  var totalStudents = allMyStudents.length;
  var availableCount = allMyStudents.filter(function(s) { return !s.matchedInternId; }).length;
  var matchedCount = totalStudents - availableCount;

  setTimeout(function() {
    // 能力雷达图
    if (abilityRadar) drawRadarChart('radar-canvas', abilityRadar);
    if (scoreTrend && scoreTrend.length > 0) drawTrendChart('trend-canvas', scoreTrend);

    // 项目筛选
    var projectFilter = document.getElementById('match-project-filter');
    if (projectFilter) {
      projectFilter.addEventListener('change', function() {
        currentProjectFilter = this.value;
        renderStudentGrid();
      });
    }

    // 搜索
    var searchInput = document.getElementById('match-search');
    if (searchInput) {
      searchInput.addEventListener('input', Utils.debounce(function() {
        renderStudentGrid();
      }, 200));
    }

    renderStudentGrid();
  }, 100);

  // ---- 渲染学生卡片网格 ----
  function renderStudentGrid() {
    var grid = document.getElementById('student-match-grid');
    if (!grid) return;

    var keyword = (document.getElementById('match-search') || {}).value || '';
    keyword = keyword.toLowerCase();

    // 筛选
    var filtered = allMyStudents;
    if (currentProjectFilter !== 'all') {
      filtered = filtered.filter(function(s) { return s.projectId === currentProjectFilter; });
    }
    if (keyword) {
      filtered = filtered.filter(function(s) {
        return s.name.toLowerCase().indexOf(keyword) >= 0 ||
               s.interests.toLowerCase().indexOf(keyword) >= 0 ||
               s.nationality.toLowerCase().indexOf(keyword) >= 0;
      });
    }

    // 排序：未匹配在前
    filtered.sort(function(a, b) {
      if (!a.matchedInternId && b.matchedInternId) return -1;
      if (a.matchedInternId && !b.matchedInternId) return 1;
      return 0;
    });

    if (filtered.length === 0) {
      grid.innerHTML = '<div class="empty-state"><i class="fas fa-user-slash"></i><p>没有匹配的学生</p><p class="text-sm text-muted">请确认你已加入项目，且项目中有待匹配的外国学生</p></div>';
      return;
    }

    grid.innerHTML = filtered.map(function(s) {
      var isMine = s.matchedInternId === internId;
      var isTaken = !!s.matchedInternId && !isMine;
      var project = store.getProject(s.projectId);
      var projectName = project ? project.name : '';

      // 等级颜色
      var levelColor = s.chineseLevel === '高级' ? 'badge-success' : s.chineseLevel === '中级' ? 'badge-primary' : 'badge-warning';

      return '<div class="card student-match-card' + (isTaken ? ' student-taken' : '') + (isMine ? ' student-mine' : '') + '"' +
        ' style="' + (isMine ? 'border:2px solid var(--color-success);' : '') + (isTaken ? 'opacity:0.55;' : '') + '">' +
        '<div class="card-body">' +
          // 头部：姓名 + 匹配状态
          '<div class="flex items-center justify-between mb-sm">' +
            '<div class="flex items-center gap-sm">' +
              '<div class="avatar" style="width:40px;height:40px;font-size:14px;background:' + (isMine ? 'var(--color-success)' : 'var(--color-gold)') + ';">' +
                Utils.escapeHtml(s.name.charAt(0)) +
              '</div>' +
              '<div>' +
                '<b style="font-size:var(--font-size-md);">' + Utils.escapeHtml(s.name) + '</b>' +
                '<div class="text-sm text-muted">' + Utils.escapeHtml(s.nationality) + ' · ' + (s.age || '—') + '岁</div>' +
              '</div>' +
            '</div>' +
            (isMine
              ? '<span class="badge badge-success"><i class="fas fa-link"></i> 已匹配给你</span>'
              : isTaken
                ? '<span class="badge badge-gray"><i class="fas fa-lock"></i> 已匹配</span>'
                : '<span class="badge badge-primary">可选</span>') +
          '</div>' +

          // 信息行
          '<div class="flex items-center gap-sm mb-sm" style="flex-wrap:wrap;">' +
            '<span class="tag">' + Utils.escapeHtml(s.gender || '—') + '</span>' +
            '<span class="badge ' + levelColor + '">' + Utils.escapeHtml(s.chineseLevel) + '</span>' +
            '<span class="tag">' + Utils.escapeHtml(s.hskLevel || '—') + '</span>' +
          '</div>' +

          // 兴趣方向
          '<div class="text-sm mb-sm">' +
            '<span class="text-muted"><i class="fas fa-heart"></i> 兴趣：</span>' +
            Utils.escapeHtml(s.interests || '未填写') +
          '</div>' +

          // 所属项目
          '<div class="text-sm text-muted mb-md">' +
            '<i class="fas fa-folder"></i> ' + Utils.escapeHtml(projectName) +
          '</div>' +

          // 操作按钮
          (isMine
            ? '<button class="btn btn-sm btn-outline cancel-match-btn" data-sid="' + s.id + '" style="color:var(--color-danger);border-color:var(--color-danger);width:100%;">' +
                '<i class="fas fa-times"></i> 取消匹配</button>'
            : isTaken
              ? '<button class="btn btn-sm btn-ghost" disabled style="width:100%;">' +
                  '<i class="fas fa-lock"></i> 已被其他教师匹配</button>'
              : '<button class="btn btn-sm btn-primary apply-match-btn" data-sid="' + s.id + '" data-sname="' + Utils.escapeHtml(s.name) + '" style="width:100%;">' +
                  '<i class="fas fa-handshake"></i> 申请匹配</button>') +
        '</div>' +
      '</div>';
    }).join('');

    // 绑定匹配申请按钮
    grid.querySelectorAll('.apply-match-btn').forEach(function(btn) {
      btn.addEventListener('click', function(e) {
        e.stopPropagation();
        var sid = this.dataset.sid;
        var sname = this.dataset.sname;
        requestMatch(sid, sname);
      });
    });

    // 绑定取消匹配按钮
    grid.querySelectorAll('.cancel-match-btn').forEach(function(btn) {
      btn.addEventListener('click', function(e) {
        e.stopPropagation();
        var sid = this.dataset.sid;
        cancelMyMatch(sid);
      });
    });
  }

  // ---- 申请匹配 ----
  function requestMatch(studentId, studentName) {
    // 如果已有匹配，先提示
    if (myMatch) {
      UI.confirm('更换匹配',
        '你已匹配学生 <b>' + Utils.escapeHtml(myMatch.name) + '</b>。<br>确定要取消当前匹配并申请匹配 <b>' + studentName + '</b> 吗？',
        function() {
          var cancelResult = store.cancelMatch(myMatch.id, internId);
          if (cancelResult.success) {
            doMatch(studentId, studentName);
          } else {
            UI.toast(cancelResult.message, 'error');
          }
        },
        { confirmText: '更换匹配', type: 'warning' }
      );
      return;
    }
    doMatch(studentId, studentName);
  }

  function doMatch(studentId, studentName) {
    var result = store.requestMatch(studentId, internId);
    if (result.success) {
      UI.toast(studentName + ' 匹配成功！', 'success');
    } else {
      UI.toast(result.message, 'warning');
    }
    // 刷新页面数据
    window.router.resolve();
  }

  // ---- 取消匹配 ----
  function cancelMyMatch(studentId) {
    var student = allMyStudents.find(function(s) { return s.id === studentId; });
    var sname = student ? student.name : '该学生';
    UI.confirm('取消匹配', '确定要取消与 <b>' + Utils.escapeHtml(sname) + '</b> 的匹配吗？', function() {
      var result = store.cancelMatch(studentId, internId);
      if (result.success) {
        UI.toast('已取消匹配', 'info');
      } else {
        UI.toast(result.message, 'error');
      }
      window.router.resolve();
    }, { confirmText: '确认取消', type: 'danger' });
  }

  // ---- 能力雷达图 (Canvas) ----
  function drawRadarChart(canvasId, data) {
    var canvas = document.getElementById(canvasId);
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var labels = Object.keys(data);
    var values = [];
    for (var k in data) { if (data.hasOwnProperty(k)) values.push(data[k]); }
    var count = labels.length;
    var maxVal = 100;
    var size = Math.min(canvas.parentElement.clientWidth, 350);
    canvas.width = size;
    canvas.height = size;
    var cx = size / 2, cy = size / 2, radius = size * 0.35;
    var step = (Math.PI * 2) / count;

    ctx.clearRect(0, 0, size, size);
    // 网格
    for (var lv = 1; lv <= 5; lv++) {
      var r = (radius / 5) * lv;
      ctx.beginPath();
      for (var i = 0; i <= count; i++) {
        var a = step * i - Math.PI / 2;
        var x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = '#E0E0D8'; ctx.lineWidth = 1; ctx.stroke();
    }
    // 数据区域
    ctx.beginPath();
    for (var i = 0; i < count; i++) {
      var a = step * i - Math.PI / 2;
      var r = (values[i] / maxVal) * radius;
      var x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(196, 30, 58, 0.15)'; ctx.fill();
    ctx.strokeStyle = '#C41E3A'; ctx.lineWidth = 2; ctx.stroke();
    // 数据点 + 标签
    ctx.fillStyle = '#2C2C2C'; ctx.font = '12px Microsoft YaHei, sans-serif'; ctx.textAlign = 'center';
    for (var i = 0; i < count; i++) {
      var a = step * i - Math.PI / 2;
      var r = (values[i] / maxVal) * radius;
      ctx.beginPath(); ctx.arc(cx + r * Math.cos(a), cy + r * Math.sin(a), 4, 0, Math.PI * 2);
      ctx.fillStyle = '#C41E3A'; ctx.fill();
      ctx.fillStyle = '#2C2C2C';
      ctx.fillText(labels[i], cx + (radius + 22) * Math.cos(a), cy + (radius + 22) * Math.sin(a) + 4);
    }
  }

  // ---- 评分趋势图 ----
  function drawTrendChart(canvasId, data) {
    var canvas = document.getElementById(canvasId);
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    var w = Math.min(canvas.parentElement.clientWidth, 500), h = 260;
    canvas.width = w; canvas.height = h;
    var pad = { top: 20, right: 20, bottom: 40, left: 50 };
    var pw = w - pad.left - pad.right, ph = h - pad.top - pad.bottom;

    var minScore = 100, maxScore = 0;
    data.forEach(function(d) { if (d.score < minScore) minScore = d.score; if (d.score > maxScore) maxScore = d.score; });
    minScore = Math.floor(minScore / 5) * 5;
    maxScore = Math.ceil(maxScore / 5) * 5;
    var yRange = maxScore - minScore || 10;

    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#E0E0D8'; ctx.lineWidth = 1;
    for (var i = 0; i <= 4; i++) {
      var y = pad.top + (ph / 4) * i;
      ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(w - pad.right, y); ctx.stroke();
      ctx.fillStyle = '#999'; ctx.font = '11px Microsoft YaHei, sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(Math.round(maxScore - (yRange / 4) * i), pad.left - 8, y + 4);
    }

    ctx.beginPath(); ctx.strokeStyle = '#C41E3A'; ctx.lineWidth = 2.5;
    data.forEach(function(d, i) {
      var x = pad.left + (pw / (data.length - 1 || 1)) * i;
      var y = pad.top + ph - ((d.score - minScore) / yRange) * ph;
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.stroke();

    data.forEach(function(d, i) {
      var x = pad.left + (pw / (data.length - 1 || 1)) * i;
      var y = pad.top + ph - ((d.score - minScore) / yRange) * ph;
      ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#fff'; ctx.fill();
      ctx.strokeStyle = '#C41E3A'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#2C2C2C'; ctx.font = '11px Microsoft YaHei, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(d.month, x, h - pad.bottom + 18);
      ctx.fillText(d.score, x, y - 12);
    });
  }

  var myScore = myProfile ? myProfile.matchScore : null;

  // ---- 页面 HTML ----
  return '<div class="page-content">' +
    '<h2 style="font-size:var(--font-size-xl); font-weight:600; margin-bottom:var(--space-lg);">' +
      '<i class="fas fa-handshake" style="color:var(--color-primary);"></i> 智能匹配' +
    '</h2>' +

    // 统计行
    '<div class="stat-grid">' +
      UI.renderStatCard('users', 'blue', totalStudents, '可选学生总数') +
      UI.renderStatCard('user-check', 'green', availableCount, '待匹配') +
      UI.renderStatCard('user-clock', 'gold', matchedCount, '已匹配') +
      (myMatch
        ? '<div class="stat-card">' +
            '<div class="stat-icon green"><i class="fas fa-link"></i></div>' +
            '<div class="stat-info">' +
              '<div class="stat-value" style="font-size:var(--font-size-lg);">' + Utils.escapeHtml(myMatch.name) + '</div>' +
              '<div class="stat-label">你已匹配的学生</div>' +
            '</div>' +
          '</div>'
        : UI.renderStatCard('search', 'red', '0', '你已匹配的学生')) +
    '</div>' +

    // 我的能力面板（折叠）
    '<div class="grid-2" style="margin-bottom:var(--space-lg);">' +
      '<div class="card" style="text-align:center;">' +
        '<div class="card-body">' +
          '<h3 class="mb-md">我的综合匹配指数</h3>' +
          (myScore !== null
            ? '<div class="chart-box"><div class="score-circle" style="width:100px;height:100px;font-size:var(--font-size-xl); margin:0 auto;">' + myScore + '</div></div>' +
              '<p class="text-sm text-muted mt-md">综合教学能力、语言水平、兴趣匹配和性格特质</p>'
            : '<div class="empty-state" style="padding:var(--space-md);"><i class="fas fa-chart-pie"></i><p>暂无数据</p></div>') +
        '</div>' +
      '</div>' +
      '<div class="card">' +
        '<div class="card-header"><div class="card-title"><i class="fas fa-chart-pie"></i>能力雷达</div></div>' +
        '<div class="card-body" style="display:flex; justify-content:center;">' +
          (abilityRadar
            ? '<div class="chart-box"><canvas id="radar-canvas"></canvas></div>'
            : '<div class="empty-state" style="padding:var(--space-md);"><i class="fas fa-chart-pie"></i><p>暂无能力数据</p></div>') +
        '</div>' +
      '</div>' +
    '</div>' +

    // 学生匹配区域
    '<div class="card">' +
      '<div class="card-header">' +
        '<div class="card-title"><i class="fas fa-user-graduate"></i>可选学生列表</div>' +
        '<span class="tag">共 ' + totalStudents + ' 人 · ' + availableCount + ' 可匹配</span>' +
      '</div>' +
      '<div class="card-body">' +
        // 筛选栏
        '<div class="flex items-center gap-md mb-lg" style="flex-wrap:wrap;">' +
          '<div style="position:relative; flex:1; min-width:200px;">' +
            '<i class="fas fa-search" style="position:absolute; left:12px; top:50%; transform:translateY(-50%); color:var(--color-text-muted);"></i>' +
            '<input type="text" class="form-input" id="match-search" placeholder="搜索姓名、兴趣、国籍..." style="padding-left:36px;">' +
          '</div>' +
          '<select class="form-select" id="match-project-filter" style="width:200px;">' +
            '<option value="all">全部项目</option>' +
            projectKeys.map(function(pk) {
              return '<option value="' + pk + '">' + Utils.escapeHtml(studentsByProject[pk].projectName) + '</option>';
            }).join('') +
          '</select>' +
        '</div>' +
        // 提示
        (myMatch
          ? '<div class="card mb-md" style="background:#f0fff4; border:1px solid var(--color-success);">' +
              '<div class="card-body" style="padding:var(--space-md);">' +
                '<i class="fas fa-check-circle" style="color:var(--color-success);"></i>' +
                ' 你已匹配 <b>' + Utils.escapeHtml(myMatch.name) + '</b>（' + Utils.escapeHtml(myMatch.nationality) + '，' + Utils.escapeHtml(myMatch.chineseLevel) + '）。' +
                '如需更换，直接申请匹配其他学生即可。' +
              '</div>' +
            '</div>'
          : '') +
        // 学生卡片网格
        '<div class="grid-2" id="student-match-grid"></div>' +
      '</div>' +
    '</div>' +

    // 说明
    '<div class="card mt-md" style="background:var(--color-bg);">' +
      '<div class="card-body text-sm text-muted" style="padding:var(--space-md);">' +
        '<p><i class="fas fa-info-circle"></i> <b>匹配规则：</b></p>' +
        '<ul style="margin-top:4px; padding-left:var(--space-lg);">' +
          '<li>每位实习教师仅能匹配一名外国学生（一对一辅导模式）</li>' +
          '<li>每名学生仅能被一名实习教师匹配（先到先得）</li>' +
          '<li>匹配成功后实时更新状态，其他教师不可再选</li>' +
          '<li>如需更换匹配对象，系统将自动取消当前匹配</li>' +
        '</ul>' +
      '</div>' +
    '</div>' +
  '</div>';
};


// ==== intern/lesson-space.js ====
// ============================================================
// 华语云桥实习管理系统 — 实习生备课空间
// ============================================================

// merged

window.Pages.internLessonSpace = function() {
  const store = window.store;
  const user = store.getUser();

  const spaces = store.getLessonSpaces(user.id);

  let currentSpaceId = spaces.length > 0 ? spaces[0].id : null;
  let selectedFile = null;

  setTimeout(() => {
    // 空间切换
    const spaceSelect = document.getElementById('space-select');
    if (spaceSelect) {
      spaceSelect.value = currentSpaceId || '';
      spaceSelect.addEventListener('change', () => {
        currentSpaceId = spaceSelect.value || null;
        selectedFile = null;
        renderSpaceContent();
      });
    }

    // 初始渲染
    renderSpaceContent();
  }, 0);

  function renderSpaceContent() {
    renderFileList();
    renderPreview();
    renderChat();
  }

  function getCurrentSpace() {
    return spaces.find(s => s.id === currentSpaceId);
  }

  // ===== 文件列表 =====
  function renderFileList() {
    const fileList = document.getElementById('space-file-list');
    if (!fileList) return;

    const space = getCurrentSpace();
    if (!space || space.files.length === 0) {
      fileList.innerHTML = `<div class="empty-state" style="padding:var(--space-md);"><i class="fas fa-folder-open" style="font-size:24px;"></i><p style="font-size:12px;">暂无文件</p></div>`;
      return;
    }

    fileList.innerHTML = space.files.map(f => `
      <div class="file-item ${selectedFile && selectedFile.id === f.id ? 'active' : ''}" data-file-id="${f.id}"
           style="background:${selectedFile && selectedFile.id === f.id ? 'var(--color-bg)' : ''};">
        <i class="fas ${getFileIcon(f.name)}"></i>
        <div style="flex:1; min-width:0;">
          <div class="truncate" style="font-size:var(--font-size-sm);">${Utils.escapeHtml(f.name)}</div>
          <div class="text-muted" style="font-size:10px;">${f.size} · ${Utils.escapeHtml(f.uploader)}</div>
        </div>
      </div>
    `).join('');

    // 上传按钮
    fileList.innerHTML += `
      <div class="upload-zone" id="space-upload-zone" style="padding:var(--space-md); margin:var(--space-sm); border-radius:var(--radius-md); cursor:pointer;">
        <i class="fas fa-cloud-upload-alt" style="font-size:18px;"></i>
        <p style="font-size:11px;">上传文件</p>
      </div>
    `;

    // 绑定文件点击
    fileList.querySelectorAll('.file-item').forEach(item => {
      item.addEventListener('click', () => {
        const fid = item.dataset.fileId;
        const space = getCurrentSpace();
        if (space) {
          selectedFile = space.files.find(f => f.id === fid) || null;
          renderFileList();
          renderPreview();
        }
      });
    });

    // 上传
    const uploadZone = fileList.querySelector('#space-upload-zone');
    if (uploadZone) {
      uploadZone.addEventListener('click', () => {
        const fileName = prompt('输入文件名（原型演示）：');
        if (fileName && currentSpaceId) {
          const newFile = {
            id: 'F' + Utils.generateId(),
            name: fileName,
            uploader: user.id,
            time: new Date().toISOString().slice(0, 16).replace('T', ' '),
            size: Math.floor(Math.random() * 5000) + 'KB'
          };
          store.addFileToSpace(currentSpaceId, newFile);
          UI.toast('文件上传成功！', 'success');
          renderSpaceContent();
        }
      });
    }
  }

  // ===== 预览区 =====
  function renderPreview() {
    const preview = document.getElementById('space-preview-content');
    if (!preview) return;

    if (!selectedFile) {
      preview.innerHTML = `
        <div class="empty-state" style="padding:var(--space-xl);">
          <i class="fas fa-file-alt" style="font-size:36px;"></i>
          <p>选择左侧文件进行预览</p>
        </div>
      `;
      return;
    }

    const f = selectedFile;
    preview.innerHTML = `
      <div style="text-align:center;">
        <i class="fas ${getFileIcon(f.name)}" style="font-size:48px; color:var(--color-primary); margin-bottom:var(--space-md);"></i>
        <h4>${Utils.escapeHtml(f.name)}</h4>
        <div class="text-sm text-muted">
          <div>上传者：${Utils.escapeHtml(f.uploader)}</div>
          <div>时间：${Utils.escapeHtml(f.time)}</div>
          <div>大小：${f.size}</div>
        </div>
        <div class="mt-lg upload-zone" style="padding:var(--space-lg); cursor:default;">
          <i class="fas fa-file-lines"></i>
          <p style="font-size:var(--font-size-sm);">文件预览区域</p>
          <p class="text-sm text-muted">原型演示 — 实际系统此处将展示文件内容</p>
        </div>
      </div>
    `;
  }

  // ===== 讨论区 =====
  function renderChat() {
    const chatMessages = document.getElementById('space-chat-messages');
    if (!chatMessages) return;

    const space = getCurrentSpace();
    if (!space) {
      chatMessages.innerHTML = `<div class="empty-state" style="padding:var(--space-md);"><p style="font-size:12px;">请选择备课空间</p></div>`;
      return;
    }

    if (space.messages.length === 0) {
      chatMessages.innerHTML = `<div class="empty-state" style="padding:var(--space-md);"><i class="fas fa-comments" style="font-size:24px;"></i><p style="font-size:12px;">暂无消息，开始讨论吧</p></div>`;
    } else {
      chatMessages.innerHTML = space.messages.map(m => `
        <div class="chat-msg ${m.from === user.id ? 'mine' : 'other'}">
          ${m.from !== user.id ? `<div class="msg-sender">${Utils.escapeHtml(m.name)}</div>` : ''}
          <div>${Utils.escapeHtml(m.text)}</div>
          <div class="msg-time">${Utils.escapeHtml(m.time)}</div>
        </div>
      `).join('');

      // 滚动到底部
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // 绑定发送
    const sendBtn = document.getElementById('space-send-btn');
    const inputEl = document.getElementById('space-chat-input');
    if (sendBtn && inputEl) {
      const sendMessage = () => {
        const text = inputEl.value.trim();
        if (!text || !currentSpaceId) return;
        const intern = store.getIntern(user.id);
        store.addMessage(currentSpaceId, {
          from: user.id,
          name: intern ? intern.name : user.name,
          text: text,
          time: new Date().toISOString().slice(0, 16).replace('T', ' ')
        });
        inputEl.value = '';
        renderChat();
      };
      sendBtn.addEventListener('click', sendMessage);
      inputEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendMessage(); });
    }
  }

  function getFileIcon(fileName) {
    const ext = (fileName || '').split('.').pop().toLowerCase();
    const icons = {
      pdf: 'fa-file-pdf', doc: 'fa-file-word', docx: 'fa-file-word',
      ppt: 'fa-file-powerpoint', pptx: 'fa-file-powerpoint',
      xls: 'fa-file-excel', xlsx: 'fa-file-excel',
      mp4: 'fa-file-video', avi: 'fa-file-video', mov: 'fa-file-video',
      jpg: 'fa-file-image', png: 'fa-file-image', gif: 'fa-file-image',
      mp3: 'fa-file-audio', wav: 'fa-file-audio',
      zip: 'fa-file-archive', rar: 'fa-file-archive'
    };
    return icons[ext] || 'fa-file';
  }

  const space = getCurrentSpace();
  const memberNames = space ? space.members.map(id => store.getIntern(id)).filter(Boolean).map(s => s.name) : [];

  return `
    <div class="page-content" style="height:calc(100vh - var(--topbar-height) - var(--space-lg)*2); display:flex; flex-direction:column;">
      <!-- 顶部信息栏 -->
      <div class="flex items-center justify-between mb-md">
        <h2 style="font-size:var(--font-size-xl); font-weight:600;">
          <i class="fas fa-users-cog" style="color:var(--color-primary);"></i> 备课空间
        </h2>
        <div class="flex items-center gap-md">
          <select class="form-select" id="space-select" style="width:280px;">
            <option value="">选择备课空间...</option>
            ${spaces.map(s => `<option value="${s.id}">${Utils.escapeHtml(s.name)}</option>`).join('')}
          </select>
        </div>
      </div>

      ${spaces.length === 0 ? `
        <div class="empty-state" style="flex:1; display:flex; align-items:center; justify-content:center;">
          <i class="fas fa-users-cog"></i>
          <p>暂无备课空间</p>
          <p class="text-sm text-muted">请联系导师创建备课协作空间</p>
        </div>
      ` : `
        <!-- 三栏布局 -->
        <div class="lesson-space" style="flex:1; min-height:0;">

          <!-- 左侧：文件列表 -->
          <div class="space-files">
            <div class="files-header">
              <i class="fas fa-folder"></i> 共享文件
            </div>
            <div class="files-list" id="space-file-list"></div>
          </div>

          <!-- 中间：预览区 -->
          <div class="space-preview">
            <div class="preview-header">
              <i class="fas fa-eye"></i> 文件预览
            </div>
            <div class="preview-content" id="space-preview-content"></div>
          </div>

          <!-- 右侧：讨论区 -->
          <div class="space-chat">
            <div class="chat-header">
              <i class="fas fa-comments"></i> 讨论区
              ${space ? `<span class="text-sm text-muted" style="font-weight:normal;">
                ${space.goal ? ' — ' + Utils.escapeHtml(space.goal) : ''}
              </span>` : ''}
            </div>
            <div class="chat-messages" id="space-chat-messages"></div>
            <div class="chat-input-area">
              <input type="text" id="space-chat-input" placeholder="输入消息...">
              <button class="btn btn-sm btn-primary" id="space-send-btn">
                <i class="fas fa-paper-plane"></i>
              </button>
            </div>
          </div>

        </div>

        <!-- 成员信息 -->
        ${memberNames.length > 0 ? `
          <div class="flex items-center gap-sm mt-sm text-sm text-muted">
            <i class="fas fa-users"></i>
            <span>协作成员：</span>
            ${memberNames.map(n => `<span class="tag">${Utils.escapeHtml(n)}</span>`).join('')}
          </div>
        ` : ''}
      `}
    </div>
  `;
};




// ==== intern/resources.js ====
// ============================================================
// 华语云桥实习管理系统 — 实习生教学资源
// ============================================================

// merged

window.Pages.internResources = function() {
  const store = window.store;
  const resources = store.getResources();

  setTimeout(() => {
    const searchInput = document.getElementById('res-search');
    const categoryFilter = document.getElementById('res-category');
    const typeFilter = document.getElementById('res-type');

    const renderGrid = () => {
      const keyword = (searchInput.value || '').toLowerCase();
      const category = categoryFilter ? categoryFilter.value : '';
      const type = typeFilter ? typeFilter.value : '';

      let filtered = resources;
      if (keyword) {
        filtered = filtered.filter(r =>
          r.title.toLowerCase().includes(keyword) ||
          r.author.toLowerCase().includes(keyword) ||
          r.topic.toLowerCase().includes(keyword)
        );
      }
      if (category) filtered = filtered.filter(r => r.category === category);
      if (type) filtered = filtered.filter(r => r.type === type);

      // 推荐和置顶优先
      filtered = [...filtered].sort((a, b) => {
        if (b.featured !== a.featured) return b.featured ? 1 : -1;
        if (b.pinned !== a.pinned) return b.pinned ? 1 : -1;
        return b.downloads - a.downloads;
      });

      const grid = document.getElementById('resources-grid');
      if (!grid) return;

      if (filtered.length === 0) {
        grid.innerHTML = `<div class="empty-state"><i class="fas fa-book-open"></i><p>没有匹配的资源</p></div>`;
        return;
      }

      grid.innerHTML = filtered.map(r => `
        <div class="card resource-card">
          <div class="card-body">
            <div class="flex items-center justify-between mb-sm">
              <div class="flex items-center gap-sm">
                <span class="tag tag-featured" style="font-size:11px;">${Utils.escapeHtml(r.type)}</span>
                <span class="tag" style="font-size:11px;">${Utils.escapeHtml(r.category)}</span>
              </div>
              ${r.featured ? '<span class="tag tag-featured" style="font-size:10px;"><i class="fas fa-star"></i> 推荐</span>' : ''}
            </div>
            <h4 class="mb-sm" style="font-size:var(--font-size-md);">${Utils.escapeHtml(r.title)}</h4>
            <div class="flex items-center justify-between text-sm text-muted">
              <span><i class="fas fa-user"></i> ${Utils.escapeHtml(r.author)}</span>
              <span><i class="fas fa-download"></i> ${r.downloads} 次</span>
            </div>
            <div class="flex items-center justify-between text-sm text-muted mt-sm">
              <span><i class="fas fa-tag"></i> ${Utils.escapeHtml(r.topic)} · ${Utils.escapeHtml(r.ageGroup)}</span>
              <span>${Utils.timeAgo(r.time)}</span>
            </div>
          </div>
          <div class="card-footer" style="display:flex; gap:var(--space-sm);">
            <button class="btn btn-sm btn-outline view-res" data-id="${r.id}">
              <i class="fas fa-eye"></i> 查看
            </button>
            <button class="btn btn-sm btn-primary download-res" data-id="${r.id}">
              <i class="fas fa-download"></i> 下载
            </button>
            <button class="btn btn-sm btn-ghost toggle-pin" data-id="${r.id}" title="${r.pinned ? '取消收藏' : '收藏'}"
                    style="color:${r.pinned ? 'var(--color-gold-dark)' : ''};">
              <i class="fas ${r.pinned ? 'fa-star' : 'fa-star'}"></i>
            </button>
          </div>
        </div>
      `).join('');

      // 绑定事件
      grid.querySelectorAll('.view-res').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const r = resources.find(r => r.id === btn.dataset.id);
          if (r) viewResource(r);
        });
      });
      grid.querySelectorAll('.download-res').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const r = resources.find(r => r.id === btn.dataset.id);
          if (r) {
            r.downloads++;
            store.save();
            UI.toast(`正在下载「${r.title}」`, 'success');
          }
        });
      });
      grid.querySelectorAll('.toggle-pin').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          store.togglePin(btn.dataset.id);
          UI.toast('收藏状态已更新', 'info');
          renderGrid();
        });
      });
    };

    searchInput.addEventListener('input', Utils.debounce(renderGrid, 200));
    if (categoryFilter) categoryFilter.addEventListener('change', renderGrid);
    if (typeFilter) typeFilter.addEventListener('change', renderGrid);

    renderGrid();
  }, 0);

  function viewResource(r) {
    const content = `
      <div class="mb-lg">
        <div class="flex items-center gap-sm mb-sm">
          <span class="tag tag-featured">${Utils.escapeHtml(r.type)}</span>
          <span class="tag">${Utils.escapeHtml(r.category)}</span>
          ${r.featured ? '<span class="tag tag-featured"><i class="fas fa-star"></i> 推荐</span>' : ''}
          ${r.pinned ? '<span class="tag tag-pinned"><i class="fas fa-star"></i> 已收藏</span>' : ''}
        </div>
        <h3 class="mb-sm">${Utils.escapeHtml(r.title)}</h3>
        <div class="form-row text-sm text-muted mb-md">
          <div><b>作者：</b>${Utils.escapeHtml(r.author)}</div>
          <div><b>主题：</b>${Utils.escapeHtml(r.topic)}</div>
          <div><b>适用：</b>${Utils.escapeHtml(r.ageGroup)}</div>
          <div><b>上传时间：</b>${Utils.formatDate(r.time)}</div>
        </div>
        <div class="upload-zone" style="text-align:center; cursor:default; padding:var(--space-xl);">
          <i class="fas fa-file-alt" style="font-size:48px; color:var(--color-primary);"></i>
          <p style="margin-top:var(--space-sm);"><b>${Utils.escapeHtml(r.title)}</b></p>
          <p class="text-sm text-muted">下载次数：${r.downloads} 次</p>
        </div>
      </div>
    `;

    const footer = `
      <button class="btn btn-ghost" data-action="close">关闭</button>
      <button class="btn btn-primary" data-action="download">
        <i class="fas fa-download"></i> 下载资源
      </button>
    `;

    const m = UI.modal('资源详情', content, {
      size: 'md',
      footer,
      onOpen: (modal) => {
        modal.querySelector('[data-action="close"]').addEventListener('click', () => m.close());
        modal.querySelector('[data-action="download"]').addEventListener('click', () => {
          r.downloads++;
          store.save();
          UI.toast(`正在下载「${r.title}」`, 'success');
          m.close();
        });
      }
    });
  }

  return `
    <div class="page-content">

      <h2 style="font-size:var(--font-size-xl); font-weight:600; margin-bottom:var(--space-lg);">
        <i class="fas fa-book-open" style="color:var(--color-primary);"></i> 教学资源
      </h2>

      <!-- 统计 -->
      <div class="stat-grid">
        ${UI.renderStatCard('book-open', 'red', resources.length, '资源总数')}
        ${UI.renderStatCard('star', 'gold', resources.filter(r => r.featured).length, '推荐资源')}
        ${UI.renderStatCard('download', 'blue', resources.reduce((s, r) => s + r.downloads, 0), '总下载次数')}
        ${UI.renderStatCard('bookmark', 'green', resources.filter(r => r.pinned).length, '我的收藏')}
      </div>

      <!-- 搜索过滤 -->
      <div class="card mb-lg">
        <div class="card-body">
          <div class="flex items-center gap-md" style="flex-wrap:wrap;">
            <div style="position:relative; flex:1; min-width:240px;">
              <i class="fas fa-search" style="position:absolute; left:12px; top:50%; transform:translateY(-50%); color:var(--color-text-muted);"></i>
              <input type="text" class="form-input" id="res-search" placeholder="搜索标题、作者、主题..." style="padding-left:36px;">
            </div>
            <select class="form-select" id="res-category" style="width:140px;">
              <option value="">全部等级</option>
              <option value="HSK1">HSK1</option>
              <option value="HSK2">HSK2</option>
              <option value="HSK3">HSK3</option>
              <option value="HSK4">HSK4</option>
              <option value="HSK5">HSK5</option>
              <option value="HSK6">HSK6</option>
            </select>
            <select class="form-select" id="res-type" style="width:120px;">
              <option value="">全部类型</option>
              <option value="教案">教案</option>
              <option value="课件">课件</option>
              <option value="视频">视频</option>
              <option value="文档">文档</option>
              <option value="习题">习题</option>
            </select>
          </div>
        </div>
      </div>

      <!-- 资源网格 -->
      <div class="grid-3" id="resources-grid"></div>
    </div>
  `;
};




// ==== intern/schedule.js ====
// ============================================================
// 华语云桥实习管理系统 — 实习生上课时间
// ============================================================

// merged

window.Pages.internSchedule = function() {
  const store = window.store;
  const user = store.getUser();
  const schedules = store.getSchedules(user.id);

  const DAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  const TIME_SLOTS = ['08:00-09:30', '10:00-11:30', '14:00-15:30', '16:00-17:30', '19:00-20:30'];

  setTimeout(() => {
    // 添加课程
    const addBtn = document.getElementById('add-schedule-btn');
    if (addBtn) addBtn.addEventListener('click', () => showScheduleForm());

    // 删除课程
    document.querySelectorAll('.delete-schedule').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        const s = schedules.find(s => s.id === id);
        UI.confirm('删除课程', `确定删除 ${s ? s.day + ' ' + s.startTime + '-' + s.endTime + ' 的课程？' : '该课程'}？`, () => {
          store.deleteSchedule(id);
          UI.toast('课程已删除', 'info');
          window.router.resolve();
        }, { confirmText: '删除', type: 'danger' });
      });
    });
  }, 0);

  function showScheduleForm(existing = null) {
    const isEdit = !!existing;
    const title = isEdit ? '编辑上课时间' : '添加上课时间';

    const content = `
      <div class="form-row">
        ${UI.renderInput('星期', 'day', { type: 'select', required: true, value: existing ? existing.day : '', options: DAYS.map(d => ({ value: d, label: d })) })}
        ${UI.renderInput('重复', 'repeat', { type: 'select', value: existing ? existing.repeat || 'weekly' : 'weekly', options: [
          { value: 'weekly', label: '每周' },
          { value: 'biweekly', label: '每两周' },
          { value: 'once', label: '仅一次' }
        ]})}
      </div>
      <div class="form-row">
        ${UI.renderInput('开始时间', 'startTime', { type: 'time', required: true, value: existing ? existing.startTime : '' })}
        ${UI.renderInput('结束时间', 'endTime', { type: 'time', required: true, value: existing ? existing.endTime : '' })}
      </div>
    `;

    const footer = `
      <button class="btn btn-ghost" data-action="cancel">取消</button>
      <button class="btn btn-primary" data-action="save">
        <i class="fas fa-save"></i> ${isEdit ? '保存' : '添加'}
      </button>
    `;

    const m = UI.modal(title, content, {
      size: 'sm',
      footer,
      onOpen: (modal) => {
        modal.querySelector('[data-action="cancel"]').addEventListener('click', () => m.close());
        modal.querySelector('[data-action="save"]').addEventListener('click', () => {
          const formEl = modal.querySelector('.modal-body');
          const data = UI.getFormValues(formEl);
          if (!data.day || !data.startTime || !data.endTime) {
            UI.toast('请填写完整信息', 'warning');
            return;
          }
          if (data.startTime >= data.endTime) {
            UI.toast('结束时间必须晚于开始时间', 'warning');
            return;
          }

          if (isEdit) {
            const idx = schedules.findIndex(s => s.id === existing.id);
            if (idx >= 0) {
              schedules[idx] = { ...schedules[idx], ...data };
              store.save();
            }
            UI.toast('课程已更新', 'success');
          } else {
            const newSchedule = {
              id: 'SC' + Utils.generateId(),
              internId: user.id,
              day: data.day,
              startTime: data.startTime,
              endTime: data.endTime,
              repeat: data.repeat || 'weekly'
            };
            store.addSchedule(newSchedule);
            UI.toast('上课时间添加成功！', 'success');
          }
          m.close();
          window.router.resolve();
        });
      }
    });
  }

  // 构建课表数据映射
  const scheduleMap = {};
  schedules.forEach(s => {
    const key = s.day + '|' + s.startTime + '-' + s.endTime;
    if (!scheduleMap[key]) scheduleMap[key] = [];
    scheduleMap[key].push(s);
  });

  // 统计
  const totalClasses = schedules.length;
  const uniqueDays = [...new Set(schedules.map(s => s.day))].length;

  return `
    <div class="page-content">

      <!-- 标题 -->
      <div class="flex items-center justify-between mb-lg">
        <h2 style="font-size:var(--font-size-xl); font-weight:600;">
          <i class="fas fa-calendar-alt" style="color:var(--color-primary);"></i> 上课时间
        </h2>
        <button class="btn btn-primary" id="add-schedule-btn">
          <i class="fas fa-plus"></i> 添加课程
        </button>
      </div>

      <!-- 统计 -->
      <div class="stat-grid">
        ${UI.renderStatCard('calendar-check', 'red', totalClasses, '每周课时')}
        ${UI.renderStatCard('clock', 'blue', uniqueDays, '授课天数')}
        ${UI.renderStatCard('hourglass-half', 'green',
          schedules.length > 0 ? (schedules.length * 1.5).toFixed(1) + 'h' : '—',
          '每周教学时长')}
      </div>

      <!-- 周课表 -->
      <div class="card">
        <div class="card-header">
          <div class="card-title"><i class="fas fa-table"></i>周课表</div>
          <span class="tag">共 ${schedules.length} 节课</span>
        </div>
        <div class="card-body" style="padding:0; overflow-x:auto;">
          <div class="schedule-grid" style="min-width:700px;">
            <!-- 表头 -->
            <div class="sched-header">时间</div>
            ${DAYS.map(d => `<div class="sched-header">${d}</div>`).join('')}

            <!-- 时间段 -->
            ${TIME_SLOTS.map(slot => `
              <div class="sched-header" style="font-size:11px;">${slot}</div>
              ${DAYS.map(day => {
                const key = day + '|' + slot;
                const entries = scheduleMap[key] || [];
                if (entries.length > 0) {
                  return `
                    <div class="sched-cell has-class">
                      ${entries.map(e => `
                        <div class="class-item" style="cursor:pointer;" data-id="${e.id}">
                          <div>${e.startTime}-${e.endTime}</div>
                          <div style="font-size:10px; opacity:.8;">${e.repeat === 'weekly' ? '每周' : e.repeat === 'biweekly' ? '双周' : '单次'}</div>
                        </div>
                      `).join('')}
                    </div>
                  `;
                }
                return `<div class="sched-cell"></div>`;
              }).join('')}
            `).join('')}
          </div>
        </div>
      </div>

      <!-- 课程列表 -->
      <div class="card mt-lg">
        <div class="card-header">
          <div class="card-title"><i class="fas fa-list"></i>课程列表</div>
        </div>
        <div class="card-body" style="padding:0;">
          ${schedules.length === 0 ? `
            <div class="empty-state" style="padding:var(--space-xl);">
              <i class="fas fa-calendar-plus"></i>
              <p>暂无上课安排</p>
              <button class="btn btn-primary" id="add-schedule-btn-empty">
                <i class="fas fa-plus"></i> 添加第一节课
              </button>
            </div>
          ` : `
            <div class="table-wrap">
              <table class="table">
                <thead>
                  <tr><th>星期</th><th>时间</th><th>重复</th><th>时长</th><th>操作</th></tr>
                </thead>
                <tbody>
                  ${schedules.map(s => {
                    const [sh, sm] = s.startTime.split(':').map(Number);
                    const [eh, em] = s.endTime.split(':').map(Number);
                    const duration = ((eh * 60 + em) - (sh * 60 + sm)) / 60;
                    return `
                      <tr>
                        <td><span class="tag">${s.day}</span></td>
                        <td><b>${s.startTime}</b> — <b>${s.endTime}</b></td>
                        <td>${s.repeat === 'weekly' ? '每周' : s.repeat === 'biweekly' ? '双周' : '单次'}</td>
                        <td>${duration.toFixed(1)} 小时</td>
                        <td>
                          <div class="actions">
                            <button class="btn btn-sm btn-ghost delete-schedule" data-id="${s.id}" style="color:var(--color-danger);">
                              <i class="fas fa-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
      </div>
    </div>
  `;
};




// ==== intern/reports.js ====
// ============================================================
// 华语云桥实习管理系统 — 实习生报告与请假
// ============================================================

// merged

window.Pages.internReports = function() {
  const store = window.store;
  const user = store.getUser();

  const myReports = store.getReports({ internId: user.id });
  const myLeaves = store.getLeaves(user.id);
  const myProjects = store.getProjectsForIntern(user.id);

  let currentTab = 'reports'; // 'reports' | 'leaves'

  setTimeout(() => {
    // Tab 切换
    document.querySelectorAll('.report-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        currentTab = tab.dataset.tab;
        document.querySelectorAll('.report-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById('tab-reports').classList.toggle('hidden', currentTab !== 'reports');
        document.getElementById('tab-leaves').classList.toggle('hidden', currentTab !== 'leaves');
      });
    });

    // 提交报告
    const submitReportBtn = document.getElementById('submit-report-btn');
    if (submitReportBtn) submitReportBtn.addEventListener('click', () => showReportForm());

    // 申请请假
    const applyLeaveBtn = document.getElementById('apply-leave-btn');
    if (applyLeaveBtn) applyLeaveBtn.addEventListener('click', () => showLeaveForm());

    // 查看报告详情
    document.querySelectorAll('.view-my-report').forEach(btn => {
      btn.addEventListener('click', () => {
        const report = myReports.find(r => r.id === btn.dataset.id);
        if (report) viewReportDetail(report);
      });
    });
  }, 0);

  function showReportForm() {
    if (myProjects.length === 0) {
      UI.toast('您暂未参与任何项目，无法提交报告', 'warning');
      return;
    }

    const projectOpts = myProjects.map(p => ({ value: p.id, label: p.name }));

    const content = `
      <div class="form-row">
        ${UI.renderInput('关联项目', 'projectId', { type: 'select', required: true, options: projectOpts })}
        ${UI.renderInput('报告类型', 'type', { type: 'select', required: true, options: [
          { value: 'weekly', label: '周报' },
          { value: 'monthly', label: '月报' },
          { value: 'midterm', label: '中期报告' },
          { value: 'final', label: '期末总结' }
        ]})}
      </div>
      <div class="form-row">
        ${UI.renderInput('周次', 'week', { required: true, placeholder: '如：第5周', value: '第' + (myReports.length + 1) + '周' })}
        ${UI.renderInput('报告标题', 'title', { required: true, placeholder: '请输入报告标题' })}
      </div>
      ${UI.renderInput('报告内容', 'content', { type: 'textarea', required: true, placeholder: '请详细描述本周的教学实践、反思、遇到的问题及解决方法...' })}
    `;

    const footer = `
      <button class="btn btn-ghost" data-action="cancel">取消</button>
      <button class="btn btn-primary" data-action="save">
        <i class="fas fa-paper-plane"></i> 提交报告
      </button>
    `;

    const m = UI.modal('提交实习报告', content, {
      size: 'lg',
      footer,
      onOpen: (modal) => {
        modal.querySelector('[data-action="cancel"]').addEventListener('click', () => m.close());
        modal.querySelector('[data-action="save"]').addEventListener('click', () => {
          const formEl = modal.querySelector('.modal-body');
          const data = UI.getFormValues(formEl);
          if (!data.title || !data.content || !data.projectId) {
            UI.toast('请填写必填字段', 'warning');
            return;
          }
          const intern = store.getIntern(user.id);
          const newReport = {
            id: 'RP' + Utils.generateId(),
            internId: user.id,
            internName: intern ? intern.name : user.name,
            projectId: data.projectId,
            type: data.type || 'weekly',
            week: data.week || '',
            title: data.title,
            content: data.content,
            score: null,
            comment: '',
            status: 'pending',
            submitTime: new Date().toISOString().slice(0, 19),
            reviewTime: null,
            attachments: []
          };
          store.addReport(newReport);
          UI.toast('报告提交成功！等待导师批阅。', 'success');
          m.close();
          window.router.resolve();
        });
      }
    });
  }

  function showLeaveForm() {
    const content = `
      <div class="form-row">
        ${UI.renderInput('请假类型', 'type', { type: 'select', required: true, options: [
          { value: '事假', label: '事假' },
          { value: '病假', label: '病假' },
          { value: '其他', label: '其他' }
        ]})}
      </div>
      <div class="form-row">
        ${UI.renderInput('开始日期', 'startDate', { type: 'date', required: true })}
        ${UI.renderInput('结束日期', 'endDate', { type: 'date', required: true })}
      </div>
      ${UI.renderInput('请假原因', 'reason', { type: 'textarea', required: true, placeholder: '请详细说明请假原因...' })}
      <div class="form-group">
        <label class="form-label">证明材料（选填）</label>
        <div class="upload-zone" style="padding:var(--space-md); cursor:pointer;" id="leave-attachment">
          <i class="fas fa-paperclip"></i>
          <p style="font-size:var(--font-size-sm);">点击上传证明材料</p>
        </div>
      </div>
    `;

    const footer = `
      <button class="btn btn-ghost" data-action="cancel">取消</button>
      <button class="btn btn-primary" data-action="save">
        <i class="fas fa-paper-plane"></i> 提交申请
      </button>
    `;

    const m = UI.modal('申请请假', content, {
      size: 'md',
      footer,
      onOpen: (modal) => {
        modal.querySelector('[data-action="cancel"]').addEventListener('click', () => m.close());

        const attachZone = modal.querySelector('#leave-attachment');
        if (attachZone) {
          attachZone.addEventListener('click', () => UI.toast('原型演示：模拟文件选择', 'info'));
        }

        modal.querySelector('[data-action="save"]').addEventListener('click', () => {
          const formEl = modal.querySelector('.modal-body');
          const data = UI.getFormValues(formEl);
          if (!data.type || !data.startDate || !data.endDate || !data.reason) {
            UI.toast('请填写必填字段', 'warning');
            return;
          }
          if (data.startDate > data.endDate) {
            UI.toast('结束日期不能早于开始日期', 'warning');
            return;
          }
          const intern = store.getIntern(user.id);
          const newLeave = {
            id: 'L' + Utils.generateId(),
            internId: user.id,
            internName: intern ? intern.name : user.name,
            type: data.type,
            startDate: data.startDate,
            endDate: data.endDate,
            reason: data.reason,
            attachment: '',
            status: 'pending'
          };
          store.addLeave(newLeave);
          UI.toast('请假申请已提交，请等待审批。', 'success');
          m.close();
          window.router.resolve();
        });
      }
    });
  }

  function viewReportDetail(report) {
    const content = `
      <div class="mb-lg">
        <h3 style="margin-bottom:4px;">${Utils.escapeHtml(report.title)}</h3>
        <div class="flex items-center gap-sm mb-md text-sm text-muted">
          <span>${report.week}</span>
          <span>提交于 ${Utils.formatDateTime(report.submitTime)}</span>
          ${report.status === 'reviewed' ? `<span class="badge badge-success">已批阅</span>` : `<span class="badge badge-warning">待批阅</span>`}
        </div>
        <div class="card mb-md" style="background:var(--color-bg);">
          <div class="card-body">
            <p style="white-space:pre-wrap; line-height:1.8;">${Utils.escapeHtml(report.content)}</p>
          </div>
        </div>
        ${report.status === 'reviewed' ? `
          <div class="card" style="border-left:4px solid var(--color-success);">
            <div class="card-body">
              <div class="flex items-center gap-md mb-sm">
                <div style="font-size:var(--font-size-2xl); font-weight:700; color:var(--color-success);">${report.score}</div>
                <div class="text-sm text-muted">/ 100 分</div>
              </div>
              <div class="text-sm text-muted mb-sm">导师评语</div>
              <p>${Utils.escapeHtml(report.comment || '暂无评语')}</p>
              <div class="text-sm text-muted mt-sm">批阅时间：${Utils.formatDateTime(report.reviewTime)}</div>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    UI.modal('报告详情', content, { size: 'lg' });
  }

  const reviewedCount = myReports.filter(r => r.status === 'reviewed').length;
  const pendingCount = myReports.filter(r => r.status === 'pending').length;
  const avgScore = reviewedCount > 0
    ? Math.round(myReports.filter(r => r.status === 'reviewed').reduce((s, r) => s + (r.score || 0), 0) / reviewedCount)
    : null;

  return `
    <div class="page-content">

      <h2 style="font-size:var(--font-size-xl); font-weight:600; margin-bottom:var(--space-lg);">
        <i class="fas fa-edit" style="color:var(--color-primary);"></i> 报告与请假
      </h2>

      <!-- 统计 -->
      <div class="stat-grid">
        ${UI.renderStatCard('file-alt', 'blue', myReports.length, '提交报告')}
        ${UI.renderStatCard('clock', 'gold', pendingCount, '待批阅')}
        ${UI.renderStatCard('check-circle', 'green', reviewedCount, '已批阅')}
        ${UI.renderStatCard('star', 'red', avgScore !== null ? avgScore + ' 分' : '—', '平均评分')}
      </div>

      <!-- Tab 切换 -->
      <div class="tabs">
        <div class="tab-item report-tab active" data-tab="reports">
          <i class="fas fa-file-alt"></i> 实习报告
        </div>
        <div class="tab-item report-tab" data-tab="leaves">
          <i class="fas fa-calendar-minus"></i> 请假记录
        </div>
      </div>

      <!-- 报告 Tab -->
      <div id="tab-reports">
        <div class="flex items-center justify-between mb-md">
          <span class="text-sm text-muted">共 ${myReports.length} 份报告</span>
          <button class="btn btn-primary" id="submit-report-btn">
            <i class="fas fa-pen"></i> 提交报告
          </button>
        </div>

        ${myReports.length === 0 ? `
          <div class="empty-state">
            <i class="fas fa-file-alt"></i>
            <p>暂无实习报告</p>
            <button class="btn btn-primary" id="submit-report-btn-empty">
              <i class="fas fa-pen"></i> 提交第一份报告
            </button>
          </div>
        ` : `
          <div class="card">
            <div class="card-body" style="padding:0;">
              ${myReports.sort((a, b) => new Date(b.submitTime) - new Date(a.submitTime)).map(r => `
                <div class="view-my-report" data-id="${r.id}" style="padding:var(--space-md); border-bottom:1px solid var(--color-border-light); cursor:pointer;"
                     onmouseover="this.style.background='var(--color-bg)'" onmouseout="this.style.background=''">
                  <div class="flex items-center justify-between mb-sm">
                    <div>
                      <b>${Utils.escapeHtml(r.title)}</b>
                      <div class="text-sm text-muted">${r.week} · ${Utils.timeAgo(r.submitTime)}</div>
                    </div>
                    ${r.status === 'reviewed'
                      ? `<span class="badge badge-success"><i class="fas fa-star"></i> ${r.score} 分</span>`
                      : '<span class="badge badge-warning">待批阅</span>'}
                  </div>
                  <p class="text-sm text-muted truncate">${Utils.escapeHtml(r.content)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        `}
      </div>

      <!-- 请假 Tab -->
      <div id="tab-leaves" class="hidden">
        <div class="flex items-center justify-between mb-md">
          <span class="text-sm text-muted">共 ${myLeaves.length} 条请假记录</span>
          <button class="btn btn-primary" id="apply-leave-btn">
            <i class="fas fa-calendar-plus"></i> 申请请假
          </button>
        </div>

        ${myLeaves.length === 0 ? `
          <div class="empty-state">
            <i class="fas fa-calendar-check"></i>
            <p>暂无请假记录</p>
          </div>
        ` : `
          <div class="card">
            <div class="card-body" style="padding:0;">
              <div class="table-wrap">
                <table class="table">
                  <thead>
                    <tr><th>类型</th><th>日期</th><th>原因</th><th>状态</th></tr>
                  </thead>
                  <tbody>
                    ${myLeaves.sort((a, b) => new Date(b.startDate) - new Date(a.startDate)).map(l => `
                      <tr>
                        <td><span class="tag">${Utils.escapeHtml(l.type)}</span></td>
                        <td>${Utils.formatDate(l.startDate)} ~ ${Utils.formatDate(l.endDate)}</td>
                        <td class="truncate" style="max-width:200px;">${Utils.escapeHtml(l.reason)}</td>
                        <td>
                          ${l.status === 'approved' ? '<span class="badge badge-success">已通过</span>'
                           : l.status === 'rejected' ? '<span class="badge badge-danger">已拒绝</span>'
                           : '<span class="badge badge-warning">待审批</span>'}
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        `}
      </div>
    </div>
  `;
};




// ==== intern/portfolio.js ====
// ============================================================
// 华语云桥实习管理系统 — 实习生实习成果
// ============================================================

// merged

window.Pages.internPortfolio = function() {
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




