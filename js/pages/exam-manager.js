/* ============================================================================
   MathViz THPT — Exam Builder & Student Submissions Grading (exam-manager.html)
   ============================================================================ */
document.addEventListener('DOMContentLoaded', function () {
  var MV = window.MathViz;
  if (!MV.auth.enforcePageAccess('exam-manager.html')) return;
  var ui = MV.ui;
  var user = MV.auth.getCurrentUser();
  ui.mountWorkspaceLayout('exam-manager', 'Quản lý đề & chấm bài', 'Tạo & sửa đề thi từ ngân hàng câu hỏi, chấm điểm & phản hồi học sinh');

  var root = document.getElementById('em-host');
  var tabExams = document.getElementById('em-tab-exams');
  var tabSubs = document.getElementById('em-tab-subs');
  var examFiltersBox = document.getElementById('em-exam-filters');
  var subFiltersBox = document.getElementById('em-sub-filters');

  var exSearch = document.getElementById('em-ex-search');
  var exTopic = document.getElementById('em-ex-topic');
  var exMode = document.getElementById('em-ex-mode');
  var exStatus = document.getElementById('em-ex-status');

  var subSearch = document.getElementById('em-sub-search');
  var subExam = document.getElementById('em-sub-exam');
  var subStatus = document.getElementById('em-sub-status');

  var tab = 'exams';
  var exams = [];
  var attempts = [];

  var db0 = MV.api.readDbSync();
  if (exTopic && Array.isArray(db0.topics)) {
    exTopic.innerHTML = '<option value="all">Tất cả chuyên đề</option><option value="general">Đề tổng hợp</option>' +
      db0.topics.map(function (t) { return '<option value="' + t.id + '">' + ui.escapeHtml(t.shortTitle) + '</option>'; }).join('');
  }

  async function safeLog(action, targetType, targetId, detail) {
    if (MV.api && typeof MV.api.logActivity === 'function') {
      try {
        await MV.api.logActivity({
          actorId: user ? user.id : null,
          actorName: (user && user.name) || 'Giáo viên A',
          actorRole: (user && user.role) || 'teacher',
          action: action,
          targetType: targetType,
          targetId: targetId,
          detail: detail,
        });
      } catch (e) {}
    }
  }

  async function notifyStudentsExamPublished(exam) {
    if (!exam || !MV.api || typeof MV.api.createNotification !== 'function') return;
    var modeLabel = exam.mode === 'mock' ? 'đề thi thử' : 'đề luyện tập';
    var qCount = Array.isArray(exam.questionIds) ? exam.questionIds.length : 0;
    var linkPage = exam.mode === 'mock' ? 'mock-exam.html' : 'quiz-taking.html';
    await MV.api.createNotification({
      userId: null,
      targetRole: 'student',
      title: 'Đã xuất bản ' + modeLabel + ': ' + exam.title,
      message: ((user && user.name) || 'Giáo viên') + ' vừa xuất bản đề gồm ' + qCount + ' câu (' + (exam.durationMinutes || 0) + ' phút). Hãy vào làm bài ngay.',
      type: 'info',
      read: false,
      link: linkPage + '?exam=' + exam.id,
    });
  }

  function openExamModal(editing) {
    var db = MV.api.readDbSync();
    var activeQs = db.questions.filter(function (q) { return q.status === 'active'; });
    var defaultDur = (db.siteSettings && Number(db.siteSettings.defaultExamDuration)) || 60;
    var ex = editing || {
      title: '',
      description: '',
      topicId: null,
      mode: 'mock',
      durationMinutes: defaultDur,
      difficulty: 'trung_binh',
      status: 'published',
      questionIds: activeQs.slice(0, 5).map(function (q) { return q.id; }),
    };

    var selectedIds = {};
    (ex.questionIds || []).forEach(function (id) { selectedIds[Number(id)] = true; });

    ui.openModal({
      title: editing ? 'Chỉnh sửa đề thi #' + editing.id : 'Tạo đề luyện / Đề thi thử mới',
      html:
        '<form id="em-form" class="flex-col gap-3" novalidate>' +
          '<div id="em-err" class="callout callout-danger hidden" role="alert"></div>' +
          '<div class="field"><label for="emf-title">Tên đề thi <span class="field-req">*</span></label><input id="emf-title" class="input" value="' + ui.escapeHtml(ex.title) + '" placeholder="Ví dụ: Đề luyện tổng hợp số 03…"></div>' +
          '<div class="field"><label for="emf-desc">Mô tả ngắn</label><textarea id="emf-desc" class="textarea" style="min-height:66px">' + ui.escapeHtml(ex.description) + '</textarea></div>' +
          '<div class="grid-2">' +
            '<div class="field"><label for="emf-topic">Chuyên đề</label><select id="emf-topic" class="select"><option value="">Đề tổng hợp (nhiều chuyên đề)</option>' +
              db.topics.map(function (t) { return '<option value="' + t.id + '" ' + (ex.topicId === t.id ? 'selected' : '') + '>' + ui.escapeHtml(t.shortTitle) + '</option>'; }).join('') +
            '</select></div>' +
            '<div class="field"><label for="emf-status">Trạng thái đề</label><select id="emf-status" class="select">' +
              '<option value="published" ' + (ex.status === 'published' ? 'selected' : '') + '>Đã xuất bản</option>' +
              '<option value="draft" ' + (ex.status === 'draft' ? 'selected' : '') + '>Bản nháp</option>' +
              '<option value="closed" ' + (ex.status === 'closed' ? 'selected' : '') + '>Đã đóng</option>' +
            '</select></div>' +
          '</div>' +
          '<div class="grid-3">' +
            '<div class="field"><label for="emf-mode">Chế độ</label><select id="emf-mode" class="select"><option value="mock" ' + (ex.mode === 'mock' ? 'selected' : '') + '>Thi thử</option><option value="quiz" ' + (ex.mode === 'quiz' ? 'selected' : '') + '>Đề luyện</option></select></div>' +
            '<div class="field"><label for="emf-dur">Thời gian (5–180 phút)</label><input id="emf-dur" type="number" class="input" value="' + ex.durationMinutes + '" min="5" max="180"></div>' +
            '<div class="field"><label for="emf-diff">Độ khó</label><select id="emf-diff" class="select"><option value="de" ' + (ex.difficulty === 'de' ? 'selected' : '') + '>Nhận biết</option><option value="trung_binh" ' + (ex.difficulty === 'trung_binh' ? 'selected' : '') + '>Thông hiểu</option><option value="kho" ' + (ex.difficulty === 'kho' ? 'selected' : '') + '>Vận dụng cao</option></select></div>' +
          '</div>' +

          '<div class="surface-card flex-col gap-2" style="padding:12px;background:var(--surface-muted)">' +
            '<div class="flex items-center justify-between gap-2 flex-wrap">' +
              '<span style="font-size:0.82rem;font-weight:700">Chọn câu hỏi từ Ngân hàng:</span>' +
              '<span class="badge badge-indigo" id="emf-q-count">Đã chọn 0 câu</span>' +
            '</div>' +
            '<div class="grid-3" style="gap:8px">' +
              '<input id="emf-q-search" type="search" class="input" style="height:34px;font-size:0.8rem" placeholder="Tìm dạng bài, nội dung…" aria-label="Tìm câu hỏi trong ngân hàng">' +
              '<select id="emf-q-topic" class="select" style="height:34px;font-size:0.8rem" aria-label="Lọc câu hỏi theo chuyên đề"><option value="all">Mọi chuyên đề</option>' +
                db.topics.map(function (t) { return '<option value="' + t.id + '">' + ui.escapeHtml(t.shortTitle) + '</option>'; }).join('') +
              '</select>' +
              '<select id="emf-q-diff" class="select" style="height:34px;font-size:0.8rem" aria-label="Lọc câu hỏi theo độ khó"><option value="all">Mọi độ khó</option><option value="de">Nhận biết</option><option value="trung_binh">Thông hiểu</option><option value="kho">Vận dụng cao</option></select>' +
            '</div>' +
            '<div id="emf-q-list" style="max-height:200px;overflow-y:auto;border:1px solid var(--border);border-radius:12px;padding:8px;background:var(--surface)"></div>' +
          '</div>' +

          '<div class="flex justify-end gap-2 mt-2"><button type="button" class="btn btn-outline" data-close-modal>Hủy</button><button type="submit" class="btn btn-primary">' + (editing ? 'Lưu thay đổi' : 'Lưu đề thi') + '</button></div>' +
        '</form>',
      onMount: function (body) {
        var panel = body.closest('.modal-panel');
        if (panel) panel.style.maxWidth = '780px';

        var qSearch = body.querySelector('#emf-q-search');
        var qTopic = body.querySelector('#emf-q-topic');
        var qDiff = body.querySelector('#emf-q-diff');
        var qListHost = body.querySelector('#emf-q-list');
        var qCountBadge = body.querySelector('#emf-q-count');

        function updateSelectedCount() {
          var cnt = Object.keys(selectedIds).filter(function (k) { return selectedIds[k]; }).length;
          qCountBadge.textContent = 'Đã chọn ' + cnt + ' câu';
        }

        function renderQuestionPicker() {
          var kw = (qSearch.value || '').trim().toLowerCase();
          var tf = qTopic.value;
          var df = qDiff.value;
          var filtered = activeQs.filter(function (q) {
            if (tf !== 'all' && q.topicId !== Number(tf)) return false;
            if (df !== 'all' && q.difficulty !== df) return false;
            if (kw && (q.dangBaiLabel || '').toLowerCase().indexOf(kw) === -1 && (q.content || '').toLowerCase().indexOf(kw) === -1) return false;
            return true;
          });

          if (filtered.length === 0) {
            qListHost.innerHTML = '<p class="text-muted text-center" style="font-size:0.78rem;padding:16px">Không có câu hỏi khớp bộ lọc.</p>';
            updateSelectedCount();
            return;
          }

          qListHost.innerHTML = filtered.map(function (q) {
            var checked = !!selectedIds[q.id];
            return '<label class="flex items-center gap-2" style="padding:6px 8px;font-size:0.78rem;cursor:pointer;border-bottom:1px solid var(--border)">' +
              '<input type="checkbox" data-q-pick="' + q.id + '" ' + (checked ? 'checked' : '') + '>' +
              '<span class="font-mono text-primary" style="font-weight:700">#' + q.id + '</span>' +
              '<span class="badge" style="font-size:0.66rem">' + ui.getDifficultyLabel(q.difficulty) + '</span>' +
              '<span class="truncate" style="flex:1">' + ui.escapeHtml(q.dangBaiLabel) + ' — ' + ui.escapeHtml(q.content.slice(0, 65)) + '</span></label>';
          }).join('');

          qListHost.querySelectorAll('[data-q-pick]').forEach(function (chk) {
            chk.addEventListener('change', function () {
              var id = Number(chk.dataset.qPick);
              if (chk.checked) selectedIds[id] = true;
              else delete selectedIds[id];
              updateSelectedCount();
            });
          });
          updateSelectedCount();
        }

        renderQuestionPicker();
        qSearch.addEventListener('input', renderQuestionPicker);
        qTopic.addEventListener('change', renderQuestionPicker);
        qDiff.addEventListener('change', renderQuestionPicker);

        body.querySelector('#em-form').addEventListener('submit', async function (e) {
          e.preventDefault();
          var errBox = body.querySelector('#em-err');
          errBox.classList.add('hidden');
          var title = body.querySelector('#emf-title').value.trim();
          var rawDur = body.querySelector('#emf-dur').value.trim();
          var dur = Number(rawDur);
          var ids = Object.keys(selectedIds).filter(function (k) { return selectedIds[k]; }).map(Number);

          if (title.length < 5) {
            errBox.textContent = 'Tên đề cần ít nhất 5 ký tự.';
            errBox.classList.remove('hidden');
            return;
          }
          if (rawDur === '' || isNaN(dur) || dur < 5 || dur > 180) {
            errBox.textContent = 'Thời gian làm bài phải từ 5 đến 180 phút.';
            errBox.classList.remove('hidden');
            return;
          }
          if (ids.length === 0) {
            errBox.textContent = 'Chọn ít nhất 1 câu hỏi.';
            errBox.classList.remove('hidden');
            return;
          }

          var rawTopic = body.querySelector('#emf-topic').value;
          var payload = {
            title: title,
            description: body.querySelector('#emf-desc').value.trim() || 'Đề tạo từ ngân hàng câu hỏi MathViz.',
            topicId: rawTopic ? Number(rawTopic) : null,
            mode: body.querySelector('#emf-mode').value,
            durationMinutes: Math.round(dur),
            difficulty: body.querySelector('#emf-diff').value,
            questionIds: ids,
            status: body.querySelector('#emf-status').value,
            createdBy: (editing && editing.createdBy) || (user && user.name) || 'Giáo viên A',
          };

          if (editing) {
            var wasPublished = editing.status === 'published';
            var updated = await MV.api.updateExam(editing.id, payload);
            await safeLog('UPDATE_EXAM', 'exam', editing.id, 'Cập nhật đề thi: ' + title);
            if (!wasPublished && payload.status === 'published') {
              await notifyStudentsExamPublished(updated || Object.assign({}, editing, payload));
              ui.toast('Đã xuất bản đề thi và gửi thông báo tới học sinh!', 'success');
            } else {
              ui.toast('Đã cập nhật đề thi!', 'success');
            }
          } else {
            var created = await MV.api.createExam(payload);
            await safeLog('CREATE_EXAM', 'exam', created.id, 'Tạo đề thi mới: ' + title);
            if (payload.status === 'published') {
              await notifyStudentsExamPublished(created);
              ui.toast('Đã tạo, xuất bản đề thi và gửi thông báo tới học sinh!', 'success');
            } else {
              ui.toast('Đã tạo đề thi mới!', 'success');
            }
          }
          ui.closeModal();
          load();
        });
      },
    });
  }

  function formatStudentAnswer(q, ans) {
    if (!ans) return '<span class="text-muted">Chưa trả lời</span>';
    if (q.format === 'trac_nghiem') {
      var idx = ans.selectedIndex;
      if (idx == null) return '<span class="text-muted">Chưa chọn</span>';
      var optText = (q.options && q.options[idx]) || '';
      var isRight = String(idx) === String(q.answer);
      return '<span class="badge ' + (isRight ? 'badge-emerald' : 'badge-rose') + '">Chọn ' + String.fromCharCode(65 + Number(idx)) + '</span> ' + ui.renderMathInText(optText);
    }
    if (q.format === 'dung_sai' && Array.isArray(q.trueFalseItems)) {
      var items = ans.items || {};
      return q.trueFalseItems.map(function (tf) {
        var val = items[tf.id];
        var lbl = val === true ? 'Đúng' : (val === false ? 'Sai' : '—');
        var ok = typeof val === 'boolean' && val === tf.isTrue;
        return '<span class="badge ' + (typeof val === 'boolean' ? (ok ? 'badge-emerald' : 'badge-rose') : '') + '" style="margin-right:4px">' + tf.id + ': ' + lbl + '</span>';
      }).join('');
    }
    return '<span class="font-mono">' + ui.escapeHtml(ans.text || '—') + '</span>';
  }

  function openGradeModal(att) {
    var db = MV.api.readDbSync();
    var examObj = exams.find(function (e) { return e.id === att.examId; }) || db.exams.find(function (e) { return e.id === att.examId; });
    var ansMap = att.answers || {};
    var ansKeys = Object.keys(ansMap);
    var dangEntries = Object.values(att.correctByDang || {});

    var dangBreakdownHtml = dangEntries.length
      ? '<div class="surface-card" style="padding:12px;background:var(--surface-muted)">' +
          '<div style="font-size:0.78rem;font-weight:700;margin-bottom:8px">Phân tích kết quả theo dạng bài (correctByDang)</div>' +
          '<div class="flex flex-wrap gap-2">' +
            dangEntries.map(function (d) {
              var pct = d.total ? Math.round((d.correct / d.total) * 100) : 0;
              var cls = pct >= 70 ? 'badge-emerald' : (pct >= 50 ? 'badge-amber' : 'badge-rose');
              return '<span class="badge ' + cls + '">' + ui.escapeHtml(d.label) + ': ' + d.correct + '/' + d.total + ' (' + pct + '%)</span>';
            }).join('') +
          '</div>' +
        '</div>'
      : '';

    var answersDetailHtml = '';
    if (ansKeys.length > 0) {
      var qIds = (examObj && examObj.questionIds && examObj.questionIds.length)
        ? examObj.questionIds
        : ansKeys.map(Number);
      var rows = qIds.map(function (qid, idx) {
        var q = db.questions.find(function (x) { return x.id === Number(qid); });
        if (!q) return '';
        return '<div style="padding:8px 10px;border-bottom:1px solid var(--border);font-size:0.78rem">' +
          '<div class="flex justify-between gap-2"><strong>Câu ' + (idx + 1) + ' (#' + q.id + ' • ' + ui.escapeHtml(q.dangBaiLabel) + ')</strong><span class="text-muted">' + ui.getFormatLabel(q.format) + '</span></div>' +
          '<div class="text-secondary mt-1">' + ui.renderMathInText(q.content) + '</div>' +
          '<div class="mt-1"><strong>HS chọn:</strong> ' + formatStudentAnswer(q, ansMap[q.id] || ansMap[String(q.id)]) + ' • <span class="text-success"><strong>Đáp án chuẩn:</strong> ' + ui.escapeHtml(q.format === 'trac_nghiem' ? String.fromCharCode(65 + Number(q.answer)) : q.answer) + '</span></div>' +
        '</div>';
      }).join('');
      answersDetailHtml =
        '<div class="surface-card" style="padding:12px">' +
          '<div style="font-size:0.78rem;font-weight:700;margin-bottom:6px">Chi tiết bài làm của học sinh</div>' +
          '<div style="max-height:200px;overflow-y:auto;border:1px solid var(--border);border-radius:10px">' + rows + '</div>' +
        '</div>';
    } else {
      answersDetailHtml =
        '<div class="callout callout-info" style="font-size:0.78rem">' +
          '<span>Bài làm mẫu trước đó chưa lưu chi tiết từng câu trả lời; xem tóm tắt đúng/sai ở bảng dạng bài bên trên. (Các lượt nộp mới đều lưu chi tiết câu trả lời.)</span>' +
        '</div>';
    }

    var currentScore = att.adjustedScore != null ? att.adjustedScore : att.score;

    ui.openModal({
      title: 'Chấm & Phản hồi bài làm — ' + att.studentName,
      description: att.examTitle + ' • Điểm tự động: ' + ui.formatScoreVN(att.score) + '/10 (' + att.correctCount + '/' + att.totalQuestions + ' câu)',
      html:
        '<form id="gr-form" class="flex-col gap-3" novalidate>' +
          '<div id="gr-err" class="callout callout-danger hidden" role="alert"></div>' +
          dangBreakdownHtml +
          answersDetailHtml +
          '<div class="field"><label for="gr-score">Điểm điều chỉnh (thang 0 – 10)</label><input id="gr-score" type="number" step="0.1" min="0" max="10" class="input font-mono" value="' + currentScore + '"></div>' +
          '<div class="field"><label for="gr-fb">Nhận xét chi tiết gửi học sinh</label><textarea id="gr-fb" class="textarea" placeholder="Ghi nhận điểm mạnh và phần cần cải thiện…">' + ui.escapeHtml(att.teacherFeedback || '') + '</textarea></div>' +
          '<div class="flex justify-end gap-2 mt-2"><button type="button" class="btn btn-outline" data-close-modal>Hủy</button><button type="submit" class="btn btn-success">Lưu &amp; Gửi thông báo</button></div>' +
        '</form>',
      onMount: function (body) {
        var panel = body.closest('.modal-panel');
        if (panel) panel.style.maxWidth = '760px';

        body.querySelector('#gr-form').addEventListener('submit', async function (e) {
          e.preventDefault();
          var errBox = body.querySelector('#gr-err');
          errBox.classList.add('hidden');
          var rawScore = body.querySelector('#gr-score').value.trim();
          if (rawScore !== '' && (isNaN(Number(rawScore)) || Number(rawScore) < 0 || Number(rawScore) > 10)) {
            errBox.textContent = 'Điểm điều chỉnh phải nằm trong khoảng từ 0 đến 10.';
            errBox.classList.remove('hidden');
            return;
          }
          var sc = rawScore === '' || isNaN(Number(rawScore)) ? att.score : Math.min(10, Math.max(0, Number(rawScore)));
          var fb = body.querySelector('#gr-fb').value.trim();

          await MV.api.updateAttempt(att.id, {
            adjustedScore: sc,
            teacherFeedback: fb,
            gradedBy: (user && user.name) || 'Giáo viên A',
            status: 'graded',
          });
          await MV.api.createNotification({
            userId: att.studentId,
            title: ((user && user.name) || 'Giáo viên A') + ' đã phản hồi bài làm',
            message: att.examTitle + ' (' + ui.formatScoreVN(sc) + ' điểm): ' + (fb || 'Đã hoàn tất chấm bài.'),
            type: 'grade',
            read: false,
            link: 'my-progress.html',
          });
          await safeLog('GRADE_ATTEMPT', 'attempt', att.id, 'Chấm phản hồi bài làm #' + att.id + ' của ' + att.studentName + ' (' + ui.formatScoreVN(sc) + ' điểm)');
          ui.closeModal();
          ui.toast('Đã lưu điểm & gửi thông báo tới học sinh!', 'success');
          load();
        });
      },
    });
  }

  function populateSubExamOptions() {
    if (!subExam) return;
    var cur = subExam.value;
    subExam.innerHTML = '<option value="all">Tất cả đề thi</option>' +
      exams.map(function (ex) { return '<option value="' + ex.id + '">' + ui.escapeHtml(ex.title) + '</option>'; }).join('');
    if (cur) subExam.value = cur;
  }

  function render() {
    var db = MV.api.readDbSync();
    tabExams.textContent = 'Danh sách đề (' + exams.length + ')';
    tabSubs.textContent = 'Chấm & Phản hồi (' + attempts.length + ')';
    tabExams.className = 'tab-btn' + (tab === 'exams' ? ' active' : '');
    tabSubs.className = 'tab-btn' + (tab === 'submissions' ? ' active' : '');

    if (examFiltersBox) examFiltersBox.classList.toggle('hidden', tab !== 'exams');
    if (subFiltersBox) subFiltersBox.classList.toggle('hidden', tab !== 'submissions');

    if (tab === 'exams') {
      var qEx = ((exSearch && exSearch.value) || '').trim().toLowerCase();
      var tf = exTopic ? exTopic.value : 'all';
      var mf = exMode ? exMode.value : 'all';
      var sf = exStatus ? exStatus.value : 'all';

      var filteredExams = exams.filter(function (e) {
        if (tf === 'general' && e.topicId != null) return false;
        if (tf !== 'all' && tf !== 'general' && e.topicId !== Number(tf)) return false;
        if (mf !== 'all' && e.mode !== mf) return false;
        if (sf !== 'all' && e.status !== sf) return false;
        if (qEx && (e.title || '').toLowerCase().indexOf(qEx) === -1 && (e.description || '').toLowerCase().indexOf(qEx) === -1) return false;
        return true;
      });

      if (filteredExams.length === 0) {
        root.innerHTML = ui.renderEmptyState('Không có đề thi phù hợp', 'Thử xóa bộ lọc hoặc tạo đề thi mới.');
        ui.refreshIcons();
        return;
      }

      root.innerHTML = '<div class="grid-2">' + filteredExams.map(function (e) {
        var t = e.topicId ? db.topics.find(function (x) { return x.id === e.topicId; }) : null;
        var bCls = e.status === 'published' ? 'badge-emerald' : (e.status === 'draft' ? 'badge-amber' : 'badge-rose');
        var sLbl = e.status === 'published' ? 'Đã xuất bản' : (e.status === 'draft' ? 'Bản nháp' : (e.status === 'closed' ? 'Đã đóng' : 'Đã hủy'));
        return '<article class="surface-card flex-col" style="padding:20px">' +
          '<div class="flex justify-between gap-2 flex-wrap"><div class="flex gap-1.5 flex-wrap">' +
            '<span class="badge ' + bCls + '">' + sLbl + '</span>' +
            '<span class="badge badge-indigo">' + (e.mode === 'mock' ? 'Thi thử' : 'Đề luyện') + '</span>' +
            '<span class="badge">' + ui.escapeHtml(t ? t.shortTitle : 'Tổng hợp') + '</span>' +
          '</div><span class="text-muted tabular-nums" style="font-size:0.75rem">' + e.durationMinutes + ' phút</span></div>' +
          '<h2 class="mt-3" style="font-size:1rem;font-weight:700">' + ui.escapeHtml(e.title) + '</h2>' +
          '<p class="text-muted mt-1 flex-1" style="font-size:0.8rem">' + ui.escapeHtml(e.description) + '</p>' +
          '<div class="flex flex-wrap justify-between items-center gap-2 mt-4" style="padding-top:12px;border-top:1px solid var(--border);font-size:0.75rem;color:var(--text-muted)">' +
            '<span class="tabular-nums">' + (e.questionIds ? e.questionIds.length : 0) + ' câu • ' + (e.attemptCount || 0) + ' lượt nộp</span>' +
            '<div class="flex gap-2 flex-wrap">' +
              '<button type="button" class="btn btn-outline btn-sm" data-em-edit="' + e.id + '"><i data-lucide="edit-3"></i> Sửa đề</button>' +
              (e.status !== 'published' ? '<button type="button" class="btn btn-success btn-sm" data-em-pub="' + e.id + '">Xuất bản</button>' : '') +
              (e.status === 'published' ? '<button type="button" class="btn btn-ghost btn-sm" data-em-close="' + e.id + '"><i data-lucide="archive" style="color:var(--danger)"></i> Đóng đề</button>' : '') +
            '</div>' +
          '</div>' +
        '</article>';
      }).join('') + '</div>';

      root.querySelectorAll('[data-em-edit]').forEach(function (b) {
        b.addEventListener('click', function () {
          openExamModal(exams.find(function (x) { return x.id === Number(b.dataset.emEdit); }));
        });
      });
      root.querySelectorAll('[data-em-pub]').forEach(function (b) {
        b.addEventListener('click', async function () {
          var id = Number(b.dataset.emPub);
          var ex = exams.find(function (x) { return x.id === id; });
          var publishedEx = await MV.api.updateExam(id, { status: 'published' });
          await safeLog('PUBLISH_EXAM', 'exam', id, 'Xuất bản đề thi: ' + (ex ? ex.title : '#' + id));
          await notifyStudentsExamPublished(publishedEx || ex);
          ui.toast('Đã xuất bản đề thi và gửi thông báo tới học sinh!', 'success');
          load();
        });
      });
      root.querySelectorAll('[data-em-close]').forEach(function (b) {
        b.addEventListener('click', function () {
          var id = Number(b.dataset.emClose);
          var ex = exams.find(function (x) { return x.id === id; });
          ui.confirmDialog({
            title: 'Đóng đề thi?',
            message: 'Đề thi "' + (ex ? ex.title : '#' + id) + '" sẽ chuyển sang trạng thái Đã đóng.',
            confirmText: 'Đóng đề',
            onConfirm: async function () {
              await MV.api.updateExam(id, { status: 'closed' });
              await safeLog('CLOSE_EXAM', 'exam', id, 'Đóng đề thi: ' + (ex ? ex.title : '#' + id));
              ui.toast('Đã đóng đề thi.', 'success');
              load();
            },
          });
        });
      });
    } else {
      var qSub = ((subSearch && subSearch.value) || '').trim().toLowerCase();
      var ef = subExam ? subExam.value : 'all';
      var stf = subStatus ? subStatus.value : 'all';

      var filteredAtts = attempts.filter(function (a) {
        if (ef !== 'all' && a.examId !== Number(ef)) return false;
        if (stf !== 'all' && a.status !== stf) return false;
        if (qSub && (a.studentName || '').toLowerCase().indexOf(qSub) === -1 && (a.examTitle || '').toLowerCase().indexOf(qSub) === -1) return false;
        return true;
      });

      if (filteredAtts.length === 0) {
        root.innerHTML = ui.renderEmptyState('Không có bài nộp phù hợp', 'Thử thay đổi bộ lọc hoặc chờ học sinh nộp bài.');
        ui.refreshIcons();
        return;
      }

      root.innerHTML = '<div class="surface-card table-wrap" style="padding:18px"><table class="data-table"><thead><tr><th>Học sinh</th><th>Đề thi</th><th>Ngày nộp</th><th>Điểm</th><th>Trạng thái</th><th class="text-right">Thao tác</th></tr></thead><tbody>' +
        filteredAtts.map(function (a) {
          return '<tr>' +
            '<td><strong>' + ui.escapeHtml(a.studentName) + '</strong></td>' +
            '<td class="text-secondary" style="font-size:0.8rem">' + ui.escapeHtml(a.examTitle) + '</td>' +
            '<td class="text-muted tabular-nums" style="font-size:0.76rem">' + ui.formatDateTimeVN(a.submittedAt) + '</td>' +
            '<td class="font-mono text-primary tabular-nums" style="font-weight:800">' + ui.formatScoreVN(a.adjustedScore != null ? a.adjustedScore : a.score) + '</td>' +
            '<td><span class="badge ' + (a.status === 'graded' ? 'badge-emerald' : 'badge-amber') + '">' + (a.status === 'graded' ? 'Đã phản hồi' : 'Chờ nhận xét') + '</span></td>' +
            '<td class="text-right"><button type="button" class="btn btn-outline btn-sm" data-gr="' + a.id + '"><i data-lucide="message-square"></i> Chấm / Nhận xét</button></td>' +
          '</tr>';
        }).join('') + '</tbody></table></div>';
      root.querySelectorAll('[data-gr]').forEach(function (b) {
        b.addEventListener('click', function () {
          openGradeModal(attempts.find(function (x) { return x.id === Number(b.dataset.gr); }));
        });
      });
    }
    ui.refreshIcons();
  }

  async function load() {
    root.innerHTML = ui.renderLoadingSkeleton(4);
    try {
      var res = await Promise.all([MV.api.getExams(), MV.api.getAttempts()]);
      exams = res[0];
      attempts = res[1];
      populateSubExamOptions();
      render();
    } catch (err) {
      root.innerHTML = ui.renderErrorState(err.message, 'em-retry');
      var r = document.getElementById('em-retry');
      if (r) r.addEventListener('click', load);
      ui.refreshIcons();
    }
  }

  tabExams.addEventListener('click', function () { tab = 'exams'; render(); });
  tabSubs.addEventListener('click', function () { tab = 'submissions'; render(); });
  document.getElementById('em-create-btn').addEventListener('click', function () { openExamModal(null); });
  [exSearch, exTopic, exMode, exStatus, subSearch, subExam, subStatus].forEach(function (el) {
    if (el) el.addEventListener(el.type === 'search' ? 'input' : 'change', render);
  });
  document.addEventListener('mathviz:qachange', load);
  load();
});
