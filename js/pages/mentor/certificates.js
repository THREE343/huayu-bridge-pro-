// ============================================================
// 华语云桥实习管理系统 — 导师实习证明
// ============================================================

const Pages = window.Pages || {};

Pages.mentorCertificates = function() {
  const store = window.store;
  const certificates = store.getCertificates();
  const interns = store.getInterns();
  const projects = store.getProjects();

  setTimeout(() => {
    // 生成新证书
    const issueBtn = document.getElementById('issue-cert-btn');
    if (issueBtn) issueBtn.addEventListener('click', () => showIssueForm());

    // 查看证书
    document.querySelectorAll('.view-cert').forEach(btn => {
      btn.addEventListener('click', () => previewCertificate(btn.dataset.id));
    });

    // 搜索
    const searchInput = document.getElementById('cert-search');
    if (searchInput) {
      searchInput.addEventListener('input', Utils.debounce(() => {
        renderCertList(searchInput.value.toLowerCase());
      }, 200));
    }
  }, 0);

  function renderCertList(keyword) {
    const tbody = document.getElementById('cert-tbody');
    if (!tbody) return;

    let filtered = certificates;
    if (keyword) {
      filtered = filtered.filter(c =>
        c.internName.toLowerCase().includes(keyword) ||
        c.projectName.toLowerCase().includes(keyword) ||
        c.verifyCode.toLowerCase().includes(keyword)
      );
    }

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state" style="padding:var(--space-lg);"><i class="fas fa-certificate"></i><p>暂无实习证明</p></div></td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(c => `
      <tr>
        <td>
          <div class="flex items-center gap-sm">
            <div class="avatar" style="width:28px;height:28px;font-size:11px;">${c.internName.charAt(0)}</div>
            <b>${Utils.escapeHtml(c.internName)}</b>
          </div>
        </td>
        <td>${Utils.escapeHtml(c.projectName)}</td>
        <td>${Utils.formatDate(c.issueDate)}</td>
        <td>${Utils.getStatusBadge(c.status)}</td>
        <td><code style="background:var(--color-bg); padding:2px 6px; border-radius:var(--radius-sm); font-size:11px;">${Utils.escapeHtml(c.verifyCode)}</code></td>
        <td>
          <div class="actions">
            <button class="btn btn-sm btn-outline view-cert" data-id="${c.id}">
              <i class="fas fa-eye"></i> 查看
            </button>
            <button class="btn btn-sm btn-ghost" onclick="navigator.clipboard.writeText('${c.verifyCode}'); UI.toast('验证码已复制','info');">
              <i class="fas fa-copy"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join('');

    // 重新绑定
    tbody.querySelectorAll('.view-cert').forEach(btn => {
      btn.addEventListener('click', () => previewCertificate(btn.dataset.id));
    });
  }

  function previewCertificate(certId) {
    const cert = certificates.find(c => c.id === certId);
    if (!cert) return;

    const intern = store.getIntern(cert.internId);

    const content = `
      <div class="certificate-preview">
        <div style="text-align:right; font-size:var(--font-size-sm); color:var(--color-text-muted); margin-bottom:var(--space-lg);">
          编号：${Utils.escapeHtml(cert.verifyCode)}
        </div>
        <div class="cert-title">实 习 证 明</div>
        <div class="cert-body">
          <p>兹证明</p>
          <p style="font-size:22px; font-weight:700; color:var(--color-primary); margin:var(--space-md) 0;">
            ${Utils.escapeHtml(cert.internName)}
          </p>
          ${intern ? `<p style="font-size:var(--font-size-sm); color:var(--color-text-secondary);">${Utils.escapeHtml(intern.major)} · ${Utils.escapeHtml(intern.grade)}</p>` : ''}
          <p style="margin-top:var(--space-lg);">
            于 <b>${Utils.escapeHtml(cert.projectName)}</b> 项目中
          </p>
          <p>完成汉语教学实习，表现优秀，特此证明。</p>
        </div>
        <div style="margin-top:var(--space-xl);">
          <div class="cert-seal">
            <div style="text-align:center; line-height:1.4;">
              华语云桥<br>实习管理<br>专用章
            </div>
          </div>
          <p style="margin-top:var(--space-lg); font-weight:600;">华语云桥实习管理中心</p>
          <p style="color:var(--color-text-secondary);">${Utils.formatDate(cert.issueDate)}</p>
        </div>
        <div class="cert-qr" style="margin-top:var(--space-lg);">
          <span>验证码<br>${Utils.escapeHtml(cert.verifyCode.slice(-6))}</span>
        </div>
      </div>
    `;

    const footer = `
      <button class="btn btn-ghost" data-action="close">关闭</button>
      <button class="btn btn-outline" data-action="print" onclick="window.print()">
        <i class="fas fa-print"></i> 打印
      </button>
    `;

    UI.modal('实习证明预览', content, {
      size: 'md',
      footer,
      onOpen: (modal) => {
        modal.querySelector('[data-action="close"]').addEventListener('click', () => {
          document.querySelector('.modal-overlay')?.remove();
        });
      }
    });
  }

  function showIssueForm() {
    // 已完成项目中的实习生
    const completedProjects = projects.filter(p => p.status === 'completed');
    const completedInternIds = new Set();
    completedProjects.forEach(p => p.internIds.forEach(id => completedInternIds.add(id)));
    const eligibleInterns = interns.filter(s => completedInternIds.has(s.id));

    if (eligibleInterns.length === 0) {
      UI.toast('暂无可发放证书的实习生（需要已完成项目）', 'warning');
      return;
    }

    const internOpts = eligibleInterns.map(s => ({ value: s.id, label: `${s.name} — ${s.major}` }));

    // 项目选项（已完成的项目）
    const projectOpts = completedProjects.map(p => ({ value: p.id, label: p.name }));

    const content = `
      ${UI.renderInput('实习生', 'internId', { type: 'select', required: true, options: internOpts })}
      ${UI.renderInput('关联项目', 'projectId', { type: 'select', required: true, options: projectOpts })}
      <div class="card mt-md" style="background:var(--color-bg);">
        <div class="card-body text-sm text-muted">
          <p><i class="fas fa-info-circle"></i> 证书生成后将自动包含：</p>
          <ul style="margin-top:var(--space-xs); padding-left:var(--space-lg);">
            <li>实习生姓名及专业信息</li>
            <li>参与项目的名称和时间</li>
            <li>唯一验证码，用于在线验证真伪</li>
          </ul>
        </div>
      </div>
    `;

    const footer = `
      <button class="btn btn-ghost" data-action="cancel">取消</button>
      <button class="btn btn-primary" data-action="save">
        <i class="fas fa-certificate"></i> 生成证书
      </button>
    `;

    const m = UI.modal('发放实习证明', content, {
      size: 'md',
      footer,
      onOpen: (modal) => {
        modal.querySelector('[data-action="cancel"]').addEventListener('click', () => m.close());
        modal.querySelector('[data-action="save"]').addEventListener('click', () => {
          const formEl = modal.querySelector('.modal-body');
          const data = UI.getFormValues(formEl);
          if (!data.internId || !data.projectId) {
            UI.toast('请选择实习生和项目', 'warning');
            return;
          }

          const intern = store.getIntern(data.internId);
          const project = store.getProject(data.projectId);
          if (!intern || !project) return;

          // 检查是否已有证书
          const exists = certificates.find(c => c.internId === data.internId && c.projectId === data.projectId);
          if (exists) {
            UI.toast(`${intern.name} 在此项目中已有证书`, 'warning');
            return;
          }

          const verifyCode = 'HY' + new Date().getFullYear() + '-C' +
            Utils.generateId().slice(0, 6).toUpperCase();

          const newCert = {
            id: 'C' + Utils.generateId(),
            internId: data.internId,
            internName: intern.name,
            projectId: data.projectId,
            projectName: project.name,
            issueDate: new Date().toISOString().slice(0, 10),
            status: 'issued',
            verifyCode: verifyCode
          };

          store.issueCertificate(newCert);
          UI.toast(`已为 ${intern.name} 生成实习证明！`, 'success');
          m.close();
          window.router.resolve();
        });
      }
    });
  }

  renderCertList('');

  return `
    <div class="page-content">

      <!-- 标题栏 -->
      <div class="flex items-center justify-between mb-lg">
        <h2 style="font-size:var(--font-size-xl); font-weight:600;">
          <i class="fas fa-certificate" style="color:var(--color-primary);"></i> 实习证明
        </h2>
        <div class="flex items-center gap-md">
          <div style="position:relative;">
            <i class="fas fa-search" style="position:absolute; left:12px; top:50%; transform:translateY(-50%); color:var(--color-text-muted);"></i>
            <input type="text" class="form-input" id="cert-search" placeholder="搜索姓名、验证码..." style="width:220px; padding-left:36px;">
          </div>
          <button class="btn btn-primary" id="issue-cert-btn">
            <i class="fas fa-plus"></i> 发放证明
          </button>
        </div>
      </div>

      <!-- 统计 -->
      <div class="stat-grid">
        ${UI.renderStatCard('certificate', 'red', certificates.length, '已发放证书')}
        ${UI.renderStatCard('users', 'blue', [...new Set(certificates.map(c => c.internId))].length, '获证实习生')}
        ${UI.renderStatCard('folder-open', 'green', [...new Set(certificates.map(c => c.projectId))].length, '关联项目')}
      </div>

      <!-- 证书列表 -->
      <div class="card">
        <div class="card-header">
          <div class="card-title"><i class="fas fa-list"></i>证书列表</div>
          <span class="tag">共 ${certificates.length} 份</span>
        </div>
        <div class="card-body" style="padding:0;">
          <div class="table-wrap">
            <table class="table">
              <thead>
                <tr>
                  <th>实习生</th>
                  <th>项目</th>
                  <th>发放日期</th>
                  <th>状态</th>
                  <th>验证码</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody id="cert-tbody"></tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;
};

window.Pages = Pages;
