/* ============================================================================
   MathViz THPT — Student Progress, Charts & AI-2 Roadmap (my-progress.html)
   KPI Số bài đã học + Dạng bài yếu + Admin/GV Student Selector + AI-2 (OPT-AI-02)
   ============================================================================ */
document.addEventListener('DOMContentLoaded', function () {
  var MV = window.MathViz;
  if (!MV.auth.enforcePageAccess('my-progress.html')) return;
  var ui = MV.ui;
  var user = MV.auth.getCurrentUser();
  ui.mountPublicLayout('my-progress');

  var root = document.getElementById('mp-root');
  var pageTitle = document.getElementById('mp-page-title');
  var headActions = document.getElementById('mp-head-actions');

  var isStaff = user && (user.role === 'admin' || user.role === 'teacher');
  var studentsList = [];
  var selectedStudentId = (user && user.role === 'student') ? user.id : null;

  var allAttempts = [];
  var allTopics = [];
  var allLessons = [];
  var completedMap = {};
  var studyPlans = [];

  var aiStatus = 'idle';
  var aiSugs = [];
  var aiMsg = '';
  var simFail = false;
  var editingSugId = null;
  var charts = [];

  var DANG_TOPIC_MAP = {
    tim_cuc_tri: 1,
    tiem_can: 1,
    don_dieu: 1,
    tich_phan_co_ban: 2,
    dien_tich_hinh_phang: 2,
    vector_oxyz: 3,
    khoang_cach_mat_phang: 3,
    the_tich_khoi: 3,
    xac_suat_dieu_kien: 4,
    bayes: 4,
    thong_ke_ghep_nhom: 5,
    phuong_trinh_mu_log: 6,
  };

  function destroyCharts() {
    charts.forEach(function (c) { try { c.destroy(); } catch (e) {} });
    charts = [];
  }

  function getTargetStudent() {
    if (!isStaff && user) return user;
    return studentsList.find(function (s) { return s.id === selectedStudentId; }) || studentsList[0] || user;
  }

  function getStudentAttempts() {
    var target = getTargetStudent();
    var sid = target ? target.id : 1;
    return allAttempts.filter(function (a) { return a.studentId === sid && a.status !== 'voided'; });
  }

  function aggregateByDang(attempts) {
    var map = {};
    attempts.forEach(function (att) {
      Object.keys(att.correctByDang || {}).forEach(function (k) {
        var v = att.correctByDang[k];
        if (!map[k]) map[k] = { key: k, label: v.label || k, correct: 0, total: 0 };
        map[k].correct += v.correct;
        map[k].total += v.total;
      });
    });
    return Object.values(map).map(function (item) {
      var pct = item.total > 0 ? Math.round((item.correct / item.total) * 100) : 0;
      return Object.assign({}, item, { pct: pct, topicId: DANG_TOPIC_MAP[item.key] || 1 });
    });
  }

  function renderCharts() {
    destroyCharts();
    var attempts = getStudentAttempts();
    if (!window.Chart || attempts.length === 0) return;
    var isDark = ui.getTheme() === 'dark';
    var tick = isDark ? '#94a3b8' : '#475569';
    var grid = isDark ? '#1e293b' : '#e2e8f0';

    var sorted = attempts.slice().sort(function (a, b) {
      return new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
    });

    var c1 = document.getElementById('mp-trend-chart');
    if (c1) {
      charts.push(new window.Chart(c1, {
        type: 'line',
        data: {
          labels: sorted.map(function (_, i) { return 'Lần ' + (i + 1); }),
          datasets: [{
            label: 'Điểm số',
            data: sorted.map(function (a) { return a.adjustedScore != null ? a.adjustedScore : a.score; }),
            borderColor: '#4F46E5',
            backgroundColor: 'rgba(79,70,229,0.18)',
            fill: true,
            tension: 0.34,
            borderWidth: 2.5,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { ticks: { color: tick }, grid: { color: grid } },
            y: { min: 0, max: 10, ticks: { color: tick }, grid: { color: grid } },
          },
        },
      }));
    }

    var entries = aggregateByDang(attempts);
    var c2 = document.getElementById('mp-dang-chart');
    if (c2 && entries.length > 0) {
      charts.push(new window.Chart(c2, {
        type: 'bar',
        data: {
          labels: entries.map(function (e) { return e.label; }),
          datasets: [{
            label: '% đúng',
            data: entries.map(function (e) { return e.pct; }),
            backgroundColor: entries.map(function (e) { return e.pct < 60 ? '#EF4444' : (e.pct < 80 ? '#F59E0B' : '#10B981'); }),
            borderRadius: 6,
          }],
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { min: 0, max: 100, ticks: { color: tick }, grid: { color: grid } },
            y: { ticks: { color: tick, autoSkip: false, font: { size: 11 } }, grid: { display: false } },
          },
        },
      }));
    }
  }

  function openManualPlanModal(targetStudentId) {
    var activeTopics = allTopics.filter(function (t) { return t.status !== 'archived'; });
    ui.openModal({
      title: 'Thêm mục lộ trình ôn tập thủ công',
      description: 'Tự chọn chuyên đề, mức độ ưu tiên và số bài luyện tập.',
      html:
        '<form id="mp-manual-form" class="flex-col gap-3" novalidate>' +
          '<div class="field">' +
            '<label for="mp-m-topic">Chuyên đề</label>' +
            '<select id="mp-m-topic" class="select">' +
              activeTopics.map(function (t) {
                return '<option value="' + t.id + '">Lớp ' + ui.escapeHtml(t.grade) + ' — ' + ui.escapeHtml(t.title) + '</option>';
              }).join('') +
            '</select>' +
          '</div>' +
          '<div class="field">' +
            '<label for="mp-m-title">Tiêu đề mục tiêu <span class="field-req">*</span></label>' +
            '<input id="mp-m-title" type="text" class="input" placeholder="Ví dụ: Ôn tập khoảng cách mặt phẳng Oxyz" required>' +
          '</div>' +
          '<div class="grid-2">' +
            '<div class="field">' +
              '<label for="mp-m-prio">Độ ưu tiên</label>' +
              '<select id="mp-m-prio" class="select">' +
                '<option value="cao">Cao (Cần ôn ngay)</option>' +
                '<option value="trung_binh" selected>Trung bình</option>' +
                '<option value="on_tap">Ôn tập củng cố</option>' +
              '</select>' +
            '</div>' +
            '<div class="field">' +
              '<label for="mp-m-ex">Số bài tập mục tiêu</label>' +
              '<input id="mp-m-ex" type="number" class="input" min="1" max="50" value="10">' +
            '</div>' +
          '</div>' +
          '<div class="field">' +
            '<label for="mp-m-reason">Lý do / Ghi chú</label>' +
            '<textarea id="mp-m-reason" class="textarea" placeholder="Luyện chắc dạng bài thường gặp trong đề 2025…"></textarea>' +
          '</div>' +
          '<div class="flex justify-end gap-2 mt-2">' +
            '<button type="button" class="btn btn-outline btn-sm" data-close-modal>Hủy</button>' +
            '<button type="submit" class="btn btn-primary btn-sm"><i data-lucide="plus"></i> Lưu vào lộ trình</button>' +
          '</div>' +
        '</form>',
      onMount: function (body) {
        body.querySelector('#mp-manual-form').addEventListener('submit', async function (e) {
          e.preventDefault();
          var topicId = Number(body.querySelector('#mp-m-topic').value) || 1;
          var title = body.querySelector('#mp-m-title').value.trim();
          var priority = body.querySelector('#mp-m-prio').value;
          var exCount = Math.max(1, Number(body.querySelector('#mp-m-ex').value) || 10);
          var reason = body.querySelector('#mp-m-reason').value.trim() || 'Tự lên kế hoạch ôn tập thủ công.';
          if (title.length < 3) {
            ui.toast('Vui lòng nhập tiêu đề mục tiêu ít nhất 3 ký tự.', 'warning');
            return;
          }
          var created = await MV.api.addStudyPlan({
            studentId: targetStudentId,
            topicId: topicId,
            dangBai: 'tu_chon',
            title: title,
            reason: reason,
            priority: priority,
            recommendedExercises: exCount,
            status: 'accepted',
            source: 'manual',
          });
          studyPlans.unshift(created);
          ui.closeModal();
          ui.toast('Đã thêm mục lộ trình thủ công!', 'success');
          render();
        });
      },
    });
  }

  function updateHeader(targetStudent) {
    if (pageTitle) {
      pageTitle.textContent = 'Tiến độ của ' + (targetStudent ? targetStudent.name : 'Học sinh');
    }
    if (!headActions) return;
    var selectorHtml = isStaff && studentsList.length > 0
      ? '<div class="flex items-center gap-2">' +
          '<label for="mp-student-select" class="text-muted" style="font-size:0.78rem;font-weight:700;white-space:nowrap">Chọn học sinh:</label>' +
          '<select id="mp-student-select" class="select" style="width:auto;min-width:210px;height:36px">' +
            studentsList.map(function (s) {
              return '<option value="' + s.id + '" ' + (targetStudent && s.id === targetStudent.id ? 'selected' : '') + '>' +
                ui.escapeHtml(s.name) + ' (' + ui.escapeHtml(s.className || '12A') + ')' +
              '</option>';
            }).join('') +
          '</select>' +
        '</div>'
      : '';

    headActions.innerHTML =
      selectorHtml +
      '<a href="mock-exam.html" class="btn btn-primary btn-sm">Làm thêm đề thi thử</a>';

    var sel = headActions.querySelector('#mp-student-select');
    if (sel) {
      sel.addEventListener('change', function () {
        selectedStudentId = Number(sel.value);
        aiStatus = 'idle';
        aiSugs = [];
        editingSugId = null;
        render();
      });
    }
  }

  function render() {
    var targetStudent = getTargetStudent();
    var sid = targetStudent ? targetStudent.id : 1;
    updateHeader(targetStudent);

    var attempts = getStudentAttempts();
    var plans = studyPlans.filter(function (p) { return p.studentId === sid; });
    var pubLessons = allLessons.filter(function (l) { return l.status === 'published'; });
    var studentCompleted = completedMap[sid] || [];
    var learnedCount = studentCompleted.filter(function (lid) {
      return pubLessons.some(function (l) { return l.id === lid; });
    }).length;

    var avg = attempts.length
      ? attempts.reduce(function (s, a) { return s + (a.adjustedScore != null ? a.adjustedScore : a.score); }, 0) / attempts.length
      : 0;

    var dangStats = aggregateByDang(attempts).sort(function (a, b) { return a.pct - b.pct; });
    var weakDangs = dangStats.filter(function (d) { return d.pct < 70; });

    var weakBlockHtml =
      '<section class="surface-card mb-6" style="padding:22px" aria-labelledby="mp-weak-heading">' +
        '<div class="flex flex-wrap items-center justify-between gap-2 mb-4">' +
          '<div>' +
            '<h2 id="mp-weak-heading" style="font-size:1.02rem;font-weight:800">Dạng bài còn yếu cần ôn tập</h2>' +
            '<p class="text-muted" style="font-size:0.78rem">Tự động tổng hợp trực tiếp từ kết quả các bài thi đã nộp (ngưỡng cảnh báo &lt; 70%).</p>' +
          '</div>' +
          '<a href="quiz-taking.html" class="btn btn-outline btn-sm"><i data-lucide="target"></i> Luyện theo chuyên đề</a>' +
        '</div>' +
        (dangStats.length === 0
          ? '<div class="callout callout-info"><span>Chưa có dữ liệu phân tích dạng bài. Hoàn thành ít nhất 1 đề luyện hoặc đề thi thử để xem thống kê điểm yếu.</span></div>'
          : (weakDangs.length === 0
              ? '<div class="callout callout-success"><span>Tuyệt vời! Tất cả ' + dangStats.length + ' dạng bài đã làm đều đạt từ 70% trở lên. Tiếp tục duy trì phong độ!</span></div>'
              : '<div class="grid-3">' + weakDangs.map(function (d) {
                  var isCritical = d.pct < 55;
                  return '<article class="surface-card" style="padding:14px;background:var(--surface-muted);border-color:' + (isCritical ? 'var(--danger-border)' : 'var(--warning-border)') + '">' +
                    '<div class="flex justify-between items-center gap-2">' +
                      '<span class="badge ' + (isCritical ? 'badge-rose' : 'badge-amber') + '">' + d.pct + '% đúng</span>' +
                      '<span class="font-mono text-muted" style="font-size:0.74rem">' + d.correct + '/' + d.total + ' câu</span>' +
                    '</div>' +
                    '<h3 class="mt-2" style="font-size:0.9rem;font-weight:700">' + ui.escapeHtml(d.label) + '</h3>' +
                    '<div class="flex gap-2 mt-3">' +
                      '<a href="lesson-view.html?topic=' + d.topicId + '" class="btn btn-primary btn-sm flex-1"><i data-lucide="book-open"></i> Ôn lý thuyết</a>' +
                      '<a href="quiz-taking.html" class="btn btn-outline btn-sm">Luyện đề</a>' +
                    '</div>' +
                  '</article>';
                }).join('') + '</div>')) +
      '</section>';

    var aiEnabled = (MV.ai && typeof MV.ai.isEnabled === 'function') ? MV.ai.isEnabled() : true;
    var aiBody = '';
    if (!aiEnabled || aiStatus === 'disabled') {
      aiBody =
        '<div class="callout callout-warning mt-4" style="flex-direction:column;gap:10px" role="status">' +
          '<strong>Tính năng AI-2 hiện đang tạm tắt bởi Quản trị viên</strong>' +
          '<span>Bạn có thể tự tạo lộ trình ôn tập thủ công hoặc chọn chuyên đề trực tiếp.</span>' +
          '<div class="flex flex-wrap gap-2">' +
            '<button type="button" class="btn btn-primary btn-sm" id="ai2-disabled-manual"><i data-lucide="plus"></i> Tạo lộ trình thủ công</button>' +
            '<a href="topics.html" class="btn btn-outline btn-sm">Chọn chuyên đề</a>' +
          '</div>' +
        '</div>';
    } else if (aiStatus === 'error' || aiStatus === 'uncertain') {
      aiBody =
        '<div class="callout callout-warning mt-4" style="flex-direction:column;gap:10px" role="alert">' +
          '<strong>' + ui.escapeHtml(aiMsg) + '</strong>' +
          '<div class="flex flex-wrap gap-2">' +
            '<button type="button" class="btn btn-outline btn-sm" id="ai2-err-edit"><i data-lucide="edit-3"></i> Chỉnh sửa</button>' +
            '<button type="button" class="btn btn-primary btn-sm" id="ai2-retry"><i data-lucide="refresh-cw"></i> Thử lại</button>' +
            '<button type="button" class="btn btn-ghost btn-sm" id="ai2-err-dismiss"><i data-lucide="x"></i> Bỏ qua</button>' +
            '<button type="button" class="btn btn-outline btn-sm" id="ai2-err-report"><i data-lucide="flag"></i> Báo cáo</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" id="ai2-err-manual"><i data-lucide="plus"></i> Dùng thủ công</button>' +
          '</div>' +
        '</div>';
    } else if (aiStatus === 'ok' && aiSugs.length) {
      aiBody = '<div class="grid-2 mt-4">' + aiSugs.map(function (s) {
        var bCls = s.priority === 'cao' ? 'badge-rose' : (s.priority === 'trung_binh' ? 'badge-amber' : 'badge-emerald');
        var isEditing = editingSugId === s.id;
        return '<div class="surface-card" style="padding:16px;border-color:rgba(79,70,229,0.35)">' +
          '<div class="flex justify-between gap-2"><span class="badge ' + bCls + '">Ưu tiên ' + (s.priority === 'cao' ? 'Cao' : s.priority === 'trung_binh' ? 'Trung bình' : 'Ôn tập') + '</span><strong class="font-mono tabular-nums" style="font-size:0.78rem">' + s.accuracyPercent + '% đúng</strong></div>' +
          (isEditing
            ? '<div class="flex-col gap-2 mt-3">' +
                '<div class="field"><label for="ai2-ed-title-' + s.id + '">Tiêu đề</label><input id="ai2-ed-title-' + s.id + '" class="input" value="' + ui.escapeHtml(s.title) + '"></div>' +
                '<div class="grid-2">' +
                  '<div class="field"><label for="ai2-ed-prio-' + s.id + '">Ưu tiên</label><select id="ai2-ed-prio-' + s.id + '" class="select">' +
                    '<option value="cao" ' + (s.priority === 'cao' ? 'selected' : '') + '>Cao</option>' +
                    '<option value="trung_binh" ' + (s.priority === 'trung_binh' ? 'selected' : '') + '>Trung bình</option>' +
                    '<option value="on_tap" ' + (s.priority === 'on_tap' ? 'selected' : '') + '>Ôn tập</option>' +
                  '</select></div>' +
                  '<div class="field"><label for="ai2-ed-ex-' + s.id + '">Số bài</label><input id="ai2-ed-ex-' + s.id + '" type="number" class="input" min="1" max="50" value="' + (s.recommendedExercises || 10) + '"></div>' +
                '</div>' +
                '<div class="field"><label for="ai2-ed-reason-' + s.id + '">Lý do / Ghi chú</label><textarea id="ai2-ed-reason-' + s.id + '" class="textarea" style="min-height:66px">' + ui.escapeHtml(s.reason) + '</textarea></div>' +
                '<div class="flex gap-2 mt-1">' +
                  '<button type="button" class="btn btn-success btn-sm" data-ai2-save-edit="' + s.id + '"><i data-lucide="save"></i> Lưu bản sửa</button>' +
                  '<button type="button" class="btn btn-ghost btn-sm" data-ai2-cancel-edit>Hủy</button>' +
                '</div>' +
              '</div>'
            : '<h3 class="mt-2" style="font-size:0.9rem;font-weight:700">' + ui.escapeHtml(s.title) + '</h3>' +
              '<p class="text-muted mt-1" style="font-size:0.78rem">' + ui.escapeHtml(s.reason) + ' (' + (s.recommendedExercises || 10) + ' bài gợi ý)</p>' +
              '<div class="flex flex-wrap gap-2 mt-3">' +
                '<button type="button" class="btn btn-success btn-sm" data-ai2-acc="' + s.id + '"><i data-lucide="check"></i> Chấp nhận &amp; Lưu</button>' +
                '<button type="button" class="btn btn-outline btn-sm" data-ai2-edit="' + s.id + '"><i data-lucide="edit-3"></i> Chỉnh sửa</button>' +
                '<button type="button" class="btn btn-ghost btn-sm" data-ai2-skip="' + s.id + '"><i data-lucide="x"></i> Bỏ qua</button>' +
              '</div>') +
        '</div>';
      }).join('') + '</div>';
    }

    root.innerHTML =
      '<div class="mb-6" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:16px">' +
        '<div class="surface-card" style="padding:20px"><p class="text-muted" style="font-size:0.76rem;font-weight:600">Số bài đã học</p><p class="text-success tabular-nums" style="font-size:1.85rem;font-weight:800;margin-top:4px">' + learnedCount + '<span class="text-muted" style="font-size:0.95rem;font-weight:600"> / ' + pubLessons.length + '</span></p></div>' +
        '<div class="surface-card" style="padding:20px"><p class="text-muted" style="font-size:0.76rem;font-weight:600">Số bài đã nộp</p><p class="tabular-nums" style="font-size:1.85rem;font-weight:800;margin-top:4px">' + attempts.length + '</p></div>' +
        '<div class="surface-card" style="padding:20px"><p class="text-muted" style="font-size:0.76rem;font-weight:600">Điểm trung bình</p><p class="text-primary tabular-nums" style="font-size:1.85rem;font-weight:800;margin-top:4px">' + ui.formatScoreVN(avg) + '</p></div>' +
        '<div class="surface-card" style="padding:20px"><p class="text-muted" style="font-size:0.76rem;font-weight:600">Điểm mục tiêu</p><p class="text-success tabular-nums" style="font-size:1.85rem;font-weight:800;margin-top:4px">' + ui.formatScoreVN((targetStudent && targetStudent.targetScore) || 9.0) + '</p></div>' +
        '<div class="surface-card flex items-center justify-between" style="padding:20px"><div><p class="text-muted" style="font-size:0.76rem;font-weight:600">Chuỗi học liên tiếp</p><p class="text-warning tabular-nums" style="font-size:1.85rem;font-weight:800;margin-top:4px">' + ((targetStudent && targetStudent.streakDays) || 0) + ' ngày</p></div><i data-lucide="flame" style="width:32px;height:32px;color:var(--warning)"></i></div>' +
      '</div>' +

      weakBlockHtml +

      (attempts.length > 0
        ? '<div class="grid-2 mb-6">' +
            '<div class="surface-card" style="padding:20px"><h2 style="font-size:0.92rem;font-weight:700;margin-bottom:14px">Xu hướng điểm số (theo thời gian)</h2><div class="chart-box"><canvas id="mp-trend-chart"></canvas></div></div>' +
            '<div class="surface-card" style="padding:20px"><h2 style="font-size:0.92rem;font-weight:700;margin-bottom:14px">Tỉ lệ đúng theo dạng bài (%)</h2><div class="chart-box"><canvas id="mp-dang-chart"></canvas></div></div>' +
          '</div>'
        : '') +

      '<section class="surface-card mb-6" style="padding:24px">' +
        '<div class="flex flex-wrap items-center justify-between gap-3" style="padding-bottom:14px;border-bottom:1px solid var(--border)">' +
          '<div class="flex items-center gap-3">' +
            '<div class="topic-icon-box icon-violet"><i data-lucide="sparkles"></i></div>' +
            '<div><h2 style="font-size:1.02rem;font-weight:800">AI-2: Gợi ý lộ trình ôn thi cá nhân</h2><p class="text-muted" style="font-size:0.76rem">Phân tích điểm yếu → Đề xuất kế hoạch → Chấp nhận / Chỉnh sửa / Bỏ qua</p></div>' +
          '</div>' +
          '<div class="flex flex-wrap items-center gap-2">' +
            '<label for="ai2-simfail" class="flex items-center gap-2 text-muted" style="font-size:0.76rem;cursor:pointer"><input type="checkbox" id="ai2-simfail" ' + (simFail ? 'checked' : '') + '> Mô phỏng lỗi AI</label>' +
            '<button type="button" class="btn btn-outline btn-sm" id="mp-manual-plan-btn"><i data-lucide="plus"></i> Thêm thủ công</button>' +
            '<button type="button" class="btn btn-gradient btn-sm" id="ai2-run" ' + (aiStatus === 'processing' || !aiEnabled ? 'disabled' : '') + '><i data-lucide="sparkles"></i> ' + (aiStatus === 'processing' ? 'Đang phân tích…' : 'Phân tích điểm yếu') + '</button>' +
          '</div>' +
        '</div>' +
        aiBody +
        '<div class="mt-6">' +
          '<h3 class="text-muted mb-3" style="font-size:0.72rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em">Kế hoạch ôn tập đã lưu (' + plans.length + ')</h3>' +
          (plans.length === 0
            ? ui.renderEmptyState('Chưa có mục lộ trình nào', 'Nhấn "Phân tích điểm yếu" hoặc "Thêm thủ công" để xây dựng kế hoạch ôn tập.')
            : '<div class="flex-col gap-2">' + plans.map(function (p) {
                return '<div class="surface-card flex flex-wrap items-center justify-between gap-3" style="padding:14px;background:var(--surface-muted)">' +
                  '<div class="flex-1">' +
                    '<div class="flex items-center gap-2 flex-wrap"><strong style="' + (p.status === 'completed' ? 'text-decoration:line-through;color:var(--text-muted)' : '') + ';font-size:0.88rem">' + ui.escapeHtml(p.title) + '</strong><span class="badge ' + (p.source === 'ai' ? 'badge-violet' : '') + '">' + (p.source === 'ai' ? 'AI' : 'Thủ công') + '</span></div>' +
                    '<p class="text-muted mt-1" style="font-size:0.76rem">' + ui.escapeHtml(p.reason) + '</p>' +
                  '</div>' +
                  '<div class="flex gap-2">' +
                    '<button type="button" class="btn ' + (p.status === 'completed' ? 'btn-outline' : 'btn-success') + ' btn-sm" data-plan-toggle="' + p.id + '">' + (p.status === 'completed' ? 'Mở lại' : 'Hoàn thành') + '</button>' +
                    '<button type="button" class="btn btn-ghost btn-icon" data-plan-del="' + p.id + '" aria-label="Xóa mục lộ trình"><i data-lucide="trash-2" style="color:var(--danger)"></i></button>' +
                  '</div>' +
                '</div>';
              }).join('') + '</div>') +
        '</div>' +
      '</section>' +

      '<section class="surface-card" style="padding:24px">' +
        '<h2 class="mb-4" style="font-size:1.02rem;font-weight:800">Lịch sử làm bài &amp; Phản hồi giáo viên</h2>' +
        (attempts.length === 0
          ? ui.renderEmptyState('Chưa có bài làm nào', 'Hãy vào phòng thi thử để hoàn thành bài kiểm tra đầu tiên.')
          : '<div class="table-wrap"><table class="data-table"><thead><tr><th>Đề thi</th><th>Ngày nộp</th><th>Điểm</th><th>Trạng thái</th><th>Nhận xét giáo viên</th></tr></thead><tbody>' +
            attempts.map(function (a) {
              return '<tr>' +
                '<td><strong>' + ui.escapeHtml(a.examTitle) + '</strong></td>' +
                '<td class="text-muted tabular-nums" style="font-size:0.78rem">' + ui.formatDateTimeVN(a.submittedAt) + '</td>' +
                '<td class="font-mono text-primary tabular-nums" style="font-weight:800">' + ui.formatScoreVN(a.adjustedScore != null ? a.adjustedScore : a.score) + ' / 10</td>' +
                '<td><span class="badge ' + (a.status === 'graded' ? 'badge-emerald' : 'badge-indigo') + '">' + (a.status === 'graded' ? 'Đã phản hồi' : 'Tự động chấm') + '</span></td>' +
                '<td class="text-muted" style="font-size:0.78rem">' + (a.teacherFeedback ? '<strong>' + ui.escapeHtml(a.gradedBy || 'Giáo viên') + ':</strong> ' + ui.escapeHtml(a.teacherFeedback) : '—') + '</td>' +
              '</tr>';
            }).join('') +
            '</tbody></table></div>') +
      '</section>';

    var sfEl = root.querySelector('#ai2-simfail');
    if (sfEl) sfEl.addEventListener('change', function (e) { simFail = e.target.checked; });

    async function runAI() {
      if (MV.ai && typeof MV.ai.isEnabled === 'function' && !MV.ai.isEnabled()) {
        aiStatus = 'disabled';
        render();
        return;
      }
      aiStatus = 'processing';
      editingSugId = null;
      render();
      var r = await MV.ai.generateRoadmap(attempts, allTopics, { simulateFailure: simFail });
      if (r.status === 'ok') {
        aiStatus = 'ok';
        aiSugs = r.suggestions;
      } else {
        aiStatus = r.status;
        aiMsg = r.message;
      }
      render();
    }

    var runBtn = root.querySelector('#ai2-run');
    if (runBtn) runBtn.addEventListener('click', runAI);

    var manualBtn = root.querySelector('#mp-manual-plan-btn');
    if (manualBtn) manualBtn.addEventListener('click', function () { openManualPlanModal(sid); });

    var disManual = root.querySelector('#ai2-disabled-manual');
    if (disManual) disManual.addEventListener('click', function () { openManualPlanModal(sid); });

    var errEdit = root.querySelector('#ai2-err-edit');
    if (errEdit) errEdit.addEventListener('click', function () { openManualPlanModal(sid); });
    var retryAI = root.querySelector('#ai2-retry');
    if (retryAI) retryAI.addEventListener('click', runAI);
    var errDismiss = root.querySelector('#ai2-err-dismiss');
    if (errDismiss) errDismiss.addEventListener('click', function () { aiStatus = 'idle'; aiSugs = []; render(); });
    var errReport = root.querySelector('#ai2-err-report');
    if (errReport) {
      errReport.addEventListener('click', async function () {
        if (MV.ai && typeof MV.ai.reportIssue === 'function') {
          await MV.ai.reportIssue('AI-2', 'Học sinh ID ' + sid + ': ' + aiMsg);
        }
        ui.toast('Đã ghi nhận báo cáo lỗi AI', 'info');
      });
    }
    var errManual = root.querySelector('#ai2-err-manual');
    if (errManual) errManual.addEventListener('click', function () { openManualPlanModal(sid); });

    root.querySelectorAll('[data-ai2-acc]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        var s = aiSugs.find(function (x) { return x.id === btn.dataset.ai2Acc; });
        if (!s) return;
        var created = await MV.api.addStudyPlan({
          studentId: sid, topicId: s.topicId, dangBai: s.dangBai,
          title: s.title, reason: s.reason, priority: s.priority,
          recommendedExercises: s.recommendedExercises, status: 'accepted', source: 'ai',
        });
        studyPlans.unshift(created);
        aiSugs = aiSugs.filter(function (x) { return x.id !== s.id; });
        ui.toast('Đã chấp nhận & lưu vào Lộ trình cá nhân!', 'success');
        render();
      });
    });

    root.querySelectorAll('[data-ai2-edit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        editingSugId = btn.dataset.ai2Edit;
        render();
      });
    });

    root.querySelectorAll('[data-ai2-cancel-edit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        editingSugId = null;
        render();
      });
    });

    root.querySelectorAll('[data-ai2-save-edit]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        var id = btn.dataset.ai2SaveEdit;
        var s = aiSugs.find(function (x) { return x.id === id; });
        if (!s) return;
        var nTitle = (root.querySelector('#ai2-ed-title-' + id).value || '').trim() || s.title;
        var nPrio = root.querySelector('#ai2-ed-prio-' + id).value || s.priority;
        var nEx = Math.max(1, Number(root.querySelector('#ai2-ed-ex-' + id).value) || 10);
        var nReason = (root.querySelector('#ai2-ed-reason-' + id).value || '').trim() || s.reason;
        var created = await MV.api.addStudyPlan({
          studentId: sid,
          topicId: s.topicId,
          dangBai: s.dangBai,
          title: nTitle,
          reason: nReason,
          priority: nPrio,
          recommendedExercises: nEx,
          status: 'accepted',
          source: 'ai',
        });
        studyPlans.unshift(created);
        aiSugs = aiSugs.filter(function (x) { return x.id !== id; });
        editingSugId = null;
        ui.toast('Đã chỉnh sửa và lưu vào Lộ trình cá nhân!', 'success');
        render();
      });
    });

    root.querySelectorAll('[data-ai2-skip]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        aiSugs = aiSugs.filter(function (x) { return x.id !== btn.dataset.ai2Skip; });
        render();
      });
    });

    root.querySelectorAll('[data-plan-toggle]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        var id = Number(btn.dataset.planToggle);
        var cur = studyPlans.find(function (x) { return x.id === id; });
        if (cur) {
          var nextStatus = cur.status === 'completed' ? 'accepted' : 'completed';
          await MV.api.updateStudyPlan(id, { status: nextStatus });
          cur.status = nextStatus;
          render();
        }
      });
    });

    root.querySelectorAll('[data-plan-del]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        var id = Number(btn.dataset.planDel);
        await MV.api.deleteStudyPlan(id);
        studyPlans = studyPlans.filter(function (p) { return p.id !== id; });
        render();
      });
    });

    renderCharts();
    ui.refreshIcons();
  }

  async function load() {
    if (pageTitle) pageTitle.textContent = 'Đang tải tiến độ…';
    root.innerHTML = ui.renderLoadingSkeleton(4);
    try {
      var res = await Promise.all([
        MV.api.getAttempts(),
        MV.api.getTopics(),
        MV.api.getLessons(),
        MV.api.getCompletedLessonIds(),
        MV.api.getStudyPlans(),
        isStaff ? MV.api.getUsers() : Promise.resolve([]),
      ]);
      allAttempts = res[0] || [];
      allTopics = res[1] || [];
      allLessons = res[2] || [];
      completedMap = res[3] || {};
      studyPlans = res[4] || [];
      if (isStaff) {
        studentsList = (res[5] || []).filter(function (u) { return u.role === 'student' && u.status === 'active'; });
        if (!selectedStudentId && studentsList[0]) selectedStudentId = studentsList[0].id;
      } else if (user) {
        selectedStudentId = user.id;
      }
      render();
    } catch (err) {
      if (pageTitle) pageTitle.textContent = 'Tiến độ học tập cá nhân';
      root.innerHTML = ui.renderErrorState(err.message, 'mp-retry');
      var r = document.getElementById('mp-retry');
      if (r) r.addEventListener('click', load);
      ui.refreshIcons();
    }
  }

  document.addEventListener('mathviz:themechange', renderCharts);
  document.addEventListener('mathviz:qachange', load);
  load();
});
