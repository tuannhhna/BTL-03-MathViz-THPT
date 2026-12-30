/* ============================================================================
   MathViz THPT — Class Analytics & Weak Students Alert (class-stats.html)
   ============================================================================ */
document.addEventListener('DOMContentLoaded', function () {
  var MV = window.MathViz;
  if (!MV.auth.enforcePageAccess('class-stats.html')) return;
  var ui = MV.ui;
  ui.mountWorkspaceLayout('class-stats', 'Thống kê lớp', 'Phổ điểm thi thử, độ khó từng dạng bài & cảnh báo học sinh yếu');

  var stateHost = document.getElementById('cs-state-host');
  var analyticsWrap = document.getElementById('cs-analytics');
  var badgesEl = document.getElementById('cs-badges');
  var diffSummaryEl = document.getElementById('cs-diff-summary');
  var tableBodyEl = document.getElementById('cs-table-body');
  var tableCountEl = document.getElementById('cs-table-count');
  var exportBtn = document.getElementById('cs-export-btn');

  var searchInp = document.getElementById('cs-search');
  var classSel = document.getElementById('cs-class');
  var examSel = document.getElementById('cs-exam');
  var weakSel = document.getElementById('cs-weak-only');

  var attempts = [];
  var users = [];
  var exams = [];
  var questions = [];
  var charts = [];

  function destroyCharts() {
    charts.forEach(function (c) { try { c.destroy(); } catch (e) {} });
    charts = [];
  }

  function populateFilters() {
    var classes = [];
    users.forEach(function (u) {
      if (u.role === 'student' && u.status === 'active' && u.className && classes.indexOf(u.className) === -1) {
        classes.push(u.className);
      }
    });
    classes.sort();
    var curClass = classSel ? classSel.value : 'all';
    if (classSel) {
      classSel.innerHTML = '<option value="all">Tất cả lớp</option>' +
        classes.map(function (c) { return '<option value="' + ui.escapeHtml(c) + '">' + ui.escapeHtml(c) + '</option>'; }).join('');
      if (classes.indexOf(curClass) >= 0) classSel.value = curClass;
    }

    var curExam = examSel ? examSel.value : 'all';
    if (examSel) {
      examSel.innerHTML = '<option value="all">Tất cả đề thi</option>' +
        exams.map(function (e) { return '<option value="' + e.id + '">' + ui.escapeHtml(e.title) + '</option>'; }).join('');
      if (curExam && exams.some(function (e) { return String(e.id) === curExam; })) examSel.value = curExam;
    }
  }

  function isAnswerCorrect(q, ans) {
    if (!ans) return false;
    if (q.format === 'trac_nghiem') {
      return ans.format === 'trac_nghiem' && ans.selectedIndex !== null && String(ans.selectedIndex) === String(q.answer);
    }
    if (q.format === 'dung_sai' && Array.isArray(q.trueFalseItems)) {
      var items = (ans.format === 'dung_sai' && ans.items) ? ans.items : {};
      var matches = 0;
      q.trueFalseItems.forEach(function (tf) {
        if (typeof items[tf.id] === 'boolean' && items[tf.id] === tf.isTrue) matches += 1;
      });
      return matches >= 3;
    }
    var uTxt = String(ans.text || '').trim().replace(/\s+/g, '').replace(',', '.').toLowerCase();
    var aTxt = String(q.answer || '').trim().replace(/\s+/g, '').replace(',', '.').toLowerCase();
    if (!uTxt) return false;
    if (uTxt === aTxt) return true;
    return !isNaN(Number(uTxt)) && !isNaN(Number(aTxt)) && Math.abs(Number(uTxt) - Number(aTxt)) <= 0.01;
  }

  function computeDifficultyStats(validAttempts) {
    var buckets = {
      de: { label: 'Nhận biết', correct: 0, total: 0 },
      trung_binh: { label: 'Thông hiểu - Vận dụng', correct: 0, total: 0 },
      kho: { label: 'Vận dụng cao', correct: 0, total: 0 },
    };

    var qById = {};
    questions.forEach(function (q) { qById[q.id] = q; });
    var exById = {};
    exams.forEach(function (e) { exById[e.id] = e; });

    validAttempts.forEach(function (att) {
      var ansMap = att.answers || {};
      var ansKeys = Object.keys(ansMap);
      if (ansKeys.length > 0) {
        ansKeys.forEach(function (k) {
          var q = qById[Number(k)];
          if (!q || !buckets[q.difficulty]) return;
          buckets[q.difficulty].total += 1;
          if (isAnswerCorrect(q, ansMap[k])) buckets[q.difficulty].correct += 1;
        });
        return;
      }

      var examObj = exById[att.examId];
      var pool = (examObj && Array.isArray(examObj.questionIds) && examObj.questionIds.length)
        ? examObj.questionIds.map(function (id) { return qById[id]; }).filter(Boolean)
        : questions;

      Object.keys(att.correctByDang || {}).forEach(function (dangKey) {
        var info = att.correctByDang[dangKey];
        if (!info || !info.total) return;
        var matched = pool.filter(function (q) { return q.dangBai === dangKey; });
        if (matched.length === 0) {
          matched = questions.filter(function (q) { return q.dangBai === dangKey; });
        }
        var diffKey = (matched[0] && matched[0].difficulty && buckets[matched[0].difficulty])
          ? matched[0].difficulty
          : 'trung_binh';
        buckets[diffKey].correct += info.correct || 0;
        buckets[diffKey].total += info.total || 0;
      });
    });

    return buckets;
  }

  function renderStudentTable(validAttempts) {
    var qStr = ((searchInp && searchInp.value) || '').trim().toLowerCase();
    var cf = classSel ? classSel.value : 'all';
    var ef = examSel ? examSel.value : 'all';
    var wf = weakSel ? weakSel.value : 'all';

    var scopedAttempts = ef === 'all'
      ? validAttempts
      : validAttempts.filter(function (a) { return a.examId === Number(ef); });

    var summary = users
      .filter(function (u) { return u.role === 'student' && u.status === 'active'; })
      .map(function (st) {
        var list = scopedAttempts.filter(function (a) { return a.studentId === st.id; });
        var sAvg = list.length ? list.reduce(function (s, a) { return s + (a.adjustedScore != null ? a.adjustedScore : a.score); }, 0) / list.length : 0;
        var best = list.length
          ? Math.max.apply(null, list.map(function (a) { return a.adjustedScore != null ? a.adjustedScore : a.score; }))
          : 0;
        return { st: st, count: list.length, avg: sAvg, best: best, weak: list.length > 0 && sAvg < 6.0 };
      })
      .sort(function (a, b) { return a.avg - b.avg; });

    var filtered = summary.filter(function (r) {
      if (cf !== 'all' && r.st.className !== cf) return false;
      if (wf === 'weak' && !r.weak) return false;
      if (qStr && (r.st.name || '').toLowerCase().indexOf(qStr) === -1 && (r.st.className || '').toLowerCase().indexOf(qStr) === -1) return false;
      return true;
    });

    if (tableCountEl) tableCountEl.textContent = filtered.length + ' / ' + summary.length + ' học sinh';

    if (filtered.length === 0) {
      tableBodyEl.innerHTML = '<tr><td colspan="6" class="text-center text-muted" style="padding:24px">Không có học sinh nào khớp bộ lọc hiện tại.</td></tr>';
    } else {
      tableBodyEl.innerHTML = filtered.map(function (r) {
        return '<tr><td><strong>' + ui.escapeHtml(r.st.name) + '</strong></td>' +
          '<td class="text-muted">' + ui.escapeHtml(r.st.className || '—') + '</td>' +
          '<td class="font-mono tabular-nums">' + r.count + '</td>' +
          '<td class="font-mono tabular-nums" style="font-weight:800">' + (r.count ? ui.formatScoreVN(r.avg) : '—') + '</td>' +
          '<td class="font-mono text-success tabular-nums" style="font-weight:700">' + (r.count ? ui.formatScoreVN(r.best) : '—') + '</td>' +
          '<td><span class="badge ' + (r.weak ? 'badge-rose' : (r.count ? 'badge-emerald' : '')) + '">' + (r.weak ? 'Cần ôn bù' : (r.count ? 'Ổn định' : 'Chưa nộp bài')) + '</span></td></tr>';
      }).join('');
    }

    if (exportBtn) {
      exportBtn.onclick = function () {
        ui.exportCsv(
          'thong-ke-lop-mathviz.csv',
          ['Học sinh', 'Lớp', 'Số bài nộp', 'Điểm TB', 'Cao nhất', 'Trạng thái'],
          filtered.map(function (r) {
            return [r.st.name, r.st.className || '', r.count, r.count ? r.avg.toFixed(2) : '', r.count ? r.best.toFixed(2) : '', r.weak ? 'Cần ôn bù' : (r.count ? 'Ổn định' : 'Chưa nộp bài')];
          })
        );
        ui.toast('Đã xuất file CSV thống kê lớp!', 'success');
      };
    }

    return summary;
  }

  function render() {
    destroyCharts();

    if (attempts.length === 0 && users.length === 0) {
      badgesEl.innerHTML = '';
      analyticsWrap.classList.add('hidden');
      stateHost.innerHTML = ui.renderEmptyState('Chưa có dữ liệu thống kê lớp', 'Hãy kiểm tra nguồn dữ liệu hoặc chờ học sinh hoàn thành bài thi.');
      ui.refreshIcons();
      return;
    }

    stateHost.innerHTML = '';
    analyticsWrap.classList.remove('hidden');

    var valid = attempts.filter(function (a) { return a.status !== 'voided'; });
    var avg = valid.length ? valid.reduce(function (s, a) { return s + (a.adjustedScore != null ? a.adjustedScore : a.score); }, 0) / valid.length : 0;

    var allSummary = renderStudentTable(valid);
    var weakCount = allSummary.filter(function (s) { return s.weak; }).length;

    badgesEl.innerHTML =
      '<span class="badge badge-indigo">Tổng lượt nộp: ' + valid.length + '</span>' +
      '<span class="badge badge-emerald">Điểm TB lớp: ' + ui.formatScoreVN(avg) + '</span>' +
      '<span class="badge badge-rose">Cần hỗ trợ (&lt; 6,0): ' + weakCount + ' HS</span>';

    var diffBuckets = computeDifficultyStats(valid);
    var diffKeys = ['de', 'trung_binh', 'kho'];
    if (diffSummaryEl) {
      diffSummaryEl.innerHTML = diffKeys.map(function (k) {
        var b = diffBuckets[k];
        var pct = b.total ? Math.round((b.correct / b.total) * 100) : 0;
        var cls = k === 'de' ? 'badge-emerald' : (k === 'trung_binh' ? 'badge-amber' : 'badge-rose');
        return '<span class="badge ' + cls + '">' + b.label + ': ' + pct + '% (' + b.correct + '/' + b.total + ')</span>';
      }).join('');
    }

    if (!window.Chart) return;
    var isDark = ui.getTheme() === 'dark';
    var tick = isDark ? '#94a3b8' : '#475569';
    var grid = isDark ? '#1e293b' : '#e2e8f0';

    var bins = [0, 0, 0, 0, 0];
    valid.forEach(function (a) {
      var s = a.adjustedScore != null ? a.adjustedScore : a.score;
      if (s < 4) bins[0]++; else if (s < 5.5) bins[1]++; else if (s < 7) bins[2]++; else if (s < 8.5) bins[3]++; else bins[4]++;
    });
    charts.push(new window.Chart(document.getElementById('cs-hist'), {
      type: 'bar',
      data: { labels: ['0–4', '4–5,5', '5,5–7', '7–8,5', '8,5–10'], datasets: [{ label: 'Số lượt', data: bins, backgroundColor: '#4F46E5', borderRadius: 8 }] },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: tick }, grid: { color: grid } }, y: { beginAtZero: true, ticks: { color: tick, stepSize: 1 }, grid: { color: grid } } } },
    }));

    var map = {};
    valid.forEach(function (a) {
      Object.keys(a.correctByDang || {}).forEach(function (k) {
        var v = a.correctByDang[k];
        if (!map[k]) map[k] = { label: v.label, correct: 0, total: 0 };
        map[k].correct += v.correct; map[k].total += v.total;
      });
    });
    var dList = Object.values(map);
    charts.push(new window.Chart(document.getElementById('cs-dang'), {
      type: 'bar',
      data: {
        labels: dList.map(function (x) { return x.label; }),
        datasets: [{ label: '% đúng', data: dList.map(function (x) { return x.total ? Math.round((x.correct / x.total) * 100) : 0; }), backgroundColor: '#10B981', borderRadius: 6 }],
      },
      options: {
        indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } },
        scales: {
          x: { min: 0, max: 100, ticks: { color: tick }, grid: { color: grid } },
          y: { ticks: { color: tick, autoSkip: false, font: { size: 10.5 } }, grid: { display: false } },
        },
      },
    }));

    charts.push(new window.Chart(document.getElementById('cs-diff'), {
      type: 'bar',
      data: {
        labels: diffKeys.map(function (k) { return diffBuckets[k].label; }),
        datasets: [{
          label: '% đúng theo độ khó',
          data: diffKeys.map(function (k) {
            var b = diffBuckets[k];
            return b.total ? Math.round((b.correct / b.total) * 100) : 0;
          }),
          backgroundColor: ['#10B981', '#F59E0B', '#EF4444'],
          borderRadius: 8,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: tick }, grid: { color: grid } },
          y: { min: 0, max: 100, ticks: { color: tick }, grid: { color: grid } },
        },
      },
    }));
  }

  async function load() {
    destroyCharts();
    badgesEl.innerHTML = '';
    analyticsWrap.classList.add('hidden');
    stateHost.innerHTML = ui.renderLoadingSkeleton(4);
    try {
      var res = await Promise.all([
        MV.api.getAttempts(),
        MV.api.getUsers(),
        MV.api.getExams(),
        MV.api.getQuestions(),
      ]);
      attempts = res[0] || [];
      users = res[1] || [];
      exams = res[2] || [];
      questions = res[3] || [];
      populateFilters();
      render();
    } catch (err) {
      stateHost.innerHTML = ui.renderErrorState(err.message, 'cs-retry');
      var r = document.getElementById('cs-retry');
      if (r) r.addEventListener('click', load);
      ui.refreshIcons();
    }
  }

  [searchInp, classSel, examSel, weakSel].forEach(function (el) {
    if (el) {
      el.addEventListener(el === searchInp ? 'input' : 'change', function () {
        var valid = attempts.filter(function (a) { return a.status !== 'voided'; });
        renderStudentTable(valid);
      });
    }
  });
  document.addEventListener('mathviz:themechange', render);
  document.addEventListener('mathviz:qachange', load);
  load();
});
