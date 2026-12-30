/* ============================================================================
   MathViz THPT — Topics Page (topics.html)
   Async MV.api + Synced Lesson Progress + Guest Lead Registration (CRUD R/C)
   ============================================================================ */
document.addEventListener('DOMContentLoaded', function () {
  var MV = window.MathViz;
  var ui = MV.ui;
  ui.mountPublicLayout('topics');

  var listHost = document.getElementById('topics-host');
  var leadsHost = document.getElementById('tp-leads-host');
  var searchInp = document.getElementById('topics-search');
  var gradeSel = document.getElementById('topics-grade');
  var catSel = document.getElementById('topics-cat');

  var topics = [];
  var lessons = [];
  var enrolledMap = {};
  var completedMap = {};
  var leads = [];

  if (ui.getQueryParam('grade') && gradeSel) gradeSel.value = ui.getQueryParam('grade');

  function renderLeads() {
    if (!leadsHost) return;
    if (!leads || leads.length === 0) {
      leadsHost.innerHTML = ui.renderEmptyState(
        'Chưa có lượt đăng ký quan tâm nào',
        'Nhấn "Đăng ký quan tâm chuyên đề" để nhận tài liệu và đề luyện miễn phí.'
      );
      ui.refreshIcons();
      return;
    }
    leadsHost.innerHTML = '<div class="grid-3">' + leads.slice(0, 6).map(function (ld) {
      return '<article class="surface-card" style="padding:14px;background:var(--surface-muted)">' +
        '<div class="flex items-center justify-between gap-2">' +
          '<strong style="font-size:0.86rem">' + ui.escapeHtml(ld.name) + '</strong>' +
          '<span class="badge badge-indigo">Lớp ' + ui.escapeHtml(ld.grade || '12') + '</span>' +
        '</div>' +
        '<p class="text-primary mt-1" style="font-size:0.78rem;font-weight:700">' + ui.escapeHtml(ld.topicTitle || 'Chuyên đề Toán THPT') + '</p>' +
        (ld.note ? '<p class="text-muted mt-1" style="font-size:0.76rem;line-height:1.45">' + ui.escapeHtml(ld.note) + '</p>' : '') +
        '<p class="text-muted mt-2" style="font-size:0.7rem">' + ui.formatDateTimeVN(ld.createdAt) + '</p>' +
      '</article>';
    }).join('') + '</div>';
    ui.refreshIcons();
  }

  function openLeadModal(preselectedTopicId) {
    var activeTopics = topics.filter(function (t) { return t.status !== 'archived'; });
    var user = MV.auth.getCurrentUser();
    ui.openModal({
      title: 'Đăng ký quan tâm chuyên đề',
      description: 'Nhận tài liệu ôn tập, công thức KaTeX và đề luyện thử theo chuyên đề bạn chọn.',
      html:
        '<form id="tp-lead-form" class="flex-col gap-3" novalidate>' +
          '<div id="tp-lead-status"></div>' +
          '<div class="grid-2">' +
            '<div class="field">' +
              '<label for="ld-name">Họ và tên <span class="field-req">*</span></label>' +
              '<input id="ld-name" type="text" class="input" placeholder="Ví dụ: Nguyễn Minh Quân" value="' + ui.escapeHtml(user ? user.name : '') + '" required>' +
            '</div>' +
            '<div class="field">' +
              '<label for="ld-email">Email liên hệ <span class="field-req">*</span></label>' +
              '<input id="ld-email" type="email" class="input" placeholder="email@example.com" value="' + ui.escapeHtml(user ? user.email : '') + '" required>' +
            '</div>' +
          '</div>' +
          '<div class="grid-2">' +
            '<div class="field">' +
              '<label for="ld-phone">Số điện thoại</label>' +
              '<input id="ld-phone" type="tel" class="input" placeholder="09xxxxxxxx (không bắt buộc)">' +
            '</div>' +
            '<div class="field">' +
              '<label for="ld-topic">Chuyên đề quan tâm <span class="field-req">*</span></label>' +
              '<select id="ld-topic" class="select" required>' +
                activeTopics.map(function (t) {
                  var sel = Number(preselectedTopicId) === t.id ? 'selected' : '';
                  return '<option value="' + t.id + '" ' + sel + '>Lớp ' + ui.escapeHtml(t.grade) + ' — ' + ui.escapeHtml(t.title) + '</option>';
                }).join('') +
              '</select>' +
            '</div>' +
          '</div>' +
          '<div class="field">' +
            '<label for="ld-note">Nhu cầu học tập / Ghi chú</label>' +
            '<textarea id="ld-note" class="textarea" placeholder="Ví dụ: Muốn nhận thêm bài tập vận dụng cao và video hướng dẫn…"></textarea>' +
          '</div>' +
          '<div class="flex justify-end gap-2 mt-2">' +
            '<button type="button" class="btn btn-outline btn-sm" data-close-modal>Đóng</button>' +
            '<button type="submit" class="btn btn-primary btn-sm" id="ld-submit-btn"><i data-lucide="send"></i> Gửi đăng ký</button>' +
          '</div>' +
        '</form>',
      onMount: function (body) {
        var form = body.querySelector('#tp-lead-form');
        var statusEl = body.querySelector('#tp-lead-status');
        form.addEventListener('submit', async function (e) {
          e.preventDefault();
          var name = body.querySelector('#ld-name').value.trim();
          var email = body.querySelector('#ld-email').value.trim();
          var phone = body.querySelector('#ld-phone').value.trim();
          var topicId = Number(body.querySelector('#ld-topic').value);
          var note = body.querySelector('#ld-note').value.trim();

          if (name.length < 2) {
            statusEl.innerHTML = '<div class="callout callout-warning">Vui lòng nhập họ và tên hợp lệ (ít nhất 2 ký tự).</div>';
            return;
          }
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            statusEl.innerHTML = '<div class="callout callout-warning">Email không đúng định dạng (ví dụ: ten@example.com).</div>';
            return;
          }
          if (phone && !/^(0|\+84)[0-9]{8,10}$/.test(phone.replace(/[\s.-]/g, ''))) {
            statusEl.innerHTML = '<div class="callout callout-warning">Số điện thoại chưa hợp lệ (9–11 chữ số, bắt đầu bằng 0 hoặc +84).</div>';
            return;
          }
          if (!topicId) {
            statusEl.innerHTML = '<div class="callout callout-warning">Vui lòng chọn chuyên đề quan tâm.</div>';
            return;
          }

          var tObj = activeTopics.find(function (t) { return t.id === topicId; });
          try {
            var created = await MV.api.createLead({
              name: name,
              email: email,
              phone: phone,
              topicId: topicId,
              topicTitle: tObj ? tObj.title : '',
              grade: tObj ? tObj.grade : '12',
              note: note,
            });
            if (typeof MV.api.logActivity === 'function') {
              await MV.api.logActivity({
                actorId: user ? user.id : null,
                actorName: name,
                actorRole: user ? user.role : 'guest',
                action: 'CREATE_LEAD',
                targetType: 'lead',
                targetId: created.id,
                detail: 'Đăng ký quan tâm chuyên đề: ' + (tObj ? tObj.title : topicId),
              });
            }
            leads.unshift(created);
            renderLeads();
            statusEl.innerHTML = '<div class="callout callout-success"><strong>Đăng ký thành công!</strong> Chúng tôi đã ghi nhận thông tin quan tâm chuyên đề của bạn.</div>';
            ui.toast('Đã đăng ký quan tâm chuyên đề thành công!', 'success');
            form.querySelector('#ld-note').value = '';
          } catch (err) {
            statusEl.innerHTML = '<div class="callout callout-warning">' + ui.escapeHtml(err.message) + '</div>';
          }
        });
      },
    });
  }

  function render() {
    var user = MV.auth.getCurrentUser();
    var enrolled = user ? (enrolledMap[user.id] || []) : [];
    var completedIds = user ? (completedMap[user.id] || []) : [];
    var q = (searchInp.value || '').trim().toLowerCase();
    var g = gradeSel.value;
    var c = catSel.value;

    var filtered = topics.filter(function (t) {
      if (t.status === 'archived') return false;
      if (g !== 'all' && t.grade !== g) return false;
      if (c !== 'all' && t.category !== c) return false;
      if (q && t.title.toLowerCase().indexOf(q) === -1 && t.description.toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    if (filtered.length === 0) {
      listHost.innerHTML = ui.renderEmptyState('Không tìm thấy chuyên đề phù hợp', 'Thử xóa bộ lọc hoặc đổi từ khóa khác.',
        '<button type="button" class="btn btn-outline btn-sm" id="tp-reset">Đặt lại bộ lọc</button>');
      var r = document.getElementById('tp-reset');
      if (r) r.addEventListener('click', function () { searchInp.value = ''; gradeSel.value = 'all'; catSel.value = 'all'; render(); });
      ui.refreshIcons();
      return;
    }

    listHost.innerHTML = '<div class="grid-3">' + filtered.map(function (t) {
      var isEn = enrolled.indexOf(t.id) >= 0;
      var pubLessons = lessons.filter(function (l) { return l.topicId === t.id && l.status === 'published'; });
      var lCount = pubLessons.length;
      var doneCount = pubLessons.filter(function (l) { return completedIds.indexOf(l.id) >= 0; }).length;
      var pct = (user && lCount > 0) ? Math.round((doneCount / lCount) * 100) : 0;
      var dBadge = t.difficulty === 'kho' ? 'badge-rose' : (t.difficulty === 'trung_binh' ? 'badge-amber' : 'badge-emerald');
      var progressText = user && lCount > 0
        ? (doneCount + '/' + lCount + ' bài đã học • ' + t.totalExercises + ' bài tập')
        : (lCount + ' bài giảng • ' + t.totalExercises + ' bài tập');

      return (
        '<article class="spotlight-card" data-tilt="false">' +
          '<div class="bento-card-inner">' +
            '<div class="flex flex-wrap justify-between gap-2">' +
              '<div class="flex gap-1.5"><span class="badge badge-indigo">Lớp ' + ui.escapeHtml(t.grade) + '</span><span class="badge">' + ui.escapeHtml(t.category) + '</span></div>' +
              '<span class="badge ' + dBadge + '">' + ui.getDifficultyLabel(t.difficulty) + '</span>' +
            '</div>' +
            '<h2 style="margin-top:14px;font-size:1.06rem;font-weight:800">' + ui.escapeHtml(t.title) + '</h2>' +
            '<p class="text-muted mt-2" style="font-size:0.84rem;line-height:1.58;flex:1">' + ui.renderMathInText(t.description) + '</p>' +
            '<div class="mt-4">' +
              '<div class="flex justify-between mb-2" style="font-size:0.74rem"><span class="text-muted">' + progressText + '</span><strong class="font-mono tabular-nums">' + pct + '%</strong></div>' +
              '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
            '</div>' +
            '<div class="flex gap-2 mt-5 flex-wrap" style="padding-top:14px;border-top:1px solid var(--border)">' +
              '<a href="lesson-view.html?topic=' + t.id + '" class="btn btn-primary btn-sm flex-1"><i data-lucide="book-open"></i> Vào học</a>' +
              '<button type="button" class="btn ' + (isEn ? 'btn-success' : 'btn-outline') + ' btn-sm" data-enroll="' + t.id + '">' +
                '<i data-lucide="' + (isEn ? 'check-circle-2' : 'plus') + '"></i> ' + (isEn ? 'Đã lưu' : 'Lưu lộ trình') +
              '</button>' +
              '<button type="button" class="btn btn-ghost btn-sm" data-lead-topic="' + t.id + '" aria-label="Đăng ký quan tâm ' + ui.escapeHtml(t.shortTitle) + '"><i data-lucide="mail-plus"></i> Quan tâm</button>' +
            '</div>' +
          '</div>' +
        '</article>'
      );
    }).join('') + '</div>';

    listHost.querySelectorAll('[data-enroll]').forEach(function (btn) {
      btn.addEventListener('click', async function () {
        var u = MV.auth.getCurrentUser();
        if (!u) {
          ui.toast('Vui lòng đăng nhập để lưu chuyên đề vào lộ trình.', 'info');
          return;
        }
        var tid = Number(btn.dataset.enroll);
        var next = await MV.api.toggleTopicEnrollment(u.id, tid);
        enrolledMap[u.id] = next;
        ui.toast(next.indexOf(tid) >= 0 ? 'Đã thêm chuyên đề vào lộ trình!' : 'Đã bỏ lưu chuyên đề.', 'success');
        render();
      });
    });

    listHost.querySelectorAll('[data-lead-topic]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openLeadModal(Number(btn.dataset.leadTopic));
      });
    });

    ui.initSpotlightCards(listHost);
    ui.refreshIcons();
  }

  async function load() {
    listHost.innerHTML = ui.renderLoadingSkeleton(6);
    if (leadsHost) leadsHost.innerHTML = ui.renderLoadingSkeleton(3);
    try {
      var res = await Promise.all([
        MV.api.getTopics(),
        MV.api.getLessons(),
        MV.api.getEnrolledTopicIds(),
        MV.api.getCompletedLessonIds(),
        MV.api.getLeads(),
      ]);
      topics = res[0] || [];
      lessons = res[1] || [];
      enrolledMap = res[2] || {};
      completedMap = res[3] || {};
      leads = res[4] || [];
      render();
      renderLeads();
    } catch (err) {
      listHost.innerHTML = ui.renderErrorState(err.message, 'tp-retry');
      if (leadsHost) leadsHost.innerHTML = ui.renderErrorState(err.message, 'tp-leads-retry');
      var r = document.getElementById('tp-retry');
      if (r) r.addEventListener('click', load);
      var rl = document.getElementById('tp-leads-retry');
      if (rl) rl.addEventListener('click', load);
      ui.refreshIcons();
    }
  }

  var openLeadBtn = document.getElementById('tp-open-lead-btn');
  var openLeadBtn2 = document.getElementById('tp-open-lead-btn-2');
  if (openLeadBtn) openLeadBtn.addEventListener('click', function () { openLeadModal(); });
  if (openLeadBtn2) openLeadBtn2.addEventListener('click', function () { openLeadModal(); });

  [searchInp, gradeSel, catSel].forEach(function (el) {
    if (el) el.addEventListener(el === searchInp ? 'input' : 'change', render);
  });
  document.addEventListener('mathviz:qachange', load);
  load();
});
