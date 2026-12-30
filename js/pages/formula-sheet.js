/* ============================================================================
   MathViz THPT — Formula Sheet & Flashcards (formula-sheet.html)
   Async MV.api + Grade (10/11/12) Filter + Print (window.print) + Bookmark Sync
   ============================================================================ */
document.addEventListener('DOMContentLoaded', function () {
  var MV = window.MathViz;
  if (!MV.auth.enforcePageAccess('formula-sheet.html')) return;
  var ui = MV.ui;
  ui.mountPublicLayout('formula-sheet');

  var root = document.getElementById('fs-host');
  var searchInp = document.getElementById('fs-search');
  var gradeSel = document.getElementById('fs-grade');
  var topicSel = document.getElementById('fs-topic');
  var bmBtn = document.getElementById('fs-bm-btn');
  var modeGrid = document.getElementById('fs-mode-grid');
  var modeCard = document.getElementById('fs-mode-card');
  var printBtn = document.getElementById('fs-print-btn');

  var formulas = [];
  var topics = [];
  var onlyBm = false;
  var viewMode = 'grid';
  var flashIdx = 0;
  var flipped = false;

  function populateTopicsDropdown() {
    if (!topicSel) return;
    var cur = topicSel.value || 'all';
    var gf = gradeSel ? gradeSel.value : 'all';
    var visibleTopics = topics.filter(function (t) {
      if (t.status === 'archived') return false;
      if (gf !== 'all' && String(t.grade) !== gf) return false;
      return true;
    });
    topicSel.innerHTML = '<option value="all">Tất cả chuyên đề</option>' +
      visibleTopics.map(function (t) {
        return '<option value="' + t.id + '">Lớp ' + ui.escapeHtml(t.grade) + ' — ' + ui.escapeHtml(t.shortTitle) + '</option>';
      }).join('');
    if (visibleTopics.some(function (t) { return String(t.id) === cur; })) {
      topicSel.value = cur;
    } else {
      topicSel.value = 'all';
    }
  }

  function render() {
    var q = (searchInp.value || '').trim().toLowerCase();
    var gf = gradeSel ? gradeSel.value : 'all';
    var tf = topicSel.value;

    var list = formulas.filter(function (f) {
      if (f.status === 'archived') return false;
      var tObj = topics.find(function (x) { return x.id === f.topicId; });
      if (gf !== 'all' && (!tObj || String(tObj.grade) !== gf)) return false;
      if (tf !== 'all' && f.topicId !== Number(tf)) return false;
      if (onlyBm && !f.bookmarked) return false;
      if (q && f.title.toLowerCase().indexOf(q) === -1 && (f.note || '').toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    if (list.length === 0) {
      root.innerHTML = ui.renderEmptyState(
        'Không tìm thấy công thức phù hợp',
        'Thử xóa từ khóa, chọn lại khối lớp hoặc tắt bộ lọc Đã lưu.',
        '<button type="button" class="btn btn-outline btn-sm" id="fs-reset-filters">Đặt lại bộ lọc</button>'
      );
      var rf = document.getElementById('fs-reset-filters');
      if (rf) {
        rf.addEventListener('click', function () {
          searchInp.value = '';
          if (gradeSel) gradeSel.value = 'all';
          onlyBm = false;
          bmBtn.className = 'btn btn-outline';
          populateTopicsDropdown();
          topicSel.value = 'all';
          render();
        });
      }
      ui.refreshIcons();
      return;
    }

    if (viewMode === 'flashcard') {
      var cur = list[flashIdx % list.length];
      root.innerHTML =
        '<div style="max-width:560px;margin-inline:auto">' +
          '<button type="button" class="flashcard-btn" id="fs-flip-card">' +
            '<span class="badge ' + (flipped ? 'badge-emerald' : 'badge-indigo') + '">' + (flipped ? 'Mặt sau • Công thức' : 'Mặt trước • Thẻ ' + ((flashIdx % list.length) + 1) + '/' + list.length) + '</span>' +
            (!flipped
              ? '<h2 style="font-size:1.5rem;font-weight:800;margin-top:20px">' + ui.escapeHtml(cur.title) + '</h2><p class="text-muted mt-3" style="font-size:0.8rem">Nhấn vào thẻ để xem công thức và ghi chú</p>'
              : '<div class="formula-box w-full mt-5" style="font-size:1.1rem">' + ui.renderMathBlock(cur.latex) + '</div><p class="text-secondary mt-4" style="font-size:0.88rem">' + ui.escapeHtml(cur.note) + '</p>') +
          '</button>' +
          '<div class="flex justify-between items-center mt-5">' +
            '<button type="button" class="btn btn-outline" id="fs-prev">Thẻ trước</button>' +
            '<button type="button" class="btn btn-ghost" id="fs-flip-btn"><i data-lucide="rotate-cw"></i> Lật thẻ</button>' +
            '<button type="button" class="btn btn-primary" id="fs-next">Thẻ tiếp</button>' +
          '</div>' +
        '</div>';
      root.querySelector('#fs-flip-card').addEventListener('click', function () { flipped = !flipped; render(); });
      root.querySelector('#fs-flip-btn').addEventListener('click', function () { flipped = !flipped; render(); });
      root.querySelector('#fs-prev').addEventListener('click', function () { flashIdx = (flashIdx - 1 + list.length) % list.length; flipped = false; render(); });
      root.querySelector('#fs-next').addEventListener('click', function () { flashIdx = (flashIdx + 1) % list.length; flipped = false; render(); });
    } else {
      root.innerHTML = '<div class="grid-3">' + list.map(function (f) {
        var t = topics.find(function (x) { return x.id === f.topicId; });
        return '<article class="surface-card flex-col" style="padding:20px">' +
          '<div class="flex justify-between items-start gap-2">' +
            '<div class="flex flex-wrap gap-1.5">' +
              '<span class="badge badge-violet">' + ui.escapeHtml(t ? t.shortTitle : 'Toán THPT') + '</span>' +
              (t ? '<span class="badge">Lớp ' + ui.escapeHtml(t.grade) + '</span>' : '') +
            '</div>' +
            '<div class="flex gap-1 no-print">' +
              '<button type="button" class="btn btn-ghost btn-icon" style="width:30px;height:30px" data-copy="' + ui.escapeHtml(f.latex) + '" aria-label="Sao chép LaTeX"><i data-lucide="copy" style="width:14px;height:14px"></i></button>' +
              '<button type="button" class="btn btn-ghost btn-icon" style="width:30px;height:30px" data-bm="' + f.id + '" aria-label="Đánh dấu công thức"><i data-lucide="bookmark" style="width:14px;height:14px;color:' + (f.bookmarked ? 'var(--warning)' : 'var(--text-muted)') + '"></i></button>' +
            '</div>' +
          '</div>' +
          '<h2 class="mt-3" style="font-size:0.9rem;font-weight:700">' + ui.escapeHtml(f.title) + '</h2>' +
          '<div class="formula-box mt-3 mb-3">' + ui.renderMathBlock(f.latex) + '</div>' +
          '<p class="text-muted" style="margin-top:auto;font-size:0.78rem;line-height:1.5">' + ui.escapeHtml(f.note) + '</p>' +
        '</article>';
      }).join('') + '</div>';

      root.querySelectorAll('[data-copy]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(function () { ui.toast('Đã sao chép mã LaTeX!', 'success'); });
          else ui.toast('Mã LaTeX: ' + b.dataset.copy, 'info');
        });
      });
      root.querySelectorAll('[data-bm]').forEach(function (b) {
        b.addEventListener('click', async function () {
          var updated = await MV.api.toggleFormulaBookmark(Number(b.dataset.bm));
          formulas = formulas.map(function (f) { return f.id === updated.id ? updated : f; });
          ui.toast(updated.bookmarked ? 'Đã lưu công thức vào mục Đã đánh dấu.' : 'Đã bỏ đánh dấu công thức.', 'success');
          render();
        });
      });
    }
    ui.refreshIcons();
  }

  async function load() {
    root.innerHTML = ui.renderLoadingSkeleton(6);
    try {
      var res = await Promise.all([
        MV.api.getFormulas(),
        MV.api.getTopics(),
      ]);
      formulas = res[0] || [];
      topics = res[1] || [];
      populateTopicsDropdown();
      render();
    } catch (err) {
      root.innerHTML = ui.renderErrorState(err.message, 'fs-retry');
      var r = document.getElementById('fs-retry');
      if (r) r.addEventListener('click', load);
      ui.refreshIcons();
    }
  }

  searchInp.addEventListener('input', render);
  if (gradeSel) {
    gradeSel.addEventListener('change', function () {
      populateTopicsDropdown();
      render();
    });
  }
  topicSel.addEventListener('change', render);
  bmBtn.addEventListener('click', function () {
    onlyBm = !onlyBm;
    bmBtn.className = 'btn ' + (onlyBm ? 'btn-primary' : 'btn-outline');
    render();
  });
  modeGrid.addEventListener('click', function () { viewMode = 'grid'; modeGrid.className = 'btn btn-primary btn-sm'; modeCard.className = 'btn btn-outline btn-sm'; render(); });
  modeCard.addEventListener('click', function () { viewMode = 'flashcard'; flipped = false; modeCard.className = 'btn btn-primary btn-sm'; modeGrid.className = 'btn btn-outline btn-sm'; render(); });
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      if (viewMode !== 'grid') {
        viewMode = 'grid';
        modeGrid.className = 'btn btn-primary btn-sm';
        modeCard.className = 'btn btn-outline btn-sm';
        render();
      }
      window.print();
    });
  }
  document.addEventListener('mathviz:qachange', load);
  load();
});
