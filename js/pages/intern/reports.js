// ============================================================
// 华语云桥实习管理系统 — 实习生报告与请假
// ============================================================

const Pages = window.Pages || {};

Pages.internReports = function() {
  const store = window.store;
  const user = store.getUser();

  const myReports = store.getReports({ internId: user.id });
  const myLeaves = store.getLeaves(user.id);
  const myProjects = store.getProjectsForIntern(user.id);

  let currentTab = 'reports'; // 'reports' | 'leaves'

  setTimeout(() => {
    // Tab 切换
    document.querySelectorAll('.report-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        currentTab = tab.dataset.tab;
        document.querySelectorAll('.report-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        document.getElementById('tab-reports').classList.toggle('hidden', currentTab !== 'reports');
        document.getElementById('tab-leaves').classList.toggle('hidden', currentTab !== 'leaves');
      });
    });

    // 提交报告
    const submitReportBtn = document.getElementById('submit-report-btn');
    if (submitReportBtn) submitReportBtn.addEventListener('click', () => showReportForm());

    // 申请请假
    const applyLeaveBtn = document.getElementById('apply-leave-btn');
    if (applyLeaveBtn) applyLeaveBtn.addEventListener('click', () => showLeaveForm());

    // 查看报告详情
    document.querySelectorAll('.view-my-report').forEach(btn => {
      btn.addEventListener('click', () => {
        const report = myReports.find(r => r.id === btn.dataset.id);
        if (report) viewReportDetail(report);
      });
    });
  }, 0);

  function showReportForm() {
    if (myProjects.length === 0) {
      UI.toast('您暂未参与任何项目，无法提交报告', 'warning');
      return;
    }

    const projectOpts = myProjects.map(p => ({ value: p.id, label: p.name }));

    const content = `
      <div class="form-row">
        ${UI.renderInput('关联项目', 'projectId', { type: 'select', required: true, options: projectOpts })}
        ${UI.renderInput('报告类型', 'type', { type: 'select', required: true, options: [
          { value: 'weekly', label: '周报' },
          { value: 'monthly', label: '月报' },
          { value: 'midterm', label: '中期报告' },
          { value: 'final', label: '期末总结' }
        ]})}
      </div>
      <div class="form-row">
        ${UI.renderInput('周次', 'week', { required: true, placeholder: '如：第5周', value: '第' + (myReports.length + 1) + '周' })}
        ${UI.renderInput('报告标题', 'title', { required: true, placeholder: '请输入报告标题' })}
      </div>
      ${UI.renderInput('报告内容', 'content', { type: 'textarea', required: true, placeholder: '请详细描述本周的教学实践、反思、遇到的问题及解决方法...' })}
    `;

    const footer = `
      <button class="btn btn-ghost" data-action="cancel">取消</button>
      <button class="btn btn-primary" data-action="save">
        <i class="fas fa-paper-plane"></i> 提交报告
      </button>
    `;

    const m = UI.modal('提交实习报告', content, {
      size: 'lg',
      footer,
      onOpen: (modal) => {
        modal.querySelector('[data-action="cancel"]').addEventListener('click', () => m.close());
        modal.querySelector('[data-action="save"]').addEventListener('click', () => {
          const formEl = modal.querySelector('.modal-body');
          const data = UI.getFormValues(formEl);
          if (!data.title || !data.content || !data.projectId) {
            UI.toast('请填写必填字段', 'warning');
            return;
          }
          const intern = store.getIntern(user.id);
          const newReport = {
            id: 'RP' + Utils.generateId(),
            internId: user.id,
            internName: intern ? intern.name : user.name,
            projectId: data.projectId,
            type: data.type || 'weekly',
            week: data.week || '',
            title: data.title,
            content: data.content,
            score: null,
            comment: '',
            status: 'pending',
            submitTime: new Date().toISOString().slice(0, 19),
            reviewTime: null,
            attachments: []
          };
          store.addReport(newReport);
          UI.toast('报告提交成功！等待导师批阅。', 'success');
          m.close();
          window.router.resolve();
        });
      }
    });
  }

  function showLeaveForm() {
    const content = `
      <div class="form-row">
        ${UI.renderInput('请假类型', 'type', { type: 'select', required: true, options: [
          { value: '事假', label: '事假' },
          { value: '病假', label: '病假' },
          { value: '其他', label: '其他' }
        ]})}
      </div>
      <div class="form-row">
        ${UI.renderInput('开始日期', 'startDate', { type: 'date', required: true })}
        ${UI.renderInput('结束日期', 'endDate', { type: 'date', required: true })}
      </div>
      ${UI.renderInput('请假原因', 'reason', { type: 'textarea', required: true, placeholder: '请详细说明请假原因...' })}
      <div class="form-group">
        <label class="form-label">证明材料（选填）</label>
        <div class="upload-zone" style="padding:var(--space-md); cursor:pointer;" id="leave-attachment">
          <i class="fas fa-paperclip"></i>
          <p style="font-size:var(--font-size-sm);">点击上传证明材料</p>
        </div>
      </div>
    `;

    const footer = `
      <button class="btn btn-ghost" data-action="cancel">取消</button>
      <button class="btn btn-primary" data-action="save">
        <i class="fas fa-paper-plane"></i> 提交申请
      </button>
    `;

    const m = UI.modal('申请请假', content, {
      size: 'md',
      footer,
      onOpen: (modal) => {
        modal.querySelector('[data-action="cancel"]').addEventListener('click', () => m.close());

        const attachZone = modal.querySelector('#leave-attachment');
        if (attachZone) {
          attachZone.addEventListener('click', () => UI.toast('原型演示：模拟文件选择', 'info'));
        }

        modal.querySelector('[data-action="save"]').addEventListener('click', () => {
          const formEl = modal.querySelector('.modal-body');
          const data = UI.getFormValues(formEl);
          if (!data.type || !data.startDate || !data.endDate || !data.reason) {
            UI.toast('请填写必填字段', 'warning');
            return;
          }
          if (data.startDate > data.endDate) {
            UI.toast('结束日期不能早于开始日期', 'warning');
            return;
          }
          const intern = store.getIntern(user.id);
          const newLeave = {
            id: 'L' + Utils.generateId(),
            internId: user.id,
            internName: intern ? intern.name : user.name,
            type: data.type,
            startDate: data.startDate,
            endDate: data.endDate,
            reason: data.reason,
            attachment: '',
            status: 'pending'
          };
          store.addLeave(newLeave);
          UI.toast('请假申请已提交，请等待审批。', 'success');
          m.close();
          window.router.resolve();
        });
      }
    });
  }

  function viewReportDetail(report) {
    const content = `
      <div class="mb-lg">
        <h3 style="margin-bottom:4px;">${Utils.escapeHtml(report.title)}</h3>
        <div class="flex items-center gap-sm mb-md text-sm text-muted">
          <span>${report.week}</span>
          <span>提交于 ${Utils.formatDateTime(report.submitTime)}</span>
          ${report.status === 'reviewed' ? `<span class="badge badge-success">已批阅</span>` : `<span class="badge badge-warning">待批阅</span>`}
        </div>
        <div class="card mb-md" style="background:var(--color-bg);">
          <div class="card-body">
            <p style="white-space:pre-wrap; line-height:1.8;">${Utils.escapeHtml(report.content)}</p>
          </div>
        </div>
        ${report.status === 'reviewed' ? `
          <div class="card" style="border-left:4px solid var(--color-success);">
            <div class="card-body">
              <div class="flex items-center gap-md mb-sm">
                <div style="font-size:var(--font-size-2xl); font-weight:700; color:var(--color-success);">${report.score}</div>
                <div class="text-sm text-muted">/ 100 分</div>
              </div>
              <div class="text-sm text-muted mb-sm">导师评语</div>
              <p>${Utils.escapeHtml(report.comment || '暂无评语')}</p>
              <div class="text-sm text-muted mt-sm">批阅时间：${Utils.formatDateTime(report.reviewTime)}</div>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    UI.modal('报告详情', content, { size: 'lg' });
  }

  const reviewedCount = myReports.filter(r => r.status === 'reviewed').length;
  const pendingCount = myReports.filter(r => r.status === 'pending').length;
  const avgScore = reviewedCount > 0
    ? Math.round(myReports.filter(r => r.status === 'reviewed').reduce((s, r) => s + (r.score || 0), 0) / reviewedCount)
    : null;

  return `
    <div class="page-content">

      <h2 style="font-size:var(--font-size-xl); font-weight:600; margin-bottom:var(--space-lg);">
        <i class="fas fa-edit" style="color:var(--color-primary);"></i> 报告与请假
      </h2>

      <!-- 统计 -->
      <div class="stat-grid">
        ${UI.renderStatCard('file-alt', 'blue', myReports.length, '提交报告')}
        ${UI.renderStatCard('clock', 'gold', pendingCount, '待批阅')}
        ${UI.renderStatCard('check-circle', 'green', reviewedCount, '已批阅')}
        ${UI.renderStatCard('star', 'red', avgScore !== null ? avgScore + ' 分' : '—', '平均评分')}
      </div>

      <!-- Tab 切换 -->
      <div class="tabs">
        <div class="tab-item report-tab active" data-tab="reports">
          <i class="fas fa-file-alt"></i> 实习报告
        </div>
        <div class="tab-item report-tab" data-tab="leaves">
          <i class="fas fa-calendar-minus"></i> 请假记录
        </div>
      </div>

      <!-- 报告 Tab -->
      <div id="tab-reports">
        <div class="flex items-center justify-between mb-md">
          <span class="text-sm text-muted">共 ${myReports.length} 份报告</span>
          <button class="btn btn-primary" id="submit-report-btn">
            <i class="fas fa-pen"></i> 提交报告
          </button>
        </div>

        ${myReports.length === 0 ? `
          <div class="empty-state">
            <i class="fas fa-file-alt"></i>
            <p>暂无实习报告</p>
            <button class="btn btn-primary" id="submit-report-btn-empty">
              <i class="fas fa-pen"></i> 提交第一份报告
            </button>
          </div>
        ` : `
          <div class="card">
            <div class="card-body" style="padding:0;">
              ${myReports.sort((a, b) => new Date(b.submitTime) - new Date(a.submitTime)).map(r => `
                <div class="view-my-report" data-id="${r.id}" style="padding:var(--space-md); border-bottom:1px solid var(--color-border-light); cursor:pointer;"
                     onmouseover="this.style.background='var(--color-bg)'" onmouseout="this.style.background=''">
                  <div class="flex items-center justify-between mb-sm">
                    <div>
                      <b>${Utils.escapeHtml(r.title)}</b>
                      <div class="text-sm text-muted">${r.week} · ${Utils.timeAgo(r.submitTime)}</div>
                    </div>
                    ${r.status === 'reviewed'
                      ? `<span class="badge badge-success"><i class="fas fa-star"></i> ${r.score} 分</span>`
                      : '<span class="badge badge-warning">待批阅</span>'}
                  </div>
                  <p class="text-sm text-muted truncate">${Utils.escapeHtml(r.content)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        `}
      </div>

      <!-- 请假 Tab -->
      <div id="tab-leaves" class="hidden">
        <div class="flex items-center justify-between mb-md">
          <span class="text-sm text-muted">共 ${myLeaves.length} 条请假记录</span>
          <button class="btn btn-primary" id="apply-leave-btn">
            <i class="fas fa-calendar-plus"></i> 申请请假
          </button>
        </div>

        ${myLeaves.length === 0 ? `
          <div class="empty-state">
            <i class="fas fa-calendar-check"></i>
            <p>暂无请假记录</p>
          </div>
        ` : `
          <div class="card">
            <div class="card-body" style="padding:0;">
              <div class="table-wrap">
                <table class="table">
                  <thead>
                    <tr><th>类型</th><th>日期</th><th>原因</th><th>状态</th></tr>
                  </thead>
                  <tbody>
                    ${myLeaves.sort((a, b) => new Date(b.startDate) - new Date(a.startDate)).map(l => `
                      <tr>
                        <td><span class="tag">${Utils.escapeHtml(l.type)}</span></td>
                        <td>${Utils.formatDate(l.startDate)} ~ ${Utils.formatDate(l.endDate)}</td>
                        <td class="truncate" style="max-width:200px;">${Utils.escapeHtml(l.reason)}</td>
                        <td>
                          ${l.status === 'approved' ? '<span class="badge badge-success">已通过</span>'
                           : l.status === 'rejected' ? '<span class="badge badge-danger">已拒绝</span>'
                           : '<span class="badge badge-warning">待审批</span>'}
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        `}
      </div>
    </div>
  `;
};

window.Pages = Pages;
