/* ============================================================================
   MathViz THPT — Interactive 2D/3D Lab & Formula Highlights (sample-library.html)
   Async MV.api + Loading/Empty/Error + Interactive Tooltips
   ============================================================================ */
document.addEventListener('DOMContentLoaded', function () {
  var MV = window.MathViz;
  var ui = MV.ui;
  ui.mountPublicLayout('sample-library');

  var labHost = document.getElementById('sl-lab-host');
  var tab2d = document.getElementById('sl-tab-2d');
  var tab3d = document.getElementById('sl-tab-3d');
  var fHost = document.getElementById('sl-formulas-host');

  var formulas = [];

  function show2D() {
    tab2d.className = 'tab-btn active';
    tab3d.className = 'tab-btn';
    MV.graph2d.mount(labHost, { family: 'cubic', a: 1, b: 0, c: -3, d: 0, showTangent: true, tangentX: 0.5 });
  }
  function show3D() {
    tab2d.className = 'tab-btn';
    tab3d.className = 'tab-btn active-emerald';
    MV.lab3d.mount(labHost, { kind: 'oxyz', baseSize: 2.4, height: 3.0, radius: 1.5, sliceRatio: 0.45 });
  }
  tab2d.addEventListener('click', show2D);
  tab3d.addEventListener('click', show3D);
  show2D();

  function renderFormulas() {
    var activeFormulas = formulas.filter(function (f) { return f.status !== 'archived'; }).slice(0, 6);
    if (activeFormulas.length === 0) {
      fHost.innerHTML = ui.renderEmptyState('Chưa có công thức hiển thị', 'Dữ liệu công thức đang trống hoặc chế độ QA Rỗng đang bật.');
      ui.refreshIcons();
      return;
    }

    fHost.innerHTML = '<div class="grid-3">' + activeFormulas.map(function (f) {
      var tipText = f.note || 'Ghi nhớ điều kiện xác định và dấu biến thiên trước khi áp dụng.';
      return (
        '<div class="surface-card" style="padding:16px">' +
          '<div class="flex items-start justify-between gap-2">' +
            '<p class="text-primary" style="font-size:0.78rem;font-weight:700">' + ui.escapeHtml(f.title) + '</p>' +
            '<div class="mv-tooltip-wrap">' +
              '<button type="button" class="mv-tooltip-btn" aria-label="Xem ghi chú công thức ' + ui.escapeHtml(f.title) + '" aria-expanded="false">' +
                '<i data-lucide="info" style="width:15px;height:15px;color:var(--primary)"></i>' +
              '</button>' +
              '<div class="mv-tooltip-pop" role="tooltip">' + ui.escapeHtml(tipText) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="formula-box mt-2">' + ui.renderMathBlock(f.latex) + '</div>' +
          '<p class="text-muted mt-2" style="font-size:0.76rem">' + ui.escapeHtml(f.note) + '</p>' +
        '</div>'
      );
    }).join('') + '</div>';

    /* Mobile / Click toggle support alongside hover/focus */
    fHost.querySelectorAll('.mv-tooltip-btn').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var wrap = btn.closest('.mv-tooltip-wrap');
        var willOpen = !wrap.classList.contains('is-open');
        fHost.querySelectorAll('.mv-tooltip-wrap.is-open').forEach(function (w) {
          w.classList.remove('is-open');
          var b = w.querySelector('.mv-tooltip-btn');
          if (b) b.setAttribute('aria-expanded', 'false');
        });
        if (willOpen) {
          wrap.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });

    ui.refreshIcons();
  }

  document.addEventListener('click', function () {
    if (!fHost) return;
    fHost.querySelectorAll('.mv-tooltip-wrap.is-open').forEach(function (w) {
      w.classList.remove('is-open');
      var b = w.querySelector('.mv-tooltip-btn');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  });

  async function load() {
    fHost.innerHTML = ui.renderLoadingSkeleton(3);
    try {
      formulas = (await MV.api.getFormulas()) || [];
      renderFormulas();
    } catch (err) {
      fHost.innerHTML = ui.renderErrorState(err.message, 'sl-formulas-retry');
      var rf = document.getElementById('sl-formulas-retry');
      if (rf) rf.addEventListener('click', load);
      ui.refreshIcons();
    }
  }

  document.addEventListener('mathviz:qachange', load);
  load();
});
