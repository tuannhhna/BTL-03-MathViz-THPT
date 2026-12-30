/* ============================================================================
   MathViz THPT — Homepage Controller (index.html)
   Async MV.api + Loading/Empty/Error + mathviz:qachange + Hero + Bento + Mini-Quiz + Chart + Leaderboard
   ============================================================================ */
document.addEventListener('DOMContentLoaded', function () {
  var MV = window.MathViz;
  var ui = MV.ui;
  var user = MV.auth.getCurrentUser();

  ui.mountPublicLayout('index');

  /* --- Hero SVG Curve Draw & Mouse Spotlight (runs once) --- */
  var heroSection = document.getElementById('hero-section');
  var spot = document.getElementById('hero-spotlight');
  if (!ui.isReducedMotion()) {
    if (window.gsap) {
      document.querySelectorAll('[data-draw-path]').forEach(function (path, idx) {
        var len = path.getTotalLength();
        window.gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        window.gsap.to(path, {
          strokeDashoffset: 0,
          duration: idx === 0 ? 2.0 : 2.4,
          delay: 0.15 + idx * 0.25,
          ease: 'power3.out',
        });
      });
      window.gsap.from('[data-hero-stagger]', {
        y: 18, opacity: 0, duration: 0.65, stagger: 0.08, ease: 'power3.out', clearProps: 'transform,opacity',
      });
    }
    if (heroSection && spot && (!window.matchMedia || !window.matchMedia('(pointer: coarse)').matches)) {
      heroSection.addEventListener('pointermove', function (e) {
        var r = heroSection.getBoundingClientRect();
        var x = e.clientX - r.left - 240;
        var y = e.clientY - r.top - 240;
        if (window.gsap) window.gsap.to(spot, { x: x, y: y, duration: 0.55, ease: 'power3.out' });
        else spot.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      });
    }
  }

  /* --- Hero Interactive KaTeX Preview Card --- */
  var previewOptsHost = document.getElementById('hero-preview-options');
  var previewQ = document.getElementById('hero-preview-question');
  var previewFb = document.getElementById('hero-preview-feedback');
  if (previewQ) {
    previewQ.innerHTML = ui.renderMathInText('Tiệm cận ngang của đồ thị hàm số $y = \\frac{2x - 1}{x - 1}$ là đường thẳng nào dưới đây?');
  }
  if (previewOptsHost) {
    var previewOptions = ['$y = 2$', '$y = -1$', '$x = 1$', '$x = 2$'];
    var picked = null;
    function renderPreviewOpts() {
      previewOptsHost.innerHTML = previewOptions.map(function (opt, idx) {
        var cls = 'option-btn';
        if (picked !== null && idx === 0) cls += ' is-correct';
        else if (picked === idx && idx !== 0) cls += ' is-wrong';
        return '<button type="button" class="' + cls + '" data-hp-opt="' + idx + '">' +
          '<span class="flex items-center gap-2"><span class="opt-letter">' + String.fromCharCode(65 + idx) + '</span><span>' + ui.renderMathInText(opt) + '</span></span>' +
          (picked !== null && idx === 0 ? '<i data-lucide="check-circle-2" style="width:16px;height:16px;color:var(--success)"></i>' : '') +
          (picked === idx && idx !== 0 ? '<i data-lucide="x-circle" style="width:16px;height:16px;color:var(--danger)"></i>' : '') +
        '</button>';
      }).join('');
      previewOptsHost.querySelectorAll('[data-hp-opt]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          picked = Number(btn.dataset.hpOpt);
          renderPreviewOpts();
          if (previewFb) {
            previewFb.classList.remove('hidden');
            previewFb.innerHTML = '<div class="callout callout-success mt-3"><i data-lucide="sparkles"></i><span><strong>' +
              (picked === 0 ? 'Chính xác! ' : 'Gợi ý: ') + '</strong>' +
              ui.renderMathInText('Với $y = \\frac{ax+b}{cx+d}$, tiệm cận ngang là $y = \\frac{a}{c} = \\frac{2}{1} = 2$.') +
            '</span></div>';
          }
          ui.refreshIcons();
        });
      });
      ui.refreshIcons();
    }
    renderPreviewOpts();
  }

  /* Update progress CTA link based on role */
  var progBtn = document.getElementById('home-progress-cta');
  if (progBtn && user) {
    progBtn.href = user.role === 'teacher' ? 'class-stats.html' : 'my-progress.html';
    progBtn.textContent = user.role === 'teacher' ? 'Xem thống kê lớp' : 'Mở bảng điểm của tôi';
  }

  var scoreChartInstance = null;
  var currentTrendLabels = [];
  var currentTrendScores = [];

  function renderScoreChart() {
    var canvas = document.getElementById('home-score-chart');
    if (!canvas || !window.Chart) return;
    if (scoreChartInstance) {
      scoreChartInstance.destroy();
      scoreChartInstance = null;
    }
    var isDark = ui.getTheme() === 'dark';
    var tickColor = isDark ? '#94a3b8' : '#475569';
    var gridColor = isDark ? '#1e293b' : '#e2e8f0';
    scoreChartInstance = new window.Chart(canvas, {
      type: 'line',
      data: {
        labels: currentTrendLabels.length ? currentTrendLabels : ['Chưa có dữ liệu'],
        datasets: [{
          label: 'Điểm số',
          data: currentTrendScores.length ? currentTrendScores : [0],
          borderColor: '#4F46E5',
          backgroundColor: 'rgba(79,70,229,0.16)',
          borderWidth: 2.5,
          tension: 0.34,
          fill: true,
          pointRadius: 4,
          pointBackgroundColor: '#4F46E5',
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: tickColor }, grid: { color: gridColor } },
          y: { min: 0, max: 10, ticks: { color: tickColor }, grid: { color: gridColor } },
        },
      },
    });
  }
  document.addEventListener('mathviz:themechange', renderScoreChart);

  var bentoHost = document.getElementById('home-bento-grid');
  var miniQuizHost = document.getElementById('home-mini-quiz-host');
  var lbBody = document.getElementById('home-leaderboard-body');

  function setLoadingState() {
    if (bentoHost) bentoHost.innerHTML = '<div style="grid-column:1/-1">' + ui.renderLoadingSkeleton(3) + '</div>';
    if (miniQuizHost) miniQuizHost.innerHTML = ui.renderLoadingSkeleton(1);
    if (lbBody) lbBody.innerHTML = '<tr><td colspan="6" class="text-center text-muted" style="padding:24px">Đang tải bảng xếp hạng…</td></tr>';
  }

  async function loadHomeData() {
    setLoadingState();
    try {
      var results = await Promise.all([
        MV.api.getTopics(),
        MV.api.getExams(),
        MV.api.getQuestions(),
        MV.api.getAttempts(),
        MV.api.getUsers(),
        MV.api.getSiteSettings(),
        MV.api.getLessons(),
        MV.api.getCompletedLessonIds(),
      ]);
      var topics = results[0] || [];
      var exams = results[1] || [];
      var questions = results[2] || [];
      var attempts = results[3] || [];
      var users = results[4] || [];
      var siteSettings = results[5] || {};
      var lessons = results[6] || [];
      var completedMap = results[7] || {};
      var completedIds = user ? (completedMap[user.id] || []) : [];

      /* --- Dynamic Hero Stats --- */
      var pubExams = exams.filter(function (e) { return e.status === 'published'; }).length;
      var studentCount = users.filter(function (u) { return u.role === 'student'; }).length;
      var validAttempts = attempts.filter(function (a) { return a.status !== 'voided'; });
      var avgScore = validAttempts.length
        ? validAttempts.reduce(function (s, a) { return s + (a.adjustedScore != null ? a.adjustedScore : a.score); }, 0) / validAttempts.length
        : 0;

      var statExams = document.getElementById('stat-exams');
      var statStudents = document.getElementById('stat-students');
      var statAvg = document.getElementById('stat-avg');
      if (statExams) statExams.dataset.counter = String(pubExams > 0 ? pubExams * 24 + 12 : 0);
      if (statStudents) statStudents.dataset.counter = String((siteSettings.weeklyNewsletterCount || 0) + studentCount);
      if (statAvg) {
        statAvg.dataset.counter = avgScore.toFixed(1);
        statAvg.dataset.decimals = '1';
      }
      ui.animateCounters();

      /* --- Bento Grid (5 Core Topics) --- */
      if (bentoHost) {
        var iconMap = { function: 'square-function', integral: 'sigma', cube: 'box', probability: 'target', chart: 'bar-chart-3', sigma: 'sigma', triangle: 'compass' };
        var featured = topics.filter(function (t) { return t.status === 'active' && t.featuredOnHome; }).sort(function (a, b) { return a.order - b.order; }).slice(0, 5);
        if (featured.length === 0) {
          bentoHost.innerHTML = '<div style="grid-column:1/-1">' + ui.renderEmptyState('Chưa có chuyên đề nổi bật', 'Các chuyên đề đang được cập nhật hoặc chế độ QA Rỗng đang bật.', '<a href="topics.html" class="btn btn-outline btn-sm">Xem danh sách chuyên đề</a>') + '</div>';
        } else {
          bentoHost.innerHTML = featured.map(function (t, idx) {
            var pubLessons = lessons.filter(function (l) { return l.topicId === t.id && l.status === 'published'; });
            var lCount = pubLessons.length;
            var doneCount = user ? pubLessons.filter(function (l) { return completedIds.indexOf(l.id) >= 0; }).length : 0;
            var pct = (user && lCount > 0) ? Math.round((doneCount / lCount) * 100) : 0;
            var progressText = (user && lCount > 0)
              ? (doneCount + '/' + lCount + ' bài đã học • ' + t.totalExercises + ' bài tập')
              : (lCount + ' bài giảng • ' + t.totalExercises + ' bài tập');
            var spanCls = idx === 0 ? 'bento-span-4' : 'bento-span-2';
            var href = user ? ('lesson-view.html?topic=' + t.id) : ('topics.html?grade=' + t.grade);
            return (
              '<a href="' + href + '" class="spotlight-card reveal-item is-visible ' + spanCls + '">' +
                '<div class="bento-card-inner">' +
                  '<div class="flex items-start justify-between gap-2">' +
                    '<div class="topic-icon-box icon-' + t.colorToken + '"><i data-lucide="' + (iconMap[t.iconKey] || 'book-open') + '"></i></div>' +
                    '<span class="badge badge-' + t.colorToken + '">Lớp ' + t.grade + '</span>' +
                  '</div>' +
                  '<h3 style="margin-top:16px;font-size:1.15rem;font-weight:800">' + ui.escapeHtml(t.title) + '</h3>' +
                  '<p class="text-muted mt-2" style="font-size:0.86rem;line-height:1.58;flex:1">' + ui.renderMathInText(t.description) + '</p>' +
                  '<div style="margin-top:24px">' +
                    '<div class="flex justify-between mb-2" style="font-size:0.76rem;font-weight:700">' +
                      '<span class="text-muted">' + progressText + '</span>' +
                      '<span class="font-mono tabular-nums">' + pct + '%</span>' +
                    '</div>' +
                    '<div class="progress-track"><div class="progress-fill ' + t.colorToken + '" data-progress-width="' + pct + '" style="width:' + pct + '%"></div></div>' +
                  '</div>' +
                '</div>' +
              '</a>'
            );
          }).join('');
        }
      }

      /* --- Interactive Mini-Quiz (5 THPTQG 2025 questions) --- */
      if (miniQuizHost) {
        var miniQs = [1, 2, 3, 4, 5].map(function (id) {
          return questions.find(function (q) { return q.id === id && q.status !== 'archived'; });
        }).filter(Boolean);
        if (miniQs.length === 0) {
          miniQs = questions.filter(function (q) { return q.status !== 'archived'; }).slice(0, 5);
        }
        if (miniQs.length === 0) {
          miniQuizHost.innerHTML = ui.renderEmptyState('Chưa có câu hỏi luyện nhanh', 'Ngân hàng câu hỏi hiện đang trống.');
        } else {
          MV.exam.mountRunner(miniQuizHost, {
            questions: miniQs,
            durationMinutes: 10,
            isMini: true,
          });
        }
      }

      /* --- Score Progression Chart (ALWAYS ascending chronological!) --- */
      var targetStudentId = (user && user.role === 'student') ? user.id : 1;
      var myAttempts = attempts
        .filter(function (a) { return a.studentId === targetStudentId && a.status !== 'voided'; })
        .slice()
        .sort(function (a, b) { return new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime(); });

      currentTrendLabels = myAttempts.map(function (_, i) { return 'Lần ' + (i + 1); });
      currentTrendScores = myAttempts.map(function (a) { return a.adjustedScore != null ? a.adjustedScore : a.score; });
      var delta = currentTrendScores.length >= 2 ? currentTrendScores[currentTrendScores.length - 1] - currentTrendScores[0] : 0;

      var deltaBadge = document.getElementById('home-delta-badge');
      if (deltaBadge) {
        deltaBadge.textContent = (delta >= 0 ? '+' : '') + ui.formatScoreVN(delta) + ' điểm sau ' + currentTrendScores.length + ' đề';
      }
      var chartTitle = document.getElementById('home-chart-title');
      if (chartTitle) {
        chartTitle.textContent = 'Biểu đồ tiến bộ điểm số (' + (user && user.role === 'student' ? user.name : 'Học sinh mẫu: Nguyễn Văn A') + ')';
      }
      renderScoreChart();

      /* --- Streak Widget --- */
      var streakDays = user ? (Number(user.streakDays) || 0) : 14;
      var activePastDays = Math.min(6, streakDays);
      var streakVal = document.getElementById('home-streak-val');
      if (streakVal) {
        streakVal.dataset.counter = String(streakDays);
        ui.animateCounters();
      }
      var streakRow = document.getElementById('home-streak-row');
      if (streakRow) {
        streakRow.innerHTML = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(function (d, i) {
          var isToday = i === 6;
          var isDone = !isToday && i >= 6 - activePastDays;
          var cls = isToday ? 'today' : (isDone ? '' : 'is-idle');
          var mark = isToday ? 'Nay' : (isDone ? '✓' : '–');
          return '<div class="streak-day"><div class="streak-dot ' + cls + '">' + mark + '</div><span>' + d + '</span></div>';
        }).join('');
      }

      /* --- Symbolic Leaderboard --- */
      if (lbBody) {
        var rows = users
          .filter(function (u) { return u.role === 'student' && u.status === 'active'; })
          .map(function (s) {
            var list = attempts.filter(function (a) { return a.studentId === s.id && a.status !== 'voided'; });
            var best = list.length ? Math.max.apply(null, list.map(function (a) { return a.adjustedScore != null ? a.adjustedScore : a.score; })) : 0;
            var avg = list.length ? list.reduce(function (sum, a) { return sum + (a.adjustedScore != null ? a.adjustedScore : a.score); }, 0) / list.length : 0;
            return { user: s, best: best, avg: avg };
          })
          .sort(function (a, b) { return b.best - a.best || b.user.streakDays - a.user.streakDays; })
          .slice(0, 5);

        if (rows.length === 0) {
          lbBody.innerHTML = '<tr><td colspan="6" class="text-center text-muted" style="padding:24px">Chưa có dữ liệu bảng xếp hạng.</td></tr>';
        } else {
          lbBody.innerHTML = rows.map(function (r, idx) {
            var bCls = idx === 0 ? 'badge-amber' : idx === 1 ? 'badge-indigo' : idx === 2 ? 'badge-emerald' : '';
            return '<tr>' +
              '<td><span class="badge ' + bCls + ' font-mono tabular-nums">#' + (idx + 1) + '</span></td>' +
              '<td><div class="flex items-center gap-2"><span class="avatar-chip avatar-chip-lg">' + ui.escapeHtml(r.user.avatarInitials) + '</span><strong>' + ui.escapeHtml(r.user.name) + '</strong></div></td>' +
              '<td class="text-muted">' + ui.escapeHtml(r.user.className) + '</td>' +
              '<td class="font-mono text-warning tabular-nums" style="font-weight:700">' + r.user.streakDays + ' ngày</td>' +
              '<td class="font-mono text-secondary tabular-nums">' + ui.formatScoreVN(r.avg) + '</td>' +
              '<td class="text-right font-mono text-success tabular-nums" style="font-weight:800">' + ui.formatScoreVN(r.best) + '</td>' +
            '</tr>';
          }).join('');
        }
      }

      ui.initSpotlightCards();
      ui.initMagneticButtons();
      ui.initScrollReveals();
      ui.refreshIcons();
    } catch (err) {
      if (bentoHost) {
        bentoHost.innerHTML = '<div style="grid-column:1/-1">' + ui.renderErrorState(err.message, 'home-bento-retry') + '</div>';
        var rb = document.getElementById('home-bento-retry');
        if (rb) rb.addEventListener('click', loadHomeData);
      }
      if (miniQuizHost) {
        miniQuizHost.innerHTML = ui.renderErrorState(err.message, 'home-quiz-retry');
        var rq = document.getElementById('home-quiz-retry');
        if (rq) rq.addEventListener('click', loadHomeData);
      }
      if (lbBody) {
        lbBody.innerHTML = '<tr><td colspan="6" class="text-center text-danger" style="padding:20px">' + ui.escapeHtml(err.message) + '</td></tr>';
      }
      ui.refreshIcons();
    }
  }

  document.addEventListener('mathviz:qachange', loadHomeData);
  loadHomeData();
});
