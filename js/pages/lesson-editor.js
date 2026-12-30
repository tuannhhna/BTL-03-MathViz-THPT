/* ============================================================================
   MathViz THPT — Teacher Lesson Editor (lesson-editor.html)
   ============================================================================ */
document.addEventListener('DOMContentLoaded', function () {
  var MV = window.MathViz;
  if (!MV.auth.enforcePageAccess('lesson-editor.html')) return;
  var ui = MV.ui;
  var user = MV.auth.getCurrentUser();
  ui.mountWorkspaceLayout('lesson-editor', 'Soạn bài giảng', 'CRUD học liệu chuyên đề, nhúng đồ thị 2D & mô hình 3D Oxyz');

  var root = document.getElementById('le-host');
  var countEl = document.getElementById('le-count');
  var searchInp = document.getElementById('le-search');
  var topicFilter = document.getElementById('le-topic-filter');
  var statusFilter = document.getElementById('le-status-filter');
  var lessons = [];

  var dbInit = MV.api.readDbSync();
  if (topicFilter && Array.isArray(dbInit.topics)) {
    topicFilter.innerHTML = '<option value="all">Tất cả chuyên đề</option>' +
      dbInit.topics.map(function (t) {
        return '<option value="' + t.id + '">' + ui.escapeHtml(t.shortTitle || t.title) + '</option>';
      }).join('');
  }

  async function safeLog(action, targetId, detail) {
    if (MV.api && typeof MV.api.logActivity === 'function') {
      try {
        await MV.api.logActivity({
          actorId: user ? user.id : null,
          actorName: (user && user.name) || 'Giáo viên A',
          actorRole: (user && user.role) || 'teacher',
          action: action,
          targetType: 'lesson',
          targetId: targetId,
          detail: detail,
        });
      } catch (e) {}
    }
  }

  function cloneSections(list) {
    if (Array.isArray(list) && list.length > 0) {
      return list.map(function (s, idx) {
        return {
          heading: s.heading || ((idx + 1) + '. Kiến thức trọng tâm'),
          body: s.body || '',
          formula: s.formula || '',
        };
      });
    }
    return [{ heading: '1. Kiến thức trọng tâm', body: '', formula: '' }];
  }

  function defaultGraphPreset(gp) {
    gp = gp || {};
    return {
      family: gp.family || 'cubic',
      a: gp.a != null ? gp.a : 1,
      b: gp.b != null ? gp.b : 0,
      c: gp.c != null ? gp.c : -3,
      d: gp.d != null ? gp.d : 0,
      showTangent: !!gp.showTangent,
      showIntegral: !!gp.showIntegral,
      intFrom: gp.intFrom != null ? gp.intFrom : -1,
      intTo: gp.intTo != null ? gp.intTo : 2,
      tangentX: gp.tangentX != null ? gp.tangentX : 0.5,
      label: gp.label || '',
    };
  }

  function defaultSolidPreset(sp) {
    sp = sp || {};
    return {
      kind: sp.kind || 'pyramid',
      baseSize: sp.baseSize != null ? sp.baseSize : 2.6,
      height: sp.height != null ? sp.height : 3.2,
      radius: sp.radius != null ? sp.radius : 1.4,
      sliceRatio: sp.sliceRatio != null ? sp.sliceRatio : 0.45,
    };
  }

  function openLessonModal(editing) {
    var db = MV.api.readDbSync();
    var defaultTopicId = (db.topics[0] && db.topics[0].id) || 1;
    var l = editing || {
      title: '',
      summary: '',
      topicId: defaultTopicId,
      durationMinutes: 25,
      status: 'published',
      hasGraph: true,
      has3D: false,
      graphPreset: defaultGraphPreset(),
      solidPreset: defaultSolidPreset(),
      theorySections: [{ heading: '1. Kiến thức trọng tâm', body: '', formula: '' }],
    };

    var sections = cloneSections(l.theorySections);
    var gp = defaultGraphPreset(l.graphPreset);
    var sp = defaultSolidPreset(l.solidPreset);

    ui.openModal({
      title: editing ? 'Chỉnh sửa bài giảng #' + editing.id : 'Tạo bài giảng mới',
      description: 'Hỗ trợ nhiều phần lý thuyết KaTeX ($...$), cấu hình preset 2D/3D và xem trước trực tiếp.',
      html:
        '<form id="le-form" class="flex-col gap-4" novalidate>' +
          '<div id="le-err" class="callout callout-danger hidden" role="alert"></div>' +
          '<div class="field"><label for="le-title">Tiêu đề bài giảng <span class="field-req">*</span></label><input id="le-title" class="input" value="' + ui.escapeHtml(l.title) + '" placeholder="Ví dụ: Khảo sát hàm số bậc 3…"></div>' +
          '<div class="grid-3">' +
            '<div class="field"><label for="le-topic">Chuyên đề</label><select id="le-topic" class="select">' + db.topics.map(function (t) { return '<option value="' + t.id + '" ' + (t.id === l.topicId ? 'selected' : '') + '>' + ui.escapeHtml(t.shortTitle) + '</option>'; }).join('') + '</select></div>' +
            '<div class="field"><label for="le-dur">Thời lượng (5–120 phút)</label><input id="le-dur" type="number" class="input" min="5" max="120" value="' + l.durationMinutes + '"></div>' +
            '<div class="field"><label for="le-status">Trạng thái</label><select id="le-status" class="select"><option value="published" ' + (l.status === 'published' ? 'selected' : '') + '>Xuất bản</option><option value="draft" ' + (l.status === 'draft' ? 'selected' : '') + '>Bản nháp</option><option value="closed" ' + (l.status === 'closed' ? 'selected' : '') + '>Đã đóng</option></select></div>' +
          '</div>' +
          '<div class="field"><label for="le-sum">Mô tả tóm tắt <span class="field-req">*</span></label><textarea id="le-sum" class="textarea" style="min-height:70px">' + ui.escapeHtml(l.summary) + '</textarea></div>' +

          '<div class="surface-card flex-col gap-3" style="padding:14px;background:var(--surface-muted)">' +
            '<div class="flex items-center justify-between flex-wrap gap-2">' +
              '<strong style="font-size:0.86rem">Các phần lý thuyết (KaTeX)</strong>' +
              '<button type="button" class="btn btn-outline btn-sm" id="le-add-sec"><i data-lucide="plus"></i> Thêm phần lý thuyết</button>' +
            '</div>' +
            '<div id="le-sections-list" class="flex-col gap-3"></div>' +
          '</div>' +

          '<div class="surface-card flex-col gap-3" style="padding:14px;background:var(--surface-muted)">' +
            '<div class="grid-2">' +
              '<label class="flex items-center gap-2" style="font-size:0.84rem;font-weight:600;cursor:pointer"><input type="checkbox" id="le-g" ' + (l.hasGraph ? 'checked' : '') + '> Nhúng Đồ thị 2D động</label>' +
              '<label class="flex items-center gap-2" style="font-size:0.84rem;font-weight:600;cursor:pointer"><input type="checkbox" id="le-3d" ' + (l.has3D ? 'checked' : '') + '> Nhúng Mô hình 3D Oxyz</label>' +
            '</div>' +

            '<div id="le-graph-cfg" class="surface-card flex-col gap-3 ' + (l.hasGraph ? '' : 'hidden') + '" style="padding:12px">' +
              '<div style="font-size:0.78rem;font-weight:700;color:var(--primary)">Cấu hình Graph Preset 2D</div>' +
              '<div class="grid-3">' +
                '<div class="field"><label for="le-gp-fam">Loại hàm số</label><select id="le-gp-fam" class="select">' +
                  '<option value="cubic" ' + (gp.family === 'cubic' ? 'selected' : '') + '>Bậc 3 (ax³+bx²+cx+d)</option>' +
                  '<option value="quadratic" ' + (gp.family === 'quadratic' ? 'selected' : '') + '>Bậc 2 (ax²+bx+c)</option>' +
                  '<option value="biquadratic" ' + (gp.family === 'biquadratic' ? 'selected' : '') + '>Trùng phương (ax⁴+bx²+d)</option>' +
                  '<option value="rational" ' + (gp.family === 'rational' ? 'selected' : '') + '>Phân thức (ax+b)/(cx+d)</option>' +
                  '<option value="trig" ' + (gp.family === 'trig' ? 'selected' : '') + '>Lượng giác a·sin(bx+c)+d</option>' +
                  '<option value="exp" ' + (gp.family === 'exp' ? 'selected' : '') + '>Hàm mũ a·b^x+d</option>' +
                  '<option value="log" ' + (gp.family === 'log' ? 'selected' : '') + '>Lôgarit a·log_b(cx+d)</option>' +
                '</select></div>' +
                '<div class="field"><label for="le-gp-a">Hệ số a</label><input id="le-gp-a" type="number" step="0.25" class="input font-mono" value="' + gp.a + '"></div>' +
                '<div class="field"><label for="le-gp-b">Hệ số b / Cơ số</label><input id="le-gp-b" type="number" step="0.2" class="input font-mono" value="' + gp.b + '"></div>' +
              '</div>' +
              '<div class="grid-4">' +
                '<div class="field"><label for="le-gp-c">Hệ số c</label><input id="le-gp-c" type="number" step="0.5" class="input font-mono" value="' + gp.c + '"></div>' +
                '<div class="field"><label for="le-gp-d">Hệ số d</label><input id="le-gp-d" type="number" step="0.5" class="input font-mono" value="' + gp.d + '"></div>' +
                '<label class="flex items-center gap-2" style="font-size:0.8rem;cursor:pointer;padding-top:20px"><input type="checkbox" id="le-gp-tan" ' + (gp.showTangent ? 'checked' : '') + '> Hiện tiếp tuyến</label>' +
                '<label class="flex items-center gap-2" style="font-size:0.8rem;cursor:pointer;padding-top:20px"><input type="checkbox" id="le-gp-int" ' + (gp.showIntegral ? 'checked' : '') + '> Tô tích phân</label>' +
              '</div>' +
            '</div>' +

            '<div id="le-3d-cfg" class="surface-card flex-col gap-3 ' + (l.has3D ? '' : 'hidden') + '" style="padding:12px">' +
              '<div style="font-size:0.78rem;font-weight:700;color:var(--success)">Cấu hình Solid Preset 3D</div>' +
              '<div class="grid-3">' +
                '<div class="field"><label for="le-3d-kind">Loại hình 3D</label><select id="le-3d-kind" class="select">' +
                  '<option value="pyramid" ' + (sp.kind === 'pyramid' ? 'selected' : '') + '>Hình chóp S.ABCD</option>' +
                  '<option value="prism" ' + (sp.kind === 'prism' ? 'selected' : '') + '>Lăng trụ đứng</option>' +
                  '<option value="cone" ' + (sp.kind === 'cone' ? 'selected' : '') + '>Hình nón</option>' +
                  '<option value="cylinder" ' + (sp.kind === 'cylinder' ? 'selected' : '') + '>Hình trụ</option>' +
                  '<option value="sphere" ' + (sp.kind === 'sphere' ? 'selected' : '') + '>Mặt cầu</option>' +
                  '<option value="oxyz" ' + (sp.kind === 'oxyz' ? 'selected' : '') + '>Hệ trục Oxyz</option>' +
                '</select></div>' +
                '<div class="field"><label for="le-3d-base">Cạnh đáy a</label><input id="le-3d-base" type="number" step="0.1" min="0.8" max="4" class="input font-mono" value="' + sp.baseSize + '"></div>' +
                '<div class="field"><label for="le-3d-h">Chiều cao h</label><input id="le-3d-h" type="number" step="0.1" min="1" max="5" class="input font-mono" value="' + sp.height + '"></div>' +
              '</div>' +
              '<div class="grid-2">' +
                '<div class="field"><label for="le-3d-r">Bán kính r</label><input id="le-3d-r" type="number" step="0.1" min="0.5" max="3" class="input font-mono" value="' + sp.radius + '"></div>' +
                '<div class="field"><label for="le-3d-slice">Tỉ lệ mặt cắt k</label><input id="le-3d-slice" type="number" step="0.05" min="0.1" max="0.9" class="input font-mono" value="' + sp.sliceRatio + '"></div>' +
              '</div>' +
            '</div>' +
          '</div>' +

          '<div class="surface-card flex-col gap-3" style="padding:14px">' +
            '<div class="flex items-center justify-between flex-wrap gap-2">' +
              '<strong style="font-size:0.86rem">Khung xem trước trực tiếp (KaTeX &amp; Đồ thị 2D / 3D)</strong>' +
              '<button type="button" class="btn btn-outline btn-sm" id="le-preview-btn"><i data-lucide="eye"></i> Cập nhật xem trước</button>' +
            '</div>' +
            '<div id="le-preview-katex" class="flex-col gap-2"></div>' +
            '<div id="le-preview-2d" class="hidden"></div>' +
            '<div id="le-preview-3d" class="hidden"></div>' +
          '</div>' +

          '<div class="flex justify-end gap-2 mt-2"><button type="button" class="btn btn-outline" data-close-modal>Hủy</button><button type="submit" class="btn btn-primary">' + (editing ? 'Lưu thay đổi' : 'Tạo bài giảng') + '</button></div>' +
        '</form>',
      onMount: function (body) {
        var panel = body.closest('.modal-panel');
        if (panel) panel.style.maxWidth = '900px';

        var secHost = body.querySelector('#le-sections-list');

        function syncSectionsFromDom() {
          var cards = secHost.querySelectorAll('[data-sec-idx]');
          if (!cards.length) return;
          sections = Array.from(cards).map(function (card, idx) {
            return {
              heading: card.querySelector('[data-sec-heading]').value,
              body: card.querySelector('[data-sec-body]').value,
              formula: card.querySelector('[data-sec-formula]').value,
            };
          });
        }

        function renderSections() {
          secHost.innerHTML = sections.map(function (s, idx) {
            return '<div class="surface-card flex-col gap-2" data-sec-idx="' + idx + '" style="padding:12px">' +
              '<div class="flex items-center justify-between gap-2">' +
                '<span class="badge badge-indigo">Phần ' + (idx + 1) + '</span>' +
                (sections.length > 1
                  ? '<button type="button" class="btn btn-ghost btn-sm" data-sec-del="' + idx + '" aria-label="Xóa phần ' + (idx + 1) + '"><i data-lucide="trash-2" style="color:var(--danger)"></i> Xóa phần</button>'
                  : '') +
              '</div>' +
              '<div class="field"><label for="le-sec-h-' + idx + '">Tiêu đề phần ' + (idx + 1) + '</label><input id="le-sec-h-' + idx + '" data-sec-heading class="input" value="' + ui.escapeHtml(s.heading) + '"></div>' +
              '<div class="field"><label for="le-sec-b-' + idx + '">Nội dung lý thuyết (hỗ trợ KaTeX $...$)</label><textarea id="le-sec-b-' + idx + '" data-sec-body class="textarea" style="min-height:66px">' + ui.escapeHtml(s.body) + '</textarea></div>' +
              '<div class="field"><label for="le-sec-f-' + idx + '">Công thức nổi bật (LaTeX)</label><input id="le-sec-f-' + idx + '" data-sec-formula class="input font-mono" value="' + ui.escapeHtml(s.formula || '') + '" placeholder="Ví dụ: y\' = 3ax^2 + 2bx + c"></div>' +
            '</div>';
          }).join('');

          secHost.querySelectorAll('[data-sec-del]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              syncSectionsFromDom();
              var idx = Number(btn.dataset.secDel);
              if (sections.length > 1) {
                sections.splice(idx, 1);
                renderSections();
                updatePreview();
              }
            });
          });
          ui.refreshIcons();
        }

        function readGraphPreset() {
          return {
            family: body.querySelector('#le-gp-fam').value,
            a: Number(body.querySelector('#le-gp-a').value) || 0,
            b: Number(body.querySelector('#le-gp-b').value) || 0,
            c: Number(body.querySelector('#le-gp-c').value) || 0,
            d: Number(body.querySelector('#le-gp-d').value) || 0,
            showTangent: body.querySelector('#le-gp-tan').checked,
            showIntegral: body.querySelector('#le-gp-int').checked,
            intFrom: gp.intFrom != null ? gp.intFrom : -1,
            intTo: gp.intTo != null ? gp.intTo : 2,
            tangentX: gp.tangentX != null ? gp.tangentX : 0.5,
          };
        }

        function readSolidPreset() {
          return {
            kind: body.querySelector('#le-3d-kind').value,
            baseSize: Math.max(0.5, Number(body.querySelector('#le-3d-base').value) || 2.4),
            height: Math.max(0.5, Number(body.querySelector('#le-3d-h').value) || 3.0),
            radius: Math.max(0.5, Number(body.querySelector('#le-3d-r').value) || 1.4),
            sliceRatio: Math.min(0.95, Math.max(0.05, Number(body.querySelector('#le-3d-slice').value) || 0.45)),
          };
        }

        function updatePreview() {
          syncSectionsFromDom();
          var katexHost = body.querySelector('#le-preview-katex');
          katexHost.innerHTML = sections.map(function (s) {
            return '<div class="surface-card" style="padding:12px;background:var(--surface-muted)">' +
              '<div style="font-size:0.84rem;font-weight:700">' + ui.renderMathInText(s.heading || 'Phần lý thuyết') + '</div>' +
              (s.body ? '<p class="text-secondary mt-1" style="font-size:0.82rem">' + ui.renderMathInText(s.body) + '</p>' : '') +
              (s.formula ? '<div class="formula-box mt-2" style="background:var(--surface)">' + ui.renderMathBlock(s.formula) + '</div>' : '') +
            '</div>';
          }).join('');

          var hasG = body.querySelector('#le-g').checked;
          var has3D = body.querySelector('#le-3d').checked;
          var p2d = body.querySelector('#le-preview-2d');
          var p3d = body.querySelector('#le-preview-3d');

          if (hasG && MV.graph2d && typeof MV.graph2d.mount === 'function') {
            p2d.classList.remove('hidden');
            MV.graph2d.mount(p2d, readGraphPreset());
          } else {
            p2d.classList.add('hidden');
            p2d.innerHTML = '';
          }

          if (has3D && MV.lab3d && typeof MV.lab3d.mount === 'function') {
            p3d.classList.remove('hidden');
            MV.lab3d.mount(p3d, readSolidPreset());
          } else {
            p3d.classList.add('hidden');
            p3d.innerHTML = '';
          }
          ui.refreshIcons();
        }

        renderSections();
        updatePreview();

        body.querySelector('#le-add-sec').addEventListener('click', function () {
          syncSectionsFromDom();
          sections.push({ heading: (sections.length + 1) + '. Nội dung bổ sung', body: '', formula: '' });
          renderSections();
        });

        body.querySelector('#le-g').addEventListener('change', function (e) {
          body.querySelector('#le-graph-cfg').classList.toggle('hidden', !e.target.checked);
          updatePreview();
        });
        body.querySelector('#le-3d').addEventListener('change', function (e) {
          body.querySelector('#le-3d-cfg').classList.toggle('hidden', !e.target.checked);
          updatePreview();
        });
        body.querySelector('#le-preview-btn').addEventListener('click', updatePreview);

        body.querySelector('#le-form').addEventListener('submit', async function (e) {
          e.preventDefault();
          syncSectionsFromDom();
          var errBox = body.querySelector('#le-err');
          errBox.classList.add('hidden');

          var title = body.querySelector('#le-title').value.trim();
          var summary = body.querySelector('#le-sum').value.trim();
          var rawDur = body.querySelector('#le-dur').value.trim();
          var dur = Number(rawDur);

          if (title.length < 5) {
            errBox.textContent = 'Tiêu đề bài giảng cần ít nhất 5 ký tự.';
            errBox.classList.remove('hidden');
            return;
          }
          if (summary.length < 10) {
            errBox.textContent = 'Mô tả tóm tắt cần ít nhất 10 ký tự.';
            errBox.classList.remove('hidden');
            return;
          }
          if (rawDur === '' || isNaN(dur) || dur < 5 || dur > 120) {
            errBox.textContent = 'Thời lượng bài giảng phải nằm trong khoảng từ 5 đến 120 phút.';
            errBox.classList.remove('hidden');
            return;
          }

          var cleanedSections = sections.map(function (s, idx) {
            var item = {
              heading: (s.heading || '').trim() || ((idx + 1) + '. Kiến thức trọng tâm'),
              body: (s.body || '').trim() || (idx === 0 ? summary : ''),
            };
            if ((s.formula || '').trim()) item.formula = s.formula.trim();
            return item;
          });

          var hasG = body.querySelector('#le-g').checked;
          var has3D = body.querySelector('#le-3d').checked;

          var payload = {
            topicId: Number(body.querySelector('#le-topic').value),
            title: title,
            summary: summary,
            durationMinutes: Math.round(dur),
            status: body.querySelector('#le-status').value,
            hasGraph: hasG,
            has3D: has3D,
            graphPreset: hasG ? readGraphPreset() : (editing && editing.graphPreset ? editing.graphPreset : undefined),
            solidPreset: has3D ? readSolidPreset() : (editing && editing.solidPreset ? editing.solidPreset : undefined),
            theorySections: cleanedSections,
            problemTypes: (editing && editing.problemTypes) || [],
            authorName: (user && user.name) || 'Giáo viên A',
          };

          if (editing) {
            await MV.api.updateLesson(editing.id, payload);
            await safeLog('UPDATE_LESSON', editing.id, 'Cập nhật bài giảng: ' + title);
            ui.toast('Đã cập nhật bài giảng!', 'success');
          } else {
            var created = await MV.api.createLesson(payload);
            await safeLog('CREATE_LESSON', created.id, 'Tạo bài giảng mới: ' + title);
            ui.toast('Đã tạo bài giảng mới!', 'success');
          }
          ui.closeModal();
          load();
        });
      },
    });
  }

  function render() {
    var db = MV.api.readDbSync();
    var qStr = ((searchInp && searchInp.value) || '').trim().toLowerCase();
    var tf = topicFilter ? topicFilter.value : 'all';
    var sf = statusFilter ? statusFilter.value : 'all';

    var filtered = lessons.filter(function (l) {
      if (tf !== 'all' && l.topicId !== Number(tf)) return false;
      if (sf !== 'all' && l.status !== sf) return false;
      if (qStr) {
        var secText = (l.theorySections || []).map(function (s) { return (s.heading || '') + ' ' + (s.body || ''); }).join(' ').toLowerCase();
        if (
          (l.title || '').toLowerCase().indexOf(qStr) === -1 &&
          (l.summary || '').toLowerCase().indexOf(qStr) === -1 &&
          (l.authorName || '').toLowerCase().indexOf(qStr) === -1 &&
          secText.indexOf(qStr) === -1
        ) return false;
      }
      return true;
    });

    if (countEl) {
      countEl.textContent = filtered.length === lessons.length
        ? lessons.length + ' bài giảng'
        : filtered.length + ' / ' + lessons.length + ' bài giảng';
    }
    if (filtered.length === 0) {
      root.innerHTML = ui.renderEmptyState('Không có bài giảng phù hợp', 'Thử thay đổi bộ lọc hoặc nhấn "Tạo bài giảng mới".');
      ui.refreshIcons();
      return;
    }

    root.innerHTML = '<div class="grid-2">' + filtered.map(function (l) {
      var t = db.topics.find(function (x) { return x.id === l.topicId; });
      var bCls = l.status === 'published' ? 'badge-emerald' : (l.status === 'draft' ? 'badge-amber' : '');
      var sLabel = l.status === 'published' ? 'Xuất bản' : (l.status === 'draft' ? 'Bản nháp' : 'Đã đóng');
      var secCount = (l.theorySections && l.theorySections.length) || 0;
      return '<article class="surface-card flex-col" style="padding:20px">' +
        '<div class="flex flex-wrap justify-between gap-2">' +
          '<div class="flex flex-wrap gap-1.5"><span class="badge ' + bCls + '">' + sLabel + '</span>' +
            (l.hasGraph ? '<span class="badge badge-indigo">Đồ thị 2D</span>' : '') +
            (l.has3D ? '<span class="badge badge-violet">3D Three.js</span>' : '') +
            '<span class="badge">' + secCount + ' phần</span>' +
          '</div><span class="text-muted tabular-nums" style="font-size:0.76rem">' + l.durationMinutes + ' phút</span>' +
        '</div>' +
        '<h2 class="mt-3" style="font-size:1rem;font-weight:800">' + ui.escapeHtml(l.title) + '</h2>' +
        '<p class="text-primary mt-1" style="font-size:0.76rem;font-weight:600">' + ui.escapeHtml(t ? t.shortTitle : 'Chuyên đề') + ' • ' + ui.escapeHtml(l.authorName) + '</p>' +
        '<p class="text-muted mt-2 flex-1" style="font-size:0.84rem">' + ui.escapeHtml(l.summary) + '</p>' +
        '<div class="flex flex-wrap gap-2 mt-4" style="padding-top:12px;border-top:1px solid var(--border)">' +
          '<button type="button" class="btn btn-outline btn-sm" data-le-edit="' + l.id + '"><i data-lucide="edit-3"></i> Chỉnh sửa</button>' +
          '<a href="lesson-view.html?id=' + l.id + '" class="btn btn-ghost btn-sm"><i data-lucide="eye"></i> Xem trước</a>' +
          (l.status === 'draft' ? '<button type="button" class="btn btn-success btn-sm" data-le-pub="' + l.id + '"><i data-lucide="send"></i> Xuất bản</button>' : '') +
          (l.status === 'closed' ? '<button type="button" class="btn btn-outline btn-sm" data-le-reopen="' + l.id + '"><i data-lucide="rotate-ccw"></i> Mở lại</button>' : '') +
          (l.status !== 'closed' ? '<button type="button" class="btn btn-ghost btn-sm" data-le-close="' + l.id + '"><i data-lucide="archive" style="color:var(--danger)"></i> Đóng bài</button>' : '') +
        '</div>' +
      '</article>';
    }).join('') + '</div>';

    root.querySelectorAll('[data-le-edit]').forEach(function (b) {
      b.addEventListener('click', function () {
        openLessonModal(lessons.find(function (x) { return x.id === Number(b.dataset.leEdit); }));
      });
    });
    root.querySelectorAll('[data-le-pub]').forEach(function (b) {
      b.addEventListener('click', async function () {
        var target = lessons.find(function (x) { return x.id === Number(b.dataset.lePub); });
        if (!target) return;
        await MV.api.updateLesson(target.id, { status: 'published' });
        await safeLog('PUBLISH_LESSON', target.id, 'Xuất bản bài giảng: ' + target.title);
        ui.toast('Đã xuất bản bài giảng!', 'success');
        load();
      });
    });
    root.querySelectorAll('[data-le-reopen]').forEach(function (b) {
      b.addEventListener('click', async function () {
        var target = lessons.find(function (x) { return x.id === Number(b.dataset.leReopen); });
        if (!target) return;
        await MV.api.updateLesson(target.id, { status: 'published' });
        await safeLog('REOPEN_LESSON', target.id, 'Mở lại bài giảng: ' + target.title);
        ui.toast('Đã mở lại bài giảng!', 'success');
        load();
      });
    });
    root.querySelectorAll('[data-le-close]').forEach(function (b) {
      b.addEventListener('click', function () {
        var target = lessons.find(function (x) { return x.id === Number(b.dataset.leClose); });
        if (!target) return;
        ui.confirmDialog({
          title: 'Đóng bài giảng?',
          message: 'Bài giảng "' + target.title + '" sẽ chuyển sang trạng thái Đã đóng.',
          confirmText: 'Đóng bài giảng',
          onConfirm: async function () {
            await MV.api.updateLesson(target.id, { status: 'closed' });
            await safeLog('CLOSE_LESSON', target.id, 'Đóng bài giảng: ' + target.title);
            ui.toast('Đã đóng bài giảng.', 'success');
            load();
          },
        });
      });
    });
    ui.refreshIcons();
  }

  async function load() {
    root.innerHTML = ui.renderLoadingSkeleton(4);
    try {
      lessons = await MV.api.getLessons();
      render();
    } catch (err) {
      root.innerHTML = ui.renderErrorState(err.message, 'le-retry');
      var r = document.getElementById('le-retry');
      if (r) r.addEventListener('click', load);
      ui.refreshIcons();
    }
  }

  document.getElementById('le-create-btn').addEventListener('click', function () { openLessonModal(null); });
  if (searchInp) searchInp.addEventListener('input', render);
  if (topicFilter) topicFilter.addEventListener('change', render);
  if (statusFilter) statusFilter.addEventListener('change', render);
  document.addEventListener('mathviz:qachange', load);
  load();
});
