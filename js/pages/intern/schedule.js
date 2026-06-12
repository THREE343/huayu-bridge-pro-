// ============================================================
// 华语云桥实习管理系统 — 实习生上课时间
// ============================================================

const Pages = window.Pages || {};

Pages.internSchedule = function() {
  const store = window.store;
  const user = store.getUser();
  const schedules = store.getSchedules(user.id);

  const DAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  const TIME_SLOTS = ['08:00-09:30', '10:00-11:30', '14:00-15:30', '16:00-17:30', '19:00-20:30'];

  setTimeout(() => {
    // 添加课程
    const addBtn = document.getElementById('add-schedule-btn');
    if (addBtn) addBtn.addEventListener('click', () => showScheduleForm());

    // 删除课程
    document.querySelectorAll('.delete-schedule').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        const s = schedules.find(s => s.id === id);
        UI.confirm('删除课程', `确定删除 ${s ? s.day + ' ' + s.startTime + '-' + s.endTime + ' 的课程？' : '该课程'}？`, () => {
          store.deleteSchedule(id);
          UI.toast('课程已删除', 'info');
          window.router.resolve();
        }, { confirmText: '删除', type: 'danger' });
      });
    });
  }, 0);

  function showScheduleForm(existing = null) {
    const isEdit = !!existing;
    const title = isEdit ? '编辑上课时间' : '添加上课时间';

    const content = `
      <div class="form-row">
        ${UI.renderInput('星期', 'day', { type: 'select', required: true, value: existing ? existing.day : '', options: DAYS.map(d => ({ value: d, label: d })) })}
        ${UI.renderInput('重复', 'repeat', { type: 'select', value: existing ? existing.repeat || 'weekly' : 'weekly', options: [
          { value: 'weekly', label: '每周' },
          { value: 'biweekly', label: '每两周' },
          { value: 'once', label: '仅一次' }
        ]})}
      </div>
      <div class="form-row">
        ${UI.renderInput('开始时间', 'startTime', { type: 'time', required: true, value: existing ? existing.startTime : '' })}
        ${UI.renderInput('结束时间', 'endTime', { type: 'time', required: true, value: existing ? existing.endTime : '' })}
      </div>
    `;

    const footer = `
      <button class="btn btn-ghost" data-action="cancel">取消</button>
      <button class="btn btn-primary" data-action="save">
        <i class="fas fa-save"></i> ${isEdit ? '保存' : '添加'}
      </button>
    `;

    const m = UI.modal(title, content, {
      size: 'sm',
      footer,
      onOpen: (modal) => {
        modal.querySelector('[data-action="cancel"]').addEventListener('click', () => m.close());
        modal.querySelector('[data-action="save"]').addEventListener('click', () => {
          const formEl = modal.querySelector('.modal-body');
          const data = UI.getFormValues(formEl);
          if (!data.day || !data.startTime || !data.endTime) {
            UI.toast('请填写完整信息', 'warning');
            return;
          }
          if (data.startTime >= data.endTime) {
            UI.toast('结束时间必须晚于开始时间', 'warning');
            return;
          }

          if (isEdit) {
            const idx = schedules.findIndex(s => s.id === existing.id);
            if (idx >= 0) {
              schedules[idx] = { ...schedules[idx], ...data };
              store.save();
            }
            UI.toast('课程已更新', 'success');
          } else {
            const newSchedule = {
              id: 'SC' + Utils.generateId(),
              internId: user.id,
              day: data.day,
              startTime: data.startTime,
              endTime: data.endTime,
              repeat: data.repeat || 'weekly'
            };
            store.addSchedule(newSchedule);
            UI.toast('上课时间添加成功！', 'success');
          }
          m.close();
          window.router.resolve();
        });
      }
    });
  }

  // 构建课表数据映射
  const scheduleMap = {};
  schedules.forEach(s => {
    const key = s.day + '|' + s.startTime + '-' + s.endTime;
    if (!scheduleMap[key]) scheduleMap[key] = [];
    scheduleMap[key].push(s);
  });

  // 统计
  const totalClasses = schedules.length;
  const uniqueDays = [...new Set(schedules.map(s => s.day))].length;

  return `
    <div class="page-content">

      <!-- 标题 -->
      <div class="flex items-center justify-between mb-lg">
        <h2 style="font-size:var(--font-size-xl); font-weight:600;">
          <i class="fas fa-calendar-alt" style="color:var(--color-primary);"></i> 上课时间
        </h2>
        <button class="btn btn-primary" id="add-schedule-btn">
          <i class="fas fa-plus"></i> 添加课程
        </button>
      </div>

      <!-- 统计 -->
      <div class="stat-grid">
        ${UI.renderStatCard('calendar-check', 'red', totalClasses, '每周课时')}
        ${UI.renderStatCard('clock', 'blue', uniqueDays, '授课天数')}
        ${UI.renderStatCard('hourglass-half', 'green',
          schedules.length > 0 ? (schedules.length * 1.5).toFixed(1) + 'h' : '—',
          '每周教学时长')}
      </div>

      <!-- 周课表 -->
      <div class="card">
        <div class="card-header">
          <div class="card-title"><i class="fas fa-table"></i>周课表</div>
          <span class="tag">共 ${schedules.length} 节课</span>
        </div>
        <div class="card-body" style="padding:0; overflow-x:auto;">
          <div class="schedule-grid" style="min-width:700px;">
            <!-- 表头 -->
            <div class="sched-header">时间</div>
            ${DAYS.map(d => `<div class="sched-header">${d}</div>`).join('')}

            <!-- 时间段 -->
            ${TIME_SLOTS.map(slot => `
              <div class="sched-header" style="font-size:11px;">${slot}</div>
              ${DAYS.map(day => {
                const key = day + '|' + slot;
                const entries = scheduleMap[key] || [];
                if (entries.length > 0) {
                  return `
                    <div class="sched-cell has-class">
                      ${entries.map(e => `
                        <div class="class-item" style="cursor:pointer;" data-id="${e.id}">
                          <div>${e.startTime}-${e.endTime}</div>
                          <div style="font-size:10px; opacity:.8;">${e.repeat === 'weekly' ? '每周' : e.repeat === 'biweekly' ? '双周' : '单次'}</div>
                        </div>
                      `).join('')}
                    </div>
                  `;
                }
                return `<div class="sched-cell"></div>`;
              }).join('')}
            `).join('')}
          </div>
        </div>
      </div>

      <!-- 课程列表 -->
      <div class="card mt-lg">
        <div class="card-header">
          <div class="card-title"><i class="fas fa-list"></i>课程列表</div>
        </div>
        <div class="card-body" style="padding:0;">
          ${schedules.length === 0 ? `
            <div class="empty-state" style="padding:var(--space-xl);">
              <i class="fas fa-calendar-plus"></i>
              <p>暂无上课安排</p>
              <button class="btn btn-primary" id="add-schedule-btn-empty">
                <i class="fas fa-plus"></i> 添加第一节课
              </button>
            </div>
          ` : `
            <div class="table-wrap">
              <table class="table">
                <thead>
                  <tr><th>星期</th><th>时间</th><th>重复</th><th>时长</th><th>操作</th></tr>
                </thead>
                <tbody>
                  ${schedules.map(s => {
                    const [sh, sm] = s.startTime.split(':').map(Number);
                    const [eh, em] = s.endTime.split(':').map(Number);
                    const duration = ((eh * 60 + em) - (sh * 60 + sm)) / 60;
                    return `
                      <tr>
                        <td><span class="tag">${s.day}</span></td>
                        <td><b>${s.startTime}</b> — <b>${s.endTime}</b></td>
                        <td>${s.repeat === 'weekly' ? '每周' : s.repeat === 'biweekly' ? '双周' : '单次'}</td>
                        <td>${duration.toFixed(1)} 小时</td>
                        <td>
                          <div class="actions">
                            <button class="btn btn-sm btn-ghost delete-schedule" data-id="${s.id}" style="color:var(--color-danger);">
                              <i class="fas fa-trash"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          `}
        </div>
      </div>
    </div>
  `;
};

window.Pages = Pages;
