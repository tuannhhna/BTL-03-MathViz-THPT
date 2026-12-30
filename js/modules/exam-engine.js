/* ============================================================================
   MathViz THPT — THPTQG 2025 3-Part Exam Engine & Grader
   Hỗ trợ Trắc nghiệm 4 lựa chọn, Đúng/Sai 4 ý (0,1/0,25/0,5/1,0) & Trả lời ngắn
   ============================================================================ */
(function () {
  window.MathViz = window.MathViz || {};

  function normalizeShort(raw) {
    return String(raw || '').trim().replace(/\s+/g, '').replace(',', '.').replace('−', '-').toLowerCase();
  }

  function gradeQuestions(questions, answers) {
    var results = {};
    var byDang = {};
    var earnedSum = 0;
    var maxSum = 0;
    var correctCount = 0;

    questions.forEach(function (q) {
      var ans = answers[q.id];
      var earned = 0;
      var isCorrect = false;
      if (q.format === 'trac_nghiem') {
        if (ans && ans.format === 'trac_nghiem' && ans.selectedIndex !== null && String(ans.selectedIndex) === String(q.answer)) {
          earned = 1;
          isCorrect = true;
        }
      } else if (q.format === 'dung_sai' && q.trueFalseItems) {
        var items = (ans && ans.format === 'dung_sai') ? ans.items : {};
        var matches = 0;
        q.trueFalseItems.forEach(function (tf) {
          if (typeof items[tf.id] === 'boolean' && items[tf.id] === tf.isTrue) matches += 1;
        });
        var ratio = [0, 0.1, 0.25, 0.5, 1.0];
        earned = ratio[matches] || 0;
        isCorrect = matches === q.trueFalseItems.length;
      } else if (q.format === 'tra_loi_ngan') {
        var normU = normalizeShort(ans && ans.text);
        var normA = normalizeShort(q.answer);
        if (normU && normU === normA) {
          earned = 1;
          isCorrect = true;
        } else if (normU && !isNaN(Number(normU)) && !isNaN(Number(normA)) && Math.abs(Number(normU) - Number(normA)) <= 0.01) {
          earned = 1;
          isCorrect = true;
        }
      }

      if (isCorrect) correctCount += 1;
      earnedSum += earned;
      maxSum += 1;
      results[q.id] = { isCorrect: isCorrect, earnedPoints: earned, maxPoints: 1 };

      if (!byDang[q.dangBai]) byDang[q.dangBai] = { correct: 0, total: 0, label: q.dangBaiLabel };
      byDang[q.dangBai].total += 1;
      if (isCorrect || (q.format === 'dung_sai' && earned >= 0.5)) byDang[q.dangBai].correct += 1;
    });

    var scoreOn10 = maxSum > 0 ? Math.round((earnedSum / maxSum) * 100) / 10 : 0;
    return { results: results, byDang: byDang, scoreOn10: scoreOn10, correctCount: correctCount };
  }

  function mountExamRunner(container, opts) {
    if (!container) return;
    var ui = window.MathViz.ui;
    var questions = opts.questions || [];
    var durationMin = opts.durationMinutes || 10;
    var isMini = !!opts.isMini;
    var onSaveAttempt = opts.onSaveAttempt || null;
    var onBack = opts.onBack || null;
    var onRetryWrong = opts.onRetryWrong || null;

    if (questions.length === 0) {
      container.innerHTML = ui.renderEmptyState('Đề thi chưa có câu hỏi nào', 'Vui lòng chọn đề khác.');
      ui.refreshIcons();
      return;
    }

    var state = {
      idx: 0,
      answers: {},
      flagged: {},
      secondsLeft: durationMin * 60,
      submitted: false,
      openSol: {},
      incompleteQId: null,
    };
    var timerId = null;
    var lastRenderedIdx = -1;

    function clearExamTimer() {
      if (timerId) {
        clearInterval(timerId);
        timerId = null;
      }
    }

    function onBeforeUnload() {
      clearExamTimer();
    }
    window.addEventListener('beforeunload', onBeforeUnload);

    function startTimer() {
      clearExamTimer();
      timerId = setInterval(function () {
        if (state.submitted || !document.body.contains(container)) {
          clearExamTimer();
          window.removeEventListener('beforeunload', onBeforeUnload);
          return;
        }
        state.secondsLeft -= 1;
        var pill = container.querySelector('#mv-timer-pill');
        if (pill) {
          pill.textContent = ui.formatMMSS(state.secondsLeft);
          pill.parentElement.classList.toggle('urgent', state.secondsLeft < 60);
        }
        if (state.secondsLeft <= 0) {
          clearExamTimer();
          submitNow();
        }
      }, 1000);
    }

    function submitNow() {
      if (state.submitted) return;
      state.submitted = true;
      clearExamTimer();
      questions.forEach(function (q) { state.openSol[q.id] = true; });
      var graded = gradeQuestions(questions, state.answers);
      if (onSaveAttempt) {
        onSaveAttempt({
          score: graded.scoreOn10,
          correctCount: graded.correctCount,
          totalQuestions: questions.length,
          durationUsedSeconds: Math.max(5, durationMin * 60 - state.secondsLeft),
          answers: state.answers,
          correctByDang: graded.byDang,
        });
      }
      if (graded.scoreOn10 >= 8.0 && window.confetti && !ui.isReducedMotion()) {
        window.confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 }, colors: ['#4F46E5', '#7C3AED', '#10B981', '#F59E0B'] });
      }
      lastRenderedIdx = -1;
      render();
    }

    function isQuestionAnswered(qid) {
      var a = state.answers[qid];
      if (!a) return false;
      if (a.format === 'trac_nghiem') return a.selectedIndex !== null && a.selectedIndex !== undefined;
      if (a.format === 'dung_sai') return a.items && Object.keys(a.items).length > 0;
      if (a.format === 'tra_loi_ngan') return String(a.text || '').trim().length > 0;
      return false;
    }

    function isQuestionComplete(item) {
      var a = state.answers[item.id];
      if (!a) return false;
      if (item.format === 'trac_nghiem') return a.selectedIndex !== null && a.selectedIndex !== undefined;
      if (item.format === 'dung_sai') {
        var stmts = item.trueFalseItems || [];
        if (stmts.length === 0) return a.items && Object.keys(a.items).length > 0;
        return stmts.every(function (st) {
          return a.items && typeof a.items[st.id] === 'boolean';
        });
      }
      if (item.format === 'tra_loi_ngan') return String(a.text || '').trim().length > 0;
      return false;
    }

    function countMissingStatements(item) {
      if (item.format !== 'dung_sai') return 0;
      var stmts = item.trueFalseItems || [];
      var a = state.answers[item.id];
      return stmts.filter(function (st) {
        return !(a && a.items && typeof a.items[st.id] === 'boolean');
      }).length;
    }

    function findFirstIncompleteIdx() {
      for (var i = 0; i < questions.length; i++) {
        if (!isQuestionComplete(questions[i])) return i;
      }
      return -1;
    }

    function countAnswered() {
      var c = 0;
      questions.forEach(function (item) {
        if (isQuestionAnswered(item.id)) c += 1;
      });
      return c;
    }

    function renderDangBreakdown(byDang) {
      var keys = Object.keys(byDang || {});
      if (keys.length === 0) return '';
      return '<div class="surface-card exam-side-breakdown" style="padding:14px">' +
        '<div style="font-size:0.76rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:var(--text-muted);margin-bottom:10px">Phân tích tỉ lệ đúng theo dạng bài (correctByDang)</div>' +
        '<div class="flex flex-wrap gap-2 mb-3">' +
          keys.map(function (k) {
            var info = byDang[k];
            var pct = info.total > 0 ? Math.round((info.correct / info.total) * 100) : 0;
            var isWeak = pct < 60;
            return '<span class="badge ' + (isWeak ? 'badge-rose' : (pct >= 80 ? 'badge-emerald' : 'badge-amber')) + '">' +
              ui.escapeHtml(info.label || k) + ': ' + info.correct + '/' + info.total + ' (' + pct + '%)' +
              (isWeak ? ' • Cần ôn' : '') +
            '</span>';
          }).join('') +
        '</div>' +
        '<div class="table-wrap"><table class="data-table">' +
          '<thead><tr><th>Dạng bài</th><th>Số câu đạt</th><th class="text-right">Tỉ lệ đúng</th></tr></thead>' +
          '<tbody>' +
            keys.map(function (k) {
              var info = byDang[k];
              var pct = info.total > 0 ? Math.round((info.correct / info.total) * 100) : 0;
              var isWeak = pct < 60;
              return '<tr>' +
                '<td><strong>' + ui.escapeHtml(info.label || k) + '</strong></td>' +
                '<td class="font-mono tabular-nums">' + info.correct + ' / ' + info.total + '</td>' +
                '<td class="text-right"><span class="badge ' + (isWeak ? 'badge-rose' : (pct >= 80 ? 'badge-emerald' : 'badge-amber')) + ' font-mono tabular-nums">' + pct + '%' + (isWeak ? ' (Yếu)' : '') + '</span></td>' +
              '</tr>';
            }).join('') +
          '</tbody>' +
        '</table></div>' +
      '</div>';
    }

    function render() {
      var q = questions[state.idx];
      var ans = state.answers[q.id];
      var graded = gradeQuestions(questions, state.answers);
      var pct = ((state.idx + 1) / questions.length) * 100;
      var wrongIds = questions.filter(function (x) { return !graded.results[x.id].isCorrect; }).map(function (x) { return x.id; });
      var shouldSlide = lastRenderedIdx !== state.idx;
      lastRenderedIdx = state.idx;

      var inputHtml = '';
      if (q.format === 'trac_nghiem' && q.options) {
        inputHtml = '<div class="grid-2 mt-5">' + q.options.map(function (opt, i) {
          var picked = ans && ans.format === 'trac_nghiem' && ans.selectedIndex === i;
          var isRight = String(i) === String(q.answer);
          var cls = 'option-btn';
          if (state.submitted && isRight) cls += ' is-correct';
          else if (state.submitted && picked && !isRight) cls += ' is-wrong';
          else if (picked) cls += ' is-picked';
          return '<button type="button" class="' + cls + '" data-mcq="' + i + '" ' + (state.submitted ? 'disabled' : '') + '>' +
            '<span class="flex items-center gap-3"><span class="opt-letter">' + String.fromCharCode(65 + i) + '</span><span>' + ui.renderMathInText(opt) + '</span></span>' +
            (state.submitted && isRight ? '<i data-lucide="check-circle-2" style="width:18px;height:18px;color:var(--success)"></i>' : '') +
            (state.submitted && picked && !isRight ? '<i data-lucide="x-circle" style="width:18px;height:18px;color:var(--danger)"></i>' : '') +
          '</button>';
        }).join('') + '</div>';
      } else if (q.format === 'dung_sai' && q.trueFalseItems) {
        var curItems = (ans && ans.format === 'dung_sai') ? ans.items : {};
        inputHtml = '<div class="flex-col gap-2 mt-5">' + q.trueFalseItems.map(function (tf) {
          var val = curItems[tf.id];
          var isRight = typeof val === 'boolean' && val === tf.isTrue;
          var rowCls = 'tf-row' + (state.submitted ? (isRight ? ' is-correct' : ' is-wrong') : '');
          return '<div class="' + rowCls + '">' +
            '<p style="font-size:0.88rem"><strong class="font-mono text-primary" style="margin-right:6px;text-transform:uppercase">' + tf.id + ')</strong>' + ui.renderMathInText(tf.statement) + '</p>' +
            '<div class="flex gap-2 shrink-0">' +
              '<button type="button" class="tf-btn ' + (val === true ? 'active-true' : '') + '" data-tf="' + tf.id + '" data-val="true" ' + (state.submitted ? 'disabled' : '') + '>Đúng</button>' +
              '<button type="button" class="tf-btn ' + (val === false ? 'active-false' : '') + '" data-tf="' + tf.id + '" data-val="false" ' + (state.submitted ? 'disabled' : '') + '>Sai</button>' +
            '</div>' +
          '</div>';
        }).join('') + '<p class="text-muted mt-1" style="font-size:0.74rem">Quy tắc chấm Phần II chuẩn 2025: 1 ý đúng = 0,1 • 2 ý = 0,25 • 3 ý = 0,5 • 4 ý = 1,0.</p></div>';
      } else {
        inputHtml = '<div class="mt-5" style="max-width:340px">' +
          '<label for="mv-sa-' + q.id + '" class="text-secondary" style="display:block;font-size:0.8rem;font-weight:600;margin-bottom:6px">Nhập đáp số ngắn (nguyên hoặc thập phân):</label>' +
          '<input id="mv-sa-' + q.id + '" class="input font-mono" inputmode="decimal" value="' + ui.escapeHtml((ans && ans.text) || '') + '" placeholder="Ví dụ: 1 hoặc 4,8…" ' + (state.submitted ? 'disabled' : '') + '>' +
          (state.submitted ? '<p style="margin-top:8px;font-size:0.8rem;font-weight:700;color:var(--success)">Đáp án đúng: <span class="font-mono">' + ui.escapeHtml(q.answer) + '</span></p>' : '') +
        '</div>';
      }

      var solHtml = state.submitted
        ? '<div class="accordion-box ' + (state.openSol[q.id] ? 'is-open' : '') + '">' +
            '<button type="button" class="accordion-trigger" data-toggle-sol="' + q.id + '"><span>Lời giải chi tiết &amp; Mẹo tránh bẫy</span><i data-lucide="chevron-down"></i></button>' +
            '<div class="accordion-body">' +
              '<div>' + ui.renderMathInText(q.explanation) + '</div>' +
              (q.quickTip ? '<div class="callout callout-success mt-3"><i data-lucide="sparkles"></i><span><strong>Mẹo nhanh:</strong> ' + ui.renderMathInText(q.quickTip) + '</span></div>' : '') +
              (q.commonTrap ? '<div class="callout callout-warning mt-2"><i data-lucide="alert-triangle"></i><span><strong>Cẩn thận bẫy:</strong> ' + ui.renderMathInText(q.commonTrap) + '</span></div>' : '') +
            '</div>' +
          '</div>'
        : '';

      var resultBanner = state.submitted
        ? '<div class="callout callout-info mt-6" style="align-items:center;justify-content:space-between;flex-wrap:wrap;padding:16px">' +
            '<div class="flex items-center gap-3">' +
              '<div class="topic-icon-box icon-indigo"><i data-lucide="award"></i></div>' +
              '<div><div style="font-size:0.95rem;font-weight:800;color:var(--text)">Kết quả: ' + ui.formatScoreVN(graded.scoreOn10) + ' / 10 điểm (' + graded.correctCount + '/' + questions.length + ' câu trọn điểm)</div>' +
              '<div class="text-muted" style="font-size:0.78rem">' + (graded.scoreOn10 >= 8 ? 'Xuất sắc! Bạn đã nắm chắc cấu trúc THPTQG 2025.' : 'Mở khung lời giải ở từng câu để nắm chắc mẹo giải và tránh bẫy.') + '</div></div>' +
            '</div>' +
            '<div class="flex gap-2">' +
              (wrongIds.length > 0 && onRetryWrong ? '<button type="button" class="btn btn-primary btn-sm" id="mv-retry-wrong"><i data-lucide="rotate-ccw"></i> Làm lại ' + wrongIds.length + ' câu sai</button>' : '') +
              '<button type="button" class="btn btn-outline btn-sm" id="mv-reset-exam"><i data-lucide="rotate-ccw"></i> Làm lại</button>' +
            '</div>' +
          '</div>'
        : '';

      var dangBreakdownHtml = (state.submitted && !isMini) ? renderDangBreakdown(graded.byDang) : '';

      var paletteHtml = '<div class="q-palette">' + questions.map(function (item, idx) {
        var cls = 'q-dot';
        if (idx === state.idx) cls += ' is-active';
        if (state.submitted) cls += graded.results[item.id].isCorrect ? ' is-correct' : ' is-wrong';
        else if (isQuestionAnswered(item.id)) cls += ' is-answered';
        return '<button type="button" class="' + cls + '" data-goto="' + idx + '">' + (idx + 1) + (state.flagged[item.id] ? '<span class="flag-pin"></span>' : '') + '</button>';
      }).join('') + '</div>';

      var mainCard =
        '<div class="surface-card exam-card">' +
          '<div class="exam-topbar">' +
            '<div class="flex items-center gap-2 flex-wrap">' +
              (onBack ? '<button type="button" class="btn btn-ghost btn-sm" id="mv-exam-back"><i data-lucide="arrow-left"></i> Đổi đề</button>' : '') +
              '<span class="font-mono text-primary" style="font-size:0.78rem;font-weight:800">Câu ' + String(state.idx + 1).padStart(2, '0') + ' / ' + String(questions.length).padStart(2, '0') + '</span>' +
              '<span class="badge">' + ui.getFormatLabel(q.format) + '</span>' +
            '</div>' +
            '<div class="flex items-center gap-2">' +
              '<span class="timer-pill ' + (state.secondsLeft < 60 ? 'urgent' : '') + '"><i data-lucide="clock" style="width:14px;height:14px"></i><span id="mv-timer-pill">' + ui.formatMMSS(state.secondsLeft) + '</span></span>' +
              (state.submitted ? '<span class="badge ' + (graded.scoreOn10 >= 8 ? 'badge-emerald' : graded.scoreOn10 >= 5 ? 'badge-amber' : 'badge-rose') + '">Điểm: ' + ui.formatScoreVN(graded.scoreOn10) + '/10</span>' : '') +
              (!isMini && !state.submitted ? '<button type="button" class="btn btn-success btn-sm" id="mv-submit-top">Nộp bài</button>' : '') +
            '</div>' +
          '</div>' +
          '<div class="progress-track" style="border-radius:0;height:6px"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
          '<div style="padding:26px" class="' + (shouldSlide ? 'q-slide-in' : '') + '">' +
            '<div class="flex flex-wrap items-center justify-between gap-2 mb-3">' +
              '<div class="flex flex-wrap gap-2"><span class="badge badge-indigo">' + ui.escapeHtml(q.dangBaiLabel) + '</span>' +
                (state.submitted ? '<span class="badge ' + (graded.results[q.id].isCorrect ? 'badge-emerald' : 'badge-rose') + '">' + (graded.results[q.id].isCorrect ? 'Chính xác' : 'Đạt ' + ui.formatScoreVN(graded.results[q.id].earnedPoints) + '/1') + '</span>' : '') +
              '</div>' +
              (!isMini ? '<button type="button" class="chip-btn ' + (state.flagged[q.id] ? 'active' : '') + '" id="mv-flag-btn"><i data-lucide="flag" style="width:12px;height:12px;vertical-align:-2px"></i> ' + (state.flagged[q.id] ? 'Đã đánh dấu' : 'Đánh dấu') + '</button>' : '') +
            '</div>' +
            '<p style="font-size:1.05rem;font-weight:600;line-height:1.65">' + ui.renderMathInText(q.content) + '</p>' +
            ((!state.submitted && state.incompleteQId === q.id && !isQuestionComplete(q))
              ? '<div class="callout callout-warning mt-4" id="mv-incomplete-callout" role="alert"><i data-lucide="alert-circle"></i><span><strong>Chưa hoàn thiện câu hỏi này:</strong> Vui lòng ' + (q.format === 'dung_sai' ? ('chọn Đúng / Sai cho đầy đủ tất cả các mệnh đề (còn ' + countMissingStatements(q) + ' mệnh đề chưa chọn)') : (q.format === 'tra_loi_ngan' ? 'nhập đáp số ngắn' : 'chọn 1 đáp án')) + ' trước khi nộp bài.</span></div>'
              : '') +
            inputHtml + solHtml +
            '<div class="flex flex-wrap items-center justify-between gap-3 mt-6" style="padding-top:18px;border-top:1px solid var(--border)">' +
              (isMini ? paletteHtml : '<span></span>') +
              '<div class="flex gap-2">' +
                '<button type="button" class="btn btn-outline btn-sm" id="mv-prev-q" ' + (state.idx === 0 ? 'disabled' : '') + '><i data-lucide="arrow-left"></i> Trước</button>' +
                (state.idx < questions.length - 1
                  ? '<button type="button" class="btn btn-primary btn-sm" id="mv-next-q">Tiếp theo <i data-lucide="arrow-right"></i></button>'
                  : (!state.submitted ? '<button type="button" class="btn btn-success btn-sm" id="mv-submit-btn">Nộp bài &amp; Chấm điểm</button>' : '')) +
              '</div>' +
            '</div>' +
            resultBanner +
          '</div>' +
        '</div>';

      if (isMini) {
        container.innerHTML = mainCard;
      } else {
        container.innerHTML =
          '<div class="exam-room-grid">' +
            mainCard +
            '<aside class="flex-col gap-4">' +
              '<div class="surface-card" style="padding:20px">' +
                '<div style="font-size:0.74rem;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;color:var(--text-muted);margin-bottom:12px">Bản đồ câu hỏi (<span id="mv-answered-count">' + countAnswered() + '</span>/' + questions.length + ')</div>' +
                paletteHtml +
                '<p class="text-muted mt-4" style="font-size:0.75rem">Chấm theo cấu trúc THPTQG 2025. Nhấn vào số câu để di chuyển nhanh.</p>' +
              '</div>' +
              dangBreakdownHtml +
            '</aside>' +
          '</div>';
      }

      /* Listeners */
      container.querySelectorAll('[data-mcq]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          state.answers[q.id] = { format: 'trac_nghiem', selectedIndex: Number(btn.dataset.mcq) };
          render();
        });
      });
      container.querySelectorAll('[data-tf]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var prev = (state.answers[q.id] && state.answers[q.id].items) || {};
          var next = Object.assign({}, prev);
          next[btn.dataset.tf] = btn.dataset.val === 'true';
          state.answers[q.id] = { format: 'dung_sai', items: next };
          render();
        });
      });
      var saInp = container.querySelector('#mv-sa-' + q.id);
      if (saInp) {
        saInp.addEventListener('input', function () {
          var val = saInp.value;
          if (String(val || '').trim().length > 0) {
            state.answers[q.id] = { format: 'tra_loi_ngan', text: val };
          } else {
            delete state.answers[q.id];
          }
          /* Realtime .is-answered update without full re-render */
          var dot = container.querySelector('.q-dot[data-goto="' + state.idx + '"]');
          if (dot && !state.submitted) {
            dot.classList.toggle('is-answered', isQuestionAnswered(q.id));
          }
          var cntEl = container.querySelector('#mv-answered-count');
          if (cntEl) cntEl.textContent = String(countAnswered());
          if (state.incompleteQId === q.id && isQuestionComplete(q)) {
            state.incompleteQId = null;
            var calloutEl = container.querySelector('#mv-incomplete-callout');
            if (calloutEl) calloutEl.remove();
          }
        });
      }
      container.querySelectorAll('[data-goto]').forEach(function (btn) {
        btn.addEventListener('click', function () { state.idx = Number(btn.dataset.goto); render(); });
      });
      container.querySelectorAll('[data-toggle-sol]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var qid = Number(btn.dataset.toggleSol);
          state.openSol[qid] = !state.openSol[qid];
          btn.parentElement.classList.toggle('is-open', !!state.openSol[qid]);
        });
      });
      var prevB = container.querySelector('#mv-prev-q');
      var nextB = container.querySelector('#mv-next-q');
      if (prevB) prevB.addEventListener('click', function () { if (state.idx > 0) { state.idx--; render(); } });
      if (nextB) nextB.addEventListener('click', function () { if (state.idx < questions.length - 1) { state.idx++; render(); } });
      var flagB = container.querySelector('#mv-flag-btn');
      if (flagB) flagB.addEventListener('click', function () { state.flagged[q.id] = !state.flagged[q.id]; render(); });
      var backB = container.querySelector('#mv-exam-back');
      if (backB && onBack) {
        backB.addEventListener('click', function () {
          clearExamTimer();
          window.removeEventListener('beforeunload', onBeforeUnload);
          onBack();
        });
      }

      var subHandler = function () {
        if (isMini) {
          submitNow();
          return;
        }
        var firstInc = findFirstIncompleteIdx();
        if (firstInc !== -1) {
          var missingQ = questions[firstInc];
          state.idx = firstInc;
          state.incompleteQId = missingQ.id;
          render();
          var cardEl = container.querySelector('.exam-card');
          if (cardEl && typeof cardEl.scrollIntoView === 'function') {
            cardEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
          var shortInp = container.querySelector('#mv-sa-' + missingQ.id);
          if (shortInp) shortInp.focus();
          ui.toast('Vui lòng hoàn thiện Câu ' + String(firstInc + 1).padStart(2, '0') + ' trước khi nộp bài.', 'warning');
          return;
        }
        state.incompleteQId = null;
        ui.confirmDialog({
          title: 'Xác nhận nộp bài?',
          message: 'Bạn đã hoàn thiện ' + questions.length + '/' + questions.length + ' câu hỏi. Hệ thống sẽ chấm điểm tức thì.',
          confirmText: 'Nộp bài ngay',
          variant: 'primary',
          onConfirm: submitNow,
        });
      };
      var subB = container.querySelector('#mv-submit-btn');
      var subTop = container.querySelector('#mv-submit-top');
      if (subB) subB.addEventListener('click', subHandler);
      if (subTop) subTop.addEventListener('click', subHandler);

      var resetB = container.querySelector('#mv-reset-exam');
      if (resetB) {
        resetB.addEventListener('click', function () {
          state.idx = 0; state.answers = {}; state.flagged = {};
          state.secondsLeft = durationMin * 60; state.submitted = false; state.openSol = {};
          state.incompleteQId = null;
          lastRenderedIdx = -1;
          startTimer(); render();
        });
      }
      var retryW = container.querySelector('#mv-retry-wrong');
      if (retryW && onRetryWrong) {
        retryW.addEventListener('click', function () {
          clearExamTimer();
          window.removeEventListener('beforeunload', onBeforeUnload);
          onRetryWrong(wrongIds);
        });
      }

      ui.refreshIcons();
    }

    startTimer();
    render();
  }

  window.MathViz.exam = {
    gradeQuestions: gradeQuestions,
    mountRunner: mountExamRunner,
  };
})();
