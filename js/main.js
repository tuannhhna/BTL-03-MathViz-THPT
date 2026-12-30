/* ============================================================================
   MathViz THPT — Shared UI Helpers, KaTeX, Dual Layouts & Motion
   ============================================================================ */
(function () {
  window.MathViz = window.MathViz || {};

  var THEME_KEY = 'mathviz_theme';
  var REDUCED_KEY = 'mathviz_reduced_motion';
  var KATEX_KEY = 'mathviz_katex_scale';
  var UI_FONT_KEY = 'mathviz_ui_font_scale';
  var NOTIF_PREF_KEY = 'mathviz_notifications_enabled';

  /* ---------- Escaping & Formatting ---------- */
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderAvatarChipHtml(u, extraClass) {
    var cls = 'avatar-chip' + (extraClass ? ' ' + extraClass : '');
    if (!u) return '<span class="' + cls + '">MV</span>';
    var url = (u.avatarUrl || '').trim();
    if (url && /^(https?:\/\/|data:image\/)/i.test(url)) {
      return '<span class="' + cls + '" data-mv-user-avatar style="overflow:hidden;background:var(--surface-muted)"><img src="' + escapeHtml(url) + '" alt="' + escapeHtml(u.name || 'Avatar') + '" style="width:100%;height:100%;object-fit:cover;display:block"></span>';
    }
    var bg = u.avatarColor ? ' style="background:' + escapeHtml(u.avatarColor) + '"' : '';
    return '<span class="' + cls + '" data-mv-user-avatar' + bg + '>' + escapeHtml(u.avatarInitials || 'MV') + '</span>';
  }

  function refreshHeaderAvatar(u) {
    var cur = u || (window.MathViz.auth && window.MathViz.auth.getCurrentUser ? window.MathViz.auth.getCurrentUser() : null);
    if (!cur) return;
    document.querySelectorAll('[data-mv-user-avatar]').forEach(function (el) {
      var extra = el.classList.contains('avatar-chip-lg') ? 'avatar-chip-lg' : '';
      var tmp = document.createElement('div');
      tmp.innerHTML = renderAvatarChipHtml(cur, extra);
      if (tmp.firstChild) el.replaceWith(tmp.firstChild);
    });
    document.querySelectorAll('.user-name-label').forEach(function (el) {
      el.textContent = cur.name;
    });
  }

  document.addEventListener('mathviz:profilechange', function (e) {
    refreshHeaderAvatar(e && e.detail ? e.detail : null);
  });

  function formatNumberVN(val, digits) {
    return new Intl.NumberFormat('vi-VN', {
      minimumFractionDigits: digits || 0,
      maximumFractionDigits: digits || 0,
    }).format(Number(val) || 0);
  }

  function formatScoreVN(score) {
    return new Intl.NumberFormat('vi-VN', {
      minimumFractionDigits: 1,
      maximumFractionDigits: 2,
    }).format(Number(score) || 0);
  }

  function formatDateVN(iso) {
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return iso;
      return new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(d);
    } catch (e) { return iso; }
  }

  function formatDateTimeVN(iso) {
    try {
      var d = new Date(iso);
      if (isNaN(d.getTime())) return iso;
      return new Intl.DateTimeFormat('vi-VN', {
        day: '2-digit', month: '2-digit', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      }).format(d);
    } catch (e) { return iso; }
  }

  function formatMMSS(totalSeconds) {
    var safe = Math.max(0, Math.floor(totalSeconds || 0));
    var m = Math.floor(safe / 60);
    var s = safe % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function getRoleLabel(role) {
    if (role === 'student') return 'Học sinh';
    if (role === 'teacher') return 'Giáo viên';
    if (role === 'admin') return 'Quản trị viên';
    return 'Khách';
  }

  function getStatusLabel(status) {
    if (status === 'active') return 'Hoạt động';
    if (status === 'pending') return 'Chờ duyệt';
    if (status === 'disabled') return 'Vô hiệu hóa';
    if (status === 'rejected') return 'Bị từ chối';
    return status;
  }

  function getDifficultyLabel(level) {
    if (level === 'de') return 'Nhận biết';
    if (level === 'trung_binh') return 'Thông hiểu - Vận dụng';
    return 'Vận dụng cao';
  }

  function getFormatLabel(fmt) {
    if (fmt === 'trac_nghiem') return 'Trắc nghiệm 4 lựa chọn';
    if (fmt === 'dung_sai') return 'Đúng / Sai (4 ý)';
    return 'Trả lời ngắn';
  }

  function getQueryParam(name) {
    try {
      return new URLSearchParams(window.location.search).get(name);
    } catch (e) { return null; }
  }

  function exportCsv(filename, headers, rows) {
    function esc(v) {
      var s = String(v == null ? '' : v);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }
    var csv = [headers.map(esc).join(',')].concat(rows.map(function (r) { return r.map(esc).join(','); })).join('\n');
    var blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /* ---------- KaTeX Rendering ---------- */
  function renderLatex(tex, displayMode) {
    if (window.katex && typeof window.katex.renderToString === 'function') {
      try {
        return window.katex.renderToString(tex, {
          displayMode: !!displayMode,
          throwOnError: false,
          strict: false,
          trust: false,
        });
      } catch (e) {}
    }
    return '<span class="font-mono">' + escapeHtml(tex) + '</span>';
  }

  function renderMathInText(text) {
    var src = String(text == null ? '' : text);
    var regex = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;
    var out = '';
    var last = 0;
    var match;
    while ((match = regex.exec(src)) !== null) {
      if (match.index > last) {
        out += escapeHtml(src.slice(last, match.index));
      }
      var raw = match[0];
      if (raw.slice(0, 2) === '$$' && raw.slice(-2) === '$$') {
        out += '<span class="katex-wrapper" style="display:block;margin:8px 0;overflow-x:auto">' + renderLatex(raw.slice(2, -2).trim(), true) + '</span>';
      } else {
        out += '<span class="katex-wrapper">' + renderLatex(raw.slice(1, -1).trim(), false) + '</span>';
      }
      last = regex.lastIndex;
    }
    if (last < src.length) {
      out += escapeHtml(src.slice(last));
    }
    return out;
  }

  function renderMathBlock(latex) {
    return '<div class="katex-wrapper" style="overflow-x:auto">' + renderLatex(latex, true) + '</div>';
  }

  /* ---------- Theme, Reduced Motion & KaTeX Scale ---------- */
  function getTheme() {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
    } catch (e) { return 'light'; }
  }

  function applyTheme(theme) {
    var isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#0B0F19' : '#F8FAFC');
    try { localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light'); } catch (e) {}
    document.dispatchEvent(new CustomEvent('mathviz:themechange', { detail: { theme: theme } }));
  }

  function toggleTheme() {
    applyTheme(getTheme() === 'light' ? 'dark' : 'light');
    refreshIcons();
  }

  function isReducedMotion() {
    try {
      if (localStorage.getItem(REDUCED_KEY) === 'true') return true;
    } catch (e) {}
    return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function applyReducedMotion(enabled) {
    document.documentElement.classList.toggle('reduce-motion-active', !!enabled);
    try { localStorage.setItem(REDUCED_KEY, enabled ? 'true' : 'false'); } catch (e) {}
  }

  function getKatexScale() {
    try {
      var s = localStorage.getItem(KATEX_KEY);
      if (s === 'sm' || s === 'md' || s === 'lg') return s;
    } catch (e) {}
    return 'md';
  }

  function applyKatexScale(mode) {
    var map = { sm: '0.94', md: '1', lg: '1.14' };
    document.documentElement.style.setProperty('--katex-scale', map[mode] || '1');
    try { localStorage.setItem(KATEX_KEY, mode); } catch (e) {}
  }

  function getUiFontScale() {
    try {
      var s = localStorage.getItem(UI_FONT_KEY);
      if (s === 'sm' || s === 'md' || s === 'lg') return s;
    } catch (e) {}
    return 'md';
  }

  function applyUiFontScale(mode) {
    var normalized = (mode === 'sm' || mode === 'lg') ? mode : 'md';
    var map = { sm: '0.9375', md: '1', lg: '1.08' };
    document.documentElement.style.setProperty('--ui-font-scale', map[normalized]);
    try { localStorage.setItem(UI_FONT_KEY, normalized); } catch (e) {}
  }

  function isNotificationsEnabled() {
    try {
      return localStorage.getItem(NOTIF_PREF_KEY) !== 'false';
    } catch (e) { return true; }
  }

  function setNotificationsEnabled(enabled) {
    var flag = !!enabled;
    try { localStorage.setItem(NOTIF_PREF_KEY, flag ? 'true' : 'false'); } catch (e) {}
    document.querySelectorAll('.notif-dot').forEach(function (dot) {
      dot.classList.toggle('hidden', !flag);
    });
    document.dispatchEvent(new CustomEvent('mathviz:notifprefchange', { detail: { enabled: flag } }));
  }

  /* Apply saved preferences immediately */
  applyTheme(getTheme());
  applyReducedMotion((function () { try { return localStorage.getItem(REDUCED_KEY) === 'true'; } catch (e) { return false; } })());
  applyKatexScale(getKatexScale());
  applyUiFontScale(getUiFontScale());

  /* ---------- Icons ---------- */
  function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      try { window.lucide.createIcons(); } catch (e) {}
    }
  }

  /* ---------- Toasts ---------- */
  function ensureToastContainer() {
    var box = document.getElementById('mv-toast-container');
    if (!box) {
      box = document.createElement('div');
      box.id = 'mv-toast-container';
      box.className = 'toast-container';
      box.setAttribute('aria-live', 'polite');
      document.body.appendChild(box);
    }
    return box;
  }

  function toast(message, type) {
    var box = ensureToastContainer();
    var el = document.createElement('div');
    el.className = 'toast toast-' + (type || 'info');
    el.textContent = message;
    box.appendChild(el);
    setTimeout(function () {
      el.style.opacity = '0';
      el.style.transform = 'translateX(16px)';
      el.style.transition = 'opacity 180ms ease, transform 180ms ease';
      setTimeout(function () { el.remove(); }, 200);
    }, 3200);
  }

  /* ---------- Modals & Confirm Dialog ---------- */
  function closeModal() {
    var existing = document.getElementById('mv-modal-backdrop');
    if (existing) existing.remove();
    document.body.style.overflow = '';
  }

  function openModal(opts) {
    closeModal();
    var backdrop = document.createElement('div');
    backdrop.id = 'mv-modal-backdrop';
    backdrop.className = 'modal-backdrop';
    backdrop.setAttribute('role', 'dialog');
    backdrop.setAttribute('aria-modal', 'true');
    backdrop.innerHTML =
      '<div class="modal-panel ' + (opts.small ? 'sm' : '') + '">' +
        '<div class="modal-head">' +
          '<div>' +
            '<h2 style="font-size:1.1rem;font-weight:800">' + escapeHtml(opts.title || '') + '</h2>' +
            (opts.description ? '<p class="text-muted" style="font-size:0.82rem;margin-top:3px">' + escapeHtml(opts.description) + '</p>' : '') +
          '</div>' +
          '<button type="button" class="btn btn-ghost btn-icon" data-close-modal aria-label="Đóng hộp thoại">' +
            '<i data-lucide="x"></i>' +
          '</button>' +
        '</div>' +
        '<div class="modal-body" id="mv-modal-body">' + (opts.html || '') + '</div>' +
      '</div>';
    document.body.appendChild(backdrop);
    document.body.style.overflow = 'hidden';

    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop || e.target.closest('[data-close-modal]')) {
        closeModal();
      }
    });
    var onEsc = function (e) {
      if (e.key === 'Escape') {
        closeModal();
        window.removeEventListener('keydown', onEsc);
      }
    };
    window.addEventListener('keydown', onEsc);
    refreshIcons();
    if (typeof opts.onMount === 'function') opts.onMount(backdrop.querySelector('#mv-modal-body'));
    return backdrop;
  }

  function confirmDialog(opts) {
    openModal({
      title: opts.title || 'Xác nhận thao tác',
      small: true,
      html:
        '<p class="text-secondary" style="font-size:0.88rem;line-height:1.6">' + escapeHtml(opts.message || '') + '</p>' +
        '<div class="flex justify-end gap-2 mt-6">' +
          '<button type="button" class="btn btn-outline btn-sm" data-close-modal>' + escapeHtml(opts.cancelText || 'Hủy') + '</button>' +
          '<button type="button" class="btn ' + (opts.variant === 'primary' ? 'btn-primary' : 'btn-danger') + ' btn-sm" id="mv-confirm-yes">' +
            escapeHtml(opts.confirmText || 'Xác nhận') +
          '</button>' +
        '</div>',
      onMount: function (body) {
        body.querySelector('#mv-confirm-yes').addEventListener('click', function () {
          closeModal();
          if (typeof opts.onConfirm === 'function') opts.onConfirm();
        });
      },
    });
  }

  /* ---------- UI State Templates ---------- */
  function renderLoadingSkeleton(count) {
    var n = count || 3;
    var cards = '';
    for (var i = 0; i < n; i++) {
      cards +=
        '<div class="surface-card" style="padding:20px">' +
          '<div class="skeleton-line" style="height:14px;width:90px"></div>' +
          '<div class="skeleton-line mt-3" style="height:20px;width:75%"></div>' +
          '<div class="skeleton-line mt-2" style="height:14px;width:100%"></div>' +
          '<div class="skeleton-line mt-5" style="height:8px;width:100%"></div>' +
        '</div>';
    }
    return '<div class="grid-3" role="status" aria-label="Đang tải dữ liệu…">' + cards + '</div>';
  }

  function renderEmptyState(title, desc, actionHtml) {
    return (
      '<div class="empty-state">' +
        '<div class="state-icon" style="background:var(--surface-muted);color:var(--text-muted)"><i data-lucide="inbox"></i></div>' +
        '<h3 style="font-size:1rem;font-weight:700">' + escapeHtml(title || 'Chưa có dữ liệu phù hợp') + '</h3>' +
        '<p class="text-muted mt-2" style="max-width:420px;font-size:0.86rem">' + escapeHtml(desc || 'Thử thay đổi bộ lọc, từ khóa tìm kiếm hoặc tạo bản ghi mới.') + '</p>' +
        (actionHtml ? '<div class="mt-4">' + actionHtml + '</div>' : '') +
      '</div>'
    );
  }

  function renderErrorState(message, retryBtnId) {
    return (
      '<div class="error-state" role="alert">' +
        '<div class="state-icon" style="background:rgba(239,68,68,0.16);color:var(--danger)"><i data-lucide="alert-triangle"></i></div>' +
        '<h3 style="font-size:1rem;font-weight:700">Không thể tải dữ liệu</h3>' +
        '<p class="text-muted mt-2" style="max-width:460px;font-size:0.86rem">' + escapeHtml(message || 'Đã xảy ra lỗi khi tải dữ liệu từ Mock API.') + '</p>' +
        '<button type="button" class="btn btn-outline btn-sm mt-4" id="' + (retryBtnId || 'mv-retry-btn') + '">' +
          '<i data-lucide="refresh-cw"></i> Thử lại' +
        '</button>' +
      '</div>'
    );
  }

  function notifyAlert(message, type) {
    if (!isNotificationsEnabled()) return;
    toast(message, type || 'info');
  }

  /* ---------- Unread Notifications ---------- */
  function countUnread(user) {
    if (!user) return 0;
    var db = (window.MathViz.api && typeof window.MathViz.api.readDbSync === 'function')
      ? window.MathViz.api.readDbSync()
      : {};
    var list = Array.isArray(db.notifications) ? db.notifications : [];
    return list.filter(function (n) {
      if (n.read) return false;
      if (n.userId === user.id) return true;
      if (n.targetRole && n.targetRole === user.role) return true;
      if (n.userId === null && !n.targetRole) return true;
      return false;
    }).length;
  }

  function getMaintenanceBannerHtml(db, user) {
    var settings = (db && db.siteSettings) || {};
    if (settings.maintenanceMode === true) {
      if (user && user.role === 'admin') {
        return '<div class="maint-banner maint-banner-admin" role="status">' +
          'Chế độ bảo trì đang BẬT — Bạn đang đăng nhập với quyền Quản trị viên (không bị gián đoạn).' +
        '</div>';
      }
      return '<div class="maint-banner maint-banner-warning" role="status">' +
        escapeHtml(settings.maintenanceBanner || 'Hệ thống đang bảo trì định kỳ. Một số tính năng có thể tạm gián đoạn.') +
      '</div>';
    }
    if (settings.showMaintenanceBanner && settings.maintenanceBanner) {
      return '<div class="maint-banner" role="status">' + escapeHtml(settings.maintenanceBanner) + '</div>';
    }
    return '';
  }

  /* ---------- Public & Student Layout Shell ---------- */
  function mountPublicLayout(activePage) {
    var user = window.MathViz.auth.getCurrentUser();
    var db = (window.MathViz.api && typeof window.MathViz.api.readDbSync === 'function')
      ? window.MathViz.api.readDbSync()
      : {};
    var settings = db.siteSettings || {};
    var unread = countUnread(user);
    var showNotifDot = isNotificationsEnabled() && unread > 0;
    var themeIcon = getTheme() === 'light' ? 'moon' : 'sun';
    var homeUrl = user ? window.MathViz.auth.getHomeUrlForRole(user.role) : 'login.html';
    var role = user ? user.role : 'guest';

    var desktopLinks = [];
    var mobileLinks = [];
    if (role === 'teacher') {
      desktopLinks = [
        { id: 'class-stats', href: 'class-stats.html', label: 'Thống kê lớp' },
        { id: 'question-bank', href: 'question-bank.html', label: 'Ngân hàng câu hỏi' },
        { id: 'lesson-editor', href: 'lesson-editor.html', label: 'Soạn bài giảng' },
        { id: 'exam-manager', href: 'exam-manager.html', label: 'Quản lý đề' },
        { id: 'sample-library', href: 'sample-library.html', label: 'Thư viện 3D' },
      ];
      mobileLinks = [
        { href: 'class-stats.html', label: 'Thống kê lớp' },
        { href: 'question-bank.html', label: 'Ngân hàng câu hỏi' },
        { href: 'lesson-editor.html', label: 'Soạn bài giảng' },
        { href: 'exam-manager.html', label: 'Quản lý đề &amp; chấm' },
        { href: 'sample-library.html', label: 'Thư viện đề mẫu &amp; 3D' },
        { href: 'lesson-view.html', label: 'Xem trước bài giảng' },
        { href: 'formula-sheet.html', label: 'Bảng công thức' },
        { href: 'settings.html', label: 'Cài đặt' },
      ];
    } else if (role === 'admin') {
      desktopLinks = [
        { id: 'admin-dashboard', href: 'admin-dashboard.html', label: 'Bảng điều khiển' },
        { id: 'admin-users', href: 'admin-users.html', label: 'Tài khoản' },
        { id: 'admin-topics', href: 'admin-topics.html', label: 'Chuyên đề' },
        { id: 'mock-exam', href: 'mock-exam.html', label: 'Đề thi thử' },
        { id: 'sample-library', href: 'sample-library.html', label: 'Thư viện 3D' },
      ];
      mobileLinks = [
        { href: 'admin-dashboard.html', label: 'Bảng điều khiển Admin' },
        { href: 'admin-users.html', label: 'Quản lý tài khoản' },
        { href: 'admin-topics.html', label: 'Chuyên đề &amp; Công thức' },
        { href: 'mock-exam.html', label: 'Đề thi thử' },
        { href: 'my-progress.html', label: 'Tiến độ học sinh' },
        { href: 'lesson-view.html', label: 'Học bài tương tác' },
        { href: 'formula-sheet.html', label: 'Bảng công thức' },
        { href: 'settings.html', label: 'Cài đặt' },
      ];
    } else if (role === 'student') {
      desktopLinks = [
        { id: 'topics', href: 'topics.html', label: 'Chuyên đề' },
        { id: 'quiz-taking', href: 'quiz-taking.html', label: 'Luyện tập' },
        { id: 'mock-exam', href: 'mock-exam.html', label: 'Đề thi thử' },
        { id: 'my-progress', href: 'my-progress.html', label: 'Lộ trình' },
        { id: 'sample-library', href: 'sample-library.html', label: 'Thư viện 3D' },
      ];
      mobileLinks = [
        { href: 'topics.html', label: 'Chuyên đề' },
        { href: 'quiz-taking.html', label: 'Luyện tập' },
        { href: 'mock-exam.html', label: 'Đề thi thử' },
        { href: 'my-progress.html', label: 'Lộ trình &amp; Bảng điểm' },
        { href: 'sample-library.html', label: 'Thư viện đề mẫu &amp; 3D' },
        { href: 'lesson-view.html', label: 'Học bài tương tác' },
        { href: 'formula-sheet.html', label: 'Bảng công thức' },
        { href: 'settings.html', label: 'Cài đặt' },
      ];
    } else {
      desktopLinks = [
        { id: 'topics', href: 'login.html', label: 'Chuyên đề' },
        { id: 'quiz-taking', href: 'login.html', label: 'Luyện tập' },
        { id: 'mock-exam', href: 'login.html', label: 'Đề thi thử' },
        { id: 'my-progress', href: 'login.html', label: 'Lộ trình' },
        { id: 'sample-library', href: 'sample-library.html', label: 'Thư viện 3D' },
      ];
      mobileLinks = [
        { href: 'login.html', label: 'Chuyên đề' },
        { href: 'login.html', label: 'Luyện tập' },
        { href: 'login.html', label: 'Đề thi thử' },
        { href: 'login.html', label: 'Lộ trình' },
        { href: 'sample-library.html', label: 'Thư viện 3D' },
      ];
    }

    var desktopNavHtml = desktopLinks.map(function (it) {
      return '<a class="nav-link ' + (activePage === it.id ? 'active' : '') + '" href="' + it.href + '">' + it.label + '</a>';
    }).join('');

    var mobileNavHtml = mobileLinks.map(function (it) {
      return '<a class="nav-link" href="' + it.href + '">' + it.label + '</a>';
    }).join('');

    var headerHost = document.getElementById('mv-header');
    if (headerHost) {
      var maint = getMaintenanceBannerHtml(db, user);
      document.body.classList.toggle('has-maint', !!maint);

      headerHost.innerHTML =
        '<header class="site-header ' + (maint ? 'has-maint' : '') + '">' +
          maint +
          '<div class="floating-nav" id="mv-floating-nav">' +
            '<a href="index.html" class="brand-link" aria-label="Trang chủ MathViz THPT">' +
              '<div class="brand-mark"><i data-lucide="sigma"></i></div>' +
              '<div>' +
                '<div class="brand-title" translate="no">MathViz <span class="text-primary">THPT</span></div>' +
                '<div class="brand-sub">Trực quan • Chuẩn 2025</div>' +
              '</div>' +
            '</a>' +

            '<nav class="nav-links" aria-label="Điều hướng chính">' +
              desktopNavHtml +
            '</nav>' +

            '<div class="nav-actions">' +
              '<button type="button" class="btn btn-outline btn-icon" id="mv-theme-toggle" aria-label="Đổi giao diện Sáng / Tối">' +
                '<i data-lucide="' + themeIcon + '" id="mv-theme-icon"></i>' +
              '</button>' +
              (user
                ? '<a href="notifications.html" class="btn btn-outline btn-icon nav-notif-btn" aria-label="Thông báo">' +
                    '<i data-lucide="bell"></i>' +
                    (showNotifDot ? '<span class="notif-dot tabular-nums">' + unread + '</span>' : '') +
                  '</a>' +
                  '<div class="user-dropdown-wrap">' +
                    '<button type="button" class="user-menu-btn" id="mv-user-menu-btn" aria-expanded="false">' +
                      renderAvatarChipHtml(user) +
                      '<span class="user-name-label truncate" style="max-width:115px">' + escapeHtml(user.name) + '</span>' +
                    '</button>' +
                    '<div class="user-dropdown hidden" id="mv-user-dropdown" role="menu">' +
                      '<div class="user-dropdown-head">' +
                        '<div style="font-size:0.86rem;font-weight:700">' + escapeHtml(user.name) + '</div>' +
                        '<div class="text-muted truncate" style="font-size:0.74rem">' + escapeHtml(user.email) + '</div>' +
                        '<span class="badge badge-indigo mt-2">' + getRoleLabel(user.role) + '</span>' +
                      '</div>' +
                      '<a class="dropdown-item" href="' + homeUrl + '"><i data-lucide="layout-dashboard"></i> ' + (user.role === 'student' ? 'Bảng điểm &amp; Lộ trình' : 'Không gian quản lý') + '</a>' +
                      '<a class="dropdown-item" href="lesson-view.html"><i data-lucide="book-open"></i> ' + (user.role === 'teacher' ? 'Xem trước bài giảng' : 'Học bài tương tác') + '</a>' +
                      '<a class="dropdown-item" href="formula-sheet.html"><i data-lucide="compass"></i> Bảng công thức</a>' +
                      '<a class="dropdown-item" href="profile.html"><i data-lucide="user"></i> Hồ sơ cá nhân</a>' +
                      '<a class="dropdown-item" href="settings.html"><i data-lucide="settings"></i> Cài đặt</a>' +
                      '<button type="button" class="dropdown-item danger" id="mv-logout-btn"><i data-lucide="log-out"></i> Đăng xuất</button>' +
                    '</div>' +
                  '</div>'
                : '<a href="login.html" class="btn btn-gradient btn-sm btn-shimmer nav-cta-desktop">Vào luyện ngay</a>') +
              '<button type="button" class="btn btn-outline btn-icon mobile-menu-toggle" id="mv-mobile-menu-btn" aria-label="Mở menu điều hướng">' +
                '<i data-lucide="menu"></i>' +
              '</button>' +
            '</div>' +
          '</div>' +
          '<nav class="mobile-nav-drawer hidden" id="mv-mobile-drawer" aria-label="Điều hướng di động">' +
            mobileNavHtml +
            (!user
              ? '<div class="grid-2 mt-2" style="padding-top:8px;border-top:1px solid var(--border)">' +
                  '<a href="login.html" class="btn btn-primary btn-sm">Vào luyện ngay</a>' +
                  '<a href="register.html" class="btn btn-outline btn-sm">Đăng ký</a>' +
                '</div>'
              : '') +
          '</nav>' +
        '</header>';

      /* Scroll auto-compact */
      var nav = document.getElementById('mv-floating-nav');
      window.addEventListener('scroll', function () {
        if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 36);
      }, { passive: true });

      /* Theme toggle */
      var themeBtn = document.getElementById('mv-theme-toggle');
      if (themeBtn) {
        themeBtn.addEventListener('click', function () {
          toggleTheme();
          var iconEl = document.getElementById('mv-theme-icon');
          if (iconEl) iconEl.setAttribute('data-lucide', getTheme() === 'light' ? 'moon' : 'sun');
          refreshIcons();
        });
      }

      /* Mobile drawer */
      var mobileBtn = document.getElementById('mv-mobile-menu-btn');
      var mobileDrawer = document.getElementById('mv-mobile-drawer');
      if (mobileBtn && mobileDrawer) {
        mobileBtn.addEventListener('click', function () {
          mobileDrawer.classList.toggle('hidden');
        });
        mobileDrawer.querySelectorAll('a').forEach(function (a) {
          a.addEventListener('click', function () { mobileDrawer.classList.add('hidden'); });
        });
      }

      /* User dropdown */
      var userBtn = document.getElementById('mv-user-menu-btn');
      var userDrop = document.getElementById('mv-user-dropdown');
      if (userBtn && userDrop) {
        userBtn.addEventListener('click', function (e) {
          e.stopPropagation();
          var hidden = userDrop.classList.toggle('hidden');
          userBtn.setAttribute('aria-expanded', hidden ? 'false' : 'true');
        });
        document.addEventListener('click', function () {
          userDrop.classList.add('hidden');
          userBtn.setAttribute('aria-expanded', 'false');
        });
      }

      var logoutBtn = document.getElementById('mv-logout-btn');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', function () {
          window.MathViz.auth.logout('index.html');
        });
      }
    }

    var footerHost = document.getElementById('mv-footer');
    if (footerHost) {
      footerHost.innerHTML =
        '<footer class="site-footer">' +
          '<div class="container">' +
            '<div class="footer-grid">' +
              '<div>' +
                '<a href="index.html" class="brand-link">' +
                  '<div class="brand-mark"><i data-lucide="sigma"></i></div>' +
                  '<div class="brand-title" style="font-size:1.1rem" translate="no">MathViz <span class="text-primary">THPT</span></div>' +
                '</a>' +
                '<p class="text-muted mt-3" style="font-size:0.86rem;line-height:1.65;max-width:300px">' +
                  'Hệ thống hỗ trợ giảng dạy và luyện thi môn Toán THPT Quốc Gia với đồ thị động, hình học 3D Oxyz và phòng thi chuẩn cấu trúc mới.' +
                '</p>' +
                '<p class="text-muted mt-3" style="font-size:0.74rem">Đề tài BTL-03 • Học phần CSE122 • Thuần HTML / CSS / JS</p>' +
              '</div>' +

              '<div class="footer-links-cols">' +
                '<div>' +
                  '<h3 class="footer-heading">Khám phá</h3>' +
                  '<ul class="footer-list">' +
                    '<li><a href="topics.html">Danh sách chuyên đề</a></li>' +
                    '<li><a href="sample-library.html">Thư viện đề mẫu &amp; 3D</a></li>' +
                    '<li><a href="lesson-view.html">Học bài tương tác</a></li>' +
                    '<li><a href="formula-sheet.html">Bảng công thức</a></li>' +
                  '</ul>' +
                '</div>' +
                '<div>' +
                  '<h3 class="footer-heading">Hệ thống</h3>' +
                  '<ul class="footer-list">' +
                    '<li><a href="quiz-taking.html">Làm đề luyện</a></li>' +
                    '<li><a href="mock-exam.html">Phòng thi thử</a></li>' +
                    '<li><a href="login.html">Đăng nhập</a></li>' +
                    '<li><a href="register.html">Đăng ký tài khoản</a></li>' +
                  '</ul>' +
                '</div>' +
              '</div>' +

              '<div>' +
                '<h3 class="footer-heading">Nhận bộ đề thi thử hàng tuần</h3>' +
                '<p class="text-muted" style="font-size:0.85rem;line-height:1.55">' +
                  'Mỗi thứ Sáu gửi 1 đề thi thử chuẩn THPTQG 2025 kèm lời giải chi tiết KaTeX (' +
                  formatNumberVN(settings.weeklyNewsletterCount || 0) + ' học sinh đã đăng ký).' +
                '</p>' +
                '<form class="newsletter-form" id="mv-newsletter-form" novalidate>' +
                  '<label for="mv-newsletter-email" class="sr-only">Email nhận bộ đề thi thử</label>' +
                  '<input id="mv-newsletter-email" type="email" class="input" placeholder="ten.ban@example.com…" autocomplete="email" spellcheck="false">' +
                  '<button type="submit" class="btn btn-primary shrink-0"><i data-lucide="send"></i> Đăng ký</button>' +
                '</form>' +
                '<p id="mv-newsletter-msg" class="mt-2" style="font-size:0.78rem;font-weight:600"></p>' +
              '</div>' +
            '</div>' +

            '<div class="footer-bottom">' +
              '<p>© 2026 MathViz THPT. Toàn bộ tài khoản minh họa đều là tên tượng trưng (Nguyễn Văn A, Giáo viên A…).</p>' +
              '<div class="flex gap-4">' +
                '<a href="403.html">Trang 403</a>' +
                '<a href="404.html">Trang 404</a>' +
                '<a href="settings.html">Cài đặt</a>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</footer>';

      var nlForm = document.getElementById('mv-newsletter-form');
      var nlInput = document.getElementById('mv-newsletter-email');
      var nlMsg = document.getElementById('mv-newsletter-msg');
      if (nlForm && nlInput && nlMsg) {
        nlForm.addEventListener('submit', async function (e) {
          e.preventDefault();
          var email = nlInput.value.trim();
          if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            nlMsg.style.color = 'var(--danger)';
            nlMsg.textContent = 'Vui lòng nhập địa chỉ email hợp lệ (ví dụ: hocsinh@example.com).';
            return;
          }
          try {
            await window.MathViz.api.subscribeNewsletter(email);
            nlInput.value = '';
            nlMsg.style.color = 'var(--success)';
            nlMsg.textContent = 'Đăng ký thành công! Bạn sẽ nhận được bộ đề tiếp theo qua email.';
            toast('Đã đăng ký nhận bộ đề thi thử hàng tuần!', 'success');
          } catch (err) {
            nlMsg.style.color = 'var(--danger)';
            nlMsg.textContent = err.message;
          }
        });
      }
    }

    refreshIcons();
  }

  /* ---------- Workspace App Sidebar Shell (Teacher / Admin) ---------- */
  function mountWorkspaceLayout(activePage, title, subtitle) {
    var user = window.MathViz.auth.getCurrentUser();
    var db = (window.MathViz.api && typeof window.MathViz.api.readDbSync === 'function')
      ? window.MathViz.api.readDbSync()
      : {};
    var unread = countUnread(user);
    var showNotifDot = isNotificationsEnabled() && unread > 0;
    var isAdmin = user && user.role === 'admin';
    var themeIcon = getTheme() === 'light' ? 'moon' : 'sun';

    var items = [
      { group: 'Giảng dạy & Học liệu', id: 'lesson-editor', label: 'Soạn bài giảng', href: 'lesson-editor.html', icon: 'file-edit', roles: ['teacher', 'admin'] },
      { group: 'Giảng dạy & Học liệu', id: 'question-bank', label: 'Ngân hàng câu hỏi', href: 'question-bank.html', icon: 'database', roles: ['teacher', 'admin'] },
      { group: 'Giảng dạy & Học liệu', id: 'exam-manager', label: 'Quản lý đề & chấm', href: 'exam-manager.html', icon: 'clipboard-check', roles: ['teacher', 'admin'] },
      { group: 'Giảng dạy & Học liệu', id: 'class-stats', label: 'Thống kê lớp', href: 'class-stats.html', icon: 'bar-chart-3', roles: ['teacher', 'admin'] },
      { group: 'Quản trị hệ thống', id: 'admin-dashboard', label: 'Bảng điều khiển Admin', href: 'admin-dashboard.html', icon: 'layout-dashboard', roles: ['admin'] },
      { group: 'Quản trị hệ thống', id: 'admin-users', label: 'Quản lý tài khoản', href: 'admin-users.html', icon: 'users', roles: ['admin'] },
      { group: 'Quản trị hệ thống', id: 'admin-topics', label: 'Quản lý chuyên đề', href: 'admin-topics.html', icon: 'folder-kanban', roles: ['admin'] },
      { group: 'Tiện ích', id: 'lesson-view', label: 'Xem trước bài giảng', href: 'lesson-view.html', icon: 'book-open', roles: ['teacher', 'admin'] },
      { group: 'Tiện ích', id: 'profile', label: 'Hồ sơ cá nhân', href: 'profile.html', icon: 'user', roles: ['teacher', 'admin'] },
      { group: 'Tiện ích', id: 'settings', label: 'Cài đặt', href: 'settings.html', icon: 'settings', roles: ['teacher', 'admin'] },
    ].filter(function (it) {
      return user && it.roles.indexOf(user.role) >= 0;
    });

    var groups = [];
    items.forEach(function (it) {
      if (groups.indexOf(it.group) === -1) groups.push(it.group);
    });

    var navHtml = groups.map(function (g) {
      return (
        '<div class="sidebar-group">' +
          '<div class="sidebar-group-title">' + g + '</div>' +
          items.filter(function (it) { return it.group === g; }).map(function (it) {
            return '<a class="sidebar-link ' + (activePage === it.id ? 'active' : '') + '" href="' + it.href + '">' +
              '<i data-lucide="' + it.icon + '"></i><span>' + it.label + '</span></a>';
          }).join('') +
        '</div>'
      );
    }).join('');

    var sidebarHost = document.getElementById('mv-sidebar');
    if (sidebarHost) {
      sidebarHost.innerHTML =
        '<div class="sidebar-backdrop hidden" id="mv-sidebar-backdrop"></div>' +
        '<aside class="sidebar" id="mv-sidebar-el">' +
          '<div class="sidebar-head">' +
            '<a href="index.html" class="brand-link">' +
              '<div class="brand-mark"><i data-lucide="sigma"></i></div>' +
              '<div>' +
                '<div class="brand-title" translate="no">MathViz <span class="text-primary">THPT</span></div>' +
                '<div class="brand-sub">' + (isAdmin ? 'Cổng Quản trị' : 'Cổng Giáo viên') + '</div>' +
              '</div>' +
            '</a>' +
            '<button type="button" class="btn btn-ghost btn-icon sidebar-mobile-close" id="mv-sidebar-close" aria-label="Đóng thanh bên">' +
              '<i data-lucide="x"></i>' +
            '</button>' +
          '</div>' +
          '<nav class="sidebar-nav" aria-label="Điều hướng quản lý">' + navHtml + '</nav>' +
          '<div class="sidebar-foot">' +
            '<a href="index.html" class="sidebar-link" style="font-size:0.78rem;justify-content:space-between">' +
              '<span>Về trang công khai</span><i data-lucide="external-link" style="width:14px;height:14px"></i>' +
            '</a>' +
            (user
              ? '<div class="sidebar-user-box">' +
                  '<div class="flex items-center gap-2" style="min-width:0">' +
                    renderAvatarChipHtml(user, 'avatar-chip-lg') +
                    '<div style="min-width:0">' +
                      '<div class="truncate" style="font-size:0.78rem;font-weight:700">' + escapeHtml(user.name) + '</div>' +
                      '<div class="text-muted truncate" style="font-size:0.68rem">' + getRoleLabel(user.role) + '</div>' +
                    '</div>' +
                  '</div>' +
                  '<button type="button" class="btn btn-ghost btn-icon" id="mv-ws-logout" aria-label="Đăng xuất" title="Đăng xuất">' +
                    '<i data-lucide="log-out"></i>' +
                  '</button>' +
                '</div>'
              : '') +
          '</div>' +
        '</aside>';
    }

    var topbarHost = document.getElementById('mv-topbar');
    if (topbarHost) {
      var wsMaint = getMaintenanceBannerHtml(db, user);
      topbarHost.innerHTML =
        wsMaint +
        '<header class="workspace-topbar">' +
          '<div class="flex items-center gap-3" style="min-width:0">' +
            '<button type="button" class="btn btn-outline btn-icon sidebar-mobile-open" id="mv-sidebar-open" aria-label="Mở menu quản lý">' +
              '<i data-lucide="menu"></i>' +
            '</button>' +
            '<div style="min-width:0">' +
              '<div class="flex items-center gap-2">' +
                '<h1 class="truncate" style="font-size:1.1rem;font-weight:800">' + escapeHtml(title) + '</h1>' +
                (user ? '<span class="badge ' + (isAdmin ? 'badge-violet' : 'badge-indigo') + '">' + getRoleLabel(user.role) + '</span>' : '') +
              '</div>' +
              (subtitle ? '<p class="text-muted truncate" style="font-size:0.75rem">' + escapeHtml(subtitle) + '</p>' : '') +
            '</div>' +
          '</div>' +
          '<div class="flex items-center gap-2 shrink-0">' +
            '<button type="button" class="btn btn-outline btn-icon" id="mv-theme-toggle" aria-label="Đổi giao diện Sáng / Tối">' +
              '<i data-lucide="' + themeIcon + '" id="mv-theme-icon"></i>' +
            '</button>' +
            '<a href="notifications.html" class="btn btn-outline btn-icon nav-notif-btn" aria-label="Thông báo">' +
              '<i data-lucide="bell"></i>' +
              (showNotifDot ? '<span class="notif-dot tabular-nums">' + unread + '</span>' : '') +
            '</a>' +
          '</div>' +
        '</header>';
    }

    var sidebarEl = document.getElementById('mv-sidebar-el');
    var backdrop = document.getElementById('mv-sidebar-backdrop');
    var openBtn = document.getElementById('mv-sidebar-open');
    var closeBtn = document.getElementById('mv-sidebar-close');
    function closeDrawer() {
      if (sidebarEl) sidebarEl.classList.remove('is-open');
      if (backdrop) backdrop.classList.add('hidden');
    }
    if (openBtn && sidebarEl && backdrop) {
      openBtn.addEventListener('click', function () {
        sidebarEl.classList.add('is-open');
        backdrop.classList.remove('hidden');
      });
    }
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);

    var themeBtn = document.getElementById('mv-theme-toggle');
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        toggleTheme();
        var iconEl = document.getElementById('mv-theme-icon');
        if (iconEl) iconEl.setAttribute('data-lucide', getTheme() === 'light' ? 'moon' : 'sun');
        refreshIcons();
      });
    }

    var wsLogout = document.getElementById('mv-ws-logout');
    if (wsLogout) {
      wsLogout.addEventListener('click', function () {
        window.MathViz.auth.logout('index.html');
      });
    }

    refreshIcons();
  }

  /* ---------- Motion Effects (Spotlight, Tilt, Magnetic, Counter, Reveal) ---------- */
  function initSpotlightCards(root) {
    var scope = root || document;
    var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    scope.querySelectorAll('.spotlight-card').forEach(function (card) {
      if (card.dataset.mvSpotInit === '1') return;
      card.dataset.mvSpotInit = '1';
      if (coarse || isReducedMotion()) return;
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = e.clientX - r.left;
        var y = e.clientY - r.top;
        card.style.setProperty('--mx', x + 'px');
        card.style.setProperty('--my', y + 'px');
        if (card.dataset.tilt !== 'false') {
          var rx = -((y / r.height) - 0.5) * 6;
          var ry = ((x / r.width) - 0.5) * 6;
          card.style.transform = 'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
        }
      });
      card.addEventListener('pointerleave', function () {
        card.style.transform = '';
      });
    });
  }

  function initMagneticButtons() {
    if (isReducedMotion()) return;
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return;
    document.querySelectorAll('[data-magnetic]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - r.left - r.width / 2) * 0.18;
        var dy = (e.clientY - r.top - r.height / 2) * 0.18;
        el.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0)';
      });
      el.addEventListener('pointerleave', function () {
        el.style.transform = '';
      });
    });
  }

  function initScrollReveals() {
    var items = document.querySelectorAll('.reveal-item');
    if (items.length === 0) return;
    if (isReducedMotion() || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-visible');
          /* Animate progress fills inside revealed card */
          en.target.querySelectorAll('[data-progress-width]').forEach(function (bar) {
            bar.style.width = bar.dataset.progressWidth + '%';
          });
          obs.unobserve(en.target);
        }
      });
    }, { threshold: 0.08 });
    items.forEach(function (el) { obs.observe(el); });
  }

  function animateCounters() {
    var els = document.querySelectorAll('[data-counter]');
    els.forEach(function (el) {
      var target = Number(el.dataset.counter) || 0;
      var dec = Number(el.dataset.decimals) || 0;
      var suffix = el.dataset.suffix || '';
      if (isReducedMotion()) {
        el.textContent = formatNumberVN(target, dec) + suffix;
        return;
      }
      var start = performance.now();
      var dur = 1050;
      function step(now) {
        var p = Math.min(1, (now - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = formatNumberVN(target * eased, dec) + suffix;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = formatNumberVN(target, dec) + suffix;
      }
      requestAnimationFrame(step);
    });
  }

  window.MathViz.ui = {
    escapeHtml: escapeHtml,
    formatNumberVN: formatNumberVN,
    formatScoreVN: formatScoreVN,
    formatDateVN: formatDateVN,
    formatDateTimeVN: formatDateTimeVN,
    formatMMSS: formatMMSS,
    getRoleLabel: getRoleLabel,
    getStatusLabel: getStatusLabel,
    getDifficultyLabel: getDifficultyLabel,
    getFormatLabel: getFormatLabel,
    getQueryParam: getQueryParam,
    exportCsv: exportCsv,
    renderMathInText: renderMathInText,
    renderMathBlock: renderMathBlock,
    getTheme: getTheme,
    applyTheme: applyTheme,
    toggleTheme: toggleTheme,
    isReducedMotion: isReducedMotion,
    applyReducedMotion: applyReducedMotion,
    getKatexScale: getKatexScale,
    applyKatexScale: applyKatexScale,
    getUiFontScale: getUiFontScale,
    applyUiFontScale: applyUiFontScale,
    isNotificationsEnabled: isNotificationsEnabled,
    setNotificationsEnabled: setNotificationsEnabled,
    notifyAlert: notifyAlert,
    refreshIcons: refreshIcons,
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    confirmDialog: confirmDialog,
    renderLoadingSkeleton: renderLoadingSkeleton,
    renderEmptyState: renderEmptyState,
    renderErrorState: renderErrorState,
    mountPublicLayout: mountPublicLayout,
    mountWorkspaceLayout: mountWorkspaceLayout,
    initSpotlightCards: initSpotlightCards,
    initMagneticButtons: initMagneticButtons,
    initScrollReveals: initScrollReveals,
    animateCounters: animateCounters,
  };
})();
