/* ============================================================================
   MathViz THPT — Teacher Question Bank & AI-3 Generator (question-bank.html)
   ============================================================================ */
document.addEventListener('DOMContentLoaded', function () {
  var MV = window.MathViz;
  if (!MV.auth.enforcePageAccess('question-bank.html')) return;
  var ui = MV.ui;
  var user = MV.auth.getCurrentUser();
  ui.mountWorkspaceLayout('question-bank', 'Ngân hàng câu hỏi', 'Phân loại theo dạng bài, độ khó, bẫy thường gặp & sinh câu hỏi AI-3');

  var root = document.getElementById('qb-host');
  var countEl = document.getElementById('qb-count');
  var searchInp = document.getElementById('qb-search');
  var topicSel = document.getElementById('qb-topic');
  var formatSel = document.getElementById('qb-format');
  var diffSel = document.getElementById('qb-diff');
  var statusSel = document.getElementById('qb-status');
  var viewCardBtn = document.getElementById('qb-view-card');
  var viewTableBtn = document.getElementById('qb-view-table');
  var viewMode = 'card';
  var questions = [];

  var db0 = MV.api.readDbSync();
  topicSel.innerHTML = '<option value="all">Tất cả chuyên đề</option>' +
    db0.topics.map(function (t) { return '<option value="' + t.id + '">' + ui.escapeHtml(t.shortTitle) + '</option>'; }).join('');

  function toVietnameseSlug(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'dang_bai_tong_hop';
  }

  async function safeLog(action, targetId, detail) {
    if (MV.api && typeof MV.api.logActivity === 'function') {
      try {
        await MV.api.logActivity({
          actorId: user ? user.id : null,
          actorName: (user && user.name) || 'Giáo viên A',
          actorRole: (user && user.role) || 'teacher',
          action: action,
          targetType: 'question',
          targetId: targetId,
          detail: detail,
        });
      } catch (e) {}
    }
  }

  function defaultTFItems(existing) {
    var ids = ['a', 'b', 'c', 'd'];
    if (Array.isArray(existing) && existing.length === 4) {
      return existing.map(function (it, idx) {
        return {
          id: it.id || ids[idx],
          statement: it.statement || it.text || '',
          isTrue: typeof it.isTrue === 'boolean' ? it.isTrue : idx % 2 === 0,
        };
      });
    }
    return ids.map(function (id, idx) {
      return { id: id, statement: '', isTrue: idx % 2 === 0 };
    });
  }

  function openQuestionModal(editing) {
    var db = MV.api.readDbSync();
    var defaultTopicId = (db.topics[0] && db.topics[0].id) || 1;
    var q = editing || {
      topicId: defaultTopicId,
      format: 'trac_nghiem',
      difficulty: 'trung_binh',
      dangBaiLabel: 'Tìm cực trị hàm số',
      content: '',
      options: ['$A$', '$B$', '$C$', '$D$'],
      answer: '0',
      trueFalseItems: defaultTFItems(null),
      explanation: '',
      quickTip: '',
      commonTrap: '',
    };
    var opts = Array.isArray(q.options) && q.options.length === 4 ? q.options : ['$A$', '$B$', '$C$', '$D$'];
    var tfItems = defaultTFItems(q.trueFalseItems);
    var mcAns = ['0', '1', '2', '3'].indexOf(String(q.answer)) >= 0 ? String(q.answer) : '0';
    var saAns = q.format === 'tra_loi_ngan' ? String(q.answer || '') : '';

    ui.openModal({
      title: editing ? 'Chỉnh sửa câu hỏi #' + editing.id : 'Thêm câu hỏi mới',
      description: 'Đáp ứng đủ 3 định dạng THPTQG 2025: Trắc nghiệm 4 lựa chọn, Đúng/Sai 4 ý và Trả lời ngắn.',
      html:
        '<form id="qb-form" class="flex-col gap-3" novalidate>' +
          '<div id="qb-err" class="callout callout-danger hidden" role="alert"></div>' +
          '<div class="grid-3">' +
            '<div class="field"><label for="qf-t">Chuyên đề</label><select id="qf-t" class="select">' + db.topics.map(function (t) { return '<option value="' + t.id + '" ' + (t.id === q.topicId ? 'selected' : '') + '>' + ui.escapeHtml(t.shortTitle) + '</option>'; }).join('') + '</select></div>' +
            '<div class="field"><label for="qf-f">Định dạng</label><select id="qf-f" class="select"><option value="trac_nghiem" ' + (q.format === 'trac_nghiem' ? 'selected' : '') + '>Trắc nghiệm 4 lựa chọn</option><option value="dung_sai" ' + (q.format === 'dung_sai' ? 'selected' : '') + '>Đúng / Sai (4 ý)</option><option value="tra_loi_ngan" ' + (q.format === 'tra_loi_ngan' ? 'selected' : '') + '>Trả lời ngắn</option></select></div>' +
            '<div class="field"><label for="qf-d">Độ khó</label><select id="qf-d" class="select"><option value="de" ' + (q.difficulty === 'de' ? 'selected' : '') + '>Nhận biết</option><option value="trung_binh" ' + (q.difficulty === 'trung_binh' ? 'selected' : '') + '>Thông hiểu</option><option value="kho" ' + (q.difficulty === 'kho' ? 'selected' : '') + '>Vận dụng cao</option></select></div>' +
          '</div>' +
          '<div class="field"><label for="qf-dl">Nhãn dạng bài</label><input id="qf-dl" class="input" value="' + ui.escapeHtml(q.dangBaiLabel) + '"></div>' +
          '<div class="field"><label for="qf-c">Nội dung câu hỏi (KaTeX $...$) <span class="field-req">*</span></label><textarea id="qf-c" class="textarea" style="min-height:76px">' + ui.escapeHtml(q.content) + '</textarea></div>' +
          '<div class="formula-box" id="qf-preview" style="font-size:0.86rem">' + (q.content ? ui.renderMathInText(q.content) : '<span class="text-muted">Xem trước KaTeX nội dung câu hỏi…</span>') + '</div>' +

          '<div id="qf-mc-box" class="surface-card flex-col gap-2 ' + (q.format === 'trac_nghiem' ? '' : 'hidden') + '" style="padding:12px;background:var(--surface-muted)">' +
            '<strong style="font-size:0.82rem">4 phương án Trắc nghiệm (A, B, C, D)</strong>' +
            '<div class="grid-2">' +
              [0, 1, 2, 3].map(function (i) {
                var letter = String.fromCharCode(65 + i);
                return '<div class="field"><label for="qf-opt-' + i + '">Đáp án ' + letter + '</label><input id="qf-opt-' + i + '" class="input" value="' + ui.escapeHtml(opts[i] || '') + '"></div>';
              }).join('') +
            '</div>' +
            '<div class="field"><label for="qf-a-mc">Đáp án đúng</label><select id="qf-a-mc" class="select">' +
              ['A', 'B', 'C', 'D'].map(function (lt, i) {
                return '<option value="' + i + '" ' + (mcAns === String(i) ? 'selected' : '') + '>Phương án ' + lt + ' (index ' + i + ')</option>';
              }).join('') +
            '</select></div>' +
          '</div>' +

          '<div id="qf-tf-box" class="surface-card flex-col gap-2 ' + (q.format === 'dung_sai' ? '' : 'hidden') + '" style="padding:12px;background:var(--surface-muted)">' +
            '<strong style="font-size:0.82rem">4 mệnh đề Đúng / Sai (Phần II THPTQG 2025)</strong>' +
            tfItems.map(function (it, idx) {
              return '<div class="grid-2" style="gap:8px;align-items:end">' +
                '<div class="field"><label for="qf-tf-text-' + idx + '">Ý ' + it.id + ')</label><input id="qf-tf-text-' + idx + '" class="input" value="' + ui.escapeHtml(it.statement) + '" placeholder="Nội dung mệnh đề ' + it.id + '…"></div>' +
                '<div class="field"><label for="qf-tf-true-' + idx + '">Kết luận</label><select id="qf-tf-true-' + idx + '" class="select"><option value="true" ' + (it.isTrue ? 'selected' : '') + '>Đúng</option><option value="false" ' + (!it.isTrue ? 'selected' : '') + '>Sai</option></select></div>' +
              '</div>';
            }).join('') +
          '</div>' +

          '<div id="qf-sa-box" class="surface-card flex-col gap-2 ' + (q.format === 'tra_loi_ngan' ? '' : 'hidden') + '" style="padding:12px;background:var(--surface-muted)">' +
            '<div class="field"><label for="qf-a-short">Đáp án trả lời ngắn (số nguyên hoặc thập phân)</label><input id="qf-a-short" class="input font-mono" value="' + ui.escapeHtml(saAns) + '" placeholder="Ví dụ: 1 hoặc 4,8"></div>' +
          '</div>' +

          '<div class="field"><label for="qf-e">Lời giải chi tiết <span class="field-req">*</span></label><textarea id="qf-e" class="textarea" style="min-height:76px">' + ui.escapeHtml(q.explanation) + '</textarea></div>' +
          '<div class="grid-2">' +
            '<div class="field"><label for="qf-tip">Mẹo giải nhanh</label><input id="qf-tip" class="input" value="' + ui.escapeHtml(q.quickTip || '') + '"></div>' +
            '<div class="field"><label for="qf-trap">Bẫy thường gặp</label><input id="qf-trap" class="input" value="' + ui.escapeHtml(q.commonTrap || '') + '"></div>' +
          '</div>' +
          '<div class="flex justify-end gap-2 mt-2"><button type="button" class="btn btn-outline" data-close-modal>Hủy</button><button type="submit" class="btn btn-primary">' + (editing ? 'Lưu câu hỏi' : 'Thêm câu hỏi') + '</button></div>' +
        '</form>',
      onMount: function (body) {
        var panel = body.closest('.modal-panel');
        if (panel) panel.style.maxWidth = '760px';

        var fmtSel = body.querySelector('#qf-f');
        var mcBox = body.querySelector('#qf-mc-box');
        var tfBox = body.querySelector('#qf-tf-box');
        var saBox = body.querySelector('#qf-sa-box');
        var contentInp = body.querySelector('#qf-c');
        var prevBox = body.querySelector('#qf-preview');

        function syncFormatBoxes() {
          var fmt = fmtSel.value;
          mcBox.classList.toggle('hidden', fmt !== 'trac_nghiem');
          tfBox.classList.toggle('hidden', fmt !== 'dung_sai');
          saBox.classList.toggle('hidden', fmt !== 'tra_loi_ngan');
        }
        fmtSel.addEventListener('change', syncFormatBoxes);

        contentInp.addEventListener('input', function () {
          var txt = contentInp.value.trim();
          prevBox.innerHTML = txt ? ui.renderMathInText(txt) : '<span class="text-muted">Xem trước KaTeX nội dung câu hỏi…</span>';
        });

        body.querySelector('#qb-form').addEventListener('submit', async function (e) {
          e.preventDefault();
          var errBox = body.querySelector('#qb-err');
          errBox.classList.add('hidden');

          var fmt = fmtSel.value;
          var content = contentInp.value.trim();
          var exp = body.querySelector('#qf-e').value.trim();
          if (content.length < 8) {
            errBox.textContent = 'Nội dung câu hỏi cần ít nhất 8 ký tự.';
            errBox.classList.remove('hidden');
            return;
          }
          if (!exp) {
            errBox.textContent = 'Vui lòng nhập lời giải chi tiết.';
            errBox.classList.remove('hidden');
            return;
          }

          var optionsPayload;
          var tfPayload;
          var answerPayload = '';

          if (fmt === 'trac_nghiem') {
            optionsPayload = [0, 1, 2, 3].map(function (i) {
              return body.querySelector('#qf-opt-' + i).value.trim();
            });
            if (optionsPayload.some(function (o) { return !o; })) {
              errBox.textContent = 'Vui lòng nhập đầy đủ cả 4 phương án A, B, C, D.';
              errBox.classList.remove('hidden');
              return;
            }
            answerPayload = body.querySelector('#qf-a-mc').value;
          } else if (fmt === 'dung_sai') {
            var ids = ['a', 'b', 'c', 'd'];
            tfPayload = ids.map(function (id, idx) {
              return {
                id: id,
                statement: body.querySelector('#qf-tf-text-' + idx).value.trim(),
                isTrue: body.querySelector('#qf-tf-true-' + idx).value === 'true',
              };
            });
            if (tfPayload.some(function (it) { return !it.statement; })) {
              errBox.textContent = 'Vui lòng nhập đầy đủ nội dung 4 mệnh đề Đúng/Sai (a, b, c, d).';
              errBox.classList.remove('hidden');
              return;
            }
            answerPayload = tfPayload.map(function (it) { return it.isTrue ? 'D' : 'S'; }).join(',');
          } else {
            answerPayload = body.querySelector('#qf-a-short').value.trim();
            if (!answerPayload) {
              errBox.textContent = 'Vui lòng nhập đáp án trả lời ngắn.';
              errBox.classList.remove('hidden');
              return;
            }
          }

          var dangLabel = body.querySelector('#qf-dl').value.trim() || 'Dạng bài tổng hợp';
          var payload = {
            topicId: Number(body.querySelector('#qf-t').value),
            format: fmt,
            difficulty: body.querySelector('#qf-d').value,
            dangBai: (editing && editing.dangBai) || toVietnameseSlug(dangLabel),
            dangBaiLabel: dangLabel,
            status: (editing && editing.status) || 'active',
            content: content,
            options: optionsPayload,
            answer: answerPayload,
            trueFalseItems: tfPayload,
            explanation: exp,
            quickTip: body.querySelector('#qf-tip').value.trim() || undefined,
            commonTrap: body.querySelector('#qf-trap').value.trim() || undefined,
            createdBy: (user && user.name) || 'Giáo viên A',
          };

          if (editing) {
            await MV.api.updateQuestion(editing.id, payload);
            await safeLog('UPDATE_QUESTION', editing.id, 'Cập nhật câu hỏi #' + editing.id + ' (' + dangLabel + ')');
            ui.toast('Đã cập nhật câu hỏi!', 'success');
          } else {
            var created = await MV.api.createQuestion(payload);
            await safeLog('CREATE_QUESTION', created.id, 'Thêm câu hỏi mới #' + created.id + ' (' + dangLabel + ')');
            ui.toast('Đã thêm câu hỏi vào ngân hàng!', 'success');
          }
          ui.closeModal();
          load();
        });
      },
    });
  }

  function openAI3Modal() {
    var db = MV.api.readDbSync();
    var aiEnabled = MV.ai && typeof MV.ai.isEnabled === 'function' ? MV.ai.isEnabled() : true;
    var draft = null;

    if (!aiEnabled) {
      ui.openModal({
        title: 'AI-3: Sinh câu hỏi theo dạng & độ khó',
        description: 'Tính năng AI đang tạm tắt bởi Quản trị viên.',
        small: true,
        html:
          '<div class="callout callout-warning" style="flex-direction:column;gap:10px">' +
            '<strong>Trợ lý AI-3 hiện đang tạm tắt</strong>' +
            '<span>Quản trị viên đã tắt trợ lý AI trong cấu hình hệ thống. Bạn vẫn có thể thêm câu hỏi mới bằng công cụ nhập thủ công.</span>' +
            '<div class="flex gap-2 mt-2">' +
              '<button type="button" class="btn btn-primary btn-sm" id="a3-disabled-manual"><i data-lucide="edit-3"></i> Dùng nhập thủ công</button>' +
              '<button type="button" class="btn btn-outline btn-sm" data-close-modal>Đóng</button>' +
            '</div>' +
          '</div>',
        onMount: function (body) {
          body.querySelector('#a3-disabled-manual').addEventListener('click', function () {
            ui.closeModal();
            openQuestionModal(null);
          });
        },
      });
      return;
    }

    ui.openModal({
      title: 'AI-3: Sinh câu hỏi theo dạng & độ khó',
      description: 'Giáo viên kiểm duyệt, chỉnh sửa đầy đủ đề bài, đáp án, lời giải, mẹo & bẫy trước khi lưu.',
      html:
        '<div class="flex-col gap-3">' +
          '<div class="grid-3">' +
            '<div class="field"><label for="a3-t">Chuyên đề</label><select id="a3-t" class="select">' + db.topics.map(function (t) { return '<option value="' + t.id + '">' + ui.escapeHtml(t.shortTitle) + '</option>'; }).join('') + '</select></div>' +
            '<div class="field"><label for="a3-f">Định dạng</label><select id="a3-f" class="select"><option value="trac_nghiem">Trắc nghiệm</option><option value="dung_sai">Đúng / Sai</option><option value="tra_loi_ngan">Trả lời ngắn</option></select></div>' +
            '<div class="field"><label for="a3-d">Độ khó</label><select id="a3-d" class="select"><option value="de">Nhận biết</option><option value="trung_binh" selected>Thông hiểu</option><option value="kho">Vận dụng cao</option></select></div>' +
          '</div>' +
          '<div class="grid-2">' +
            '<div class="field"><label for="a3-dl">Tên dạng bài</label><input id="a3-dl" class="input" value="Tích phân cơ bản"></div>' +
            '<div class="field"><label for="a3-kw">Gợi ý ngữ cảnh</label><input id="a3-kw" class="input" placeholder="Ví dụ: tham số m…"></div>' +
          '</div>' +
          '<label class="flex items-center gap-2 text-muted" style="font-size:0.76rem;cursor:pointer"><input type="checkbox" id="a3-fail"> Mô phỏng lỗi kết nối AI</label>' +
          '<div class="flex flex-wrap gap-2">' +
            '<button type="button" class="btn btn-gradient btn-sm" id="a3-run"><i data-lucide="sparkles"></i> Sinh bản nháp AI</button>' +
            '<button type="button" class="btn btn-outline btn-sm" id="a3-unc">Thử trạng thái không chắc chắn</button>' +
          '</div>' +
          '<div id="a3-output"></div>' +
        '</div>',
      onMount: function (body) {
        var panel = body.closest('.modal-panel');
        if (panel) panel.style.maxWidth = '780px';
        var out = body.querySelector('#a3-output');

        async function run(unc) {
          var tid = Number(body.querySelector('#a3-t').value);
          var tObj = db.topics.find(function (x) { return x.id === tid; });
          out.innerHTML = '<div class="callout callout-info">Đang sinh bản nháp câu hỏi…</div>';
          var res = await MV.ai.generateQuestionDraft({
            topicId: tid,
            topicTitle: tObj ? tObj.shortTitle : 'Toán THPT',
            format: body.querySelector('#a3-f').value,
            difficulty: body.querySelector('#a3-d').value,
            dangBaiLabel: body.querySelector('#a3-dl').value.trim() || 'Tổng hợp',
            keyword: body.querySelector('#a3-kw').value.trim(),
          }, { simulateFailure: body.querySelector('#a3-fail').checked, simulateUncertain: unc });

          if (res.status === 'disabled') {
            out.innerHTML =
              '<div class="callout callout-warning" style="flex-direction:column;gap:8px">' +
                '<strong>' + ui.escapeHtml(res.message) + '</strong>' +
                '<div class="flex gap-2"><button type="button" class="btn btn-primary btn-sm" id="a3-man">Dùng thủ công</button></div>' +
              '</div>';
            out.querySelector('#a3-man').addEventListener('click', function () { ui.closeModal(); openQuestionModal(null); });
            ui.refreshIcons();
            return;
          }

          if (res.status !== 'ok') {
            out.innerHTML =
              '<div class="callout callout-warning" style="flex-direction:column;gap:10px">' +
                '<strong>' + (res.status === 'error' ? 'Lỗi xử lý từ AI-3' : 'AI-3 chưa đủ chắc chắn') + '</strong>' +
                '<span>' + ui.escapeHtml(res.message) + '</span>' +
                '<div class="flex flex-wrap gap-2">' +
                  '<button type="button" class="btn btn-outline btn-sm" id="a3-act-edit">Chỉnh sửa</button>' +
                  '<button type="button" class="btn btn-primary btn-sm" id="a3-act-retry">Thử lại</button>' +
                  '<button type="button" class="btn btn-ghost btn-sm" id="a3-act-dismiss">Bỏ qua</button>' +
                  '<button type="button" class="btn btn-outline btn-sm" id="a3-act-report">Báo cáo</button>' +
                  '<button type="button" class="btn btn-secondary btn-sm" id="a3-act-manual">Dùng thủ công</button>' +
                '</div>' +
              '</div>';
            out.querySelector('#a3-act-edit').addEventListener('click', function () {
              out.innerHTML = '';
              var dlInp = body.querySelector('#a3-dl');
              if (dlInp) dlInp.focus();
            });
            out.querySelector('#a3-act-retry').addEventListener('click', function () { run(false); });
            out.querySelector('#a3-act-dismiss').addEventListener('click', function () {
              draft = null;
              out.innerHTML = '';
            });
            out.querySelector('#a3-act-report').addEventListener('click', async function () {
              if (MV.ai && typeof MV.ai.reportIssue === 'function') {
                await MV.ai.reportIssue('AI-3', res.message);
              }
              ui.toast('Đã ghi nhận báo cáo lỗi AI!', 'success');
            });
            out.querySelector('#a3-act-manual').addEventListener('click', function () {
              ui.closeModal();
              openQuestionModal(null);
            });
            ui.refreshIcons();
            return;
          }

          draft = res.draft;
          var answerFieldsHtml = '';
          if (draft.format === 'trac_nghiem') {
            var dOpts = Array.isArray(draft.options) && draft.options.length === 4 ? draft.options : ['$A$', '$B$', '$C$', '$D$'];
            answerFieldsHtml =
              '<div class="grid-2">' +
                dOpts.map(function (o, i) {
                  return '<div class="field"><label for="a3-opt-' + i + '">Phương án ' + String.fromCharCode(65 + i) + '</label><input id="a3-opt-' + i + '" class="input" value="' + ui.escapeHtml(o) + '"></div>';
                }).join('') +
              '</div>' +
              '<div class="field"><label for="a3-ans-mc">Đáp án đúng</label><select id="a3-ans-mc" class="select">' +
                ['A', 'B', 'C', 'D'].map(function (lt, i) {
                  return '<option value="' + i + '" ' + (String(draft.answer) === String(i) ? 'selected' : '') + '>Phương án ' + lt + '</option>';
                }).join('') +
              '</select></div>';
          } else if (draft.format === 'dung_sai') {
            var tfList = defaultTFItems(draft.trueFalseItems);
            answerFieldsHtml = tfList.map(function (it, idx) {
              return '<div class="grid-2" style="gap:8px;align-items:end">' +
                '<div class="field"><label for="a3-tf-' + idx + '">Ý ' + it.id + ')</label><input id="a3-tf-' + idx + '" class="input" value="' + ui.escapeHtml(it.statement) + '"></div>' +
                '<div class="field"><label for="a3-tf-true-' + idx + '">Kết luận</label><select id="a3-tf-true-' + idx + '" class="select"><option value="true" ' + (it.isTrue ? 'selected' : '') + '>Đúng</option><option value="false" ' + (!it.isTrue ? 'selected' : '') + '>Sai</option></select></div>' +
              '</div>';
            }).join('');
          } else {
            answerFieldsHtml = '<div class="field"><label for="a3-ans-short">Đáp án trả lời ngắn</label><input id="a3-ans-short" class="input font-mono" value="' + ui.escapeHtml(draft.answer || '') + '"></div>';
          }

          out.innerHTML =
            '<div class="surface-card flex-col gap-3" style="padding:16px;border-color:var(--primary)">' +
              '<div id="a3-draft-err" class="callout callout-danger hidden" role="alert"></div>' +
              '<div class="flex justify-between gap-2"><span class="badge badge-violet">Bản nháp AI • ' + ui.getFormatLabel(draft.format) + '</span><span class="badge badge-emerald">Độ tin cậy ' + draft.confidence + '%</span></div>' +
              '<div class="field"><label for="a3-edit">Nội dung câu hỏi</label><textarea id="a3-edit" class="textarea" style="min-height:70px">' + ui.escapeHtml(draft.content) + '</textarea></div>' +
              '<div class="formula-box" id="a3-preview">' + ui.renderMathInText(draft.content) + '</div>' +
              answerFieldsHtml +
              '<div class="field"><label for="a3-edit-exp">Lời giải chi tiết</label><textarea id="a3-edit-exp" class="textarea" style="min-height:68px">' + ui.escapeHtml(draft.explanation || '') + '</textarea></div>' +
              '<div class="grid-2">' +
                '<div class="field"><label for="a3-edit-tip">Mẹo giải nhanh</label><input id="a3-edit-tip" class="input" value="' + ui.escapeHtml(draft.quickTip || '') + '"></div>' +
                '<div class="field"><label for="a3-edit-trap">Bẫy thường gặp</label><input id="a3-edit-trap" class="input" value="' + ui.escapeHtml(draft.commonTrap || '') + '"></div>' +
              '</div>' +
              '<p class="text-muted" style="font-size:0.76rem"><strong>Lý do đề xuất:</strong> ' + ui.escapeHtml(draft.aiReasoning) + '</p>' +
              '<div class="flex gap-2"><button type="button" class="btn btn-success btn-sm" id="a3-accept"><i data-lucide="check"></i> Chấp nhận &amp; Lưu</button>' +
              '<button type="button" class="btn btn-ghost btn-sm" id="a3-reject"><i data-lucide="x"></i> Từ chối</button></div>' +
            '</div>';

          out.querySelector('#a3-edit').addEventListener('input', function (e) {
            draft.content = e.target.value;
            out.querySelector('#a3-preview').innerHTML = ui.renderMathInText(draft.content);
          });

          out.querySelector('#a3-accept').addEventListener('click', async function () {
            var dErr = out.querySelector('#a3-draft-err');
            dErr.classList.add('hidden');
            var contentVal = out.querySelector('#a3-edit').value.trim();
            var expVal = out.querySelector('#a3-edit-exp').value.trim();
            if (contentVal.length < 8 || !expVal) {
              dErr.textContent = 'Nội dung câu hỏi (>= 8 ký tự) và lời giải chi tiết không được để trống.';
              dErr.classList.remove('hidden');
              return;
            }

            var finalOptions;
            var finalTF;
            var finalAns = '';
            if (draft.format === 'trac_nghiem') {
              finalOptions = [0, 1, 2, 3].map(function (i) { return out.querySelector('#a3-opt-' + i).value.trim(); });
              if (finalOptions.some(function (x) { return !x; })) {
                dErr.textContent = 'Vui lòng điền đủ 4 phương án A, B, C, D.';
                dErr.classList.remove('hidden');
                return;
              }
              finalAns = out.querySelector('#a3-ans-mc').value;
            } else if (draft.format === 'dung_sai') {
              var ids = ['a', 'b', 'c', 'd'];
              finalTF = ids.map(function (id, idx) {
                return {
                  id: id,
                  statement: out.querySelector('#a3-tf-' + idx).value.trim(),
                  isTrue: out.querySelector('#a3-tf-true-' + idx).value === 'true',
                };
              });
              if (finalTF.some(function (it) { return !it.statement; })) {
                dErr.textContent = 'Vui lòng điền đủ 4 mệnh đề Đúng/Sai.';
                dErr.classList.remove('hidden');
                return;
              }
              finalAns = finalTF.map(function (it) { return it.isTrue ? 'D' : 'S'; }).join(',');
            } else {
              finalAns = out.querySelector('#a3-ans-short').value.trim();
              if (!finalAns) {
                dErr.textContent = 'Đáp án trả lời ngắn không được để trống.';
                dErr.classList.remove('hidden');
                return;
              }
            }

            var created = await MV.api.createQuestion({
              topicId: draft.topicId,
              format: draft.format,
              dangBai: draft.dangBai || toVietnameseSlug(draft.dangBaiLabel),
              dangBaiLabel: draft.dangBaiLabel,
              difficulty: draft.difficulty,
              status: 'active',
              content: contentVal,
              options: finalOptions,
              answer: finalAns,
              trueFalseItems: finalTF,
              explanation: expVal,
              quickTip: out.querySelector('#a3-edit-tip').value.trim() || undefined,
              commonTrap: out.querySelector('#a3-edit-trap').value.trim() || undefined,
              createdBy: ((user && user.name) || 'Giáo viên A') + ' (AI-3)',
            });
            await safeLog('AI3_CREATE_QUESTION', created.id, 'Duyệt & lưu câu hỏi AI-3 #' + created.id + ' (' + draft.dangBaiLabel + ')');
            ui.closeModal();
            ui.toast('Đã duyệt & lưu câu hỏi từ AI-3 vào ngân hàng!', 'success');
            load();
          });

          out.querySelector('#a3-reject').addEventListener('click', function () {
            draft = null;
            out.innerHTML = '';
            ui.toast('Đã từ chối bản nháp AI.', 'info');
          });
          ui.refreshIcons();
        }
        body.querySelector('#a3-run').addEventListener('click', function () { run(false); });
        body.querySelector('#a3-unc').addEventListener('click', function () { run(true); });
      },
    });
  }

  function updateViewButtons() {
    if (viewCardBtn) {
      viewCardBtn.className = 'btn ' + (viewMode === 'card' ? 'btn-primary' : 'btn-outline') + ' btn-sm';
      viewCardBtn.setAttribute('aria-pressed', viewMode === 'card' ? 'true' : 'false');
    }
    if (viewTableBtn) {
      viewTableBtn.className = 'btn ' + (viewMode === 'table' ? 'btn-primary' : 'btn-outline') + ' btn-sm';
      viewTableBtn.setAttribute('aria-pressed', viewMode === 'table' ? 'true' : 'false');
    }
  }

  function render() {
    updateViewButtons();
    var db = MV.api.readDbSync();
    var qStr = (searchInp.value || '').trim().toLowerCase();
    var tf = topicSel.value;
    var ff = formatSel.value;
    var df = diffSel.value;
    var sf = statusSel ? statusSel.value : 'all';

    var filtered = questions.filter(function (q) {
      if (tf !== 'all' && q.topicId !== Number(tf)) return false;
      if (ff !== 'all' && q.format !== ff) return false;
      if (df !== 'all' && q.difficulty !== df) return false;
      if (sf !== 'all' && (q.status || 'active') !== sf) return false;
      if (qStr) {
        var inContent = (q.content || '').toLowerCase().indexOf(qStr) !== -1;
        var inDang = (q.dangBaiLabel || '').toLowerCase().indexOf(qStr) !== -1;
        var inTrap = (q.commonTrap || '').toLowerCase().indexOf(qStr) !== -1;
        if (!inContent && !inDang && !inTrap) return false;
      }
      return true;
    });

    if (countEl) countEl.textContent = filtered.length + ' / ' + questions.length + ' câu hỏi';
    if (filtered.length === 0) {
      root.innerHTML = ui.renderEmptyState('Không tìm thấy câu hỏi phù hợp', 'Thử xóa bộ lọc hoặc thêm câu hỏi mới.');
      ui.refreshIcons();
      return;
    }

    if (viewMode === 'table') {
      root.innerHTML =
        '<div class="surface-card table-wrap" style="padding:18px"><table class="data-table"><thead><tr>' +
          '<th>ID</th><th>Nội dung &amp; Dạng bài</th><th>Định dạng</th><th>Độ khó</th><th>Trạng thái</th><th class="text-right">Thao tác</th>' +
        '</tr></thead><tbody>' +
        filtered.map(function (q) {
          var t = db.topics.find(function (x) { return x.id === q.topicId; });
          var dCls = q.difficulty === 'kho' ? 'badge-rose' : (q.difficulty === 'trung_binh' ? 'badge-amber' : 'badge-emerald');
          return '<tr>' +
            '<td class="font-mono text-primary" style="font-weight:700">#' + q.id + '</td>' +
            '<td style="max-width:380px"><div style="font-weight:600;font-size:0.86rem">' + ui.renderMathInText(q.content) + '</div>' +
              '<div class="text-muted mt-1" style="font-size:0.74rem">' + ui.escapeHtml(q.dangBaiLabel) + (t ? ' • ' + ui.escapeHtml(t.shortTitle) : '') + '</div></td>' +
            '<td><span class="badge">' + ui.getFormatLabel(q.format) + '</span></td>' +
            '<td><span class="badge ' + dCls + '">' + ui.getDifficultyLabel(q.difficulty) + '</span></td>' +
            '<td><span class="badge ' + (q.status === 'archived' ? '' : 'badge-emerald') + '">' + (q.status === 'archived' ? 'Đã lưu trữ' : 'Đang dùng') + '</span></td>' +
            '<td class="text-right"><div class="flex justify-end gap-1.5">' +
              '<button type="button" class="btn btn-outline btn-sm" data-qb-edit="' + q.id + '">Sửa</button>' +
              (q.status === 'archived'
                ? '<button type="button" class="btn btn-success btn-sm" data-qb-restore="' + q.id + '">Khôi phục</button>'
                : '<button type="button" class="btn btn-ghost btn-sm" data-qb-arch="' + q.id + '">Lưu trữ</button>') +
            '</div></td>' +
          '</tr>';
        }).join('') +
        '</tbody></table></div>';
    } else {
      root.innerHTML = '<div class="flex-col gap-3">' + filtered.map(function (q) {
        var dCls = q.difficulty === 'kho' ? 'badge-rose' : (q.difficulty === 'trung_binh' ? 'badge-amber' : 'badge-emerald');
        var answerPreview = '';
        if (q.format === 'trac_nghiem' && Array.isArray(q.options)) {
          answerPreview = '<div class="grid-2 mt-2" style="gap:6px">' + q.options.map(function (o, idx) {
            var isRight = String(idx) === String(q.answer);
            return '<div style="font-size:0.8rem;padding:6px 10px;border-radius:8px;border:1px solid ' + (isRight ? 'var(--success-border)' : 'var(--border)') + ';background:' + (isRight ? 'var(--success-soft)' : 'var(--surface-muted)') + '">' +
              '<strong>' + String.fromCharCode(65 + idx) + '.</strong> ' + ui.renderMathInText(o) + '</div>';
          }).join('') + '</div>';
        } else if (q.format === 'dung_sai' && Array.isArray(q.trueFalseItems)) {
          answerPreview = '<div class="flex-col gap-1 mt-2">' + q.trueFalseItems.map(function (it) {
            return '<div style="font-size:0.8rem;padding:5px 10px;border-radius:8px;border:1px solid var(--border);background:var(--surface-muted)">' +
              '<strong class="font-mono">' + ui.escapeHtml(it.id) + ')</strong> ' + ui.renderMathInText(it.statement || it.text || '') +
              ' <span class="badge ' + (it.isTrue ? 'badge-emerald' : 'badge-rose') + '" style="margin-left:6px">' + (it.isTrue ? 'Đúng' : 'Sai') + '</span></div>';
          }).join('') + '</div>';
        } else {
          answerPreview = '<p class="text-muted mt-2" style="font-size:0.8rem"><strong>Đáp án ngắn:</strong> <span class="font-mono text-primary">' + ui.escapeHtml(q.answer) + '</span></p>';
        }

        return '<article class="surface-card" style="padding:20px">' +
          '<div class="flex flex-wrap items-start justify-between gap-2">' +
            '<div class="flex flex-wrap gap-1.5">' +
              '<span class="badge badge-indigo">#' + q.id + '</span>' +
              '<span class="badge">' + ui.getFormatLabel(q.format) + '</span>' +
              '<span class="badge badge-violet">' + ui.escapeHtml(q.dangBaiLabel) + '</span>' +
              '<span class="badge ' + dCls + '">' + ui.getDifficultyLabel(q.difficulty) + '</span>' +
              (q.status === 'archived' ? '<span class="badge">Đã lưu trữ</span>' : '') +
            '</div>' +
            '<div class="flex gap-1.5">' +
              '<button type="button" class="btn btn-outline btn-sm" data-qb-edit="' + q.id + '"><i data-lucide="edit-3"></i> Sửa</button>' +
              (q.status === 'archived'
                ? '<button type="button" class="btn btn-success btn-sm" data-qb-restore="' + q.id + '"><i data-lucide="rotate-ccw"></i> Khôi phục</button>'
                : '<button type="button" class="btn btn-ghost btn-sm" data-qb-arch="' + q.id + '"><i data-lucide="archive" style="color:var(--danger)"></i> Lưu trữ</button>') +
            '</div>' +
          '</div>' +
          '<p class="mt-3" style="font-size:0.9rem;font-weight:500;line-height:1.6">' + ui.renderMathInText(q.content) + '</p>' +
          answerPreview +
          '<p class="text-muted mt-2" style="font-size:0.8rem"><strong class="text-success">Lời giải:</strong> ' + ui.renderMathInText(q.explanation) + '</p>' +
          (q.quickTip ? '<div class="callout callout-success mt-2"><i data-lucide="sparkles"></i><span><strong>Mẹo:</strong> ' + ui.renderMathInText(q.quickTip) + '</span></div>' : '') +
          (q.commonTrap ? '<div class="callout callout-warning mt-2"><i data-lucide="alert-triangle"></i><span><strong>Bẫy:</strong> ' + ui.renderMathInText(q.commonTrap) + '</span></div>' : '') +
        '</article>';
      }).join('') + '</div>';
    }

    root.querySelectorAll('[data-qb-edit]').forEach(function (b) {
      b.addEventListener('click', function () {
        openQuestionModal(questions.find(function (x) { return x.id === Number(b.dataset.qbEdit); }));
      });
    });
    root.querySelectorAll('[data-qb-arch]').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = Number(b.dataset.qbArch);
        ui.confirmDialog({
          title: 'Lưu trữ câu hỏi?',
          message: 'Câu hỏi #' + id + ' sẽ chuyển sang trạng thái Đã lưu trữ để bảo toàn lịch sử đề cũ.',
          confirmText: 'Lưu trữ',
          onConfirm: async function () {
            await MV.api.updateQuestion(id, { status: 'archived' });
            await safeLog('ARCHIVE_QUESTION', id, 'Lưu trữ câu hỏi #' + id);
            ui.toast('Đã lưu trữ câu hỏi.', 'success');
            load();
          },
        });
      });
    });
    root.querySelectorAll('[data-qb-restore]').forEach(function (b) {
      b.addEventListener('click', async function () {
        var id = Number(b.dataset.qbRestore);
        await MV.api.updateQuestion(id, { status: 'active' });
        await safeLog('RESTORE_QUESTION', id, 'Khôi phục câu hỏi #' + id);
        ui.toast('Đã khôi phục câu hỏi về trạng thái Đang dùng!', 'success');
        load();
      });
    });
    ui.refreshIcons();
  }

  async function load() {
    root.innerHTML = ui.renderLoadingSkeleton(4);
    try {
      questions = await MV.api.getQuestions();
      render();
    } catch (err) {
      root.innerHTML = ui.renderErrorState(err.message, 'qb-retry');
      var r = document.getElementById('qb-retry');
      if (r) r.addEventListener('click', load);
      ui.refreshIcons();
    }
  }

  document.getElementById('qb-add-btn').addEventListener('click', function () { openQuestionModal(null); });
  document.getElementById('qb-ai-btn').addEventListener('click', openAI3Modal);
  if (viewCardBtn) viewCardBtn.addEventListener('click', function () { viewMode = 'card'; render(); });
  if (viewTableBtn) viewTableBtn.addEventListener('click', function () { viewMode = 'table'; render(); });
  [searchInp, topicSel, formatSel, diffSel, statusSel].forEach(function (el) {
    if (el) el.addEventListener(el === searchInp ? 'input' : 'change', render);
  });
  document.addEventListener('mathviz:qachange', load);
  load();
});
