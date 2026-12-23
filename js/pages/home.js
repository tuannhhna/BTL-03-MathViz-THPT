/* ============================================================================
   MathViz THPT — Homepage Controller (index.html)
   Hero Oxy spotlight + GSAP SVG draw + Preview Card + Bento Grid + Mini-Quiz + Chart.js + Leaderboard
   ============================================================================ */
document.addEventListener('DOMContentLoaded', function () {
  var MV = window.MathViz;
  var ui = MV.ui;
  var db = MV.api.readDbSync();
  var user = MV.auth.getCurrentUser();

  ui.mountPublicLayout('index');

  /* --- Hero SVG Curve Draw & Mouse Spotlight --- */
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

  /* --- Dynamic Hero Stats --- */
  var pubExams = db.exams.filter(function (e) { return e.status === 'published'; }).length;
  var studentCount = db.users.filter(function (u) { return u.role === 'student'; }).length;
  var validAttempts = db.attempts.filter(function (a) { return a.status !== 'voided'; });
  var avgScore = validAttempts.length
    ? validAttempts.reduce(function (s, a) { return s + (a.adjustedScore != null ? a.adjustedScore : a.score); }, 0) / validAttempts.length
    : 8.1;

  var statExams = document.getElementById('stat-exams');
  var statStudents = document.getElementById('stat-students');
  var statAvg = document.getElementById('stat-avg');
  if (statExams) statExams.dataset.counter = String(pubExams * 24 + 12);
  if (statStudents) statStudents.dataset.counter = String(db.siteSettings.weeklyNewsletterCount + studentCount);
  if (statAvg) {
    statAvg.dataset.counter = avgScore.toFixed(1);
    statAvg.dataset.decimals = '1';
  }
  ui.animateCounters();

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

  /* --- Bento Grid (5 Core Topics + Grade 10/11/12 Filter + QA States) --- */
  var bentoHost = document.getElementById('home-bento-grid');
  var gradeFilterHost = document.getElementById('home-grade-filter');
  var lbBody = document.getElementById('home-leaderboard-body');
  var activeGrade = 'all';
  var cachedTopics = db.topics.slice();
  var iconMap = { function: 'square-function', integral: 'sigma', cube: 'box', probability: 'target', chart: 'bar-chart-3', sigma: 'sigma', triangle: 'compass' };

  function renderBentoTopics(list) {
    if (!bentoHost) return;
    var activeTopics = (list || []).filter(function (t) { return t.status === 'active'; });
    var filtered = activeGrade === 'all'
      ? activeTopics.filter(function (t) { return t.featuredOnHome; }).sort(function (a, b) { return a.order - b.order; }).slice(0, 5)
      : activeTopics.filter(function (t) { return String(t.grade) === String(activeGrade); }).sort(function (a, b) { return a.order - b.order; });

    if (filtered.length === 0) {
      bentoHost.innerHTML = '<div style="grid-column:1 / -1">' +
        ui.renderEmptyState(
          'Chưa có chuyên đề phù hợp',
          'Thử chuyển sang khối lớp khác hoặc đặt lại bộ lọc / tắt chế độ Rỗng trong bảng QA.',
          '<button type="button" class="btn btn-outline btn-sm" id="home-reset-filter">Xem tất cả khối lớp</button>'
        ) +
      '</div>';
      var resetBtn = document.getElementById('home-reset-filter');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          activeGrade = 'all';
          syncGradeButtons();
          if (MV.api.getQAMode() === 'empty') {
            MV.api.setQAMode('normal');
            document.dispatchEvent(new CustomEvent('mathviz:qachange', { detail: { mode: 'normal' } }));
          } else {
            renderBentoTopics(cachedTopics);
          }
        });
      }
      ui.refreshIcons();
      return;
    }

    bentoHost.innerHTML = filtered.map(function (t, idx) {
      var pct = t.totalExercises > 0 ? Math.min(100, Math.round((t.completedExercises / t.totalExercises) * 100)) : 0;
      var spanCls = (activeGrade === 'all' && idx === 0) ? 'bento-span-4' : 'bento-span-2';
      var href = user ? ('lesson-view.html?topic=' + t.id) : ('topics.html?grade=' + t.grade);
      return (
        '<a href="' + href + '" class="spotlight-card reveal-item ' + spanCls + '">' +
          '<div class="bento-card-inner">' +
            '<div class="flex items-start justify-between gap-2">' +
              '<div class="topic-icon-box icon-' + t.colorToken + '"><i data-lucide="' + (iconMap[t.iconKey] || 'book-open') + '"></i></div>' +
              '<span class="badge badge-' + t.colorToken + '">Lớp ' + t.grade + '</span>' +
            '</div>' +
            '<h3 style="margin-top:16px;font-size:1.15rem;font-weight:800">' + ui.escapeHtml(t.title) + '</h3>' +
            '<p class="text-muted mt-2" style="font-size:0.86rem;line-height:1.58;flex:1">' + ui.renderMathInText(t.description) + '</p>' +
            '<div style="margin-top:24px">' +
              '<div class="flex justify-between mb-2" style="font-size:0.76rem;font-weight:700">' +
                '<span class="text-muted">' + t.completedExercises + '/' + t.totalExercises + ' bài tập</span>' +
                '<span class="font-mono tabular-nums">' + pct + '%</span>' +
              '</div>' +
              '<div class="progress-track"><div class="progress-fill ' + t.colorToken + '" data-progress-width="' + pct + '" style="width:' + pct + '%"></div></div>' +
            '</div>' +
          '</div>' +
        '</a>'
      );
    }).join('');
    ui.initSpotlightCards(bentoHost);
    ui.refreshIcons();
  }

  function renderLeaderboardRows(mode, errMsg) {
    if (!lbBody) return;
    if (mode === 'loading') {
      lbBody.innerHTML = '<tr><td colspan="6"><div class="skeleton-line" style="height:28px;width:100%"></div></td></tr>' +
        '<tr><td colspan="6"><div class="skeleton-line" style="height:28px;width:100%"></div></td></tr>' +
        '<tr><td colspan="6"><div class="skeleton-line" style="height:28px;width:100%"></div></td></tr>';
      return;
    }
    if (mode === 'empty') {
      lbBody.innerHTML = '<tr><td colspan="6" class="text-center text-muted" style="padding:24px">Chưa có dữ liệu xếp hạng trong tuần này.</td></tr>';
      return;
    }
    if (mode === 'error') {
      lbBody.innerHTML = '<tr><td colspan="6" class="text-center text-danger" style="padding:24px">' + ui.escapeHtml(errMsg || 'Không thể tải bảng xếp hạng.') + '</td></tr>';
      return;
    }
    var curDb = MV.api.readDbSync();
    var rows = curDb.users
      .filter(function (u) { return u.role === 'student' && u.status === 'active'; })
      .map(function (s) {
        var list = curDb.attempts.filter(function (a) { return a.studentId === s.id && a.status !== 'voided'; });
        var best = list.length ? Math.max.apply(null, list.map(function (a) { return a.adjustedScore != null ? a.adjustedScore : a.score; })) : 0;
        var avg = list.length ? list.reduce(function (sum, a) { return sum + (a.adjustedScore != null ? a.adjustedScore : a.score); }, 0) / list.length : 0;
        return { user: s, best: best, avg: avg };
      })
      .sort(function (a, b) { return b.best - a.best || b.user.streakDays - a.user.streakDays; })
      .slice(0, 5);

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

  function syncGradeButtons() {
    if (!gradeFilterHost) return;
    gradeFilterHost.querySelectorAll('[data-grade-filter]').forEach(function (btn) {
      var isAct = btn.dataset.gradeFilter === activeGrade;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });
  }

  if (gradeFilterHost) {
    gradeFilterHost.querySelectorAll('[data-grade-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeGrade = btn.dataset.gradeFilter;
        syncGradeButtons();
        if (MV.api.getQAMode() === 'normal') {
          renderBentoTopics(cachedTopics);
        } else {
          loadHomeDynamic();
        }
      });
    });
  }

  async function loadHomeDynamic() {
    var mode = MV.api.getQAMode();
    if (mode === 'loading') {
      if (bentoHost) bentoHost.innerHTML = '<div style="grid-column:1 / -1">' + ui.renderLoadingSkeleton(3) + '</div>';
      renderLeaderboardRows('loading');
      return;
    }
    if (mode === 'empty') {
      renderBentoTopics([]);
      renderLeaderboardRows('empty');
      return;
    }
    if (mode === 'error') {
      try {
        await MV.api.getTopics();
      } catch (err) {
        if (bentoHost) {
          bentoHost.innerHTML = '<div style="grid-column:1 / -1">' + ui.renderErrorState(err.message, 'home-retry-btn') + '</div>';
          var retryBtn = document.getElementById('home-retry-btn');
          if (retryBtn) {
            retryBtn.addEventListener('click', function () {
              MV.api.setQAMode('normal');
              document.dispatchEvent(new CustomEvent('mathviz:qachange', { detail: { mode: 'normal' } }));
            });
          }
        }
        renderLeaderboardRows('error', err.message);
        ui.refreshIcons();
      }
      return;
    }
    // Normal mode: render immediately from local db seed/storage, then sync from getTopics()
    renderBentoTopics(cachedTopics);
    renderLeaderboardRows('normal');
    try {
      cachedTopics = await MV.api.getTopics();
      renderBentoTopics(cachedTopics);
    } catch (err) {
      if (bentoHost) {
        bentoHost.innerHTML = '<div style="grid-column:1 / -1">' + ui.renderErrorState(err.message, 'home-retry-btn') + '</div>';
        var rBtn = document.getElementById('home-retry-btn');
        if (rBtn) rBtn.addEventListener('click', loadHomeDynamic);
        ui.refreshIcons();
      }
    }
  }

  loadHomeDynamic();
  document.addEventListener('mathviz:qachange', loadHomeDynamic);

  /* --- Interactive Mini-Quiz (5 THPTQG 2025 questions) --- */
  var miniQuizHost = document.getElementById('home-mini-quiz-host');
  if (miniQuizHost) {
    var miniQs = [1, 2, 3, 4, 5].map(function (id) {
      return db.questions.find(function (q) { return q.id === id; });
    }).filter(Boolean);
    MV.exam.mountRunner(miniQuizHost, {
      questions: miniQs,
      durationMinutes: 10,
      isMini: true,
    });
  }

  /* --- Score Progression Chart (ALWAYS ascending chronological!) --- */
  var targetStudentId = (user && user.role === 'student') ? user.id : 1;
  var myAttempts = db.attempts
    .filter(function (a) { return a.studentId === targetStudentId && a.status !== 'voided'; })
    .slice()
    .sort(function (a, b) { return new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime(); });

  var trendLabels = myAttempts.map(function (_, i) { return 'Lần ' + (i + 1); });
  var trendScores = myAttempts.map(function (a) { return a.adjustedScore != null ? a.adjustedScore : a.score; });
  var delta = trendScores.length >= 2 ? trendScores[trendScores.length - 1] - trendScores[0] : 0;

  var deltaBadge = document.getElementById('home-delta-badge');
  if (deltaBadge) {
    deltaBadge.textContent = (delta >= 0 ? '+' : '') + ui.formatScoreVN(delta) + ' điểm sau ' + trendScores.length + ' đề';
  }
  var chartTitle = document.getElementById('home-chart-title');
  if (chartTitle) {
    chartTitle.textContent = 'Biểu đồ tiến bộ điểm số (' + (user && user.role === 'student' ? user.name : 'Học sinh mẫu: Nguyễn Văn A') + ')';
  }

  var scoreChartInstance = null;
  function renderScoreChart() {
    var canvas = document.getElementById('home-score-chart');
    if (!canvas || !window.Chart) return;
    if (scoreChartInstance) scoreChartInstance.destroy();
    var isDark = ui.getTheme() === 'dark';
    var tickColor = isDark ? '#94a3b8' : '#475569';
    var gridColor = isDark ? '#1e293b' : '#e2e8f0';
    scoreChartInstance = new window.Chart(canvas, {
      type: 'line',
      data: {
        labels: trendLabels,
        datasets: [{
          label: 'Điểm số',
          data: trendScores,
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
  renderScoreChart();
  document.addEventListener('mathviz:themechange', renderScoreChart);

  /* --- Streak Widget --- */
  var streakVal = document.getElementById('home-streak-val');
  if (streakVal) streakVal.dataset.counter = String((user && user.streakDays) || 14);
  var streakRow = document.getElementById('home-streak-row');
  if (streakRow) {
    streakRow.innerHTML = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(function (d, i) {
      return '<div class="streak-day"><div class="streak-dot ' + (i === 6 ? 'today' : '') + '">' + (i < 6 ? '✓' : 'Nay') + '</div><span>' + d + '</span></div>';
    }).join('');
  }

  /* --- Leaderboard initial draw handled by loadHomeDynamic() above --- */

  /* Update progress CTA link based on role */
  var progBtn = document.getElementById('home-progress-cta');
  if (progBtn && user) {
    progBtn.href = user.role === 'teacher' ? 'class-stats.html' : 'my-progress.html';
    progBtn.textContent = user.role === 'teacher' ? 'Xem thống kê lớp' : 'Mở bảng điểm của tôi';
  }

  ui.initSpotlightCards();
  ui.initMagneticButtons();
  ui.initScrollReveals();
  ui.animateCounters();
  ui.refreshIcons();
});
