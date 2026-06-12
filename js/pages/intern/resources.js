// ============================================================
// 华语云桥实习管理系统 — 实习生教学资源
// ============================================================

const Pages = window.Pages || {};

Pages.internResources = function() {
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

window.Pages = Pages;
