// ============================================================
// 华语云桥实习管理系统 — 登录页
// ============================================================

const Pages = window.Pages || {};

Pages.login = function() {
  const mentors = window.store.data.mentors;
  const interns = window.store.data.interns;

  setTimeout(() => {
    const roleCards = document.querySelectorAll('.role-card');
    const mentorSelect = document.getElementById('mentor-select');
    const internSelect = document.getElementById('intern-select');
    const loginBtn = document.getElementById('login-btn');

    let selectedRole = null;
    let selectedAccount = null;

    roleCards.forEach(card => {
      card.addEventListener('click', () => {
        roleCards.forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        selectedRole = card.dataset.role;
        mentorSelect.classList.toggle('hidden', selectedRole !== 'mentor');
        internSelect.classList.toggle('hidden', selectedRole !== 'intern');
        selectedAccount = null;
        loginBtn.disabled = true;
      });
    });

    mentorSelect.addEventListener('change', (e) => {
      selectedAccount = e.target.value;
      loginBtn.disabled = !selectedAccount;
    });

    internSelect.addEventListener('change', (e) => {
      selectedAccount = e.target.value;
      loginBtn.disabled = !selectedAccount;
    });

    loginBtn.addEventListener('click', () => {
      if (!selectedRole || !selectedAccount) return;
      let user;
      if (selectedRole === 'mentor') {
        const m = mentors.find(m => m.id === selectedAccount);
        user = { ...m, role: 'mentor' };
      } else {
        const s = interns.find(s => s.id === selectedAccount);
        user = { ...s, role: 'intern' };
      }
      window.store.setCurrentUser(user);
      UI.toast(`欢迎回来，${user.name}！`, 'success');
      const dash = selectedRole === 'mentor' ? '#/mentor/dashboard' : '#/intern/dashboard';
      setTimeout(() => window.router.navigate(dash), 400);
      setTimeout(() => window.router.resolve(), 450);
    });
  }, 0);

  return `
    <div class="login-page">
      <div class="login-container">
        <div class="login-logo">
          <div class="logo-icon"><i class="fas fa-cloud"></i></div>
          <h1>华语<span>云桥</span></h1>
          <p>实习管理系统</p>
        </div>
        <div class="login-card">
          <h2>选择身份登录</h2>
          <div class="role-select">
            <div class="role-card" data-role="mentor">
              <i class="fas fa-chalkboard-teacher"></i>
              <div class="role-name">导师</div>
              <div class="role-desc">项目管理与教学指导</div>
            </div>
            <div class="role-card" data-role="intern">
              <i class="fas fa-user-graduate"></i>
              <div class="role-name">实习教师</div>
              <div class="role-desc">教学实践与成长记录</div>
            </div>
          </div>
          <div class="account-select hidden" id="mentor-select">
            <select class="form-select">
              <option value="">选择导师账号...</option>
              ${mentors.map(m => `<option value="${m.id}">${m.name} — ${m.department}</option>`).join('')}
            </select>
          </div>
          <div class="account-select hidden" id="intern-select">
            <select class="form-select">
              <option value="">选择实习生账号...</option>
              ${interns.map(s => `<option value="${s.id}">${s.name} — ${s.major} ${s.grade}</option>`).join('')}
            </select>
          </div>
          <button class="btn btn-primary login-btn" id="login-btn" disabled>
            <i class="fas fa-sign-in-alt"></i> 进入系统
          </button>
        </div>
      </div>
    </div>
  `;
};

window.Pages = Pages;
