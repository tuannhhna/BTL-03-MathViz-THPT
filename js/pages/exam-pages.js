/* ============================================================================
   MathViz THPT — Shared Controller for quiz-taking.html & mock-exam.html
   Single-<h1> invariant + Topic/Difficulty filters on quiz-taking + Async MV.api
   ============================================================================ */
window.MathVizInitExamPage = function (mode) {
  document.addEventListener('DOMContentLoaded', function () {
    var MV = window.MathViz;
    var pageFile = mode === 'mock' ? 'mock-exam.html' : 'quiz-taking.html';
    if (!MV.auth.enforcePageAccess(pageFile)) return;
    var ui = MV.ui;
    var user = MV.auth.getCurrentUser();
    ui.mountPublicLayout(mode === 'mock' ? 'mock-exam' : 'quiz-taking');

    var root = document.getElementById('exam-page-root');
    var pageHead = document.getElementById('exam-page-head');
    var pageBadge = document.getElementById('exam-page-badge');
    var pageTitle = document.getElementById('exam-page-title');
    var pageSub = document.getElementById('exam-page-sub');
    var switchLink = document.getElementById('exam-switch-link');

    var exams = [];
    var topics = [];
    var allQuestions = [];
    var filterState = { search: '', topicId: 'all', difficulty: 'all' };

    function setHeaderForList() {
      if (pageHead) pageHead.style.marginBottom = '24px';
      if (pageBadge) pageBadge.textContent = mode === 'mock' ? 'Thi thử THPTQG 2025' : 'Làm đề luyện chuyên đề';
      if (pageTitle) pageTitle.textContent = mode === 'mock' ? 'Phòng thi thử tính điểm như thi thật' : 'Luyện tập trắc nghiệm đúng giờ';
      if (pageSub) {
        pageSub.classList.remove('hidden');
        pageSub.textContent = mode === 'mock'
          ? 'Cấu trúc 3 phần chuẩn mới: Trắc nghiệm 4 lựa chọn, Đúng/Sai 4 ý (0,1/0,25/0,5/1,0) và Trả lời ngắn.'
          : 'Chọn bộ đề luyện theo chuyên đề, có đồng hồ đếm ngược, giải thích từng câu và chế độ làm lại câu sai.';
      }
      if (switchLink) switchLink.classList.remove('hidden');
    }

    function setHeaderForExam(exam) {
      if (pageHead) pageHead.style.marginBottom = '16px';
      if (pageBadge) pageBadge.textContent = mode === 'mock' ? 'Đang thi thử' : 'Đang luyện tập';
      if (pageTitle) pageTitle.textContent = exam.title;
      if (pageSub) pageSub.classList.add('hidden');
      if (switchLink) switchLink.classList.add('hidden');
    }

    function startExam(exam, onlyIds) {
      setHeaderForExam(exam);
      var qIds = onlyIds || exam.questionIds || [];
      var questions = qIds.map(function (id) {
        return allQuestions.find(function (q) { return q.id === id; });
      }).filter(Boolean);

      MV.exam.mountRunner(root, {
        questions: questions,
        durationMinutes: onlyIds ? Math.max(5, onlyIds.length * 2) : exam.durationMinutes,
        isMini: false,
        onBack: function () { renderList(); },
        onRetryWrong: function (wrongIds) { startExam(exam, wrongIds); },
        onSaveAttempt: async function (summary) {
          if (user) {
            await MV.api.createAttempt({
              studentId: user.id,
              studentName: user.name,
              examId: exam.id,
              examTitle: exam.title,
              score: summary.score,
              maxScore: 10,
              durationUsedSeconds: summary.durationUsedSeconds,
              correctCount: summary.correctCount,
              totalQuestions: summary.totalQuestions,
              answers: summary.answers,
              correctByDang: summary.correctByDang,
              status: 'completed',
            });
            ui.toast('Đã nộp bài! Kết quả: ' + ui.formatScoreVN(summary.score) + ' / 10 điểm.', 'success');
          }
        },
      });
    }

    function renderCards() {
      var cardsHost = root.querySelector('#ex-cards-host');
      if (!cardsHost) return;
      var q = filterState.search.trim().toLowerCase();
      var tf = filterState.topicId;
      var df = filterState.difficulty;

      var filtered = exams.filter(function (e) {
        if (mode === 'quiz') {
          if (tf !== 'all' && Number(e.topicId) !== Number(tf)) return false;
          if (df !== 'all' && e.difficulty !== df) return false;
          if (q && e.title.toLowerCase().indexOf(q) === -1 && (e.description || '').toLowerCase().indexOf(q) === -1) return false;
        }
        return true;
      });

      if (filtered.length === 0) {
        cardsHost.innerHTML = ui.renderEmptyState(
          'Không tìm thấy đề phù hợp',
          'Thử thay đổi bộ lọc chuyên đề, độ khó hoặc từ khóa khác.',
          mode === 'quiz' ? '<button type="button" class="btn btn-outline btn-sm" id="ex-reset-filter">Đặt lại bộ lọc</button>' : ''
        );
        var rf = document.getElementById('ex-reset-filter');
        if (rf) {
          rf.addEventListener('click', function () {
            filterState = { search: '', topicId: 'all', difficulty: 'all' };
            renderList();
          });
        }
        ui.refreshIcons();
        return;
      }

      cardsHost.innerHTML = '<div class="grid-3">' + filtered.map(function (e) {
        var tObj = topics.find(function (t) { return t.id === e.topicId; });
        return '<article class="surface-card flex-col" style="padding:22px">' +
          '<div class="flex justify-between gap-2 flex-wrap">' +
            '<span class="badge ' + (mode === 'mock' ? 'badge-violet' : 'badge-indigo') + '">' + (mode === 'mock' ? 'Toàn đề 3 phần' : 'Đề luyện') + '</span>' +
            '<span class="badge ' + (e.difficulty === 'kho' ? 'badge-rose' : 'badge-emerald') + '">' + ui.getDifficultyLabel(e.difficulty) + '</span>' +
          '</div>' +
          '<h2 class="mt-4" style="font-size:1.05rem;font-weight:800">' + ui.escapeHtml(e.title) + '</h2>' +
          (tObj ? '<span class="text-primary mt-1" style="font-size:0.74rem;font-weight:600">' + ui.escapeHtml(tObj.shortTitle) + '</span>' : '') +
          '<p class="text-muted mt-2 flex-1" style="font-size:0.84rem;line-height:1.55">' + ui.escapeHtml(e.description) + '</p>' +
          '<div class="flex flex-wrap gap-3 mt-4 text-muted tabular-nums" style="font-size:0.76rem">' +
            '<span><i data-lucide="clock" style="width:13px;height:13px;vertical-align:-2px"></i> ' + e.durationMinutes + ' phút</span>' +
            '<span><i data-lucide="file-text" style="width:13px;height:13px;vertical-align:-2px"></i> ' + (e.questionIds || []).length + ' câu</span>' +
            '<span>' + (e.attemptCount || 0) + ' lượt thi</span>' +
          '</div>' +
          '<button type="button" class="btn btn-primary mt-5 w-full" data-start-exam="' + e.id + '">Bắt đầu làm bài</button>' +
        '</article>';
      }).join('') + '</div>';

      cardsHost.querySelectorAll('[data-start-exam]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var target = exams.find(function (x) { return x.id === Number(btn.dataset.startExam); });
          if (target) startExam(target);
        });
      });
      ui.refreshIcons();
    }

    function renderList() {
      setHeaderForList();
      if (exams.length === 0) {
        root.innerHTML = ui.renderEmptyState('Chưa có đề nào được xuất bản', 'Giáo viên sẽ sớm cập nhật bộ đề mới.');
        ui.refreshIcons();
        return;
      }

      var filterHtml = mode === 'quiz'
        ? '<div class="surface-card filter-bar">' +
            '<div class="input-icon-wrap">' +
              '<i data-lucide="search"></i>' +
              '<input type="search" id="ex-search" class="input" placeholder="Tìm đề luyện (hàm số, tích phân, Oxyz…)" value="' + ui.escapeHtml(filterState.search) + '" aria-label="Tìm đề luyện">' +
            '</div>' +
            '<select id="ex-topic" class="select" aria-label="Lọc theo chuyên đề">' +
              '<option value="all">Tất cả chuyên đề</option>' +
              topics.filter(function (t) { return t.status !== 'archived'; }).map(function (t) {
                return '<option value="' + t.id + '" ' + (String(filterState.topicId) === String(t.id) ? 'selected' : '') + '>' + ui.escapeHtml(t.shortTitle) + '</option>';
              }).join('') +
            '</select>' +
            '<select id="ex-diff" class="select" aria-label="Lọc theo độ khó">' +
              '<option value="all" ' + (filterState.difficulty === 'all' ? 'selected' : '') + '>Tất cả độ khó</option>' +
              '<option value="de" ' + (filterState.difficulty === 'de' ? 'selected' : '') + '>Nhận biết</option>' +
              '<option value="trung_binh" ' + (filterState.difficulty === 'trung_binh' ? 'selected' : '') + '>Thông hiểu - Vận dụng</option>' +
              '<option value="kho" ' + (filterState.difficulty === 'kho' ? 'selected' : '') + '>Vận dụng cao</option>' +
            '</select>' +
          '</div>'
        : '';

      root.innerHTML = filterHtml + '<div id="ex-cards-host"></div>';

      if (mode === 'quiz') {
        var sInp = root.querySelector('#ex-search');
        var tSel = root.querySelector('#ex-topic');
        var dSel = root.querySelector('#ex-diff');
        if (sInp) sInp.addEventListener('input', function () { filterState.search = sInp.value; renderCards(); });
        if (tSel) tSel.addEventListener('change', function () { filterState.topicId = tSel.value; renderCards(); });
        if (dSel) dSel.addEventListener('change', function () { filterState.difficulty = dSel.value; renderCards(); });
      }

      renderCards();
    }

    async function load() {
      setHeaderForList();
      root.innerHTML = ui.renderLoadingSkeleton(3);
      try {
        var res = await Promise.all([
          MV.api.getExams(),
          MV.api.getTopics(),
          MV.api.getQuestions(),
        ]);
        var allExams = res[0] || [];
        topics = res[1] || [];
        allQuestions = res[2] || [];
        exams = allExams.filter(function (e) { return e.status === 'published' && e.mode === mode; });
        var qExam = ui.getQueryParam('exam');
        if (qExam) {
          var found = exams.find(function (e) { return e.id === Number(qExam); });
          if (found) { startExam(found); return; }
        }
        renderList();
      } catch (err) {
        root.innerHTML = ui.renderErrorState(err.message, 'ex-retry');
        var r = document.getElementById('ex-retry');
        if (r) r.addEventListener('click', load);
        ui.refreshIcons();
      }
    }

    document.addEventListener('mathviz:qachange', load);
    load();
  });
};

(function () {
  var body = document.body;
  var mode = body && body.dataset && body.dataset.mvExam;
  if (mode && typeof window.MathVizInitExamPage === 'function') {
    window.MathVizInitExamPage(mode);
  }
})();
