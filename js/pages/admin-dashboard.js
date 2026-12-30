/* ============================================================================
   MathViz THPT — Admin Executive Dashboard & Config (admin-dashboard.html)
   ============================================================================ */
document.addEventListener('DOMContentLoaded', function () {
  var MV = window.MathViz;
  if (!MV.auth.enforcePageAccess('admin-dashboard.html')) return;
  var ui = MV.ui;
  var currentUser = MV.auth.getCurrentUser();
  ui.mountWorkspaceLayout('admin-dashboard', 'Bảng điều khiển Admin', 'Báo cáo tổng quan, cấu hình hệ thống & nhật ký hoạt động');

  var stateHost = document.getElementById('ad-state-host');
  var contentEl = document.getElementById('ad-content');
  var logsListEl = document.getElementById('ad-logs-list');
  var logsCountEl = document.getElementById('ad-logs-count');
  var logsRoleSel = document.getElementById('ad-logs-role');
  var cfgForm = document.getElementById('cfg-form');
  var cfgErr = document.getElementById('cfg-err');

  var charts = [];
  var state = {
    users: [],
    topics: [],
    lessons: [],
    questions: [],
    exams: [],
    attempts: [],
    activityLogs: [],
    siteSettings: {},
  };

  function getRoleBadgeClass(role) {
    if (role === 'admin') return 'badge-violet';
    if (role === 'teacher') return 'badge-indigo';
    if (role === 'student') return 'badge-emerald';
    return 'badge-amber';
  }

  function renderCharts() {
    charts.forEach(function (c) { try { c.destroy(); } catch (e) {} });
    charts = [];
    if (!window.Chart) return;
    var compCanvas = document.getElementById('ad-comp-chart');
    var roleCanvas = document.getElementById('ad-role-chart');
    if (!compCanvas || !roleCanvas) return;

    var isDark = ui.getTheme() === 'dark';
    var tick = isDark ? '#94a3b8' : '#475569';
    var grid = isDark ? '#1e293b' : '#e2e8f0';

    var top5 = state.topics.filter(function (t) { return t.status !== 'archived'; }).slice(0, 5);
    charts.push(new window.Chart(compCanvas, {
      type: 'bar',
      data: {
        labels: top5.map(function (t) { return t.shortTitle || t.title; }),
        datasets: [{
          label: '% hoàn thành',
          data: top5.map(function (t) {
            return t.totalExercises ? Math.round((t.completedExercises / t.totalExercises) * 100) : 0;
          }),
          backgroundColor: '#4F46E5',
          borderRadius: 8,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: tick, autoSkip: false, font: { size: 11 } }, grid: { display: false } },
          y: { min: 0, max: 100, ticks: { color: tick }, grid: { color: grid } },
        },
      },
    }));

    var rCounts = [
      state.users.filter(function (u) { return u.role === 'student'; }).length,
      state.users.filter(function (u) { return u.role === 'teacher'; }).length,
      state.users.filter(function (u) { return u.role === 'admin'; }).length,
    ];
    charts.push(new window.Chart(roleCanvas, {
      type: 'doughnut',
      data: {
        labels: ['Học sinh', 'Giáo viên', 'Quản trị'],
        datasets: [{ data: rCounts, backgroundColor: ['#4F46E5', '#7C3AED', '#10B981'], borderWidth: 0 }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        plugins: { legend: { position: 'bottom', labels: { color: tick } } },
      },
    }));
  }

  function renderLogs() {
    var rf = logsRoleSel ? logsRoleSel.value : 'all';
    var filtered = (state.activityLogs || []).filter(function (log) {
      if (rf !== 'all' && log.actorRole !== rf) return false;
      return true;
    });

    if (logsCountEl) logsCountEl.textContent = filtered.length + ' bản ghi';

    if (filtered.length === 0) {
      logsListEl.innerHTML = ui.renderEmptyState('Chưa có nhật ký hoạt động phù hợp', 'Các thao tác quản trị, giảng dạy và làm bài sẽ được ghi lại tại đây.');
      ui.refreshIcons();
      return;
    }

    logsListEl.innerHTML = '<div class="table-wrap"><table class="data-table"><thead><tr><th>Tác nhân</th><th>Vai trò</th><th>Hành động</th><th>Chi tiết</th><th>Thời gian</th></tr></thead><tbody>' +
      filtered.slice(0, 20).map(function (log) {
        return '<tr>' +
          '<td><strong>' + ui.escapeHtml(log.actorName || 'Hệ thống') + '</strong></td>' +
          '<td><span class="badge ' + getRoleBadgeClass(log.actorRole) + '">' + ui.escapeHtml(ui.getRoleLabel(log.actorRole)) + '</span></td>' +
          '<td><span class="badge font-mono">' + ui.escapeHtml(log.action || 'ACTION') + '</span></td>' +
          '<td class="text-secondary" style="font-size:0.82rem">' + ui.escapeHtml(log.detail || '—') + '</td>' +
          '<td class="text-muted tabular-nums" style="font-size:0.76rem;white-space:nowrap">' + ui.formatDateTimeVN(log.createdAt) + '</td>' +
        '</tr>';
      }).join('') + '</tbody></table></div>';
    ui.refreshIcons();
  }

  function render() {
    var pendingCount = state.users.filter(function (u) { return u.status === 'pending'; }).length;
    var activeTopicsCount = state.topics.filter(function (t) { return t.status === 'active'; }).length;
    var s = state.siteSettings || {};

    document.getElementById('ad-users').dataset.counter = String(state.users.length);
    document.getElementById('ad-users-sub').textContent = pendingCount + ' tài khoản chờ duyệt';
    document.getElementById('ad-topics').dataset.counter = String(activeTopicsCount);
    document.getElementById('ad-lessons-sub').textContent = state.lessons.length + ' bài giảng';
    document.getElementById('ad-questions').dataset.counter = String(state.questions.length);
    document.getElementById('ad-exams-sub').textContent = state.exams.length + ' đề thi & luyện';
    document.getElementById('ad-attempts').dataset.counter = String(state.attempts.length);
    document.getElementById('ad-logs-sub').textContent = state.activityLogs.length + ' nhật ký hoạt động';
    ui.animateCounters();

    document.getElementById('cfg-title').value = s.examTitle || '';
    document.getElementById('cfg-date').value = s.examTargetDate || '';
    document.getElementById('cfg-duration').value = s.defaultExamDuration != null ? s.defaultExamDuration : 60;
    document.getElementById('cfg-banner').value = s.maintenanceBanner || '';
    document.getElementById('cfg-show-banner').checked = !!s.showMaintenanceBanner;
    document.getElementById('cfg-ai').checked = s.aiEnabled !== false;
    document.getElementById('cfg-maint').checked = !!s.maintenanceMode;
    document.getElementById('cfg-reg').checked = s.allowPublicRegistration !== false;

    var aiBadge = document.getElementById('cfg-ai-badge');
    var aiOn = s.aiEnabled !== false;
    aiBadge.textContent = aiOn ? 'AI đang bật' : 'AI tạm tắt';
    aiBadge.className = 'badge ' + (aiOn ? 'badge-emerald' : 'badge-amber');

    var maintBadge = document.getElementById('cfg-maint-badge');
    var maintOn = !!s.maintenanceMode;
    maintBadge.textContent = maintOn ? 'Đang bật bảo trì' : 'Hoạt động bình thường';
    maintBadge.className = 'badge ' + (maintOn ? 'badge-rose' : 'badge-indigo');

    renderCharts();
    renderLogs();
    ui.refreshIcons();
  }

  async function load() {
    stateHost.classList.remove('hidden');
    contentEl.classList.add('hidden');
    stateHost.innerHTML = ui.renderLoadingSkeleton(4);

    try {
      var res = await Promise.all([
        MV.api.getUsers(),
        MV.api.getTopics(),
        MV.api.getLessons(),
        MV.api.getQuestions(),
        MV.api.getExams(),
        MV.api.getAttempts(),
        MV.api.getActivityLogs(),
        MV.api.getSiteSettings(),
      ]);
      state.users = res[0] || [];
      state.topics = res[1] || [];
      state.lessons = res[2] || [];
      state.questions = res[3] || [];
      state.exams = res[4] || [];
      state.attempts = res[5] || [];
      state.activityLogs = res[6] || [];
      state.siteSettings = res[7] || {};

      var isEmptyAll = MV.api.getQAMode() === 'empty' ||
        (state.users.length === 0 && state.topics.length === 0 && state.questions.length === 0 && state.attempts.length === 0);

      if (isEmptyAll) {
        stateHost.innerHTML = ui.renderEmptyState('Chưa có dữ liệu tổng quan hệ thống', 'Hệ thống đang ở chế độ dữ liệu rỗng hoặc chưa có bản ghi nào.');
        ui.refreshIcons();
        return;
      }

      stateHost.classList.add('hidden');
      stateHost.innerHTML = '';
      contentEl.classList.remove('hidden');
      render();
    } catch (err) {
      stateHost.classList.remove('hidden');
      contentEl.classList.add('hidden');
      stateHost.innerHTML = ui.renderErrorState(err.message, 'ad-retry');
      var retryBtn = document.getElementById('ad-retry');
      if (retryBtn) retryBtn.addEventListener('click', load);
      ui.refreshIcons();
    }
  }

  cfgForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    cfgErr.classList.add('hidden');

    var examTitle = document.getElementById('cfg-title').value.trim();
    var examTargetDate = document.getElementById('cfg-date').value;
    var defaultExamDuration = Number(document.getElementById('cfg-duration').value);
    var maintenanceBanner = document.getElementById('cfg-banner').value.trim();
    var showMaintenanceBanner = document.getElementById('cfg-show-banner').checked;
    var aiEnabled = document.getElementById('cfg-ai').checked;
    var maintenanceMode = document.getElementById('cfg-maint').checked;
    var allowPublicRegistration = document.getElementById('cfg-reg').checked;

    if (examTitle.length < 4) {
      cfgErr.textContent = 'Tên kỳ thi mục tiêu cần ít nhất 4 ký tự.';
      cfgErr.classList.remove('hidden');
      return;
    }
    if (!examTargetDate) {
      cfgErr.textContent = 'Vui lòng chọn ngày dự kiến thi.';
      cfgErr.classList.remove('hidden');
      return;
    }
    if (isNaN(defaultExamDuration) || defaultExamDuration < 15 || defaultExamDuration > 180) {
      cfgErr.textContent = 'Thời lượng thi thử mặc định phải nằm trong khoảng 15 – 180 phút.';
      cfgErr.classList.remove('hidden');
      return;
    }

    var saved = await MV.api.updateSiteSettings({
      examTitle: examTitle,
      examTargetDate: examTargetDate,
      defaultExamDuration: defaultExamDuration,
      maintenanceBanner: maintenanceBanner,
      showMaintenanceBanner: showMaintenanceBanner,
      aiEnabled: aiEnabled,
      maintenanceMode: maintenanceMode,
      allowPublicRegistration: allowPublicRegistration,
    });
    state.siteSettings = saved;

    if (typeof MV.api.logActivity === 'function') {
      await MV.api.logActivity({
        actorId: currentUser ? currentUser.id : null,
        actorName: (currentUser && currentUser.name) || 'Quản trị viên A',
        actorRole: (currentUser && currentUser.role) || 'admin',
        action: 'UPDATE_SETTINGS',
        targetType: 'siteSettings',
        targetId: null,
        detail: 'Lưu cấu hình: thời lượng ' + defaultExamDuration + 'p, bảo trì=' + (maintenanceMode ? 'Bật' : 'Tắt') + ', đăng ký=' + (allowPublicRegistration ? 'Mở' : 'Khóa') + ', AI=' + (aiEnabled ? 'Bật' : 'Tắt'),
      });
      state.activityLogs = await MV.api.getActivityLogs();
    }

    ui.mountWorkspaceLayout('admin-dashboard', 'Bảng điều khiển Admin', 'Báo cáo tổng quan, cấu hình hệ thống & nhật ký hoạt động');
    ui.toast('Đã lưu cấu hình hệ thống!', 'success');
    render();
  });

  if (logsRoleSel) logsRoleSel.addEventListener('change', renderLogs);
  document.addEventListener('mathviz:themechange', function () {
    if (!contentEl.classList.contains('hidden')) renderCharts();
  });
  document.addEventListener('mathviz:qachange', load);
  load();
});
