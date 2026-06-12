// ============================================================
// 华语云桥实习管理系统 — 导师教案资源库
// ============================================================

const Pages = window.Pages || {};

Pages.mentorResources = function() {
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

window.Pages = Pages;
