/* ============================================================================
   MathViz THPT — Offline Rule-Based AI Engine (AI-1, AI-2, AI-3)
   Chuẩn vòng đời BTL-03: Input -> Validation -> Processing -> Result -> Explanation -> Accept/Edit/Reject -> Save
   ============================================================================ */
(function () {
  window.MathViz = window.MathViz || {};

  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function isEnabled() {
    try {
      var api = window.MathViz && window.MathViz.api;
      if (api && typeof api.readDbSync === 'function') {
        var db = api.readDbSync();
        if (db && db.siteSettings && db.siteSettings.aiEnabled === false) {
          return false;
        }
      }
    } catch (e) {}
    return true;
  }

  function disabledResponse() {
    return {
      status: 'disabled',
      message: 'Tính năng AI hiện đang tạm tắt bởi Quản trị viên. Vui lòng sử dụng công cụ thủ công hoặc liên hệ Quản trị viên.',
    };
  }

  async function reportIssue(moduleName, reason) {
    var api = window.MathViz && window.MathViz.api;
    var auth = window.MathViz && window.MathViz.auth;
    var user = auth && typeof auth.getCurrentUser === 'function' ? auth.getCurrentUser() : null;
    var modLabel = moduleName || 'AI';
    var desc = String(reason || '').trim() || 'Người dùng báo cáo kết quả AI chưa chính xác hoặc không khả dụng.';
    if (api && typeof api.logActivity === 'function') {
      try {
        await api.logActivity({
          actorId: user ? user.id : null,
          actorName: user ? user.name : 'Khách tham quan',
          actorRole: user ? user.role : 'guest',
          action: 'AI_REPORT',
          targetType: 'aiModule',
          targetId: null,
          detail: '[' + modLabel + '] ' + desc,
        });
      } catch (e) {}
    }
    return { ok: true, module: modLabel, detail: desc };
  }

  async function runAISolver(prompt, opts) {
    if (!isEnabled()) return disabledResponse();
    await wait(650);
    opts = opts || {};
    if (opts.simulateFailure) {
      return { status: 'error', message: 'Không thể kết nối tới bộ phân tích AI. Bạn có thể thử lại hoặc tra bảng công thức thủ công.' };
    }
    if (opts.simulateUncertain || String(prompt || '').trim().length < 10) {
      return { status: 'uncertain', message: 'Đề bài còn thiếu dữ kiện hoặc ký hiệu chưa rõ ràng (độ tin cậy < 55%). Vui lòng bổ sung biểu thức/điều kiện xác định.' };
    }
    var n = prompt.toLowerCase();
    if (/tích phân|nguyên hàm|\\int|∫/.test(n)) {
      return {
        status: 'ok',
        result: {
          detectedDangBai: 'Nguyên hàm & Tích phân xác định',
          confidence: 94,
          steps: [
            { title: 'Bước 1 — Xác định hàm & cận', content: 'Kiểm tra tính liên tục của $f(x)$ trên $[a; b]$ và tách tổng/hiệu.', formula: '\\int_a^b [f(x) \\pm g(x)]\\,dx = \\int_a^b f(x)\\,dx \\pm \\int_a^b g(x)\\,dx' },
            { title: 'Bước 2 — Tìm nguyên hàm $F(x)$', content: 'Áp dụng bảng nguyên hàm cơ bản hoặc đổi biến $t = u(x)$.', formula: '\\int_0^1 (3x^2 - 2x + 1)\\,dx = \\left[x^3 - x^2 + x\\right]_0^1' },
            { title: 'Bước 3 — Thay cận Newton–Leibniz', content: 'Lấy $F(b) - F(a)$ và kiểm tra trị tuyệt đối nếu tính diện tích.', formula: 'F(1) - F(0) = 1' },
          ],
          finalAnswer: '$I = 1$',
          explanation: 'Nhận diện từ khóa tích phân và áp dụng quy trình 3 bước Newton–Leibniz.',
          trapWarning: 'Bẫy thường gặp: Quên đổi cận khi đặt ẩn phụ hoặc quên trị tuyệt đối khi tính diện tích hình phẳng.',
        },
      };
    }
    if (/oxyz|vector|vectơ|mặt phẳng|khoảng cách|chóp|nón|trụ|cầu/.test(n)) {
      return {
        status: 'ok',
        result: {
          detectedDangBai: 'Hình học không gian & Tọa độ Oxyz',
          confidence: 92,
          steps: [
            { title: 'Bước 1 — Trích vector pháp tuyến', content: 'Từ $(P): Ax + By + Cz + D = 0$ suy ra $\\vec{n}_P = (A; B; C)$.', formula: 'd(M, (P)) = \\frac{|Ax_0 + By_0 + Cz_0 + D|}{\\sqrt{A^2 + B^2 + C^2}}' },
            { title: 'Bước 2 — Kiểm chứng tọa độ & dấu trị tuyệt đối', content: 'Chuyển hằng số $D$ sang cùng một vế trước khi thay số.', formula: '\\vec{u} \\cdot \\vec{v} = x_1x_2 + y_1y_2 + z_1z_2' },
          ],
          finalAnswer: 'Đối chiếu vị trí điểm và mặt phẳng trực tiếp trên mô hình 3D Oxyz.',
          explanation: 'Ưu tiên đại số hóa bằng tọa độ Oxyz để giảm sai sót khi dựng hình phụ.',
          trapWarning: 'Bẫy thường gặp: Quên dấu trị tuyệt đối ở tử số hoặc quên hệ số $\\frac{1}{3}$ của khối chóp/nón.',
        },
      };
    }
    if (/xác suất|bayes|điều kiện|thống kê/.test(n)) {
      return {
        status: 'ok',
        result: {
          detectedDangBai: 'Xác suất có điều kiện & Bayes',
          confidence: 90,
          steps: [
            { title: 'Bước 1 — Gọi biến cố & vẽ sơ đồ cây', content: 'Phân rã không gian mẫu thành $A$ và $\\overline{A}$.', formula: 'P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}' },
            { title: 'Bước 2 — Áp dụng công thức Bayes', content: 'Tính xác suất toàn phần ở mẫu số trước.', formula: 'P(B) = P(A)P(B\\mid A) + P(\\overline{A})P(B\\mid \\overline{A})' },
          ],
          finalAnswer: 'Đảm bảo $0 \\le P \\le 1$ và làm tròn đúng yêu cầu đề.',
          explanation: 'Nhận dạng dạng bài xác suất có điều kiện thường gặp ở Phần II và III.',
          trapWarning: 'Bẫy thường gặp: Nhầm chiều $P(A \\mid B)$ với $P(B \\mid A)$.',
        },
      };
    }
    return {
      status: 'ok',
      result: {
        detectedDangBai: 'Ứng dụng đạo hàm & Khảo sát hàm số',
        confidence: 95,
        steps: [
          { title: 'Bước 1 — Tìm TXĐ và đạo hàm $y\'$', content: 'Với $y = x^3 - 3x$, TXĐ là $D = \\mathbb{R}$.', formula: "y' = 3x^2 - 3 = 3(x - 1)(x + 1)" },
          { title: 'Bước 2 — Giải $y\' = 0$ và xét dấu', content: 'Hai nghiệm đơn $x = -1, x = 1$ đều làm $y\'$ đổi dấu.', formula: 'x = -1 \\Rightarrow y_{\\text{CĐ}} = 2; \\quad x = 1 \\Rightarrow y_{\\text{CT}} = -2' },
        ],
        finalAnswer: '2 điểm cực trị: $x_{\\text{CĐ}} = -1$ ($y=2$), $x_{\\text{CT}} = 1$ ($y=-2$).',
        explanation: 'Áp dụng quy trình 3 bước chuẩn: TXĐ → Đạo hàm & nghiệm → Xét dấu đổi chiều.',
        trapWarning: 'Bẫy thường gặp: Nghiệm kép của $y\' = 0$ KHÔNG tạo ra điểm cực trị.',
      },
    };
  }

  async function generateAIRoadmap(attempts, topics, opts) {
    if (!isEnabled()) return disabledResponse();
    await wait(600);
    opts = opts || {};
    if (opts.simulateFailure) {
      return { status: 'error', message: 'Dịch vụ phân tích lộ trình AI tạm gián đoạn. Vui lòng thử lại hoặc tự chọn chuyên đề.' };
    }
    if (opts.simulateUncertain || !attempts || attempts.length === 0) {
      return { status: 'uncertain', message: 'Chưa có đủ dữ liệu bài làm để AI phân tích điểm yếu (độ tin cậy < 55%). Hãy hoàn thành ít nhất 1 đề hoặc tự chọn chuyên đề thủ công.' };
    }
    var agg = {};
    attempts.forEach(function (att) {
      if (att.status === 'voided') return;
      Object.keys(att.correctByDang || {}).forEach(function (k) {
        var v = att.correctByDang[k];
        if (!agg[k]) agg[k] = { correct: 0, total: 0, label: v.label };
        agg[k].correct += v.correct;
        agg[k].total += v.total;
      });
    });
    var dangMap = { tim_cuc_tri: 1, tiem_can: 1, don_dieu: 1, tich_phan_co_ban: 2, dien_tich_hinh_phang: 2, vector_oxyz: 3, khoang_cach_mat_phang: 3, the_tich_khoi: 3, xac_suat_dieu_kien: 4, bayes: 4, thong_ke_ghep_nhom: 5, phuong_trinh_mu_log: 6 };
    var sugs = Object.keys(agg).map(function (k, idx) {
      var info = agg[k];
      var pct = info.total > 0 ? Math.round((info.correct / info.total) * 100) : 0;
      var priority = pct < 55 ? 'cao' : (pct < 80 ? 'trung_binh' : 'on_tap');
      var tid = dangMap[k] || (topics[0] && topics[0].id) || 1;
      var tObj = topics.find(function (t) { return t.id === tid; });
      return {
        id: 'ai-' + idx + '-' + k,
        topicId: tid,
        dangBai: k,
        title: 'Luyện trọng tâm: ' + info.label + ' (' + (tObj ? tObj.shortTitle : 'Toán THPT') + ')',
        reason: priority === 'cao'
          ? 'Tỉ lệ đúng hiện chỉ đạt ' + pct + '% (' + info.correct + '/' + info.total + '). Cần ưu tiên ôn ngay.'
          : 'Tỉ lệ đúng đạt ' + pct + '% (' + info.correct + '/' + info.total + '). Nên luyện thêm câu vận dụng để nâng 8,5+.',
        priority: priority,
        recommendedExercises: priority === 'cao' ? 15 : (priority === 'trung_binh' ? 10 : 5),
        accuracyPercent: pct,
      };
    }).sort(function (a, b) { return a.accuracyPercent - b.accuracyPercent; }).slice(0, 4);
    return { status: 'ok', suggestions: sugs };
  }

  async function generateAIQuestionDraft(input, opts) {
    if (!isEnabled()) return disabledResponse();
    await wait(650);
    opts = opts || {};
    input = input || {};
    if (opts.simulateFailure) {
      return { status: 'error', message: 'Mô phỏng lỗi kết nối AI khi sinh câu hỏi. Thử lại hoặc tự nhập thủ công.' };
    }
    if (opts.simulateUncertain) {
      return { status: 'uncertain', message: 'Từ khóa quá chung chung nên độ tin cậy thấp. Hãy chỉnh sửa câu hỏi trước khi lưu.' };
    }
    var slug = (input.dangBaiLabel || 'dang_bai').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '_');
    if (input.format === 'dung_sai') {
      return {
        status: 'ok',
        draft: {
          topicId: input.topicId,
          format: 'dung_sai',
          dangBai: slug,
          dangBaiLabel: input.dangBaiLabel,
          difficulty: input.difficulty,
          content: 'Cho hàm số $y = \\frac{2x - 1}{x + 1}$ có đồ thị $(C)$. Xét tính đúng sai của các mệnh đề sau:',
          answer: 'D,S,D,S',
          trueFalseItems: [
            { id: 'a', statement: 'Tiệm cận đứng là $x = -1$.', isTrue: true },
            { id: 'b', statement: 'Hàm số nghịch biến trên từng khoảng xác định.', isTrue: false },
            { id: 'c', statement: 'Tiệm cận ngang là $y = 2$.', isTrue: true },
            { id: 'd', statement: 'Đồ thị đi qua gốc tọa độ $O(0; 0)$.', isTrue: false },
          ],
          explanation: 'TXĐ $D = \\mathbb{R} \\setminus \\{-1\\}$, TCĐ $x = -1$, TCN $y = 2$, $y\' = \\frac{3}{(x+1)^2} > 0$.',
          quickTip: 'Xét nhanh dấu $ad - bc$ để biết đồng biến hay nghịch biến.',
          commonTrap: 'Không được viết đồng biến trên hợp hai khoảng.',
          confidence: 93,
          aiReasoning: 'Sinh theo cấu trúc Phần II Đúng/Sai THPTQG 2025 cho chuyên đề ' + input.topicTitle + '.',
        },
      };
    }
    if (input.format === 'tra_loi_ngan') {
      return {
        status: 'ok',
        draft: {
          topicId: input.topicId,
          format: 'tra_loi_ngan',
          dangBai: slug,
          dangBaiLabel: input.dangBaiLabel,
          difficulty: input.difficulty,
          content: 'Trong không gian $Oxyz$, cho $\\vec{u} = (2; -1; 2)$. Tính độ dài $|\\vec{u}|$.',
          answer: '3',
          explanation: '$|\\vec{u}| = \\sqrt{2^2 + (-1)^2 + 2^2} = \\sqrt{9} = 3$.',
          quickTip: 'Bộ Pythagoras không gian $(1; 2; 2) \\to 3$.',
          commonTrap: 'Quên bình phương dấu âm.',
          confidence: 95,
          aiReasoning: 'Sinh câu Phần III đáp số nguyên đẹp cho ' + input.topicTitle + '.',
        },
      };
    }
    return {
      status: 'ok',
      draft: {
        topicId: input.topicId,
        format: 'trac_nghiem',
        dangBai: slug,
        dangBaiLabel: input.dangBaiLabel,
        difficulty: input.difficulty,
        content: 'Tính giá trị tích phân $I = \\int_0^2 (3x^2 - 2x)\\,dx' + (input.keyword ? ' (' + input.keyword + ')' : '') + '$.',
        options: ['$I = 4$', '$I = 6$', '$I = 8$', '$I = 2$'],
        answer: '0',
        explanation: '$I = [x^3 - x^2]_0^2 = 8 - 4 = 4$. Đáp án đúng là A.',
        quickTip: 'Kiểm chứng lại bằng cách đạo hàm nguyên hàm vừa tìm.',
        commonTrap: 'Nhầm nguyên hàm $3x^2$ thành $6x$.',
        confidence: 96,
        aiReasoning: 'Sinh câu trắc nghiệm 4 lựa chọn cho ' + input.topicTitle + ' với 3 phương án nhiễu bám sát sai lầm phổ biến.',
      },
    };
  }

  window.MathViz.ai = {
    isEnabled: isEnabled,
    reportIssue: reportIssue,
    runSolver: runAISolver,
    generateRoadmap: generateAIRoadmap,
    generateQuestionDraft: generateAIQuestionDraft,
  };
})();
