// ============================================================
// 华语云桥实习管理系统 — 实习生智能匹配（优化版）
// 先到先得机制 · 仅显示本项目学生 · 实时匹配状态
// ============================================================

window.Pages = window.Pages || {};

window.Pages.internMatching = function() {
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
