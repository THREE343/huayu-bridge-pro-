// ============================================================
// 华语云桥实习管理系统 — 应用初始化
// ============================================================

// 页面路由表：{ hash路径: [Pages上的函数名, 页面标题] }
var ROUTE_MAP = {
  '/login':                ['login',              '登录'],
  // 导师端
  '/mentor/dashboard':     ['mentorDashboard',    '导师工作台'],
  '/mentor/students':      ['mentorStudents',     '名单管理'],
  '/mentor/projects':      ['mentorProjects',     '项目管理'],
  '/mentor/tasks':         ['mentorTasks',        '任务发布'],
  '/mentor/resources':     ['mentorResources',    '教案资源库'],
  '/mentor/reports':       ['mentorReports',      '报告批阅'],
  '/mentor/certificates':  ['mentorCertificates', '实习证明'],
  // 实习生端
  '/intern/dashboard':     ['internDashboard',    '实习工作台'],
  '/intern/tasks':         ['internTasks',        '教学任务'],
  '/intern/matching':      ['internMatching',     '智能匹配'],
  '/intern/lesson-space':  ['internLessonSpace',  '备课空间'],
  '/intern/resources':     ['internResources',    '教学资源'],
  '/intern/schedule':      ['internSchedule',     '上课时间'],
  '/intern/reports':       ['internReports',      '报告与请假'],
  '/intern/portfolio':     ['internPortfolio',    '实习成果']
};

// 核心：根据函数名查找并执行页面渲染
function renderPage(fnName, title) {
  var fn = window.Pages && window.Pages[fnName];
  if (typeof fn === 'function') {
    return fn();
  }
  // 诊断信息
  var keys = window.Pages ? Object.keys(window.Pages).join(', ') : 'window.Pages 不存在';
  var info = '[Router] 函数未找到: ' + fnName + ' | 可用: ' + keys;
  console.warn(info);
  return '<div class="empty-state">' +
    '<i class="fas fa-bug" style="color:var(--color-danger);"></i>' +
    '<p style="font-size:var(--font-size-lg);color:var(--color-text);">' + title + '</p>' +
    '<p style="font-size:12px;color:var(--color-text-muted); max-width:500px; margin:0 auto; word-break:break-all;">' +
    '函数名: ' + fnName + '<br>可用: ' + keys + '</p></div>';
}

// 占位页面
function pagePlaceholder(title) {
  return '<div class="empty-state">' +
    '<i class="fas fa-tools" style="color:var(--color-gold);"></i>' +
    '<p style="font-size:var(--font-size-lg);color:var(--color-text);">' + title + '</p>' +
    '<p>该模块正在开发中，敬请期待…</p></div>';
}

// ============ App ============
var App = {
  init: function() {
    window.store = new Store();
    window.router = new Router();

    this._registerRoutes();
    this._setupGuard();

    window.onPageRender = function(hash) {
      App._renderShell(hash);
    };

    window.router.start();
  },

  _registerRoutes: function() {
    var self = this;
    Object.keys(ROUTE_MAP).forEach(function(path) {
      var entry = ROUTE_MAP[path];
      var fnName = entry[0];
      var title = entry[1];
      window.router.on(path, function() {
        return renderPage(fnName, title);
      });
    });
  },

  _setupGuard: function() {
    window.router.beforeEach(function(hash) {
      var isLogin = hash === '/login' || hash === '' || hash === '/login';
      var user = window.store.getUser();

      if (!isLogin && !user) {
        window.router.navigate('/login');
        return false;
      }
      if (isLogin && user) {
        var dash = user.role === 'mentor' ? '#/mentor/dashboard' : '#/intern/dashboard';
        window.router.navigate(dash);
        return false;
      }
      return true;
    });
  },

  _renderShell: function(hash) {
    var user = window.store.getUser();
    var isLogin = !hash || hash === '/login';

    var sidebarEl = document.getElementById('app-sidebar');
    var topbarEl = document.getElementById('app-topbar');
    var mainEl = document.getElementById('app-main');

    if (isLogin || !user) {
      if (sidebarEl) sidebarEl.style.display = 'none';
      if (topbarEl) topbarEl.style.display = 'none';
      if (mainEl) mainEl.style.marginLeft = '0';
      return;
    }

    if (sidebarEl) {
      sidebarEl.style.display = '';
      sidebarEl.innerHTML = UI.renderSidebar(user);
    }

    // 从 ROUTE_MAP 取标题
    var entry = ROUTE_MAP[hash];
    var title = entry ? entry[1] : '';
    if (topbarEl) {
      topbarEl.style.display = '';
      topbarEl.innerHTML = UI.renderTopbar(title);
    }

    if (mainEl) mainEl.style.marginLeft = '';

    this._bindNav();
  },

  _bindNav: function() {
    var links = document.querySelectorAll('.nav-item[data-route]');
    for (var i = 0; i < links.length; i++) {
      links[i].addEventListener('click', function(e) {
        var route = this.dataset.route;
        if (route) window.router.navigate(route);
      });
    }
  },

  logout: function() {
    UI.confirm('退出登录', '确定要退出当前账号吗？', function() {
      window.store.logout();
      UI.toast('已安全退出', 'info');
      window.router.navigate('/login');
      setTimeout(function() { window.router.resolve(); }, 100);
    }, { confirmText: '退出', type: 'danger' });
  }
};

// 占位函数（兼容各页面脚本中可能对 Pages._placeholder 的引用）
if (!window.Pages) { window.Pages = {}; }
window.Pages._placeholder = pagePlaceholder;

// 启动
document.addEventListener('DOMContentLoaded', function() { App.init(); });
