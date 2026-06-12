// ============================================================
// 华语云桥实习管理系统 — 导师项目管理（含外国学生导入）
// ============================================================

window.Pages = window.Pages || {};

window.Pages.mentorProjects = function() {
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
