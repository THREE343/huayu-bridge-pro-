// ============================================================
// 华语云桥实习管理系统 — 实习生备课空间
// ============================================================

const Pages = window.Pages || {};

Pages.internLessonSpace = function() {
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

window.Pages = Pages;
