/* ============================================================================
   MathViz THPT — Admin Topic & Formula Management (admin-topics.html)
   ============================================================================ */
document.addEventListener('DOMContentLoaded', function () {
  var MV = window.MathViz;
  if (!MV.auth.enforcePageAccess('admin-topics.html')) return;
  var ui = MV.ui;
  var currentUser = MV.auth.getCurrentUser();
  ui.mountWorkspaceLayout('admin-topics', 'Quản lý chuyên đề & công thức', 'Tạo chuyên đề, sắp xếp thứ tự hiển thị & quản lý ngân hàng công thức KaTeX');

  var root = document.getElementById('at-host');
  var countEl = document.getElementById('at-count');
  var createBtn = document.getElementById('at-create-btn');
  var createLabelEl = document.getElementById('at-create-label');
  var tabTopicsBtn = document.getElementById('at-tab-topics');
  var tabFormulasBtn = document.getElementById('at-tab-formulas');

  var topicFiltersEl = document.getElementById('at-topic-filters');
  var topicSearchInp = document.getElementById('at-topic-search');
  var topicGradeSel = document.getElementById('at-topic-grade');
  var topicStatusSel = document.getElementById('at-topic-status');

  var formulaFiltersEl = document.getElementById('at-formula-filters');
  var formulaSearchInp = document.getElementById('at-formula-search');
  var formulaTopicSel = document.getElementById('at-formula-topic');
  var formulaStatusSel = document.getElementById('at-formula-status');

  var activeTab = 'topics';
  var topics = [];
  var lessons = [];
  var formulas = [];

  function toVietnameseSlug(text) {
    return String(text || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/gi, 'd')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'chuyen-de';
  }

  function logAdminAction(action, targetType, targetId, detail) {
    if (!MV.api || typeof MV.api.logActivity !== 'function') return Promise.resolve();
    return MV.api.logActivity({
      actorId: currentUser ? currentUser.id : null,
      actorName: (currentUser && currentUser.name) || 'Quản trị viên A',
      actorRole: (currentUser && currentUser.role) || 'admin',
      action: action,
      targetType: targetType,
      targetId: targetId,
      detail: detail,
    }).catch(function () {});
  }

  function populateFormulaTopicSelect() {
    var prev = formulaTopicSel.value || 'all';
    formulaTopicSel.innerHTML = '<option value="all">Tất cả chuyên đề</option>' +
      topics.map(function (t) {
        return '<option value="' + t.id + '">' + ui.escapeHtml(t.shortTitle || t.title) + (t.status === 'archived' ? ' (Lưu trữ)' : '') + '</option>';
      }).join('');
    if (prev !== 'all' && topics.some(function (t) { return String(t.id) === String(prev); })) {
      formulaTopicSel.value = prev;
    }
  }

  function openTopicModal(editing) {
    var t = editing || {
      title: '',
      shortTitle: '',
      slug: '',
      description: '',
      grade: '12',
      category: 'Giải tích',
      difficulty: 'trung_binh',
      totalExercises: 30,
    };
    ui.openModal({
      title: editing ? 'Chỉnh sửa chuyên đề' : 'Tạo chuyên đề mới',
      html:
        '<form id="at-form" class="flex-col gap-3" novalidate>' +
          '<div id="at-err" class="callout callout-danger hidden"></div>' +
          '<div class="field"><label for="atf-t">Tên chuyên đề đầy đủ <span class="field-req">*</span></label><input id="atf-t" class="input" value="' + ui.escapeHtml(t.title) + '"></div>' +
          '<div class="grid-2">' +
            '<div class="field"><label for="atf-s">Tên rút gọn</label><input id="atf-s" class="input" value="' + ui.escapeHtml(t.shortTitle) + '"></div>' +
            '<div class="field"><label for="atf-slug">Slug URL (tự động chuẩn hóa tiếng Việt)</label><input id="atf-slug" class="input font-mono" value="' + ui.escapeHtml(t.slug || '') + '" placeholder="ung-dung-dao-ham"></div>' +
          '</div>' +
          '<div class="grid-3">' +
            '<div class="field"><label for="atf-g">Khối lớp</label><select id="atf-g" class="select"><option value="12" ' + (t.grade === '12' ? 'selected' : '') + '>Lớp 12</option><option value="11" ' + (t.grade === '11' ? 'selected' : '') + '>Lớp 11</option><option value="10" ' + (t.grade === '10' ? 'selected' : '') + '>Lớp 10</option></select></div>' +
            '<div class="field"><label for="atf-c">Mảng</label><select id="atf-c" class="select"><option value="Giải tích">Giải tích</option><option value="Hình học">Hình học</option><option value="Xác suất & Thống kê">Xác suất &amp; Thống kê</option><option value="Đại số">Đại số</option></select></div>' +
            '<div class="field"><label for="atf-d">Độ khó</label><select id="atf-d" class="select"><option value="de">Nhận biết</option><option value="trung_binh">Thông hiểu</option><option value="kho">Vận dụng cao</option></select></div>' +
          '</div>' +
          '<div class="field"><label for="atf-desc">Mô tả</label><textarea id="atf-desc" class="textarea">' + ui.escapeHtml(t.description) + '</textarea></div>' +
          '<div class="flex justify-end gap-2 mt-2"><button type="button" class="btn btn-outline" data-close-modal>Hủy</button><button type="submit" class="btn btn-primary">' + (editing ? 'Lưu thay đổi' : 'Tạo chuyên đề') + '</button></div>' +
        '</form>',
      onMount: function (body) {
        var titleInp = body.querySelector('#atf-t');
        var slugInp = body.querySelector('#atf-slug');
        var slugTouched = !!editing;
        body.querySelector('#atf-c').value = t.category || 'Giải tích';
        body.querySelector('#atf-d').value = t.difficulty || 'trung_binh';

        slugInp.addEventListener('input', function () {
          slugTouched = slugInp.value.trim().length > 0;
        });
        titleInp.addEventListener('input', function () {
          if (!slugTouched) slugInp.value = toVietnameseSlug(titleInp.value);
        });

        body.querySelector('#at-form').addEventListener('submit', async function (e) {
          e.preventDefault();
          var title = titleInp.value.trim();
          var errBox = body.querySelector('#at-err');
          errBox.classList.add('hidden');
          if (title.length < 4) {
            errBox.textContent = 'Tên chuyên đề cần ít nhất 4 ký tự.';
            errBox.classList.remove('hidden');
            return;
          }
          var normalizedSlug = toVietnameseSlug(slugInp.value.trim() || title);
          if (editing) {
            await MV.api.updateTopic(editing.id, {
              slug: normalizedSlug,
              title: title,
              shortTitle: body.querySelector('#atf-s').value.trim() || title,
              description: body.querySelector('#atf-desc').value.trim(),
              grade: body.querySelector('#atf-g').value,
              category: body.querySelector('#atf-c').value,
              difficulty: body.querySelector('#atf-d').value,
            });
            await logAdminAction('UPDATE_TOPIC', 'topic', editing.id, 'Cập nhật chuyên đề "' + title + '"');
            ui.toast('Đã cập nhật chuyên đề!', 'success');
          } else {
            var created = await MV.api.createTopic({
              slug: normalizedSlug,
              title: title,
              shortTitle: body.querySelector('#atf-s').value.trim() || title,
              description: body.querySelector('#atf-desc').value.trim() || 'Chuyên đề mới.',
              grade: body.querySelector('#atf-g').value,
              category: body.querySelector('#atf-c').value,
              difficulty: body.querySelector('#atf-d').value,
              order: topics.length + 1,
              status: 'active',
              totalExercises: 30,
              completedExercises: 0,
              colorToken: 'indigo',
              featuredOnHome: false,
              iconKey: 'sigma',
            });
            await logAdminAction('CREATE_TOPIC', 'topic', created.id, 'Tạo chuyên đề mới "' + title + '"');
            ui.toast('Đã thêm chuyên đề mới!', 'success');
          }
          ui.closeModal();
          load();
        });
      },
    });
  }

  function openFormulaModal(editing) {
    var defaultTopicId = topics.length > 0 ? topics[0].id : 1;
    var f = editing || {
      topicId: defaultTopicId,
      title: '',
      latex: '\\int_a^b f(x)\\,dx = F(b) - F(a)',
      note: '',
      tags: [],
      bookmarked: false,
    };
    var topicOptions = topics.map(function (t) {
      return '<option value="' + t.id + '" ' + (Number(f.topicId) === t.id ? 'selected' : '') + '>' + ui.escapeHtml(t.shortTitle || t.title) + ' (Lớp ' + t.grade + ')</option>';
    }).join('');

    ui.openModal({
      title: editing ? 'Chỉnh sửa công thức' : 'Thêm công thức mới',
      description: 'Xem trước công thức KaTeX trực tiếp trước khi lưu',
      html:
        '<form id="af-form" class="flex-col gap-3" novalidate>' +
          '<div id="af-err" class="callout callout-danger hidden"></div>' +
          '<div class="grid-2">' +
            '<div class="field"><label for="aff-topic">Chuyên đề <span class="field-req">*</span></label><select id="aff-topic" class="select">' + topicOptions + '</select></div>' +
            '<div class="field"><label for="aff-tags">Từ khóa (phân cách bằng dấu phẩy)</label><input id="aff-tags" class="input" value="' + ui.escapeHtml((f.tags || []).join(', ')) + '" placeholder="đạo hàm, cực trị"></div>' +
          '</div>' +
          '<div class="field"><label for="aff-title">Tên công thức <span class="field-req">*</span></label><input id="aff-title" class="input" value="' + ui.escapeHtml(f.title) + '" placeholder="Ví dụ: Công thức Newton–Leibniz"></div>' +
          '<div class="field"><label for="aff-latex">Biểu thức LaTeX <span class="field-req">*</span></label><textarea id="aff-latex" class="textarea font-mono" style="min-height:76px" spellcheck="false">' + ui.escapeHtml(f.latex) + '</textarea></div>' +
          '<div>' +
            '<div class="text-muted mb-1" style="font-size:0.76rem;font-weight:700">Xem trước KaTeX trực tiếp</div>' +
            '<div class="formula-box" id="aff-preview">' + ui.renderMathBlock(f.latex || '') + '</div>' +
          '</div>' +
          '<div class="field"><label for="aff-note">Ghi chú / Điều kiện áp dụng</label><textarea id="aff-note" class="textarea" style="min-height:68px" placeholder="Ví dụ: Điều kiện c ≠ 0 và ad - bc ≠ 0.">' + ui.escapeHtml(f.note || '') + '</textarea></div>' +
          '<div class="flex items-center gap-2">' +
            '<input type="checkbox" id="aff-bm" ' + (f.bookmarked ? 'checked' : '') + '>' +
            '<label for="aff-bm" style="font-size:0.84rem;cursor:pointer">Đánh dấu công thức trọng tâm (Bookmark)</label>' +
          '</div>' +
          '<div class="flex justify-end gap-2 mt-2"><button type="button" class="btn btn-outline" data-close-modal>Hủy</button><button type="submit" class="btn btn-primary">' + (editing ? 'Lưu công thức' : 'Tạo công thức') + '</button></div>' +
        '</form>',
      onMount: function (body) {
        var latexInp = body.querySelector('#aff-latex');
        var previewEl = body.querySelector('#aff-preview');
        function updatePreview() {
          var val = latexInp.value.trim();
          previewEl.innerHTML = val
            ? ui.renderMathBlock(val)
            : '<span class="text-muted" style="font-size:0.8rem">Nhập mã LaTeX để xem trước…</span>';
        }
        latexInp.addEventListener('input', updatePreview);

        body.querySelector('#af-form').addEventListener('submit', async function (e) {
          e.preventDefault();
          var errBox = body.querySelector('#af-err');
          errBox.classList.add('hidden');
          var title = body.querySelector('#aff-title').value.trim();
          var latex = latexInp.value.trim();
          var topicId = Number(body.querySelector('#aff-topic').value);
          var note = body.querySelector('#aff-note').value.trim();
          var tags = body.querySelector('#aff-tags').value
            .split(',')
            .map(function (s) { return s.trim(); })
            .filter(Boolean);
          var bookmarked = body.querySelector('#aff-bm').checked;

          if (title.length < 3) {
            errBox.textContent = 'Tên công thức cần ít nhất 3 ký tự.';
            errBox.classList.remove('hidden');
            return;
          }
          if (!latex) {
            errBox.textContent = 'Vui lòng nhập biểu thức LaTeX cho công thức.';
            errBox.classList.remove('hidden');
            return;
          }
          if (!topicId) {
            errBox.textContent = 'Vui lòng chọn chuyên đề cho công thức.';
            errBox.classList.remove('hidden');
            return;
          }

          if (editing) {
            await MV.api.updateFormula(editing.id, {
              topicId: topicId,
              title: title,
              latex: latex,
              note: note,
              tags: tags,
              bookmarked: bookmarked,
            });
            await logAdminAction('UPDATE_FORMULA', 'formula', editing.id, 'Cập nhật công thức "' + title + '"');
            ui.toast('Đã cập nhật công thức!', 'success');
          } else {
            var created = await MV.api.createFormula({
              topicId: topicId,
              title: title,
              latex: latex,
              note: note,
              tags: tags,
              bookmarked: bookmarked,
              status: 'active',
            });
            await logAdminAction('CREATE_FORMULA', 'formula', created.id, 'Thêm công thức mới "' + title + '"');
            ui.toast('Đã thêm công thức mới!', 'success');
          }
          ui.closeModal();
          load();
        });
      },
    });
  }

  function renderTopicsTab() {
    var q = (topicSearchInp.value || '').trim().toLowerCase();
    var gf = topicGradeSel.value;
    var sf = topicStatusSel.value;

    var filtered = topics.filter(function (t) {
      if (gf !== 'all' && String(t.grade) !== gf) return false;
      if (sf !== 'all' && t.status !== sf) return false;
      if (q) {
        var hay = (t.title + ' ' + (t.shortTitle || '') + ' ' + (t.slug || '') + ' ' + (t.description || '')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    var isFiltering = q !== '' || gf !== 'all' || sf !== 'all';
    if (countEl) countEl.textContent = filtered.length + ' / ' + topics.length + ' chuyên đề';

    if (filtered.length === 0) {
      root.innerHTML = ui.renderEmptyState('Không có chuyên đề nào khớp bộ lọc', 'Thử đổi bộ lọc tìm kiếm hoặc tạo chuyên đề mới.');
      ui.refreshIcons();
      return;
    }

    root.innerHTML = '<div class="flex-col gap-3">' + filtered.map(function (t, i) {
      var fullIndex = topics.findIndex(function (x) { return x.id === t.id; });
      var lCount = lessons.filter(function (l) { return l.topicId === t.id; }).length;
      var fCount = formulas.filter(function (f) { return f.topicId === t.id && f.status !== 'archived'; }).length;
      var isArchived = t.status === 'archived';
      return '<div class="surface-card flex flex-wrap items-center justify-between gap-4" style="padding:16px">' +
        '<div class="flex items-center gap-3 flex-1">' +
          '<div class="flex-col gap-1">' +
            '<button type="button" class="btn btn-ghost btn-icon" style="width:28px;height:24px" data-at-up="' + fullIndex + '" ' + (isFiltering || fullIndex === 0 ? 'disabled' : '') + ' aria-label="Đưa lên" title="' + (isFiltering ? 'Xóa bộ lọc để sắp xếp thứ tự' : 'Đưa lên') + '"><i data-lucide="arrow-up" style="width:14px;height:14px"></i></button>' +
            '<button type="button" class="btn btn-ghost btn-icon" style="width:28px;height:24px" data-at-dn="' + fullIndex + '" ' + (isFiltering || fullIndex === topics.length - 1 ? 'disabled' : '') + ' aria-label="Đưa xuống" title="' + (isFiltering ? 'Xóa bộ lọc để sắp xếp thứ tự' : 'Đưa xuống') + '"><i data-lucide="arrow-down" style="width:14px;height:14px"></i></button>' +
          '</div>' +
          '<div style="min-width:0">' +
            '<div class="flex flex-wrap items-center gap-2">' +
              '<span class="font-mono text-primary" style="font-size:0.76rem;font-weight:800">#' + (t.order || i + 1) + '</span>' +
              '<strong>' + ui.escapeHtml(t.title) + '</strong>' +
              '<span class="badge badge-indigo">Lớp ' + ui.escapeHtml(t.grade) + '</span>' +
              '<span class="badge ' + (isArchived ? 'badge-rose' : 'badge-emerald') + '">' + (isArchived ? 'Lưu trữ' : 'Hoạt động') + '</span>' +
            '</div>' +
            '<p class="text-muted mt-1" style="font-size:0.76rem">' + ui.escapeHtml(t.category) + ' • ' + ui.getDifficultyLabel(t.difficulty) + ' • ' + lCount + ' bài giảng • ' + fCount + ' công thức • <span class="font-mono">' + ui.escapeHtml(t.slug || '') + '</span></p>' +
          '</div>' +
        '</div>' +
        '<div class="flex gap-2 flex-wrap">' +
          '<button type="button" class="btn btn-outline btn-sm" data-at-edit="' + t.id + '"><i data-lucide="edit-3"></i> Sửa</button>' +
          (isArchived
            ? '<button type="button" class="btn btn-success btn-sm" data-at-restore="' + t.id + '"><i data-lucide="rotate-ccw"></i> Khôi phục</button>'
            : '<button type="button" class="btn btn-ghost btn-sm" data-at-arch="' + t.id + '"><i data-lucide="archive" style="color:var(--danger)"></i> Lưu trữ</button>') +
        '</div>' +
      '</div>';
    }).join('') + '</div>';

    root.querySelectorAll('[data-at-up]').forEach(function (b) {
      b.addEventListener('click', async function () {
        var i = Number(b.dataset.atUp);
        if (i <= 0) return;
        var tmp = topics[i - 1]; topics[i - 1] = topics[i]; topics[i] = tmp;
        await MV.api.reorderTopics(topics.map(function (x) { return x.id; }));
        topics.forEach(function (x, idx) { x.order = idx + 1; });
        await logAdminAction('REORDER_TOPICS', 'topic', topics[i - 1].id, 'Đưa chuyên đề "' + topics[i - 1].title + '" lên vị trí #' + i);
        ui.toast('Đã cập nhật thứ tự chuyên đề.', 'success');
        render();
      });
    });

    root.querySelectorAll('[data-at-dn]').forEach(function (b) {
      b.addEventListener('click', async function () {
        var i = Number(b.dataset.atDn);
        if (i >= topics.length - 1) return;
        var tmp = topics[i + 1]; topics[i + 1] = topics[i]; topics[i] = tmp;
        await MV.api.reorderTopics(topics.map(function (x) { return x.id; }));
        topics.forEach(function (x, idx) { x.order = idx + 1; });
        await logAdminAction('REORDER_TOPICS', 'topic', topics[i + 1].id, 'Đưa chuyên đề "' + topics[i + 1].title + '" xuống vị trí #' + (i + 2));
        ui.toast('Đã cập nhật thứ tự chuyên đề.', 'success');
        render();
      });
    });

    root.querySelectorAll('[data-at-edit]').forEach(function (b) {
      b.addEventListener('click', function () {
        openTopicModal(topics.find(function (x) { return x.id === Number(b.dataset.atEdit); }));
      });
    });

    root.querySelectorAll('[data-at-arch]').forEach(function (b) {
      b.addEventListener('click', function () {
        var t = topics.find(function (x) { return x.id === Number(b.dataset.atArch); });
        if (!t) return;
        ui.confirmDialog({
          title: 'Lưu trữ chuyên đề?',
          message: 'Chuyên đề "' + t.title + '" sẽ bị ẩn khỏi danh sách công khai và có thể khôi phục bất kỳ lúc nào.',
          confirmText: 'Lưu trữ',
          onConfirm: async function () {
            await MV.api.updateTopic(t.id, { status: 'archived' });
            await logAdminAction('ARCHIVE_TOPIC', 'topic', t.id, 'Lưu trữ chuyên đề "' + t.title + '"');
            ui.toast('Đã lưu trữ chuyên đề.', 'success');
            load();
          },
        });
      });
    });

    root.querySelectorAll('[data-at-restore]').forEach(function (b) {
      b.addEventListener('click', async function () {
        var t = topics.find(function (x) { return x.id === Number(b.dataset.atRestore); });
        if (!t) return;
        await MV.api.updateTopic(t.id, { status: 'active' });
        await logAdminAction('RESTORE_TOPIC', 'topic', t.id, 'Khôi phục chuyên đề "' + t.title + '"');
        ui.toast('Đã khôi phục chuyên đề "' + t.title + '"!', 'success');
        load();
      });
    });

    ui.refreshIcons();
  }

  function renderFormulasTab() {
    var q = (formulaSearchInp.value || '').trim().toLowerCase();
    var tf = formulaTopicSel.value;
    var sf = formulaStatusSel.value;

    var filtered = formulas.filter(function (f) {
      var st = f.status || 'active';
      if (sf !== 'all' && st !== sf) return false;
      if (tf !== 'all' && Number(f.topicId) !== Number(tf)) return false;
      if (q) {
        var tagsStr = Array.isArray(f.tags) ? f.tags.join(' ') : '';
        var hay = (f.title + ' ' + (f.note || '') + ' ' + tagsStr + ' ' + (f.latex || '')).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    if (countEl) countEl.textContent = filtered.length + ' / ' + formulas.length + ' công thức';

    if (filtered.length === 0) {
      root.innerHTML = ui.renderEmptyState('Không có công thức nào phù hợp', 'Thử thay đổi bộ lọc chuyên đề/trạng thái hoặc thêm công thức mới.');
      ui.refreshIcons();
      return;
    }

    root.innerHTML = '<div class="grid-2">' + filtered.map(function (f) {
      var t = topics.find(function (x) { return x.id === Number(f.topicId); });
      var isArchived = f.status === 'archived';
      var tagsHtml = (f.tags || []).map(function (tg) {
        return '<span class="badge">' + ui.escapeHtml(tg) + '</span>';
      }).join('');
      return '<article class="surface-card flex-col" style="padding:18px">' +
        '<div class="flex items-start justify-between gap-2 flex-wrap">' +
          '<div class="flex items-center gap-1.5 flex-wrap">' +
            '<span class="badge badge-violet">' + ui.escapeHtml(t ? (t.shortTitle || t.title) : 'Chuyên đề #' + f.topicId) + '</span>' +
            '<span class="badge ' + (isArchived ? 'badge-rose' : 'badge-emerald') + '">' + (isArchived ? 'Lưu trữ' : 'Hoạt động') + '</span>' +
            (f.bookmarked ? '<span class="badge badge-amber"><i data-lucide="bookmark"></i> Trọng tâm</span>' : '') +
          '</div>' +
          '<span class="font-mono text-muted" style="font-size:0.72rem">#' + f.id + '</span>' +
        '</div>' +
        '<h2 class="mt-3" style="font-size:0.95rem;font-weight:800">' + ui.escapeHtml(f.title) + '</h2>' +
        '<div class="formula-box mt-3 mb-3">' + ui.renderMathBlock(f.latex || '') + '</div>' +
        (f.note ? '<p class="text-secondary mb-3" style="font-size:0.8rem;line-height:1.5">' + ui.escapeHtml(f.note) + '</p>' : '') +
        (tagsHtml ? '<div class="flex flex-wrap gap-1.5 mb-3">' + tagsHtml + '</div>' : '') +
        '<div class="flex justify-end gap-2 mt-auto" style="padding-top:12px;border-top:1px solid var(--border)">' +
          '<button type="button" class="btn btn-outline btn-sm" data-af-edit="' + f.id + '"><i data-lucide="edit-3"></i> Sửa</button>' +
          (isArchived
            ? '<button type="button" class="btn btn-success btn-sm" data-af-restore="' + f.id + '"><i data-lucide="rotate-ccw"></i> Khôi phục</button>'
            : '<button type="button" class="btn btn-ghost btn-sm" data-af-arch="' + f.id + '"><i data-lucide="archive" style="color:var(--danger)"></i> Lưu trữ</button>') +
        '</div>' +
      '</article>';
    }).join('') + '</div>';

    root.querySelectorAll('[data-af-edit]').forEach(function (b) {
      b.addEventListener('click', function () {
        var found = formulas.find(function (x) { return x.id === Number(b.dataset.afEdit); });
        if (found) openFormulaModal(found);
      });
    });

    root.querySelectorAll('[data-af-arch]').forEach(function (b) {
      b.addEventListener('click', function () {
        var f = formulas.find(function (x) { return x.id === Number(b.dataset.afArch); });
        if (!f) return;
        ui.confirmDialog({
          title: 'Lưu trữ công thức?',
          message: 'Công thức "' + f.title + '" sẽ bị ẩn khỏi Bảng công thức công khai và có thể khôi phục lại.',
          confirmText: 'Lưu trữ',
          onConfirm: async function () {
            await MV.api.archiveFormula(f.id);
            await logAdminAction('ARCHIVE_FORMULA', 'formula', f.id, 'Lưu trữ công thức "' + f.title + '"');
            ui.toast('Đã lưu trữ công thức.', 'success');
            load();
          },
        });
      });
    });

    root.querySelectorAll('[data-af-restore]').forEach(function (b) {
      b.addEventListener('click', async function () {
        var f = formulas.find(function (x) { return x.id === Number(b.dataset.afRestore); });
        if (!f) return;
        await MV.api.restoreFormula(f.id);
        await logAdminAction('RESTORE_FORMULA', 'formula', f.id, 'Khôi phục công thức "' + f.title + '"');
        ui.toast('Đã khôi phục công thức "' + f.title + '"!', 'success');
        load();
      });
    });

    ui.refreshIcons();
  }

  function render() {
    var isTopics = activeTab === 'topics';
    tabTopicsBtn.className = 'tab-btn ' + (isTopics ? 'active' : '');
    tabFormulasBtn.className = 'tab-btn ' + (!isTopics ? 'active' : '');
    tabTopicsBtn.setAttribute('aria-selected', isTopics ? 'true' : 'false');
    tabFormulasBtn.setAttribute('aria-selected', !isTopics ? 'true' : 'false');

    topicFiltersEl.classList.toggle('hidden', !isTopics);
    formulaFiltersEl.classList.toggle('hidden', isTopics);
    if (createLabelEl) {
      createLabelEl.textContent = isTopics ? 'Thêm chuyên đề' : 'Thêm công thức';
    }

    if (isTopics) renderTopicsTab();
    else renderFormulasTab();
  }

  async function load() {
    root.innerHTML = ui.renderLoadingSkeleton(4);
    try {
      var res = await Promise.all([
        MV.api.getTopics(),
        MV.api.getLessons(),
        MV.api.getFormulas(),
      ]);
      topics = res[0] || [];
      lessons = res[1] || [];
      formulas = res[2] || [];
      populateFormulaTopicSelect();
      render();
    } catch (err) {
      root.innerHTML = ui.renderErrorState(err.message, 'at-retry');
      var r = document.getElementById('at-retry');
      if (r) r.addEventListener('click', load);
      ui.refreshIcons();
    }
  }

  tabTopicsBtn.addEventListener('click', function () { activeTab = 'topics'; render(); });
  tabFormulasBtn.addEventListener('click', function () { activeTab = 'formulas'; render(); });
  createBtn.addEventListener('click', function () {
    if (activeTab === 'topics') openTopicModal(null);
    else openFormulaModal(null);
  });

  [topicSearchInp, topicGradeSel, topicStatusSel, formulaSearchInp, formulaTopicSel, formulaStatusSel].forEach(function (el) {
    el.addEventListener(el.type === 'search' ? 'input' : 'change', render);
  });

  document.addEventListener('mathviz:qachange', load);
  load();
});
