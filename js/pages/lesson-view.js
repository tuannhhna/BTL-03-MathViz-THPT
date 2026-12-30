/* ============================================================================
   MathViz THPT — Interactive Lesson Viewer (lesson-view.html)
   Lý thuyết KaTeX + Lazy-Mount-Once Đồ thị 2D/3D + Sơ đồ dạng bài + AI-1 (OPT-AI-01)
   ============================================================================ */
document.addEventListener('DOMContentLoaded', function () {
  var MV = window.MathViz;
  if (!MV.auth.enforcePageAccess('lesson-view.html')) return;
  var ui = MV.ui;
  var user = MV.auth.getCurrentUser();
  ui.mountPublicLayout('lesson-view');

  var root = document.getElementById('lv-root');
  var headBadges = document.getElementById('lv-head-badges');
  var headTitle = document.getElementById('lv-page-title');
  var headMeta = document.getElementById('lv-head-meta');
  var headAction = document.getElementById('lv-head-action');

  var activeTab = 'theory';
  var lessons = [];
  var selectedLesson = null;
  var completedIds = [];
  var labMounted = false;
  var showAllLessons = false;

  function getNotesKey() {
    return 'mathviz_ai1_notes_' + (user ? user.id : 'guest');
  }

  function loadSavedNotes() {
    try {
      var raw = localStorage.getItem(getNotesKey());
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveNotesList(list) {
    try {
      localStorage.setItem(getNotesKey(), JSON.stringify(list));
    } catch (e) {}
  }

  function renderAISolver(host) {
    var prompt = 'Tìm số điểm cực trị của hàm số y = x^3 - 3x và xét tính đơn điệu.';
    var status = 'idle';
    var result = null;
    var errMsg = '';
    var simFail = false;
    var isEditing = false;
    var editAnswer = '';
    var editNote = '';
    var saved = loadSavedNotes();

    function draw() {
      var aiEnabled = (MV.ai && typeof MV.ai.isEnabled === 'function') ? MV.ai.isEnabled() : true;
      var resHtml = '';

      if (!aiEnabled || status === 'disabled') {
        resHtml =
          '<div class="callout callout-warning mt-4" style="flex-direction:column;gap:10px" role="status">' +
            '<strong>Trợ lý AI-1 hiện đang tạm tắt bởi Quản trị viên</strong>' +
            '<span>Bạn vẫn có thể tra cứu công thức và phương pháp giải từng bước thủ công.</span>' +
            '<div class="flex flex-wrap gap-2">' +
              '<a href="formula-sheet.html" class="btn btn-primary btn-sm"><i data-lucide="compass"></i> Mở Bảng công thức thủ công</a>' +
              '<button type="button" class="btn btn-outline btn-sm" id="ai1-jump-types"><i data-lucide="layers"></i> Xem Dạng bài &amp; Mẹo bẫy</button>' +
            '</div>' +
          '</div>';
      } else if (status === 'error' || status === 'uncertain') {
        resHtml =
          '<div class="callout callout-warning mt-4" style="flex-direction:column;gap:10px" role="alert">' +
            '<strong>' + (status === 'error' ? 'Lỗi xử lý từ AI-1' : 'AI-1 chưa đủ dữ kiện kết luận (Uncertain)') + '</strong>' +
            '<span>' + ui.escapeHtml(errMsg) + '</span>' +
            '<div class="flex flex-wrap gap-2">' +
              '<button type="button" class="btn btn-outline btn-sm" id="ai1-err-edit"><i data-lucide="edit-3"></i> Chỉnh sửa</button>' +
              '<button type="button" class="btn btn-primary btn-sm" id="ai1-retry"><i data-lucide="refresh-cw"></i> Thử lại</button>' +
              '<button type="button" class="btn btn-ghost btn-sm" id="ai1-err-dismiss"><i data-lucide="x"></i> Bỏ qua</button>' +
              '<button type="button" class="btn btn-outline btn-sm" id="ai1-err-report"><i data-lucide="flag"></i> Báo cáo</button>' +
              '<a href="formula-sheet.html" class="btn btn-secondary btn-sm" id="ai1-manual"><i data-lucide="book-open"></i> Dùng thủ công</a>' +
            '</div>' +
          '</div>';
      } else if (status === 'ok' && result) {
        var editPanel = isEditing
          ? '<div class="surface-card mt-4" style="padding:14px;background:var(--surface-muted)">' +
              '<div class="field mb-3">' +
                '<label for="ai1-edit-answer">Chỉnh sửa kết luận cuối cùng</label>' +
                '<input id="ai1-edit-answer" type="text" class="input" value="' + ui.escapeHtml(editAnswer) + '">' +
              '</div>' +
              '<div class="field mb-3">' +
                '<label for="ai1-edit-note">Ghi chú cá nhân bổ sung</label>' +
                '<textarea id="ai1-edit-note" class="textarea" placeholder="Thêm lưu ý công thức hoặc bẫy cần nhớ…">' + ui.escapeHtml(editNote) + '</textarea>' +
              '</div>' +
              '<div class="flex gap-2">' +
                '<button type="button" class="btn btn-success btn-sm" id="ai1-save-edited"><i data-lucide="save"></i> Lưu bản đã chỉnh sửa</button>' +
                '<button type="button" class="btn btn-ghost btn-sm" id="ai1-cancel-edit">Hủy sửa</button>' +
              '</div>' +
            '</div>'
          : '';

        resHtml =
          '<div class="surface-card mt-5" style="padding:18px;border-color:var(--primary)">' +
            '<div class="flex flex-wrap justify-between gap-2 mb-3">' +
              '<span class="badge badge-indigo">' + ui.escapeHtml(result.detectedDangBai) + '</span>' +
              '<span class="badge badge-emerald">Độ tin cậy: ' + result.confidence + '%</span>' +
            '</div>' +
            '<div class="flex-col gap-3">' + result.steps.map(function (s) {
              return '<div class="surface-card" style="padding:14px">' +
                '<p class="text-primary" style="font-size:0.78rem;font-weight:800">' + ui.renderMathInText(s.title) + '</p>' +
                '<p class="text-secondary mt-1" style="font-size:0.86rem">' + ui.renderMathInText(s.content) + '</p>' +
                (s.formula ? '<div class="formula-box mt-2">' + ui.renderMathBlock(s.formula) + '</div>' : '') +
              '</div>';
            }).join('') + '</div>' +
            '<div class="callout callout-success mt-3"><span><strong>Kết luận gợi ý:</strong> ' + ui.renderMathInText(result.finalAnswer) + '</span></div>' +
            '<p class="text-muted mt-2" style="font-size:0.78rem"><strong>Giải thích:</strong> ' + ui.renderMathInText(result.explanation) + '</p>' +
            '<p class="text-warning mt-1" style="font-size:0.78rem">' + ui.renderMathInText(result.trapWarning) + '</p>' +
            editPanel +
            '<div class="flex flex-wrap gap-2 mt-4" style="padding-top:12px;border-top:1px solid var(--border)">' +
              '<button type="button" class="btn btn-success btn-sm" id="ai1-accept"><i data-lucide="check"></i> Chấp nhận &amp; Lưu</button>' +
              '<button type="button" class="btn btn-outline btn-sm" id="ai1-edit-toggle"><i data-lucide="edit-3"></i> Chỉnh sửa</button>' +
              '<button type="button" class="btn btn-ghost btn-sm" id="ai1-reject"><i data-lucide="x"></i> Từ chối</button>' +
            '</div>' +
          '</div>';
      }

      var savedHtml = saved.length
        ? '<div class="mt-5" style="padding-top:14px;border-top:1px solid var(--border)">' +
            '<p class="text-muted mb-2" style="font-size:0.74rem;font-weight:700">Ghi chú AI-1 đã lưu (' + saved.length + ')</p>' +
            saved.map(function (n, idx) {
              var text = typeof n === 'string' ? n : (n.text || '');
              return '<div class="formula-box mb-2 flex items-center justify-between gap-2" style="font-size:0.8rem">' +
                '<div>' + ui.renderMathInText(text) + '</div>' +
                '<button type="button" class="btn btn-ghost btn-icon shrink-0" style="width:28px;height:28px" data-ai1-del="' + idx + '" aria-label="Xóa ghi chú"><i data-lucide="trash-2" style="width:14px;height:14px;color:var(--danger)"></i></button>' +
              '</div>';
            }).join('') +
          '</div>'
        : '';

      host.innerHTML =
        '<div class="surface-card" style="padding:22px">' +
          '<div class="flex flex-wrap items-center justify-between gap-2" style="padding-bottom:12px;border-bottom:1px solid var(--border)">' +
            '<div class="flex items-center gap-2">' +
              '<div class="topic-icon-box icon-indigo" style="width:36px;height:36px"><i data-lucide="sparkles"></i></div>' +
              '<div><h2 style="font-size:0.95rem;font-weight:800">Trợ lý AI-1: Giải bài Toán THPT từng bước</h2><p class="text-muted" style="font-size:0.74rem">Nhập → Phân tích → Giải thích &amp; Bẫy → Chấp nhận / Chỉnh sửa / Từ chối → Lưu</p></div>' +
            '</div>' +
            '<label for="ai1-simfail" class="flex items-center gap-2 text-muted" style="font-size:0.75rem;cursor:pointer"><input type="checkbox" id="ai1-simfail" ' + (simFail ? 'checked' : '') + '> Mô phỏng lỗi AI</label>' +
          '</div>' +
          '<div class="flex flex-wrap gap-2 mt-4">' +
            ['Tìm cực trị hàm số y = x^3 - 3x', 'Tính tích phân từ 0 đến 1 của 3x^2 - 2x + 1', 'Tính khoảng cách điểm M đến mặt phẳng Oxyz', 'Áp dụng công thức Bayes tính xác suất'].map(function (pr) {
              return '<button type="button" class="chip-btn" data-ai1-preset="' + ui.escapeHtml(pr) + '">' + ui.escapeHtml(pr) + '</button>';
            }).join('') +
          '</div>' +
          '<div class="field mt-3"><label for="ai1-input">Đề bài cần giải</label><textarea id="ai1-input" class="textarea">' + ui.escapeHtml(prompt) + '</textarea></div>' +
          '<div class="flex flex-wrap gap-2 mt-3">' +
            '<button type="button" class="btn btn-gradient btn-sm" id="ai1-run" ' + (status === 'processing' || !aiEnabled ? 'disabled' : '') + '><i data-lucide="sparkles"></i> ' + (status === 'processing' ? 'Đang phân tích…' : 'Gợi ý lời giải từng bước') + '</button>' +
            '<button type="button" class="btn btn-outline btn-sm" id="ai1-uncertain" ' + (!aiEnabled ? 'disabled' : '') + '>Thử trạng thái không chắc chắn</button>' +
          '</div>' +
          resHtml + savedHtml +
        '</div>';

      var inpEl = host.querySelector('#ai1-input');
      if (inpEl) inpEl.addEventListener('input', function (e) { prompt = e.target.value; });
      var sfEl = host.querySelector('#ai1-simfail');
      if (sfEl) sfEl.addEventListener('change', function (e) { simFail = e.target.checked; });

      host.querySelectorAll('[data-ai1-preset]').forEach(function (b) {
        b.addEventListener('click', function () { prompt = b.dataset.ai1Preset; draw(); });
      });

      async function run(unc) {
        if (MV.ai && typeof MV.ai.isEnabled === 'function' && !MV.ai.isEnabled()) {
          status = 'disabled';
          draw();
          return;
        }
        if (prompt.trim().length < 5) {
          ui.toast('Vui lòng nhập ít nhất 5 ký tự mô tả đề bài.', 'warning');
          return;
        }
        status = 'processing';
        isEditing = false;
        draw();
        var r = await MV.ai.runSolver(prompt, { simulateFailure: simFail, simulateUncertain: unc });
        if (r.status === 'ok') {
          status = 'ok';
          result = r.result;
          editAnswer = r.result.finalAnswer || '';
          editNote = '';
        } else {
          status = r.status;
          errMsg = r.message;
        }
        draw();
      }

      var runBtn = host.querySelector('#ai1-run');
      var uncBtn = host.querySelector('#ai1-uncertain');
      if (runBtn) runBtn.addEventListener('click', function () { run(false); });
      if (uncBtn) uncBtn.addEventListener('click', function () { run(true); });

      var jumpTypes = host.querySelector('#ai1-jump-types');
      if (jumpTypes) {
        jumpTypes.addEventListener('click', function () {
          switchTab('types');
        });
      }

      var errEdit = host.querySelector('#ai1-err-edit');
      if (errEdit) {
        errEdit.addEventListener('click', function () {
          status = 'idle';
          draw();
          var ta = host.querySelector('#ai1-input');
          if (ta) ta.focus();
        });
      }
      var rBtn = host.querySelector('#ai1-retry');
      if (rBtn) rBtn.addEventListener('click', function () { run(false); });

      var errDismiss = host.querySelector('#ai1-err-dismiss');
      if (errDismiss) {
        errDismiss.addEventListener('click', function () {
          status = 'idle';
          result = null;
          draw();
        });
      }
      var errReport = host.querySelector('#ai1-err-report');
      if (errReport) {
        errReport.addEventListener('click', async function () {
          if (MV.ai && typeof MV.ai.reportIssue === 'function') {
            await MV.ai.reportIssue('AI-1', 'Đề: "' + prompt.slice(0, 60) + '" — ' + errMsg);
          }
          ui.toast('Đã ghi nhận báo cáo lỗi AI', 'info');
        });
      }

      var aBtn = host.querySelector('#ai1-accept');
      if (aBtn) {
        aBtn.addEventListener('click', function () {
          saved.unshift({ text: result.detectedDangBai + ': ' + result.finalAnswer, at: new Date().toISOString() });
          saveNotesList(saved);
          ui.toast('Đã chấp nhận & lưu lời giải vào sổ tay!', 'success');
          draw();
        });
      }

      var editToggle = host.querySelector('#ai1-edit-toggle');
      if (editToggle) {
        editToggle.addEventListener('click', function () {
          isEditing = !isEditing;
          draw();
        });
      }
      var cancelEdit = host.querySelector('#ai1-cancel-edit');
      if (cancelEdit) {
        cancelEdit.addEventListener('click', function () {
          isEditing = false;
          draw();
        });
      }
      var saveEdited = host.querySelector('#ai1-save-edited');
      if (saveEdited) {
        saveEdited.addEventListener('click', function () {
          var ansInp = host.querySelector('#ai1-edit-answer');
          var noteInp = host.querySelector('#ai1-edit-note');
          var finalTxt = (ansInp ? ansInp.value.trim() : '') || result.finalAnswer;
          var noteTxt = noteInp ? noteInp.value.trim() : '';
          result.finalAnswer = finalTxt;
          var combined = result.detectedDangBai + ': ' + finalTxt + (noteTxt ? ' (' + noteTxt + ')' : '');
          saved.unshift({ text: combined, at: new Date().toISOString() });
          saveNotesList(saved);
          isEditing = false;
          ui.toast('Đã chỉnh sửa và lưu lời giải vào sổ tay!', 'success');
          draw();
        });
      }

      var xBtn = host.querySelector('#ai1-reject');
      if (xBtn) {
        xBtn.addEventListener('click', function () {
          status = 'idle';
          result = null;
          isEditing = false;
          ui.toast('Đã từ chối gợi ý AI.', 'info');
          draw();
        });
      }

      host.querySelectorAll('[data-ai1-del]').forEach(function (delBtn) {
        delBtn.addEventListener('click', function () {
          var idx = Number(delBtn.dataset.ai1Del);
          saved.splice(idx, 1);
          saveNotesList(saved);
          ui.toast('Đã xóa ghi chú.', 'info');
          draw();
        });
      });

      ui.refreshIcons();
    }
    draw();
  }

  function updateHeader() {
    if (!selectedLesson) {
      if (headBadges) headBadges.innerHTML = '<span class="badge badge-indigo">Học bài tương tác</span>';
      if (headTitle) headTitle.textContent = 'Học bài tương tác';
      if (headMeta) headMeta.innerHTML = '';
      if (headAction) headAction.innerHTML = '';
      return;
    }

    var isDone = completedIds.indexOf(selectedLesson.id) >= 0;
    if (headBadges) {
      headBadges.innerHTML =
        '<span class="badge badge-indigo">Học bài tương tác</span>' +
        (selectedLesson.status === 'draft' ? '<span class="badge badge-amber">Bản nháp (Xem trước)</span>' : '') +
        (selectedLesson.status === 'closed' ? '<span class="badge badge-rose">Đã đóng</span>' : '');
    }
    if (headTitle) headTitle.textContent = selectedLesson.title;
    if (headMeta) {
      headMeta.innerHTML =
        '<span><i data-lucide="clock" style="width:13px;height:13px;vertical-align:-2px"></i> ' + selectedLesson.durationMinutes + ' phút</span>' +
        '<span>Tác giả: ' + ui.escapeHtml(selectedLesson.authorName) + '</span>' +
        (selectedLesson.hasGraph ? '<span class="badge badge-indigo">Đồ thị 2D</span>' : '') +
        (selectedLesson.has3D ? '<span class="badge badge-emerald">3D Three.js</span>' : '');
    }
    if (headAction) {
      headAction.innerHTML =
        '<button type="button" class="btn ' + (isDone ? 'btn-success' : 'btn-outline') + '" id="lv-done-btn">' +
          '<i data-lucide="check-circle-2"></i> ' + (isDone ? 'Đã hoàn thành' : 'Đánh dấu đã học') +
        '</button>';
      var doneBtn = headAction.querySelector('#lv-done-btn');
      if (doneBtn) {
        doneBtn.addEventListener('click', async function () {
          if (!user) return;
          completedIds = await MV.api.toggleLessonCompleted(user.id, selectedLesson.id);
          ui.toast(completedIds.indexOf(selectedLesson.id) >= 0 ? 'Đã đánh dấu hoàn thành bài học!' : 'Đã bỏ đánh dấu hoàn thành.', 'success');
          updateHeader();
          updateSidebarTicks();
        });
      }
    }
  }

  function hasLesson2D(lesson) {
    return !!(lesson && lesson.hasGraph && lesson.graphPreset);
  }

  function hasLesson3D(lesson) {
    return !!(lesson && lesson.has3D && lesson.solidPreset);
  }

  function hasLessonVisual(lesson) {
    return hasLesson2D(lesson) || hasLesson3D(lesson);
  }

  function updateSidebarTicks() {
    var topicParam = ui.getQueryParam('topic') ? Number(ui.getQueryParam('topic')) : null;
    var topicFiltered = topicParam ? lessons.filter(function (l) { return l.topicId === topicParam; }) : lessons;
    var visible = (topicParam && !showAllLessons) ? topicFiltered : lessons;
    var titleEl = root.querySelector('#lv-sidebar-title');
    if (titleEl) titleEl.textContent = 'Danh mục bài giảng (' + visible.length + ')';
    var sidebarEl = root.querySelector('#lv-sidebar-links');
    if (!sidebarEl) return;
    sidebarEl.innerHTML = visible.map(function (l) {
      var done = completedIds.indexOf(l.id) >= 0;
      return '<a href="lesson-view.html?id=' + l.id + '" class="lesson-list-item ' + (l.id === selectedLesson.id ? 'active' : '') + '">' +
        '<span>' + ui.escapeHtml(l.title) + (l.status === 'draft' ? ' <span class="badge badge-amber" style="font-size:0.62rem;padding:1px 6px">Nháp</span>' : '') + '</span>' +
        (done ? '<i data-lucide="check-circle-2" style="width:15px;height:15px;color:var(--success);flex-shrink:0"></i>' : '') +
      '</a>';
    }).join('');
    var toggleBtn = root.querySelector('#lv-toggle-all-btn');
    if (toggleBtn) {
      toggleBtn.textContent = showAllLessons
        ? 'Thu gọn theo chuyên đề ↑'
        : 'Xem tất cả bài giảng (' + lessons.length + ') ↓';
      toggleBtn.setAttribute('aria-expanded', showAllLessons ? 'true' : 'false');
    }
    ui.refreshIcons();
  }

  function mountLabPanels() {
    if (!selectedLesson || !hasLessonVisual(selectedLesson)) return;
    labMounted = true;
    var host2d = root.querySelector('#lv-lab-2d');
    var host3d = root.querySelector('#lv-lab-3d');
    if (hasLesson2D(selectedLesson) && host2d) {
      MV.graph2d.mount(host2d, selectedLesson.graphPreset);
    }
    if (hasLesson3D(selectedLesson) && host3d) {
      MV.lab3d.mount(host3d, selectedLesson.solidPreset);
    }
  }

  function switchTab(nextTab) {
    if (nextTab === 'lab' && !hasLessonVisual(selectedLesson)) {
      nextTab = 'theory';
    }
    activeTab = nextTab;
    root.querySelectorAll('[data-lv-tab]').forEach(function (b) {
      b.classList.toggle('active', b.dataset.lvTab === activeTab);
    });

    ['theory', 'lab', 'types', 'ai'].forEach(function (t) {
      var panel = root.querySelector('#lv-panel-' + t);
      if (panel) panel.classList.toggle('hidden', t !== activeTab);
    });

    if (activeTab === 'lab' && selectedLesson && hasLessonVisual(selectedLesson)) {
      if (!labMounted) {
        mountLabPanels();
      } else {
        window.dispatchEvent(new Event('resize'));
      }
    } else if (activeTab === 'theory') {
      window.dispatchEvent(new Event('resize'));
    }
  }

  function render() {
    updateHeader();

    var topicParam = ui.getQueryParam('topic') ? Number(ui.getQueryParam('topic')) : null;
    var topicFiltered = topicParam ? lessons.filter(function (l) { return l.topicId === topicParam; }) : lessons;
    var visible = (topicParam && !showAllLessons) ? topicFiltered : lessons;
    var canToggleAll = !!(topicParam && lessons.length > topicFiltered.length);

    if (!selectedLesson) {
      root.innerHTML = ui.renderEmptyState('Chưa có bài giảng khả dụng', 'Hãy chọn chuyên đề khác hoặc chờ giáo viên xuất bản.',
        '<a href="topics.html" class="btn btn-outline btn-sm">Về danh sách chuyên đề</a>');
      ui.refreshIcons();
      return;
    }

    var has2D = hasLesson2D(selectedLesson);
    var has3D = hasLesson3D(selectedLesson);
    var hasVisual = has2D || has3D;
    if (!hasVisual && activeTab === 'lab') {
      activeTab = 'theory';
    }

    labMounted = false;

    var tabs = [['theory', 'Lý thuyết & KaTeX', 'book-open']];
    if (hasVisual) {
      tabs.push(['lab', has3D ? 'Phòng thí nghiệm 3D' : 'Đồ thị & BBT động', has3D ? 'box' : 'line-chart']);
    }
    tabs.push(['types', 'Dạng bài & Mẹo bẫy', 'layers']);
    tabs.push(['ai', 'Trợ lý AI-1', 'sparkles']);

    var typesHtml = (!selectedLesson.problemTypes || selectedLesson.problemTypes.length === 0)
      ? ui.renderEmptyState('Chưa có sơ đồ dạng bài', 'Giáo viên đang cập nhật mẹo giải nhanh cho bài giảng này.')
      : '<div class="grid-2">' + selectedLesson.problemTypes.map(function (g, i) {
          return '<article class="surface-card flex-col gap-3" style="padding:20px">' +
            '<div class="flex justify-between gap-2"><span class="badge badge-violet">Dạng ' + (i + 1) + '</span><span class="font-mono text-muted" style="font-size:0.72rem">#' + ui.escapeHtml(g.dangBai) + '</span></div>' +
            '<h2 style="font-size:1rem;font-weight:700">' + ui.escapeHtml(g.title) + '</h2>' +
            '<div class="formula-box">' + ui.renderMathBlock(g.sampleFormula) + '</div>' +
            '<ol class="flex-col gap-2" style="padding-left:18px;font-size:0.86rem;color:var(--text-secondary)">' +
              g.methodSteps.map(function (st) { return '<li>' + ui.renderMathInText(st) + '</li>'; }).join('') +
            '</ol>' +
            '<div class="callout callout-success"><i data-lucide="lightbulb"></i><span><strong>Mẹo nhanh:</strong> ' + ui.renderMathInText(g.quickTip) + '</span></div>' +
            '<div class="callout callout-warning"><i data-lucide="alert-triangle"></i><span><strong>Bẫy thường gặp:</strong> ' + ui.renderMathInText(g.commonTrap) + '</span></div>' +
          '</article>';
        }).join('') + '</div>';

    root.innerHTML =
      '<div class="lesson-layout">' +
        '<aside class="surface-card" style="padding:12px">' +
          '<div id="lv-sidebar-title" style="padding:4px 10px 8px;font-size:0.7rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:var(--text-muted)">Danh mục bài giảng (' + visible.length + ')</div>' +
          '<div class="flex-col gap-1" id="lv-sidebar-links"></div>' +
          (canToggleAll
            ? '<button type="button" id="lv-toggle-all-btn" class="text-primary mt-3" aria-expanded="' + (showAllLessons ? 'true' : 'false') + '" style="display:block;width:100%;padding:6px 10px;background:transparent;border:0;text-align:left;cursor:pointer;font-size:0.76rem;font-weight:700">' +
                (showAllLessons ? 'Thu gọn theo chuyên đề ↑' : 'Xem tất cả bài giảng (' + lessons.length + ') ↓') +
              '</button>'
            : '') +
        '</aside>' +

        '<div>' +
          '<div class="tabs-row">' +
            tabs.map(function (t) {
              return '<button type="button" class="tab-btn ' + (activeTab === t[0] ? 'active' : '') + '" data-lv-tab="' + t[0] + '"><i data-lucide="' + t[2] + '"></i> ' + t[1] + '</button>';
            }).join('') +
          '</div>' +

          '<div id="lv-tab-content">' +
            '<div id="lv-panel-theory" class="' + (activeTab === 'theory' ? '' : 'hidden') + '">' +
              '<div class="surface-card mb-5" style="padding:24px">' +
                '<p class="text-secondary" style="font-size:0.92rem">' + ui.escapeHtml(selectedLesson.summary) + '</p>' +
                '<div class="flex-col gap-4 mt-5">' +
                  selectedLesson.theorySections.map(function (s) {
                    return '<div class="surface-card" style="padding:18px;background:var(--surface-muted)">' +
                      '<h2 style="font-size:1rem;font-weight:700">' + ui.renderMathInText(s.heading) + '</h2>' +
                      '<p class="text-secondary mt-2" style="font-size:0.88rem;line-height:1.62">' + ui.renderMathInText(s.body) + '</p>' +
                      (s.formula ? '<div class="formula-box mt-3" style="background:var(--surface)">' + ui.renderMathBlock(s.formula) + '</div>' : '') +
                    '</div>';
                  }).join('') +
                '</div>' +
              '</div>' +
            '</div>' +

            (hasVisual
              ? '<div id="lv-panel-lab" class="' + (activeTab === 'lab' ? '' : 'hidden') + '">' +
                  '<div id="lv-lab-2d" class="' + (has2D ? (has3D ? 'mb-5' : '') : 'hidden') + '"></div>' +
                  '<div id="lv-lab-3d" class="' + (has3D ? '' : 'hidden') + '"></div>' +
                '</div>'
              : '') +

            '<div id="lv-panel-types" class="' + (activeTab === 'types' ? '' : 'hidden') + '">' + typesHtml + '</div>' +
            '<div id="lv-panel-ai" class="' + (activeTab === 'ai' ? '' : 'hidden') + '"></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    updateSidebarTicks();

    var toggleAllBtn = root.querySelector('#lv-toggle-all-btn');
    if (toggleAllBtn) {
      toggleAllBtn.addEventListener('click', function () {
        showAllLessons = !showAllLessons;
        updateSidebarTicks();
      });
    }

    renderAISolver(root.querySelector('#lv-panel-ai'));

    root.querySelectorAll('[data-lv-tab]').forEach(function (b) {
      b.addEventListener('click', function () {
        switchTab(b.dataset.lvTab);
      });
    });

    if (activeTab === 'lab' && hasVisual) {
      mountLabPanels();
    }

    ui.refreshIcons();
  }

  async function load() {
    if (headTitle) headTitle.textContent = 'Đang tải bài giảng…';
    root.innerHTML = ui.renderLoadingSkeleton(4);
    try {
      var res = await Promise.all([
        MV.api.getLessons(),
        MV.api.getCompletedLessonIds(),
      ]);
      var allLessons = res[0] || [];
      var compMap = res[1] || {};
      completedIds = user ? (compMap[user.id] || []) : [];

      var canPreviewDraft = user && (user.role === 'teacher' || user.role === 'admin');
      var idParam = ui.getQueryParam('id') ? Number(ui.getQueryParam('id')) : null;

      lessons = allLessons.filter(function (l) {
        if (canPreviewDraft) {
          if (l.status === 'closed') return idParam === l.id;
          return true;
        }
        return l.status === 'published';
      });

      var topicParam = ui.getQueryParam('topic') ? Number(ui.getQueryParam('topic')) : null;
      var filtered = topicParam ? lessons.filter(function (l) { return l.topicId === topicParam; }) : lessons;
      selectedLesson = (idParam && lessons.find(function (l) { return l.id === idParam; })) || filtered[0] || lessons[0] || null;
      render();
    } catch (err) {
      if (headTitle) headTitle.textContent = 'Học bài tương tác';
      root.innerHTML = ui.renderErrorState(err.message, 'lv-retry');
      var r = document.getElementById('lv-retry');
      if (r) r.addEventListener('click', load);
      ui.refreshIcons();
    }
  }

  document.addEventListener('mathviz:qachange', load);
  load();
});
