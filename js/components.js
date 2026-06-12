// ============================================================
// 华语云桥实习管理系统 — 可复用 UI 组件
// ============================================================

const UI = {
  // --- Toast ---
  toast(message, type = 'info', duration = 3000) {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const icons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', warning: 'fa-exclamation-triangle', info: 'fa-info-circle' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fas ${icons[type] || icons.info}"></i> ${Utils.escapeHtml(message)}`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('closing');
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  // --- Modal ---
  modal(title, content, options = {}) {
    const { size = '', footer = '', onClose, onOpen } = options;

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';

    const modal = document.createElement('div');
    modal.className = `modal ${size}`;
    modal.innerHTML = `
      <div class="modal-header">
        <h3 class="modal-title">${title}</h3>
        <button class="modal-close">&times;</button>
      </div>
      <div class="modal-body">${content}</div>
      ${footer ? `<div class="modal-footer">${footer}</div>` : ''}
    `;

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    const close = () => {
      overlay.classList.add('closing');
      setTimeout(() => overlay.remove(), 200);
      if (onClose) onClose();
    };

    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    modal.querySelector('.modal-close').addEventListener('click', close);

    if (onOpen) onOpen(modal);

    return { overlay, modal, close };
  },

  // --- Confirm ---
  confirm(title, message, onConfirm, options = {}) {
    const { confirmText = '确认', cancelText = '取消', type = 'danger' } = options;
    const footer = `
      <button class="btn btn-ghost" data-action="cancel">${cancelText}</button>
      <button class="btn btn-${type}" data-action="confirm">${confirmText}</button>
    `;
    const m = this.modal(title, `<p>${message}</p>`, {
      size: 'sm',
      footer,
      onOpen: (modal) => {
        modal.querySelector('[data-action="confirm"]').addEventListener('click', () => {
          if (onConfirm) onConfirm();
          m.close();
        });
        modal.querySelector('[data-action="cancel"]').addEventListener('click', () => m.close());
      }
    });
    return m;
  },

  // --- Sidebar ---
  renderSidebar(user) {
    const isMentor = user.role === 'mentor';
    const unreadCount = window.store ? window.store.getUnreadCount(user.role) : 0;

    const mentorNav = `
      <div class="nav-section">教学管理</div>
      <a class="nav-item" data-route="#/mentor/dashboard">
        <i class="fas fa-th-large"></i><span>工作台</span>
      </a>
      <a class="nav-item" data-route="#/mentor/students">
        <i class="fas fa-users"></i><span>名单管理</span>
      </a>
      <a class="nav-item" data-route="#/mentor/projects">
        <i class="fas fa-folder-open"></i><span>项目管理</span>
      </a>
      <a class="nav-item" data-route="#/mentor/tasks">
        <i class="fas fa-tasks"></i><span>任务发布</span>
      </a>
      <div class="nav-section">资源与评估</div>
      <a class="nav-item" data-route="#/mentor/resources">
        <i class="fas fa-book"></i><span>教案资源库</span>
      </a>
      <a class="nav-item" data-route="#/mentor/reports">
        <i class="fas fa-file-alt"></i><span>报告批阅</span>
        ${unreadCount > 0 ? `<span class="badge">${unreadCount}</span>` : ''}
      </a>
      <a class="nav-item" data-route="#/mentor/certificates">
        <i class="fas fa-certificate"></i><span>实习证明</span>
      </a>
    `;

    const internNav = `
      <div class="nav-section">实习任务</div>
      <a class="nav-item" data-route="#/intern/dashboard">
        <i class="fas fa-th-large"></i><span>工作台</span>
      </a>
      <a class="nav-item" data-route="#/intern/tasks">
        <i class="fas fa-tasks"></i><span>教学任务</span>
      </a>
      <a class="nav-item" data-route="#/intern/matching">
        <i class="fas fa-handshake"></i><span>智能匹配</span>
      </a>
      <div class="nav-section">备课与教学</div>
      <a class="nav-item" data-route="#/intern/lesson-space">
        <i class="fas fa-users-cog"></i><span>备课空间</span>
      </a>
      <a class="nav-item" data-route="#/intern/resources">
        <i class="fas fa-book-open"></i><span>教学资源</span>
      </a>
      <a class="nav-item" data-route="#/intern/schedule">
        <i class="fas fa-calendar-alt"></i><span>上课时间</span>
      </a>
      <div class="nav-section">成果与报告</div>
      <a class="nav-item" data-route="#/intern/reports">
        <i class="fas fa-edit"></i><span>报告与请假</span>
      </a>
      <a class="nav-item" data-route="#/intern/portfolio">
        <i class="fas fa-chart-line"></i><span>实习成果</span>
      </a>
    `;

    const navHtml = isMentor ? mentorNav : internNav;

    return `
      <div class="sidebar-logo">
        <div class="logo-icon"><i class="fas fa-cloud"></i></div>
        <div class="logo-text">华语<span>云桥</span></div>
      </div>
      <nav class="sidebar-nav">
        ${navHtml}
      </nav>
      <div class="sidebar-footer">
        <div class="user-info">
          <div class="avatar">${user.name.charAt(0)}</div>
          <div>
            <div class="user-name">${Utils.escapeHtml(user.name)}</div>
            <div class="user-role">${isMentor ? '导师' : '实习教师'}</div>
          </div>
        </div>
        <button class="btn btn-sm btn-ghost" style="color:rgba(255,255,255,.5);margin-top:8px;" onclick="App.logout()">
          <i class="fas fa-sign-out-alt"></i> 退出登录
        </button>
      </div>
    `;
  },

  // --- Topbar ---
  renderTopbar(title) {
    const user = window.store?.getUser();
    const unread = window.store ? window.store.getUnreadCount(user?.role) : 0;
    return `
      <div class="topbar-left">
        <button class="menu-toggle" onclick="UI.toggleSidebar()"><i class="fas fa-bars"></i></button>
        <span class="page-title">${Utils.escapeHtml(title)}</span>
      </div>
      <div class="topbar-right">
        <div class="search-box">
          <i class="fas fa-search"></i>
          <input type="text" placeholder="搜索..." />
        </div>
        <div class="relative">
          <button class="topbar-btn" onclick="UI.toggleNotif()">
            <i class="fas fa-bell"></i>
            ${unread > 0 ? '<span class="dot"></span>' : ''}
          </button>
          <div class="notif-dropdown" id="notif-dropdown"></div>
        </div>
        <button class="topbar-btn" title="设置"><i class="fas fa-cog"></i></button>
      </div>
    `;
  },

  toggleSidebar() {
    document.querySelector('.app-sidebar').classList.toggle('open');
  },

  toggleNotif() {
    const dd = document.getElementById('notif-dropdown');
    if (!dd) return;
    dd.classList.toggle('show');
    if (dd.classList.contains('show')) {
      const user = window.store?.getUser();
      const notifs = window.store?.getNotifications(user?.role) || [];
      dd.innerHTML = notifs.length > 0
        ? notifs.map(n => `
            <div class="notif-item ${n.read ? '' : 'unread'}" onclick="UI.markNotifRead('${n.id}')">
              <div class="notif-title">${Utils.escapeHtml(n.title)}</div>
              <div class="notif-time">${Utils.timeAgo(n.time)}</div>
            </div>
          `).join('')
        : '<div class="notif-item" style="text-align:center;color:var(--color-text-muted);">暂无通知</div>';
    }
  },

  markNotifRead(id) {
    if (window.store) {
      window.store.markRead(id);
      UI.toggleNotif(); // refresh
      UI.toggleNotif();
    }
  },

  // --- Render Form Input ---
  renderInput(label, name, opts = {}) {
    const { type = 'text', required = false, placeholder = '', value = '', hint = '', options = [] } = opts;
    let input;
    if (type === 'select') {
      input = `<select class="form-select" name="${name}" id="form_${name}">
        <option value="">请选择...</option>
        ${options.map(o => `<option value="${o.value}" ${o.value === value ? 'selected' : ''}>${o.label}</option>`).join('')}
      </select>`;
    } else if (type === 'textarea') {
      input = `<textarea class="form-textarea" name="${name}" id="form_${name}" placeholder="${placeholder}">${Utils.escapeHtml(value)}</textarea>`;
    } else {
      input = `<input class="form-input" type="${type}" name="${name}" id="form_${name}" value="${Utils.escapeHtml(value)}" placeholder="${placeholder}">`;
    }
    return `
      <div class="form-group">
        <label class="form-label">${label}${required ? '<span class="required">*</span>' : ''}</label>
        ${input}
        ${hint ? `<div class="form-hint">${hint}</div>` : ''}
      </div>
    `;
  },

  // --- Get Form Values ---
  getFormValues(formEl) {
    const data = {};
    const inputs = formEl.querySelectorAll('input, select, textarea');
    inputs.forEach(el => {
      if (el.name) {
        if (el.type === 'checkbox') data[el.name] = el.checked;
        else data[el.name] = el.value;
      }
    });
    return data;
  },

  // --- Render Stat Card ---
  renderStatCard(icon, color, value, label) {
    return `
      <div class="stat-card">
        <div class="stat-icon ${color}"><i class="fas fa-${icon}"></i></div>
        <div class="stat-info">
          <div class="stat-value">${value}</div>
          <div class="stat-label">${label}</div>
        </div>
      </div>
    `;
  }
};
