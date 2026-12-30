/* ============================================================================
   MathViz THPT — Authentication & Strict RBAC Guard (NO quick role switcher)
   ============================================================================ */
(function () {
  window.MathViz = window.MathViz || {};

  var SESSION_KEY = 'mathviz_session_user_id';

  function getCurrentUser() {
    try {
      var raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      var id = Number(raw);
      if (!id) return null;
      var db = window.MathViz.api.readDbSync();
      return db.users.find(function (u) { return u.id === id && u.status === 'active'; }) || null;
    } catch (e) {
      return null;
    }
  }

  function login(email, password) {
    var db = window.MathViz.api.readDbSync();
    var target = (email || '').trim().toLowerCase();
    var found = db.users.find(function (u) { return u.email.toLowerCase() === target; });
    if (!found) {
      return { ok: false, error: 'Không tìm thấy tài khoản với email này.' };
    }
    if (found.password !== password) {
      return { ok: false, error: 'Mật khẩu chưa chính xác. Vui lòng thử lại.' };
    }
    if (found.status === 'pending') {
      return { ok: false, error: 'Tài khoản đang chờ Quản trị viên phê duyệt.' };
    }
    if (found.status === 'disabled') {
      return { ok: false, error: 'Tài khoản đã bị vô hiệu hóa. Liên hệ Quản trị viên để hỗ trợ.' };
    }
    if (found.status === 'rejected') {
      return { ok: false, error: 'Yêu cầu tài khoản đã bị từ chối.' };
    }
    try {
      localStorage.setItem(SESSION_KEY, String(found.id));
    } catch (e) {}
    return { ok: true, user: found };
  }

  function logout(redirectUrl) {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch (e) {}
    window.location.href = redirectUrl || 'index.html';
  }

  function getAccessDecision(pageName, user) {
    var p = (pageName || '').replace(/\.html$/i, '').toLowerCase();

    var publicPages = ['index', 'topics', 'sample-library', 'login', 'register', 'forgot-password', '403', '404'];
    if (publicPages.indexOf(p) >= 0) return 'allow';

    var adminPages = ['admin-users', 'admin-topics', 'admin-dashboard'];
    if (adminPages.indexOf(p) >= 0) {
      return user && user.role === 'admin' ? 'allow' : 'forbidden';
    }

    var teacherPages = ['lesson-editor', 'question-bank', 'exam-manager', 'class-stats'];
    if (teacherPages.indexOf(p) >= 0) {
      return user && (user.role === 'teacher' || user.role === 'admin') ? 'allow' : 'forbidden';
    }

    var previewable = ['lesson-view', 'formula-sheet'];
    if (previewable.indexOf(p) >= 0) {
      return user ? 'allow' : 'redirect-login';
    }

    var studentOnly = ['quiz-taking', 'mock-exam', 'my-progress'];
    if (studentOnly.indexOf(p) >= 0) {
      if (!user) return 'redirect-login';
      return user.role === 'student' || user.role === 'admin' ? 'allow' : 'forbidden';
    }

    var authShared = ['profile', 'settings', 'notifications'];
    if (authShared.indexOf(p) >= 0) {
      return user ? 'allow' : 'redirect-login';
    }

    return 'allow';
  }

  function enforcePageAccess(pageName) {
    var user = getCurrentUser();
    var decision = getAccessDecision(pageName, user);
    var fileName = pageName.endsWith('.html') ? pageName : pageName + '.html';

    if (decision === 'redirect-login') {
      var redirect = encodeURIComponent(fileName + window.location.search);
      window.location.replace('login.html?redirect=' + redirect);
      return null;
    }
    if (decision === 'forbidden') {
      var from = encodeURIComponent('/' + fileName);
      window.location.replace('403.html?from=' + from);
      return null;
    }
    return user || true;
  }

  function getHomeUrlForRole(role) {
    if (role === 'admin') return 'admin-dashboard.html';
    if (role === 'teacher') return 'class-stats.html';
    if (role === 'student') return 'my-progress.html';
    return 'index.html';
  }

  window.MathViz.auth = {
    getCurrentUser: getCurrentUser,
    login: login,
    logout: logout,
    getAccessDecision: getAccessDecision,
    enforcePageAccess: enforcePageAccess,
    getHomeUrlForRole: getHomeUrlForRole,
  };
})();
