// ============================================================
// 华语云桥实习管理系统 — 数据层
// ============================================================

class Store {
  constructor() {
    this.data = this.load();
    this._censorNames();
  }

  load() {
    // 尝试从 localStorage 加载，否则使用 MockData
    var saved = localStorage.getItem('hyyb_data');
    if (saved) {
      try {
        var parsed = JSON.parse(saved);
        // 版本校验：MockData 版本升级后自动刷新数据
        if (parsed._version === MockData._version) return parsed;
      } catch (e) { /* fall through */ }
    }
    return JSON.parse(JSON.stringify(MockData)); // 深拷贝
  }

  save() {
    localStorage.setItem('hyyb_data', JSON.stringify(this.data));
  }

  // 对所有姓名数据脱敏
  _censorNames() {
    var censor = Utils.censorName.bind(Utils);
    var d = this.data;
    // 导师
    if (d.mentors) d.mentors.forEach(function(m) { if (m.name) m.name = censor(m.name); });
    // 实习生
    if (d.interns) d.interns.forEach(function(s) { if (s.name) s.name = censor(s.name); });
    // 报告
    if (d.reports) d.reports.forEach(function(r) { if (r.internName) r.internName = censor(r.internName); });
    // 请假
    if (d.leaveRequests) d.leaveRequests.forEach(function(l) { if (l.internName) l.internName = censor(l.internName); });
    // 证书
    if (d.certificates) d.certificates.forEach(function(c) { if (c.internName) c.internName = censor(c.internName); });
    // 资源作者
    if (d.resources) d.resources.forEach(function(r) { if (r.author) r.author = censor(r.author); });
    // 备课空间消息
    if (d.lessonSpaces) d.lessonSpaces.forEach(function(ls) {
      if (ls.messages) ls.messages.forEach(function(msg) { if (msg.name) msg.name = censor(msg.name); });
    });
    // 智能匹配
    if (d.matchingProfiles) d.matchingProfiles.forEach(function(p) { if (p.name) p.name = censor(p.name); });
    // 外国学生
    if (d.foreignStudents) d.foreignStudents.forEach(function(f) { if (f.name) f.name = censor(f.name); });
  }

  // --- 当前登录用户 ---
  getCurrentUser() {
    const u = localStorage.getItem('hyyb_user');
    return u ? JSON.parse(u) : null;
  }

  setCurrentUser(user) {
    localStorage.setItem('hyyb_user', JSON.stringify(user));
    this._user = user;
  }

  getUser() {
    if (this._user) return this._user;
    this._user = this.getCurrentUser();
    return this._user;
  }

  getRole() {
    const u = this.getUser();
    return u ? u.role : null;
  }

  logout() {
    localStorage.removeItem('hyyb_user');
    this._user = null;
  }

  // --- 导师相关 ---
  getMentor(id) {
    return this.data.mentors.find(m => m.id === id);
  }

  // --- 实习生 ---
  getIntern(id) {
    return this.data.interns.find(s => s.id === id);
  }

  getInterns() {
    return this.data.interns;
  }

  addIntern(intern) {
    this.data.interns.push(intern);
    this.save();
  }

  deleteIntern(id) {
    this.data.interns = this.data.interns.filter(s => s.id !== id);
    this.save();
  }

  // --- 项目 ---
  getProjects(mentorId = null) {
    if (mentorId) return this.data.projects.filter(p => p.mentorId === mentorId);
    return this.data.projects;
  }

  getProject(id) {
    return this.data.projects.find(p => p.id === id);
  }

  getProjectsForIntern(internId) {
    return this.data.projects.filter(p => p.internIds.includes(internId));
  }

  addProject(project) {
    this.data.projects.push(project);
    this.save();
  }

  updateProject(id, updates) {
    const p = this.getProject(id);
    if (p) { Object.assign(p, updates); this.save(); }
  }

  // --- 任务 ---
  getTasks(projectId = null) {
    if (projectId) return this.data.projects.find(p => p.id === projectId)?.tasks || [];
    return this.data.projects.flatMap(p => p.tasks.map(t => ({ ...t, projectId: p.id, projectName: p.name })));
  }

