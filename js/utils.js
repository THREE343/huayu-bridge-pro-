// ============================================================
// 华语云桥实习管理系统 — 工具函数
// ============================================================

const Utils = {
  // 格式化日期
  formatDate(dateStr, options = {}) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const def = { year: 'numeric', month: '2-digit', day: '2-digit' };
    return d.toLocaleDateString('zh-CN', { ...def, ...options });
  },

  // 格式化日期时间
  formatDateTime(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
  },

  // 相对时间
  timeAgo(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const now = new Date();
    const diff = now - d;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (minutes < 1) return '刚刚';
    if (minutes < 60) return `${minutes}分钟前`;
    if (hours < 24) return `${hours}小时前`;
    if (days < 30) return `${days}天前`;
    return this.formatDate(dateStr);
  },

  // 截止日期倒计时
  deadlineCountdown(deadlineStr) {
    const now = new Date();
    const deadline = new Date(deadlineStr);
    const diff = deadline - now;
    if (diff < 0) return { text: '已逾期', overdue: true, urgent: false };
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    if (days > 7) return { text: `剩余 ${days} 天`, overdue: false, urgent: false };
    if (days > 1) return { text: `剩余 ${days} 天`, overdue: false, urgent: true };
    if (days === 1) return { text: `剩余 1 天 ${hours} 小时`, overdue: false, urgent: true };
    return { text: `剩余 ${hours} 小时`, overdue: false, urgent: true };
  },

  // 生成ID
  generateId(prefix = '') {
    return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  },

  // 防抖
  debounce(fn, delay = 300) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  },

  // 转义HTML
  escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  },

  // 获取URL参数
  getQueryParam(key) {
    const params = new URLSearchParams(window.location.search);
    return params.get(key);
  },

  // 获取状态样式
  getStatusBadge(status) {
    const map = {
      'active': '<span class="badge badge-success">进行中</span>',
      'completed': '<span class="badge badge-info">已完成</span>',
      'pending': '<span class="badge badge-warning">待处理</span>',
      'reviewed': '<span class="badge badge-success">已批阅</span>',
      'approved': '<span class="badge badge-success">已通过</span>',
      'issued': '<span class="badge badge-success">已发放</span>',
      'in_progress': '<span class="badge badge-primary">进行中</span>',
      'overdue': '<span class="badge badge-danger">已逾期</span>'
    };
    return map[status] || `<span class="badge badge-gray">${status}</span>`;
  },

  // 姓名脱敏：保留首尾字，中间替换为*
  // "张鸿宇"→"张*宇"  "李想"→"李*"  "成易彬惠"→"成**惠"
  censorName(name) {
    if (!name || typeof name !== 'string') return name;
    if (name.indexOf('*') >= 0) return name; // 已脱敏，跳过
    var len = 0;
    var chars = [];
    // 按 Unicode 码点拆分，正确处理中文及混合字符
    for (var i = 0; i < name.length; i++) {
      var ch = name[i];
      // 中文字符范围
      if (ch >= '一' && ch <= '鿿') { chars.push(ch); len++; }
      else if (ch >= '㐀' && ch <= '䶿') { chars.push(ch); len++; }
      else { chars.push(ch); len++; }
    }
    if (len <= 1) return name;
    if (len === 2) return chars[0] + '*';
    if (len === 3) return chars[0] + '*' + chars[2];
    if (len === 4) return chars[0] + '**' + chars[3];
    // 5字及以上：保留首尾
    var stars = '';
    for (var j = 1; j < len - 1; j++) stars += '*';
    return chars[0] + stars + chars[len - 1];
  },

  // 获取任务状态
  getTaskStatus(task) {
    const now = new Date();
    const deadline = new Date(task.deadline);
    if (task.status === 'completed') return { label: '已完成', cls: 'badge-success' };
    if (now > deadline) return { label: '已逾期', cls: 'badge-danger' };
    if (task.status === 'in_progress') return { label: '进行中', cls: 'badge-primary' };
    return { label: '未开始', cls: 'badge-gray' };
  }
};
