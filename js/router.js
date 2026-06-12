// ============================================================
// 华语云桥实习管理系统 — Hash 路由
// ============================================================

class Router {
  constructor() {
    this.routes = {};
    this.currentRoute = null;
    this.beforeHooks = [];
    window.addEventListener('hashchange', () => this.resolve());
  }

  // 注册路由
  on(path, handler) {
    this.routes[path] = handler;
    return this;
  }

  // 路由守卫
  beforeEach(fn) {
    this.beforeHooks.push(fn);
  }

  // 导航
  navigate(path) {
    window.location.hash = path;
  }

  // 解析当前路由
  resolve() {
    const hash = window.location.hash.slice(1) || '/login';
    const route = this.routes[hash];

    // 执行守卫
    for (const hook of this.beforeHooks) {
      if (!hook(hash)) return;
    }

    // 更新侧边栏激活状态
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    const activeLink = document.querySelector(`[data-route="${hash}"]`);
    if (activeLink) activeLink.classList.add('active');

    // 高亮父级导航分组下的子项
    if (activeLink) {
      const parentGroup = activeLink.closest('.nav-section')?.nextElementSibling;
      // no need to handle separately
    }

    this.currentRoute = hash;

    const container = document.getElementById('page-container');
    if (!container) return;

    // 滚动到顶部
    window.scrollTo(0, 0);

    if (route) {
      try {
        container.innerHTML = '<div class="page-enter">' + route() + '</div>';
      } catch (e) {
        console.error('Route error:', e);
        container.innerHTML = `<div class="empty-state"><i class="fas fa-exclamation-triangle"></i><p>页面渲染错误</p></div>`;
      }
    } else {
      container.innerHTML = `<div class="empty-state"><i class="fas fa-map-signs"></i><p>页面不存在 — ${hash}</p></div>`;
    }

    // 触发页面渲染完成后的初始化
    if (typeof window.onPageRender === 'function') {
      setTimeout(() => window.onPageRender(hash), 50);
    }
  }

  // 启动
  start() {
    // 默认跳转到登录页
    if (!window.location.hash) {
      window.location.hash = '#/login';
    } else {
      this.resolve();
    }
  }
}