  getTasksForIntern(internId) {
    const tasks = [];
    for (const p of this.data.projects) {
      if (!p.internIds.includes(internId)) continue;
      for (const t of p.tasks) {
        if (t.assignedTo.includes(internId)) {
          tasks.push({ ...t, projectId: p.id, projectName: p.name });
        }
      }
    }
    return tasks;
  }

  addTask(projectId, task) {
    const p = this.getProject(projectId);
    if (p) { p.tasks.push(task); this.save(); }
  }

  updateTask(projectId, taskId, updates) {
    const p = this.getProject(projectId);
    if (!p) return;
    const t = p.tasks.find(t => t.id === taskId);
    if (t) { Object.assign(t, updates); this.save(); }
  }

  // --- 资源 ---
  getResources() {
    return this.data.resources;
  }

  addResource(res) {
    this.data.resources.unshift(res);
    this.save();
  }

  togglePin(resourceId) {
    const r = this.data.resources.find(r => r.id === resourceId);
    if (r) { r.pinned = !r.pinned; this.save(); }
  }

  // --- 报告 ---
  getReports(filter = {}) {
    let reports = [...this.data.reports];
    if (filter.status) reports = reports.filter(r => r.status === filter.status);
    if (filter.internId) reports = reports.filter(r => r.internId === filter.internId);
    if (filter.projectId) reports = reports.filter(r => r.projectId === filter.projectId);
    return reports;
  }

  getPendingReports() {
    return this.data.reports.filter(r => r.status === 'pending');
  }

  reviewReport(reportId, score, comment) {
    const r = this.data.reports.find(r => r.id === reportId);
    if (r) {
      r.score = score;
      r.comment = comment;
      r.status = 'reviewed';
      r.reviewTime = new Date().toISOString().slice(0, 19);
      this.save();
    }
  }

  addReport(report) {
    this.data.reports.push(report);
    this.save();
  }

  // --- 请假 ---
  getLeaves(internId = null) {
    if (internId) return this.data.leaveRequests.filter(l => l.internId === internId);
    return this.data.leaveRequests;
  }

  addLeave(leave) {
    this.data.leaveRequests.push(leave);
    this.save();
  }

  approveLeave(leaveId) {
    const l = this.data.leaveRequests.find(l => l.id === leaveId);
    if (l) { l.status = 'approved'; this.save(); }
  }

  // --- 上课时间 ---
  getSchedules(internId = null) {
    if (internId) return this.data.schedules.filter(s => s.internId === internId);
    return this.data.schedules;
  }

  addSchedule(schedule) {
    this.data.schedules.push(schedule);
    this.save();
  }

  deleteSchedule(id) {
    this.data.schedules = this.data.schedules.filter(s => s.id !== id);
    this.save();
  }

  // --- 备课空间 ---
  getLessonSpaces(internId = null) {
    if (internId) return this.data.lessonSpaces.filter(ls => ls.members.includes(internId));
    return this.data.lessonSpaces;
  }

  getLessonSpace(id) {
    return this.data.lessonSpaces.find(ls => ls.id === id);
  }

  addMessage(spaceId, message) {
    const ls = this.getLessonSpace(spaceId);
    if (ls) { ls.messages.push(message); this.save(); }
  }

  addFileToSpace(spaceId, file) {
    const ls = this.getLessonSpace(spaceId);
    if (ls) { ls.files.push(file); this.save(); }
  }

  // --- 证书 ---
  getCertificates() {
    return this.data.certificates;
  }

  issueCertificate(cert) {
    this.data.certificates.push(cert);
    this.save();
  }

  // --- 通知 ---
  getNotifications(role = null) {
    if (role === 'mentor') return this.data.notifications.filter(n => n.target === 'all' || n.target === 'mentors');
    if (role === 'intern') return this.data.notifications.filter(n => n.target === 'all' || n.target === 'interns');
    return this.data.notifications;
  }

  getUnreadCount(role) {
    return this.getNotifications(role).filter(n => !n.read).length;
  }

  markRead(notifId) {
    const n = this.data.notifications.find(n => n.id === notifId);
    if (n) { n.read = true; this.save(); }
  }

  // --- 作品集 ---
  getPortfolio(internId) {
    return this.data.portfolioItems.filter(p => p.internId === internId);
  }

