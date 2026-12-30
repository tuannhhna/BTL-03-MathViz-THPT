/* ============================================================================
   MathViz THPT — Topics Page (topics.html)
   Async MV.api + Synced Lesson Progress
   ============================================================================ */
document.addEventListener('DOMContentLoaded', function () {
  var MV = window.MathViz;
  var ui = MV.ui;
  ui.mountPublicLayout('topics');

  var listHost = document.getElementById('topics-host');
  var searchInp = document.getElementById('topics-search');
  var gradeSel = document.getElementById('topics-grade');
  var catSel = document.getElementById('topics-cat');

  var topics = [];
  var lessons = [];
  var enrolledMap = {};
  var completedMap = {};

  if (ui.getQueryParam('grade') && gradeSel) gradeSel.value = ui.getQueryParam('grade');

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

    ui.initSpotlightCards(listHost);
    ui.refreshIcons();
  }

  async function load() {
    listHost.innerHTML = ui.renderLoadingSkeleton(6);
    try {
      var res = await Promise.all([
        MV.api.getTopics(),
        MV.api.getLessons(),
        MV.api.getEnrolledTopicIds(),
        MV.api.getCompletedLessonIds(),
      ]);
      topics = res[0] || [];
      lessons = res[1] || [];
      enrolledMap = res[2] || {};
      completedMap = res[3] || {};
      render();
    } catch (err) {
      listHost.innerHTML = ui.renderErrorState(err.message, 'tp-retry');
      var r = document.getElementById('tp-retry');
      if (r) r.addEventListener('click', load);
      ui.refreshIcons();
    }
  }

  [searchInp, gradeSel, catSel].forEach(function (el) {
    if (el) el.addEventListener(el === searchInp ? 'input' : 'change', render);
  });
  document.addEventListener('mathviz:qachange', load);
  load();
});
