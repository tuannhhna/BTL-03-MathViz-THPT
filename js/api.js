/* ============================================================================
   MathViz THPT — Dual-mode Mock API (LocalStorage default + JSON Server :3001)
   Đồng bộ hoàn toàn với db.json & js/db-seed.js
   ============================================================================ */
(function () {
  window.MathViz = window.MathViz || {};

  var STORAGE_KEY = 'mathviz_db_v1';
  var QA_KEY = 'mathviz_qa_mode';
  var API_MODE_KEY = 'mathviz_api_mode';
  var API_BASE = 'http://localhost:3001';

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function nextId(list) {
    if (!Array.isArray(list) || list.length === 0) return 1;
    var max = 0;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id > max) max = list[i].id;
    }
    return max + 1;
  }

  function readDbSync() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.topics)) {
          return parsed;
        }
      }
    } catch (e) {
      /* fallback to seed */
    }
    var fresh = clone(window.MathVizSeed || {});
    writeDbSync(fresh);
    return fresh;
  }

  function writeDbSync(db) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (e) {
      /* ignore quota */
    }
  }

  function resetDatabase() {
    var fresh = clone(window.MathVizSeed || {});
    writeDbSync(fresh);
    return fresh;
  }

  function getQAMode() {
    try {
      var m = localStorage.getItem(QA_KEY);
      if (m === 'loading' || m === 'empty' || m === 'error' || m === 'normal') return m;
    } catch (e) {}
    return 'normal';
  }

  function setQAMode(mode) {
    try {
      localStorage.setItem(QA_KEY, mode);
    } catch (e) {}
  }

  function getApiSource() {
    try {
      var s = localStorage.getItem(API_MODE_KEY);
      if (s === 'jsonServer' || s === 'localStorage') return s;
    } catch (e) {}
    return 'localStorage';
  }

  function setApiSource(mode) {
    try {
      localStorage.setItem(API_MODE_KEY, mode);
    } catch (e) {}
  }

  function wait(ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  }

  async function simulateQA(label) {
    var mode = getQAMode();
    if (mode === 'loading') {
      await wait(1200);
    } else {
      await wait(80);
    }
    if (mode === 'error') {
      throw new Error('Mô phỏng lỗi kết nối Mock API khi tải ' + label + '. Hãy thử lại hoặc tắt chế độ Lỗi trong bảng QA.');
    }
  }

  async function maybeFetchRemote(endpoint) {
    if (getApiSource() !== 'jsonServer') return null;
    try {
      var res = await fetch(API_BASE + '/' + endpoint);
      if (!res.ok) return null;
      return await res.json();
    } catch (e) {
      return null;
    }
  }

  async function maybeMutateRemote(endpoint, method, body) {
    if (getApiSource() !== 'jsonServer') return;
    try {
      await fetch(API_BASE + '/' + endpoint, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch (e) {
      /* fallback silently to localStorage if json-server isn't started */
    }
  }

  window.MathViz.api = {
    readDbSync: readDbSync,
    writeDbSync: writeDbSync,
    resetDatabase: resetDatabase,
    getQAMode: getQAMode,
    setQAMode: setQAMode,
    getApiSource: getApiSource,
    setApiSource: setApiSource,

    /* --- Users --- */
    getUsers: async function () {
      await simulateQA('danh sách tài khoản');
      if (getQAMode() === 'empty') return [];
      return (await maybeFetchRemote('users')) || readDbSync().users;
    },
    createUser: async function (payload) {
      var db = readDbSync();
      var exists = db.users.some(function (u) {
        return u.email.toLowerCase() === payload.email.toLowerCase();
      });
      if (exists) throw new Error('Email này đã được đăng ký trong hệ thống.');
      var parts = payload.name.trim().split(/\s+/);
      var initials = ((parts[0] && parts[0][0]) || 'M') + ((parts[parts.length - 1] && parts[parts.length - 1][0]) || 'V');
      var created = {
        id: nextId(db.users),
        name: payload.name,
        email: payload.email,
        password: payload.password || '123456',
        role: payload.role || 'student',
        status: payload.status || 'active',
        className: payload.className || 'Lớp 12A1',
        targetScore: payload.targetScore,
        streakDays: 0,
        lastActiveDate: new Date().toISOString().slice(0, 10),
        avatarInitials: initials.toUpperCase(),
        createdAt: new Date().toISOString(),
      };
      db.users.push(created);
      writeDbSync(db);
      await maybeMutateRemote('users', 'POST', created);
      return created;
    },
    updateUser: async function (id, patch) {
      var db = readDbSync();
      var idx = db.users.findIndex(function (u) { return u.id === Number(id); });
      if (idx === -1) throw new Error('Không tìm thấy tài khoản.');
      db.users[idx] = Object.assign({}, db.users[idx], patch);
      writeDbSync(db);
      await maybeMutateRemote('users/' + id, 'PATCH', patch);
      return db.users[idx];
    },

    /* --- Topics --- */
    getTopics: async function () {
      await simulateQA('danh sách chuyên đề');
      if (getQAMode() === 'empty') return [];
      var list = (await maybeFetchRemote('topics')) || readDbSync().topics;
      return list.slice().sort(function (a, b) { return a.order - b.order; });
    },
    createTopic: async function (payload) {
      var db = readDbSync();
      var created = Object.assign({}, payload, {
        id: nextId(db.topics),
        updatedAt: new Date().toISOString(),
      });
      db.topics.push(created);
      writeDbSync(db);
      await maybeMutateRemote('topics', 'POST', created);
      return created;
    },
    updateTopic: async function (id, patch) {
      var db = readDbSync();
      var idx = db.topics.findIndex(function (t) { return t.id === Number(id); });
      if (idx === -1) throw new Error('Không tìm thấy chuyên đề.');
      db.topics[idx] = Object.assign({}, db.topics[idx], patch, { updatedAt: new Date().toISOString() });
      writeDbSync(db);
      await maybeMutateRemote('topics/' + id, 'PATCH', db.topics[idx]);
      return db.topics[idx];
    },
    reorderTopics: async function (orderedIds) {
      var db = readDbSync();
      orderedIds.forEach(function (id, idx) {
        var t = db.topics.find(function (item) { return item.id === id; });
        if (t) t.order = idx + 1;
      });
      db.topics.sort(function (a, b) { return a.order - b.order; });
      writeDbSync(db);
      return db.topics;
    },

    /* --- Enrollment & Completion --- */
    toggleTopicEnrollment: async function (userId, topicId) {
      var db = readDbSync();
      db.enrolledTopicIds = db.enrolledTopicIds || {};
      var cur = db.enrolledTopicIds[userId] || [];
      var next = cur.indexOf(topicId) >= 0
        ? cur.filter(function (x) { return x !== topicId; })
        : cur.concat([topicId]);
      db.enrolledTopicIds[userId] = next;
      writeDbSync(db);
      return next;
    },
    toggleLessonCompleted: async function (userId, lessonId) {
      var db = readDbSync();
      db.completedLessonIds = db.completedLessonIds || {};
      var cur = db.completedLessonIds[userId] || [];
      var next = cur.indexOf(lessonId) >= 0
        ? cur.filter(function (x) { return x !== lessonId; })
        : cur.concat([lessonId]);
      db.completedLessonIds[userId] = next;
      writeDbSync(db);
      return next;
    },

    /* --- Lessons --- */
    getLessons: async function () {
      await simulateQA('danh sách bài giảng');
      if (getQAMode() === 'empty') return [];
      return (await maybeFetchRemote('lessons')) || readDbSync().lessons;
    },
    createLesson: async function (payload) {
      var db = readDbSync();
      var created = Object.assign({}, payload, {
        id: nextId(db.lessons),
        updatedAt: new Date().toISOString(),
      });
      db.lessons.push(created);
      writeDbSync(db);
      await maybeMutateRemote('lessons', 'POST', created);
      return created;
    },
    updateLesson: async function (id, patch) {
      var db = readDbSync();
      var idx = db.lessons.findIndex(function (l) { return l.id === Number(id); });
      if (idx === -1) throw new Error('Không tìm thấy bài giảng.');
      db.lessons[idx] = Object.assign({}, db.lessons[idx], patch, { updatedAt: new Date().toISOString() });
      writeDbSync(db);
      await maybeMutateRemote('lessons/' + id, 'PATCH', db.lessons[idx]);
      return db.lessons[idx];
    },

    /* --- Questions --- */
    getQuestions: async function () {
      await simulateQA('ngân hàng câu hỏi');
      if (getQAMode() === 'empty') return [];
      return (await maybeFetchRemote('questions')) || readDbSync().questions;
    },
    createQuestion: async function (payload) {
      var db = readDbSync();
      var created = Object.assign({}, payload, {
        id: nextId(db.questions),
        createdAt: new Date().toISOString(),
      });
      db.questions.unshift(created);
      writeDbSync(db);
      await maybeMutateRemote('questions', 'POST', created);
      return created;
    },
    updateQuestion: async function (id, patch) {
      var db = readDbSync();
      var idx = db.questions.findIndex(function (q) { return q.id === Number(id); });
      if (idx === -1) throw new Error('Không tìm thấy câu hỏi.');
      db.questions[idx] = Object.assign({}, db.questions[idx], patch);
      writeDbSync(db);
      await maybeMutateRemote('questions/' + id, 'PATCH', db.questions[idx]);
      return db.questions[idx];
    },

    /* --- Exams --- */
    getExams: async function () {
      await simulateQA('danh sách đề thi');
      if (getQAMode() === 'empty') return [];
      return (await maybeFetchRemote('exams')) || readDbSync().exams;
    },
    createExam: async function (payload) {
      var db = readDbSync();
      var created = Object.assign({}, payload, {
        id: nextId(db.exams),
        attemptCount: 0,
        createdAt: new Date().toISOString(),
      });
      db.exams.unshift(created);
      writeDbSync(db);
      await maybeMutateRemote('exams', 'POST', created);
      return created;
    },
    updateExam: async function (id, patch) {
      var db = readDbSync();
      var idx = db.exams.findIndex(function (e) { return e.id === Number(id); });
      if (idx === -1) throw new Error('Không tìm thấy đề thi.');
      db.exams[idx] = Object.assign({}, db.exams[idx], patch);
      writeDbSync(db);
      await maybeMutateRemote('exams/' + id, 'PATCH', db.exams[idx]);
      return db.exams[idx];
    },

    /* --- Attempts --- */
    getAttempts: async function () {
      await simulateQA('lịch sử bài làm');
      if (getQAMode() === 'empty') return [];
      return (await maybeFetchRemote('attempts')) || readDbSync().attempts;
    },
    createAttempt: async function (payload) {
      var db = readDbSync();
      var created = Object.assign({}, payload, {
        id: nextId(db.attempts),
        submittedAt: new Date().toISOString(),
      });
      db.attempts.unshift(created);
      var exam = db.exams.find(function (e) { return e.id === payload.examId; });
      if (exam) exam.attemptCount += 1;
      writeDbSync(db);
      await maybeMutateRemote('attempts', 'POST', created);
      return created;
    },
    updateAttempt: async function (id, patch) {
      var db = readDbSync();
      var idx = db.attempts.findIndex(function (a) { return a.id === Number(id); });
      if (idx === -1) throw new Error('Không tìm thấy bài làm.');
      db.attempts[idx] = Object.assign({}, db.attempts[idx], patch);
      writeDbSync(db);
      await maybeMutateRemote('attempts/' + id, 'PATCH', db.attempts[idx]);
      return db.attempts[idx];
    },

    /* --- Formulas --- */
    getFormulas: async function () {
      await simulateQA('bảng công thức');
      if (getQAMode() === 'empty') return [];
      return (await maybeFetchRemote('formulas')) || readDbSync().formulas;
    },
    toggleFormulaBookmark: async function (id) {
      var db = readDbSync();
      var idx = db.formulas.findIndex(function (f) { return f.id === Number(id); });
      if (idx === -1) throw new Error('Không tìm thấy công thức.');
      db.formulas[idx].bookmarked = !db.formulas[idx].bookmarked;
      writeDbSync(db);
      return db.formulas[idx];
    },

    /* --- Notifications --- */
    getNotifications: async function () {
      await simulateQA('thông báo');
      if (getQAMode() === 'empty') return [];
      return readDbSync().notifications;
    },
    markNotificationRead: async function (id) {
      var db = readDbSync();
      var n = db.notifications.find(function (x) { return x.id === Number(id); });
      if (n) n.read = true;
      writeDbSync(db);
    },
    markAllNotificationsRead: async function () {
      var db = readDbSync();
      db.notifications.forEach(function (n) { n.read = true; });
      writeDbSync(db);
    },
    deleteNotification: async function (id) {
      var db = readDbSync();
      db.notifications = db.notifications.filter(function (n) { return n.id !== Number(id); });
      writeDbSync(db);
    },
    createNotification: async function (payload) {
      var db = readDbSync();
      var created = Object.assign({}, payload, {
        id: nextId(db.notifications),
        createdAt: new Date().toISOString(),
      });
      db.notifications.unshift(created);
      writeDbSync(db);
      return created;
    },

    /* --- Study Plans --- */
    addStudyPlan: async function (payload) {
      var db = readDbSync();
      var created = Object.assign({}, payload, {
        id: nextId(db.studyPlans),
        createdAt: new Date().toISOString(),
      });
      db.studyPlans.unshift(created);
      writeDbSync(db);
      return created;
    },
    updateStudyPlan: async function (id, patch) {
      var db = readDbSync();
      var idx = db.studyPlans.findIndex(function (p) { return p.id === Number(id); });
      if (idx === -1) throw new Error('Không tìm thấy mục lộ trình.');
      db.studyPlans[idx] = Object.assign({}, db.studyPlans[idx], patch);
      writeDbSync(db);
      return db.studyPlans[idx];
    },
    deleteStudyPlan: async function (id) {
      var db = readDbSync();
      db.studyPlans = db.studyPlans.filter(function (p) { return p.id !== Number(id); });
      writeDbSync(db);
    },

    /* --- Newsletter --- */
    subscribeNewsletter: async function (email) {
      var db = readDbSync();
      var norm = email.trim().toLowerCase();
      if (db.newsletterSubscribers.some(function (s) { return s.email === norm; })) {
        throw new Error('Email này đã đăng ký nhận bộ đề hàng tuần rồi.');
      }
      db.newsletterSubscribers.push({
        id: nextId(db.newsletterSubscribers),
        email: norm,
        createdAt: new Date().toISOString(),
      });
      db.siteSettings.weeklyNewsletterCount += 1;
      writeDbSync(db);
    },

    /* --- Settings --- */
    updateSiteSettings: async function (patch) {
      var db = readDbSync();
      db.siteSettings = Object.assign({}, db.siteSettings, patch, { updatedAt: new Date().toISOString() });
      writeDbSync(db);
      return db.siteSettings;
    },
  };
})();