  // --- 匹配（优化版：先到先得，自主选择）---
  // 获取某项目的所有外国学生
  getProjectStudents(projectId) {
    return this.data.foreignStudents.filter(s => s.projectId === projectId);
  }

  // 获取实习生可见的学生（仅限该实习生已加入的项目）
  getStudentsForIntern(internId) {
    var self = this;
    var myProjectIds = this.data.projects
      .filter(function(p) { return p.internIds.indexOf(internId) >= 0; })
      .map(function(p) { return p.id; });
    return this.data.foreignStudents.filter(function(s) {
      return myProjectIds.indexOf(s.projectId) >= 0;
    });
  }

  // 实习生已匹配的学生
  getMyMatchedStudent(internId) {
    return this.data.foreignStudents.find(function(s) {
      return s.matchedInternId === internId;
    }) || null;
  }

  // 匹配申请（先到先得，防并发）
  requestMatch(studentId, internId) {
    var student = this.data.foreignStudents.find(function(s) { return s.id === studentId; });
    if (!student) return { success: false, message: '学生不存在' };
    if (student.matchedInternId) {
      // 已被匹配
      if (student.matchedInternId === internId) {
        return { success: true, message: '你已匹配该学生', alreadyMatched: true };
      }
      var other = this.getIntern(student.matchedInternId);
      return { success: false, message: '该学生已被 ' + (other ? other.name : '其他教师') + ' 匹配' };
    }
    // 检查该实习生是否已匹配了其他学生（一人一学生）
    var existing = this.data.foreignStudents.find(function(s) { return s.matchedInternId === internId; });
    if (existing) {
      return { success: false, message: '你已匹配了学生 ' + existing.name + '，请先取消后再选择' };
    }
    // 执行匹配
    student.matchedInternId = internId;
    student.matchTime = new Date().toISOString().slice(0, 10);
    this.save();
    return { success: true, message: '匹配成功！' };
  }

  // 取消匹配
  cancelMatch(studentId, internId) {
    var student = this.data.foreignStudents.find(function(s) { return s.id === studentId; });
    if (!student) return { success: false, message: '学生不存在' };
    if (student.matchedInternId !== internId) {
      return { success: false, message: '你未匹配该学生，无法取消' };
    }
    student.matchedInternId = null;
    student.matchTime = null;
    this.save();
    return { success: true, message: '已取消匹配' };
  }

  // 导师批量导入学生
  importStudents(projectId, studentList) {
    var self = this;
    var count = 0;
    studentList.forEach(function(s) {
      var newStudent = {
        id: 'F' + Utils.generateId(),
        name: s.name || '',
        gender: s.gender || '',
        chineseLevel: s.chineseLevel || '初级',
        hskLevel: s.hskLevel || '',
        interests: s.interests || '',
        nationality: s.nationality || '',
        age: parseInt(s.age) || 0,
        projectId: projectId,
        matchedInternId: null,
        matchTime: null
      };
      self.data.foreignStudents.push(newStudent);
      count++;
    });
    if (count > 0) this.save();
    return count;
  }

  // 删除学生
  deleteForeignStudent(studentId) {
    var idx = -1;
    for (var i = 0; i < this.data.foreignStudents.length; i++) {
      if (this.data.foreignStudents[i].id === studentId) { idx = i; break; }
    }
    if (idx >= 0) {
      this.data.foreignStudents.splice(idx, 1);
      this.save();
      return true;
    }
    return false;
  }

  // 获取项目的匹配统计
  getProjectMatchStats(projectId) {
    var students = this.data.foreignStudents.filter(function(s) { return s.projectId === projectId; });
    var total = students.length;
    var matched = students.filter(function(s) { return !!s.matchedInternId; }).length;
    return { total: total, matched: matched, unmatched: total - matched };
  }

  // 兼容旧版接口
  getMatchingProfiles(excludeId) {
    if (excludeId) return this.data.matchingProfiles.filter(function(p) { return p.internId !== excludeId; });
    return this.data.matchingProfiles;
  }

  getMatchingProfile(internId) {
    return this.data.matchingProfiles.find(function(p) { return p.internId === internId; });
  }

  getScoreTrend(internId) {
    return this.data.scoreTrends[internId] || [];
  }

  getAbilityRadar(internId) {
    return this.data.abilityRadar[internId] || null;
  }
}
