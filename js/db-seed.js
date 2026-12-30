/* Dữ liệu mẫu gốc — đồng bộ 100% với db.json (tên tài khoản tượng trưng) */
window.MathVizSeed = {
  "users": [
    {
      "id": 1,
      "name": "Nguyễn Văn A",
      "email": "hocsinh.a@mathviz.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "className": "Lớp 12A1",
      "targetScore": 9,
      "streakDays": 14,
      "lastActiveDate": "2026-12-19",
      "avatarInitials": "NA",
      "createdAt": "2026-09-05T08:00:00Z"
    },
    {
      "id": 2,
      "name": "Trần Thị B",
      "email": "hocsinh.b@mathviz.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "className": "Lớp 12A1",
      "targetScore": 9.2,
      "streakDays": 21,
      "lastActiveDate": "2026-12-19",
      "avatarInitials": "TB",
      "createdAt": "2026-09-05T08:15:00Z"
    },
    {
      "id": 3,
      "name": "Lê Văn C",
      "email": "hocsinh.c@mathviz.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "className": "Lớp 12A2",
      "targetScore": 8.5,
      "streakDays": 9,
      "lastActiveDate": "2026-12-18",
      "avatarInitials": "LC",
      "createdAt": "2026-09-06T09:00:00Z"
    },
    {
      "id": 4,
      "name": "Phạm Thị D",
      "email": "hocsinh.d@mathviz.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "className": "Lớp 12A2",
      "targetScore": 8,
      "streakDays": 5,
      "lastActiveDate": "2026-12-17",
      "avatarInitials": "PD",
      "createdAt": "2026-09-06T09:30:00Z"
    },
    {
      "id": 5,
      "name": "Hoàng Văn E",
      "email": "hocsinh.e@mathviz.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "className": "Lớp 12A3",
      "targetScore": 7.5,
      "streakDays": 3,
      "lastActiveDate": "2026-12-16",
      "avatarInitials": "HE",
      "createdAt": "2026-09-07T10:00:00Z"
    },
    {
      "id": 6,
      "name": "Vũ Thị F",
      "email": "hocsinh.f@mathviz.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "active",
      "className": "Lớp 12A1",
      "targetScore": 8.8,
      "streakDays": 11,
      "lastActiveDate": "2026-12-19",
      "avatarInitials": "VF",
      "createdAt": "2026-09-08T10:20:00Z"
    },
    {
      "id": 7,
      "name": "Đặng Văn K",
      "email": "hocsinh.k@mathviz.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "pending",
      "className": "Lớp 12A3",
      "targetScore": 8,
      "streakDays": 0,
      "lastActiveDate": "2026-12-18",
      "avatarInitials": "DK",
      "createdAt": "2026-12-18T14:00:00Z"
    },
    {
      "id": 8,
      "name": "Bùi Thị L",
      "email": "hocsinh.l@mathviz.edu.vn",
      "password": "123456",
      "role": "student",
      "status": "disabled",
      "className": "Lớp 12A2",
      "targetScore": 7,
      "streakDays": 0,
      "lastActiveDate": "2026-11-10",
      "avatarInitials": "BL",
      "createdAt": "2026-09-12T08:00:00Z"
    },
    {
      "id": 9,
      "name": "Ngô Văn M",
      "email": "hocsinh.m@mathviz.edu.vn",
      "password": "123456",
      "role": "teacher",
      "status": "rejected",
      "className": "Chờ phân công",
      "streakDays": 0,
      "lastActiveDate": "2026-12-01",
      "avatarInitials": "NM",
      "createdAt": "2026-12-01T11:00:00Z"
    },
    {
      "id": 10,
      "name": "Giáo viên A",
      "email": "giaovien.a@mathviz.edu.vn",
      "password": "123456",
      "role": "teacher",
      "status": "active",
      "className": "Tổ Toán THPT",
      "streakDays": 28,
      "lastActiveDate": "2026-12-19",
      "avatarInitials": "GA",
      "createdAt": "2026-08-20T08:00:00Z"
    },
    {
      "id": 11,
      "name": "Giáo viên B",
      "email": "giaovien.b@mathviz.edu.vn",
      "password": "123456",
      "role": "teacher",
      "status": "active",
      "className": "Tổ Toán THPT",
      "streakDays": 19,
      "lastActiveDate": "2026-12-18",
      "avatarInitials": "GB",
      "createdAt": "2026-08-22T08:00:00Z"
    },
    {
      "id": 12,
      "name": "Quản trị viên A",
      "email": "admin@mathviz.edu.vn",
      "password": "123456",
      "role": "admin",
      "status": "active",
      "className": "Ban quản trị",
      "streakDays": 42,
      "lastActiveDate": "2026-12-19",
      "avatarInitials": "QA",
      "createdAt": "2026-08-01T08:00:00Z"
    }
  ],
  "topics": [
    {
      "id": 1,
      "slug": "ung-dung-dao-ham",
      "title": "Ứng dụng đạo hàm & Khảo sát hàm số",
      "shortTitle": "Khảo sát hàm số",
      "description": "Tính đơn điệu, cực trị, giá trị lớn nhất - nhỏ nhất, đường tiệm cận và nhận diện đồ thị hàm số bậc 3, phân thức $y = \\frac{ax+b}{cx+d}$.",
      "grade": "12",
      "category": "Giải tích",
      "difficulty": "trung_binh",
      "order": 1,
      "status": "active",
      "totalExercises": 120,
      "completedExercises": 86,
      "colorToken": "indigo",
      "featuredOnHome": true,
      "iconKey": "function",
      "updatedAt": "2026-12-10T10:00:00Z"
    },
    {
      "id": 2,
      "slug": "nguyen-ham-tich-phan",
      "title": "Nguyên hàm - Tích phân & Ứng dụng",
      "shortTitle": "Nguyên hàm - Tích phân",
      "description": "Kỹ thuật tính $\\int_a^b f(x)\\,dx$, đổi biến, từng phần, diện tích hình phẳng và thể tích khối tròn xoay.",
      "grade": "12",
      "category": "Giải tích",
      "difficulty": "trung_binh",
      "order": 2,
      "status": "active",
      "totalExercises": 95,
      "completedExercises": 58,
      "colorToken": "violet",
      "featuredOnHome": true,
      "iconKey": "integral",
      "updatedAt": "2026-12-11T10:00:00Z"
    },
    {
      "id": 3,
      "slug": "hinh-hoc-khong-gian-oxyz",
      "title": "Hình học không gian & Tọa độ Oxyz",
      "shortTitle": "Hình học Oxyz",
      "description": "Mô phỏng 3D khối chóp, nón, trụ, cầu; vector $\\vec{u} = (x; y; z)$, phương trình mặt phẳng, đường thẳng và khoảng cách trong không gian.",
      "grade": "12",
      "category": "Hình học",
      "difficulty": "kho",
      "order": 3,
      "status": "active",
      "totalExercises": 110,
      "completedExercises": 49,
      "colorToken": "emerald",
      "featuredOnHome": true,
      "iconKey": "cube",
      "updatedAt": "2026-12-12T10:00:00Z"
    },
    {
      "id": 4,
      "slug": "xac-suat-co-dieu-kien",
      "title": "Xác suất có điều kiện & Công thức Bayes",
      "shortTitle": "Xác suất có điều kiện",
      "description": "Sơ đồ cây, công thức xác suất toàn phần, công thức Bayes và các bài toán thực tế theo cấu trúc THPTQG 2025.",
      "grade": "12",
      "category": "Xác suất & Thống kê",
      "difficulty": "kho",
      "order": 4,
      "status": "active",
      "totalExercises": 70,
      "completedExercises": 32,
      "colorToken": "amber",
      "featuredOnHome": true,
      "iconKey": "probability",
      "updatedAt": "2026-12-13T10:00:00Z"
    },
    {
      "id": 5,
      "slug": "thong-ke-mau-ghep-nhom",
      "title": "Thống kê mẫu số liệu ghép nhóm",
      "shortTitle": "Thống kê",
      "description": "Khoảng biến thiên, khoảng tứ phân vị, phương sai và độ lệch chuẩn của mẫu số liệu ghép nhóm.",
      "grade": "12",
      "category": "Xác suất & Thống kê",
      "difficulty": "de",
      "order": 5,
      "status": "active",
      "totalExercises": 55,
      "completedExercises": 44,
      "colorToken": "sky",
      "featuredOnHome": true,
      "iconKey": "chart",
      "updatedAt": "2026-12-14T10:00:00Z"
    },
    {
      "id": 6,
      "slug": "ham-so-mu-logarit",
      "title": "Hàm số mũ và Lôgarit",
      "shortTitle": "Mũ & Lôgarit",
      "description": "Tính chất lũy thừa, đồ thị $y = a^x, y = \\log_a x$, phương trình và bất phương trình mũ - lôgarit.",
      "grade": "11",
      "category": "Đại số",
      "difficulty": "trung_binh",
      "order": 6,
      "status": "active",
      "totalExercises": 80,
      "completedExercises": 62,
      "colorToken": "indigo",
      "featuredOnHome": false,
      "iconKey": "sigma",
      "updatedAt": "2026-12-09T10:00:00Z"
    },
    {
      "id": 7,
      "slug": "luong-giac-co-ban",
      "title": "Hàm số lượng giác & Phương trình lượng giác",
      "shortTitle": "Lượng giác 11",
      "description": "Chu kỳ, tính chẵn lẻ, cực trị và đồ thị $y = a\\sin(bx + c) + d$ trên đường tròn lượng giác.",
      "grade": "10",
      "category": "Đại số",
      "difficulty": "de",
      "order": 7,
      "status": "active",
      "totalExercises": 65,
      "completedExercises": 50,
      "colorToken": "violet",
      "featuredOnHome": false,
      "iconKey": "triangle",
      "updatedAt": "2026-12-08T10:00:00Z"
    },
    {
      "id": 8,
      "slug": "hinh-hoc-phang-toa-do-oxy",
      "title": "Hình học phẳng & Phương pháp tọa độ Oxy",
      "shortTitle": "Tọa độ Oxy (Lưu trữ)",
      "description": "Phương trình đường thẳng, đường tròn và góc - khoảng cách trong mặt phẳng Oxy (chuyên đề mẫu lưu trữ để kiểm thử khôi phục).",
      "grade": "10",
      "category": "Hình học",
      "difficulty": "trung_binh",
      "order": 8,
      "status": "archived",
      "totalExercises": 45,
      "completedExercises": 0,
      "colorToken": "sky",
      "featuredOnHome": false,
      "iconKey": "triangle",
      "updatedAt": "2026-11-25T10:00:00Z"
    }
  ],
  "lessons": [
    {
      "id": 1,
      "topicId": 1,
      "title": "Đồ thị hàm bậc 3, cực trị và bảng biến thiên động",
      "summary": "Quan sát trực tiếp sự thay đổi của điểm cực trị, khoảng đồng biến - nghịch biến khi thay đổi tham số a, b, c, d.",
      "durationMinutes": 25,
      "status": "published",
      "hasGraph": true,
      "has3D": false,
      "graphPreset": {
        "family": "cubic",
        "a": 1,
        "b": 0,
        "c": -3,
        "d": 0,
        "showTangent": true,
        "tangentX": 0,
        "label": "y = x³ - 3x"
      },
      "theorySections": [
        {
          "heading": "1. Điều kiện để hàm số đơn điệu trên khoảng K",
          "body": "Cho hàm số $y = f(x)$ có đạo hàm trên khoảng $K$. Nếu $f'(x) \\ge 0$ với mọi $x \\in K$ và chỉ bằng $0$ tại hữu hạn điểm thì hàm số đồng biến trên $K$.",
          "formula": "y = ax^3 + bx^2 + cx + d \\implies y' = 3ax^2 + 2bx + c"
        },
        {
          "heading": "2. Dấu hiệu nhận biết điểm cực trị",
          "body": "Hàm bậc 3 có đúng 2 điểm cực trị khi và chỉ khi phương trình $y' = 0$ có hai nghiệm phân biệt, tức $\\Delta' = b^2 - 3ac > 0$.",
          "formula": "b^2 - 3ac > 0 \\iff \\text{có 2 cực trị trái chiều}"
        }
      ],
      "problemTypes": [
        {
          "id": "pt-1",
          "dangBai": "tim_cuc_tri",
          "title": "Dạng 1: Tìm số điểm cực trị của hàm số đa thức",
          "methodSteps": [
            "Tìm tập xác định $D$ của hàm số.",
            "Tính đạo hàm $y'$ và giải phương trình $y' = 0$.",
            "Lập bảng biến thiên / xét dấu $y'$ và đếm số lần $y'$ đổi dấu."
          ],
          "quickTip": "Chỉ những nghiệm bội lẻ của $y' = 0$ mới tạo ra điểm cực trị.",
          "commonTrap": "Đếm cả nghiệm kép (ví dụ $y = x^3$ có $y' = 3x^2 = 0$ tại $x=0$ nhưng không có cực trị).",
          "sampleFormula": "y' = 0 \\text{ đổi dấu } + \\to - : \\text{Cực đại}"
        },
        {
          "id": "pt-2",
          "dangBai": "tiem_can",
          "title": "Dạng 2: Tìm đường tiệm cận của hàm phân thức hữu tỉ",
          "methodSteps": [
            "Tiệm cận đứng: nghiệm của mẫu không làm triệt tiêu tử.",
            "Tiệm cận ngang: tính $\\lim_{x \\to \\pm\\infty} y = \\frac{a}{c}$."
          ],
          "quickTip": "Với $y = \\frac{ax+b}{cx+d}$ ($c \\ne 0, ad-bc \\ne 0$): TCĐ $x = -\\frac{d}{c}$, TCN $y = \\frac{a}{c}$.",
          "commonTrap": "Quên rút gọn nhân tử chung giữa tử và mẫu trước khi kết luận TCĐ.",
          "sampleFormula": "x = -\\frac{d}{c}, \\quad y = \\frac{a}{c}"
        }
      ],
      "authorName": "Giáo viên A",
      "updatedAt": "2026-12-12T09:00:00Z"
    },
    {
      "id": 2,
      "topicId": 1,
      "title": "Hàm phân thức y = (ax+b)/(cx+d) và đường tiệm cận",
      "summary": "Khảo sát trực quan giao điểm hai tiệm cận (tâm đối xứng) và sự đồng biến/nghịch biến qua định thức ad - bc.",
      "durationMinutes": 20,
      "status": "published",
      "hasGraph": true,
      "has3D": false,
      "graphPreset": {
        "family": "rational",
        "a": 2,
        "b": -1,
        "c": 1,
        "d": -1,
        "label": "y = (2x - 1)/(x - 1)"
      },
      "theorySections": [
        {
          "heading": "1. Công thức nhanh đạo hàm và tiệm cận",
          "body": "Đồ thị hàm phân thức bậc nhất trên bậc nhất là một đường hyperbol có tâm đối xứng $I\\left(-\\frac{d}{c}; \\frac{a}{c}\\right)$.",
          "formula": "y = \\frac{ax+b}{cx+d} \\implies y' = \\frac{ad - bc}{(cx+d)^2}"
        }
      ],
      "problemTypes": [
        {
          "id": "pt-3",
          "dangBai": "don_dieu",
          "title": "Xét tính đơn điệu trên khoảng chứa điểm gián đoạn",
          "methodSteps": [
            "Tìm điều kiện xác định $x \\ne -\\frac{d}{c}$.",
            "Kiểm tra xem khoảng đề bài yêu cầu có chứa $-\\frac{d}{c}$ không.",
            "Xét dấu $ad - bc$."
          ],
          "quickTip": "Nếu khoảng chứa điểm gián đoạn thì hàm không đơn điệu trên khoảng đó.",
          "commonTrap": "Viết hàm đồng biến trên $\\mathbb{R} \\setminus \\{1\\}$ thay vì từng khoảng $(-\\infty; 1)$ và $(1; +\\infty)$.",
          "sampleFormula": "ad - bc > 0 \\text{ và } -\\frac{d}{c} \\notin (\\alpha; \\beta)"
        }
      ],
      "authorName": "Giáo viên A",
      "updatedAt": "2026-12-13T09:00:00Z"
    },
    {
      "id": 3,
      "topicId": 2,
      "title": "Tích phân xác định và diện tích hình phẳng",
      "summary": "Minh họa trực quan tổng diện tích phần tô màu nằm dưới đồ thị hàm số trong khoảng cận [a; b].",
      "durationMinutes": 30,
      "status": "published",
      "hasGraph": true,
      "has3D": false,
      "graphPreset": {
        "family": "biquadratic",
        "a": -0.25,
        "b": 1,
        "c": 0,
        "d": 1,
        "showIntegral": true,
        "intFrom": -1,
        "intTo": 2,
        "label": "Diện tích ∫ f(x) dx"
      },
      "theorySections": [
        {
          "heading": "1. Công thức Newton–Leibniz",
          "body": "Nếu $F(x)$ là một nguyên hàm của hàm số $f(x)$ liên tục trên $[a; b]$ thì:",
          "formula": "\\int_a^b f(x)\\,dx = \\left.F(x)\\right|_a^b = F(b) - F(a)"
        },
        {
          "heading": "2. Diện tích hình phẳng giới hạn bởi hai đồ thị",
          "body": "Sử dụng trị tuyệt đối để bảo đảm phần diện tích phía dưới trục hoành không bị triệt tiêu.",
          "formula": "S = \\int_a^b |f(x) - g(x)|\\,dx"
        }
      ],
      "problemTypes": [
        {
          "id": "pt-4",
          "dangBai": "tich_phan_co_ban",
          "title": "Dạng 1: Tính tích phân bằng bảng nguyên hàm & đổi biến",
          "methodSteps": [
            "Nhận dạng hàm hợp $f(u(x))\\cdot u'(x)$.",
            "Đặt $t = u(x) \\implies dt = u'(x)\\,dx$.",
            "Đổi cận $x = a \\to t = u(a)$, $x = b \\to t = u(b)$."
          ],
          "quickTip": "Khi đặt ẩn phụ, nhớ đổi cận ngay ở bước đầu để khỏi phải trả lại biến cũ.",
          "commonTrap": "Đổi vi phân xong nhưng quên đổi cận tích phân.",
          "sampleFormula": "\\int_a^b f(u(x))u'(x)\\,dx = \\int_{u(a)}^{u(b)} f(t)\\,dt"
        }
      ],
      "authorName": "Giáo viên A",
      "updatedAt": "2026-12-14T09:00:00Z"
    },
    {
      "id": 4,
      "topicId": 3,
      "title": "Khối đa diện, Nón - Trụ - Cầu trong không gian 3D",
      "summary": "Xoay, phóng to và kéo mặt cắt ngang trực tiếp trên mô hình 3D Three.js để hình dung chiều cao và thể tích.",
      "durationMinutes": 35,
      "status": "published",
      "hasGraph": false,
      "has3D": true,
      "solidPreset": {
        "kind": "pyramid",
        "baseSize": 2.6,
        "height": 3.2,
        "radius": 1.4,
        "sliceRatio": 0.45
      },
      "theorySections": [
        {
          "heading": "1. Nhóm công thức thể tích cần nhớ",
          "body": "Khối có đỉnh nhọn (chóp, nón) luôn có hệ số $\\frac{1}{3}$; khối có hai đáy bằng nhau (lăng trụ, trụ) có hệ số $1$.",
          "formula": "V_{\\text{chóp}} = \\frac{1}{3} S_{\\text{đáy}} \\cdot h, \\quad V_{\\text{nón}} = \\frac{1}{3}\\pi r^2 h, \\quad V_{\\text{cầu}} = \\frac{4}{3}\\pi R^3"
        }
      ],
      "problemTypes": [
        {
          "id": "pt-5",
          "dangBai": "the_tich_khoi",
          "title": "Dạng 1: Tính thể tích khối chóp & mặt cắt song song đáy",
          "methodSteps": [
            "Xác định chân đường cao $H$ của khối chóp trên mặt phẳng đáy.",
            "Tính diện tích đáy $S_{\\text{đáy}}$ và độ dài đường cao $h = SH$.",
            "Với mặt cắt song song đáy ở tỉ lệ $k$, diện tích tỉ lệ theo $k^2$."
          ],
          "quickTip": "Tỉ số thể tích khối chóp cắt bởi mặt phẳng song song đáy là $k^3$.",
          "commonTrap": "Dùng tỉ lệ diện tích là $k$ thay vì $k^2$, hoặc quên nhân $\\frac{1}{3}$.",
          "sampleFormula": "\\frac{S_{\\text{cắt}}}{S_{\\text{đáy}}} = k^2, \\quad \\frac{V_{\\text{nhỏ}}}{V_{\\text{lớn}}} = k^3"
        }
      ],
      "authorName": "Giáo viên B",
      "updatedAt": "2026-12-15T09:00:00Z"
    },
    {
      "id": 5,
      "topicId": 3,
      "title": "Hệ tọa độ Oxyz: Vector, Mặt phẳng và Khoảng cách",
      "summary": "Trực quan hóa hai vector u, v, mặt phẳng (P) và đường vuông góc hạ từ điểm M xuống (P) trong hệ trục Oxyz 3D.",
      "durationMinutes": 30,
      "status": "published",
      "hasGraph": false,
      "has3D": true,
      "solidPreset": {
        "kind": "oxyz",
        "baseSize": 2.5,
        "height": 2.5,
        "radius": 1.5,
        "sliceRatio": 0.5,
        "vecU": [
          2,
          1.5,
          1
        ],
        "vecV": [
          -1,
          2,
          1.5
        ],
        "planeNormal": [
          1,
          -1,
          1
        ],
        "planeD": -1
      },
      "theorySections": [
        {
          "heading": "1. Phương trình mặt phẳng và khoảng cách từ điểm đến mặt phẳng",
          "body": "Mặt phẳng $(P): Ax + By + Cz + D = 0$ có vector pháp tuyến $\\vec{n} = (A; B; C)$.",
          "formula": "d(M, (P)) = \\frac{|Ax_0 + By_0 + Cz_0 + D|}{\\sqrt{A^2 + B^2 + C^2}}"
        }
      ],
      "problemTypes": [
        {
          "id": "pt-6",
          "dangBai": "khoang_cach_mat_phang",
          "title": "Dạng 1: Khoảng cách từ điểm M đến mặt phẳng (P)",
          "methodSteps": [
            "Đưa phương trình mặt phẳng về dạng chuẩn $= 0$.",
            "Thay tọa độ $M(x_0; y_0; z_0)$ vào vế trái rồi lấy trị tuyệt đối.",
            "Chia cho độ dài vector pháp tuyến $|\\vec{n}| = \\sqrt{A^2+B^2+C^2}$."
          ],
          "quickTip": "Kiểm tra ngay xem $M$ có nằm trên $(P)$ không (tử số bằng $0$ thì khoảng cách bằng $0$).",
          "commonTrap": "Quên chuyển hằng số $D$ sang cùng một vế trước khi thay số.",
          "sampleFormula": "\\vec{u} \\cdot \\vec{v} = x_1x_2 + y_1y_2 + z_1z_2"
        }
      ],
      "authorName": "Giáo viên B",
      "updatedAt": "2026-12-16T09:00:00Z"
    },
    {
      "id": 6,
      "topicId": 4,
      "title": "Xác suất có điều kiện & Công thức Bayes ứng dụng",
      "summary": "Phương pháp lập sơ đồ cây hai tầng giúp giải quyết nhanh bài toán xác suất thực tế THPTQG 2025.",
      "durationMinutes": 25,
      "status": "published",
      "hasGraph": false,
      "has3D": false,
      "theorySections": [
        {
          "heading": "1. Công thức xác suất có điều kiện & Bayes",
          "body": "Biết biến cố $B$ đã xảy ra, xác suất để biến cố $A$ xảy ra được tính bằng:",
          "formula": "P(A \\mid B) = \\frac{P(A)P(B \\mid A)}{P(A)P(B \\mid A) + P(\\overline{A})P(B \\mid \\overline{A})}"
        }
      ],
      "problemTypes": [
        {
          "id": "pt-7",
          "dangBai": "bayes",
          "title": "Dạng 1: Bài toán y tế / kiểm tra chất lượng theo Bayes",
          "methodSteps": [
            "Xác định xác suất tiên nghiệm $P(A)$ và $P(\\overline{A})$.",
            "Xác định xác suất điều kiện dương tính thật / dương tính giả.",
            "Tính xác suất toàn phần $P(B)$ ở mẫu rồi chia."
          ],
          "quickTip": "Lập bảng $2 \\times 2$ với giả định 10.000 mẫu giúp tránh nhầm số thập phân.",
          "commonTrap": "Nhầm lẫn giữa $P(\\text{Dương tính} \\mid \\text{Bệnh})$ và $P(\\text{Bệnh} \\mid \\text{Dương tính})$.",
          "sampleFormula": "P(B) = P(A)P(B\\mid A) + P(\\overline{A})P(B\\mid \\overline{A})"
        }
      ],
      "authorName": "Giáo viên A",
      "updatedAt": "2026-12-14T15:00:00Z"
    },
    {
      "id": 7,
      "topicId": 5,
      "title": "Khoảng tứ phân vị và Phương sai mẫu ghép nhóm",
      "summary": "Cách tìm nhanh nhóm chứa trung vị $Q_2$, tứ phân vị $Q_1, Q_3$ và độ phân tán của mẫu số liệu.",
      "durationMinutes": 20,
      "status": "published",
      "hasGraph": false,
      "has3D": false,
      "theorySections": [
        {
          "heading": "1. Công thức tính tứ phân vị và phương sai",
          "body": "Từ tần số tích lũy xác định nhóm chứa $\\frac{kn}{4}$ ($k=1,2,3$), sau đó áp dụng công thức nội suy.",
          "formula": "\\Delta_Q = Q_3 - Q_1, \\quad s^2 = \\frac{1}{n}\\sum m_i(c_i - \\bar{x})^2"
        }
      ],
      "problemTypes": [
        {
          "id": "pt-8",
          "dangBai": "thong_ke_ghep_nhom",
          "title": "Dạng 1: Tính khoảng tứ phân vị và độ lệch chuẩn",
          "methodSteps": [
            "Tính giá trị đại diện $c_i = \\frac{a_i + a_{i+1}}{2}$ của từng nhóm.",
            "Tính số trung bình $\\bar{x}$ và phương sai $s^2$.",
            "Lấy căn bậc hai $s = \\sqrt{s^2}$ để ra độ lệch chuẩn."
          ],
          "quickTip": "Khoảng tứ phân vị $\\Delta_Q$ không bị ảnh hưởng nhiều bởi giá trị ngoại lệ.",
          "commonTrap": "Dùng độ lệch chuẩn $s$ khi đề hỏi phương sai $s^2$ (hoặc ngược lại).",
          "sampleFormula": "s = \\sqrt{s^2}"
        }
      ],
      "authorName": "Giáo viên B",
      "updatedAt": "2026-12-10T11:00:00Z"
    },
    {
      "id": 8,
      "topicId": 6,
      "title": "Đồ thị hàm số mũ & Lôgarit cơ bản (Bản nháp)",
      "summary": "Bài giảng nháp đang hoàn thiện minh họa đối xứng qua đường thẳng y = x.",
      "durationMinutes": 18,
      "status": "draft",
      "hasGraph": true,
      "has3D": false,
      "graphPreset": {
        "family": "exp",
        "a": 1,
        "b": 1.8,
        "c": 0,
        "d": 0,
        "label": "y = a^x"
      },
      "theorySections": [
        {
          "heading": "1. Tính đơn điệu theo cơ số a",
          "body": "Với $a > 1$ hàm đồng biến trên $\\mathbb{R}$; với $0 < a < 1$ hàm nghịch biến trên $\\mathbb{R}$.",
          "formula": "y = a^x \\text{ luôn đi qua } (0; 1)"
        }
      ],
      "problemTypes": [],
      "authorName": "Giáo viên A",
      "updatedAt": "2026-12-17T08:00:00Z"
    }
  ],
  "questions": [
    {
      "id": 1,
      "topicId": 1,
      "format": "trac_nghiem",
      "dangBai": "tim_cuc_tri",
      "dangBaiLabel": "Tìm cực trị hàm số",
      "difficulty": "de",
      "status": "active",
      "content": "Hàm số $y = x^3 - 3x^2 + 2$ có bao nhiêu điểm cực trị?",
      "options": [
        "$0$",
        "$1$",
        "$2$",
        "$3$"
      ],
      "answer": "2",
      "explanation": "Ta có $y' = 3x^2 - 6x = 3x(x - 2)$. Giải $y' = 0 \\Leftrightarrow x = 0$ hoặc $x = 2$. Hai nghiệm đều là nghiệm đơn nên $y'$ đổi dấu qua cả hai điểm, vậy hàm số có đúng $2$ điểm cực trị.",
      "quickTip": "Hàm bậc 3 có $b^2 - 3ac = (-3)^2 - 0 = 9 > 0$ nên chắc chắn có 2 cực trị.",
      "commonTrap": "Nhầm điểm cực trị của hàm số ($x$) với giá trị cực trị ($y$).",
      "createdBy": "Giáo viên A",
      "createdAt": "2026-12-01T08:00:00Z"
    },
    {
      "id": 2,
      "topicId": 2,
      "format": "trac_nghiem",
      "dangBai": "tich_phan_co_ban",
      "dangBaiLabel": "Tích phân cơ bản",
      "difficulty": "de",
      "status": "active",
      "content": "Giá trị của tích phân $I = \\int_0^1 (3x^2 + 1)\\,dx$ bằng:",
      "options": [
        "$1$",
        "$2$",
        "$3$",
        "$4$"
      ],
      "answer": "1",
      "explanation": "Áp dụng công thức Newton–Leibniz: $I = \\left[x^3 + x\\right]_0^1 = (1^3 + 1) - (0 + 0) = 2$.",
      "quickTip": "Kiểm tra nhanh nguyên hàm bằng cách lấy đạo hàm ngược lại: $(x^3 + x)' = 3x^2 + 1$.",
      "commonTrap": "Quên cộng nguyên hàm của hằng số $1$ là $x$.",
      "createdBy": "Giáo viên A",
      "createdAt": "2026-12-01T08:10:00Z"
    },
    {
      "id": 3,
      "topicId": 3,
      "format": "trac_nghiem",
      "dangBai": "vector_oxyz",
      "dangBaiLabel": "Vector không gian Oxyz",
      "difficulty": "de",
      "status": "active",
      "content": "Trong không gian $Oxyz$, cho hai vector $\\vec{u} = (1; -2; 3)$ và $\\vec{v} = (2; 1; 0)$. Tích vô hướng $\\vec{u} \\cdot \\vec{v}$ bằng:",
      "options": [
        "$0$",
        "$4$",
        "$-4$",
        "$3$"
      ],
      "answer": "0",
      "explanation": "Ta có $\\vec{u} \\cdot \\vec{v} = 1\\cdot 2 + (-2)\\cdot 1 + 3\\cdot 0 = 2 - 2 + 0 = 0$. Hai vector này vuông góc với nhau.",
      "quickTip": "Tích vô hướng hai vector vuông góc luôn bằng $0$.",
      "commonTrap": "Nhầm dấu ở tích $(-2) \\cdot 1 = -2$ thành $+2$.",
      "createdBy": "Giáo viên B",
      "createdAt": "2026-12-02T08:00:00Z"
    },
    {
      "id": 4,
      "topicId": 1,
      "format": "dung_sai",
      "dangBai": "tiem_can",
      "dangBaiLabel": "Tiệm cận & đồ thị phân thức",
      "difficulty": "trung_binh",
      "status": "active",
      "content": "Cho hàm số $y = \\frac{2x - 1}{x - 1}$ có đồ thị $(C)$. Xét tính đúng hoặc sai của mỗi mệnh đề sau:",
      "answer": "D,D,S,D",
      "trueFalseItems": [
        {
          "id": "a",
          "statement": "Đường tiệm cận đứng của đồ thị $(C)$ là đường thẳng $x = 1$.",
          "isTrue": true
        },
        {
          "id": "b",
          "statement": "Đường tiệm cận ngang của đồ thị $(C)$ là đường thẳng $y = 2$.",
          "isTrue": true
        },
        {
          "id": "c",
          "statement": "Hàm số đồng biến trên từng khoảng xác định.",
          "isTrue": false
        },
        {
          "id": "d",
          "statement": "Tâm đối xứng của đồ thị $(C)$ là điểm $I(1; 2)$.",
          "isTrue": true
        }
      ],
      "explanation": "TXĐ: $D = \\mathbb{R} \\setminus \\{1\\}$. TCĐ: $x = 1$; TCN: $y = 2$; tâm đối xứng $I(1; 2)$. Ta có $y' = \\frac{2(-1) - (-1)(1)}{(x-1)^2} = \\frac{-1}{(x-1)^2} < 0$ nên hàm số nghịch biến trên từng khoảng xác định (ý c sai).",
      "quickTip": "Định thức $ad - bc = 2(-1) - (-1)(1) = -1 < 0 \\implies$ nghịch biến.",
      "commonTrap": "Viết sai thứ tự tọa độ tâm đối xứng $I(\\text{TCN}; \\text{TCĐ})$ thay vì $I(\\text{TCĐ}; \\text{TCN})$.",
      "createdBy": "Giáo viên A",
      "createdAt": "2026-12-02T09:00:00Z"
    },
    {
      "id": 5,
      "topicId": 3,
      "format": "tra_loi_ngan",
      "dangBai": "khoang_cach_mat_phang",
      "dangBaiLabel": "Khoảng cách trong Oxyz",
      "difficulty": "trung_binh",
      "status": "active",
      "content": "Trong không gian $Oxyz$, tính khoảng cách từ điểm $M(1; 2; -1)$ đến mặt phẳng $(P): 2x - y + 2z + 5 = 0$.",
      "answer": "1",
      "explanation": "Áp dụng công thức: $d(M, (P)) = \\frac{|2\\cdot 1 - 2 + 2\\cdot(-1) + 5|}{\\sqrt{2^2 + (-1)^2 + 2^2}} = \\frac{|2 - 2 - 2 + 5|}{\\sqrt{9}} = \\frac{3}{3} = 1$.",
      "quickTip": "Thay trực tiếp tọa độ $M$ vào tử số và luôn giữ dấu trị tuyệt đối.",
      "commonTrap": "Quên căn bậc hai ở mẫu số $\\sqrt{A^2+B^2+C^2}$.",
      "createdBy": "Giáo viên B",
      "createdAt": "2026-12-03T08:00:00Z"
    },
    {
      "id": 6,
      "topicId": 1,
      "format": "trac_nghiem",
      "dangBai": "don_dieu",
      "dangBaiLabel": "Tính đơn điệu hàm số",
      "difficulty": "trung_binh",
      "status": "active",
      "content": "Hàm số $y = -x^3 + 3x$ đồng biến trên khoảng nào dưới đây?",
      "options": [
        "$(-\\infty; -1)$",
        "$(-1; 1)$",
        "$(1; +\\infty)$",
        "$(0; 2)$"
      ],
      "answer": "1",
      "explanation": "Ta có $y' = -3x^2 + 3 = 3(1 - x^2)$. Bất phương trình $y' > 0 \\Leftrightarrow -1 < x < 1$. Vậy hàm số đồng biến trên $(-1; 1)$.",
      "createdBy": "Giáo viên A",
      "createdAt": "2026-12-03T09:00:00Z"
    },
    {
      "id": 7,
      "topicId": 2,
      "format": "trac_nghiem",
      "dangBai": "tich_phan_co_ban",
      "dangBaiLabel": "Tích phân cơ bản",
      "difficulty": "trung_binh",
      "status": "active",
      "content": "Biết $\\int_1^2 f(x)\\,dx = 5$ và $\\int_2^4 f(x)\\,dx = -2$. Khi đó $\\int_1^4 f(x)\\,dx$ bằng:",
      "options": [
        "$7$",
        "$-7$",
        "$3$",
        "$-3$"
      ],
      "answer": "2",
      "explanation": "Theo tính chất cộng cận tích phân: $\\int_1^4 f(x)\\,dx = \\int_1^2 f(x)\\,dx + \\int_2^4 f(x)\\,dx = 5 + (-2) = 3$.",
      "createdBy": "Giáo viên A",
      "createdAt": "2026-12-03T10:00:00Z"
    },
    {
      "id": 8,
      "topicId": 2,
      "format": "tra_loi_ngan",
      "dangBai": "dien_tich_hinh_phang",
      "dangBaiLabel": "Diện tích hình phẳng",
      "difficulty": "trung_binh",
      "status": "active",
      "content": "Tính diện tích hình phẳng giới hạn bởi đồ thị $y = x^2$, trục hoành $y = 0$ và hai đường thẳng $x = 0$, $x = 3$.",
      "answer": "9",
      "explanation": "Vì $x^2 \\ge 0$ trên $[0; 3]$ nên $S = \\int_0^3 x^2\\,dx = \\left[\\frac{x^3}{3}\\right]_0^3 = \\frac{27}{3} = 9$.",
      "createdBy": "Giáo viên A",
      "createdAt": "2026-12-04T08:00:00Z"
    },
    {
      "id": 9,
      "topicId": 3,
      "format": "trac_nghiem",
      "dangBai": "the_tich_khoi",
      "dangBaiLabel": "Thể tích khối đa diện",
      "difficulty": "de",
      "status": "active",
      "content": "Thể tích khối chóp có diện tích đáy $B = 12$ và chiều cao $h = 5$ bằng:",
      "options": [
        "$60$",
        "$30$",
        "$20$",
        "$15$"
      ],
      "answer": "2",
      "explanation": "Áp dụng công thức $V = \\frac{1}{3} B h = \\frac{1}{3} \\cdot 12 \\cdot 5 = 20$.",
      "createdBy": "Giáo viên B",
      "createdAt": "2026-12-04T09:00:00Z"
    },
    {
      "id": 10,
      "topicId": 3,
      "format": "trac_nghiem",
      "dangBai": "the_tich_khoi",
      "dangBaiLabel": "Thể tích khối tròn xoay",
      "difficulty": "trung_binh",
      "status": "active",
      "content": "Một khối trụ có bán kính đáy $r = 2$ và chiều cao $h = 6$. Thể tích của khối trụ đã cho là:",
      "options": [
        "$8\\pi$",
        "$12\\pi$",
        "$24\\pi$",
        "$48\\pi$"
      ],
      "answer": "2",
      "explanation": "Ta có $V_{\\text{trụ}} = \\pi r^2 h = \\pi \\cdot 2^2 \\cdot 6 = 24\\pi$.",
      "createdBy": "Giáo viên B",
      "createdAt": "2026-12-04T10:00:00Z"
    },
    {
      "id": 11,
      "topicId": 4,
      "format": "trac_nghiem",
      "dangBai": "xac_suat_dieu_kien",
      "dangBaiLabel": "Xác suất có điều kiện",
      "difficulty": "trung_binh",
      "status": "active",
      "content": "Cho hai biến cố $A, B$ có $P(B) = 0{,}6$ và $P(A \\cap B) = 0{,}24$. Giá trị của $P(A \\mid B)$ bằng:",
      "options": [
        "$0{,}144$",
        "$0{,}4$",
        "$0{,}36$",
        "$0{,}6$"
      ],
      "answer": "1",
      "explanation": "Theo định nghĩa xác suất có điều kiện: $P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)} = \\frac{0{,}24}{0{,}6} = 0{,}4$.",
      "createdBy": "Giáo viên A",
      "createdAt": "2026-12-05T08:00:00Z"
    },
    {
      "id": 12,
      "topicId": 4,
      "format": "dung_sai",
      "dangBai": "bayes",
      "dangBaiLabel": "Công thức Bayes & Toàn phần",
      "difficulty": "kho",
      "status": "active",
      "content": "Một xưởng có 2 máy: Máy I sản xuất $60\\%$ sản phẩm với tỉ lệ đạt chuẩn $95\\%$; Máy II sản xuất $40\\%$ với tỉ lệ đạt chuẩn $90\\%$. Chọn ngẫu nhiên 1 sản phẩm. Xét các mệnh đề:",
      "answer": "D,D,S,D",
      "trueFalseItems": [
        {
          "id": "a",
          "statement": "Xác suất sản phẩm do Máy I sản xuất là $0{,}6$.",
          "isTrue": true
        },
        {
          "id": "b",
          "statement": "Xác suất sản phẩm đạt chuẩn là $0{,}93$.",
          "isTrue": true
        },
        {
          "id": "c",
          "statement": "Xác suất sản phẩm không đạt chuẩn là $0{,}15$.",
          "isTrue": false
        },
        {
          "id": "d",
          "statement": "Biết sản phẩm không đạt chuẩn, xác suất do Máy II làm ra lớn hơn $0{,}5$.",
          "isTrue": true
        }
      ],
      "explanation": "$P(\\text{Đạt}) = 0{,}6 \\cdot 0{,}95 + 0{,}4 \\cdot 0{,}9 = 0{,}57 + 0{,}36 = 0{,}93$. Suy ra $P(\\text{Lỗi}) = 1 - 0{,}93 = 0{,}07$ (c sai). Theo Bayes: $P(\\text{II} \\mid \\text{Lỗi}) = \\frac{0{,}4 \\cdot 0{,}1}{0{,}07} = \\frac{4}{7} \\approx 0{,}571 > 0{,}5$ (d đúng).",
      "createdBy": "Giáo viên A",
      "createdAt": "2026-12-05T09:00:00Z"
    },
    {
      "id": 13,
      "topicId": 5,
      "format": "trac_nghiem",
      "dangBai": "thong_ke_ghep_nhom",
      "dangBaiLabel": "Thống kê mẫu ghép nhóm",
      "difficulty": "de",
      "status": "active",
      "content": "Khoảng biến thiên $R$ của mẫu số liệu ghép nhóm có nhóm đầu $[10; 20)$ và nhóm cuối $[50; 60)$ là:",
      "options": [
        "$40$",
        "$50$",
        "$30$",
        "$60$"
      ],
      "answer": "1",
      "explanation": "Khoảng biến thiên bằng hiệu giữa đầu mút phải nhóm cuối và đầu mút trái nhóm đầu: $R = 60 - 10 = 50$.",
      "createdBy": "Giáo viên B",
      "createdAt": "2026-12-05T10:00:00Z"
    },
    {
      "id": 14,
      "topicId": 6,
      "format": "trac_nghiem",
      "dangBai": "phuong_trinh_mu_log",
      "dangBaiLabel": "Phương trình mũ & Lôgarit",
      "difficulty": "de",
      "status": "active",
      "content": "Nghiệm của phương trình $\\log_2(x - 1) = 3$ là:",
      "options": [
        "$x = 7$",
        "$x = 8$",
        "$x = 9$",
        "$x = 10$"
      ],
      "answer": "2",
      "explanation": "Điều kiện $x > 1$. Phương trình tương đương $x - 1 = 2^3 = 8 \\Leftrightarrow x = 9$ (thỏa mãn).",
      "createdBy": "Giáo viên A",
      "createdAt": "2026-12-06T08:00:00Z"
    },
    {
      "id": 15,
      "topicId": 5,
      "format": "tra_loi_ngan",
      "dangBai": "thong_ke_ghep_nhom",
      "dangBaiLabel": "Số trung bình mẫu ghép nhóm",
      "difficulty": "trung_binh",
      "status": "active",
      "content": "Một mẫu số liệu gồm 2 nhóm: $[0; 4)$ có tần số $3$ và $[4; 8)$ có tần số $7$. Tính số trung bình cộng $\\bar{x}$ của mẫu ghép nhóm (nhập số thập phân).",
      "answer": "4.8",
      "explanation": "Giá trị đại diện lần lượt là $c_1 = 2$, $c_2 = 6$. Ta có $\\bar{x} = \\frac{3 \\cdot 2 + 7 \\cdot 6}{3 + 7} = \\frac{6 + 42}{10} = 4{,}8$.",
      "createdBy": "Giáo viên B",
      "createdAt": "2026-12-06T09:00:00Z"
    },
    {
      "id": 16,
      "topicId": 3,
      "format": "dung_sai",
      "dangBai": "vector_oxyz",
      "dangBaiLabel": "Mặt phẳng & Vector Oxyz",
      "difficulty": "trung_binh",
      "status": "active",
      "content": "Trong không gian $Oxyz$, cho mặt phẳng $(P): x - 2y + 2z - 6 = 0$ và điểm $A(1; 0; 2)$. Xét tính đúng sai:",
      "answer": "D,S,D,D",
      "trueFalseItems": [
        {
          "id": "a",
          "statement": "Một vector pháp tuyến của $(P)$ là $\\vec{n} = (1; -2; 2)$.",
          "isTrue": true
        },
        {
          "id": "b",
          "statement": "Điểm $A(1; 0; 2)$ thuộc mặt phẳng $(P)$.",
          "isTrue": false
        },
        {
          "id": "c",
          "statement": "Độ dài của vector $\\vec{n}$ bằng $3$.",
          "isTrue": true
        },
        {
          "id": "d",
          "statement": "Khoảng cách từ gốc $O$ đến $(P)$ bằng $2$.",
          "isTrue": true
        }
      ],
      "explanation": "Thay $A(1;0;2)$ vào $(P)$: $1 - 0 + 4 - 6 = -1 \\ne 0$ (b sai). $|\\vec{n}| = \\sqrt{1 + 4 + 4} = 3$. $d(O, (P)) = \\frac{|-6|}{3} = 2$.",
      "createdBy": "Giáo viên B",
      "createdAt": "2026-12-07T08:00:00Z"
    },
    {
      "id": 17,
      "topicId": 2,
      "format": "dung_sai",
      "dangBai": "tich_phan_co_ban",
      "dangBaiLabel": "Nguyên hàm & Tích phân",
      "difficulty": "trung_binh",
      "status": "active",
      "content": "Cho hàm số $f(x) = 2x + 1$ liên tục trên $\\mathbb{R}$. Xét các khẳng định sau:",
      "answer": "D,S,D,S",
      "trueFalseItems": [
        {
          "id": "a",
          "statement": "Hàm số $F(x) = x^2 + x$ là một nguyên hàm của $f(x)$.",
          "isTrue": true
        },
        {
          "id": "b",
          "statement": "$\\int_0^1 f(x)\\,dx = 3$.",
          "isTrue": false
        },
        {
          "id": "c",
          "statement": "$\\int_0^2 f(x)\\,dx = 6$.",
          "isTrue": true
        },
        {
          "id": "d",
          "statement": "Mọi nguyên hàm của $f(x)$ đều có dạng $F(x) = x^2 + x + 1$.",
          "isTrue": false
        }
      ],
      "explanation": "$\\int_0^1 (2x+1)\\,dx = [x^2+x]_0^1 = 2$ (b sai). $\\int_0^2 (2x+1)\\,dx = 4 + 2 = 6$ (c đúng). Họ nguyên hàm phải có hằng số tùy ý $+C$ (d sai).",
      "createdBy": "Giáo viên A",
      "createdAt": "2026-12-07T09:00:00Z"
    },
    {
      "id": 18,
      "topicId": 1,
      "format": "tra_loi_ngan",
      "dangBai": "tim_cuc_tri",
      "dangBaiLabel": "Giá trị lớn nhất trên đoạn",
      "difficulty": "trung_binh",
      "status": "active",
      "content": "Tìm giá trị lớn nhất của hàm số $y = x^3 - 3x + 5$ trên đoạn $[0; 2]$.",
      "answer": "7",
      "explanation": "Ta có $y' = 3x^2 - 3 = 0 \\Rightarrow x = 1 \\in [0; 2]$. Tính giá trị: $y(0) = 5$, $y(1) = 3$, $y(2) = 8 - 6 + 5 = 7$. Vậy $\\max_{[0;2]} y = 7$.",
      "createdBy": "Giáo viên A",
      "createdAt": "2026-12-08T08:00:00Z"
    },
    {
      "id": 19,
      "topicId": 4,
      "format": "tra_loi_ngan",
      "dangBai": "xac_suat_dieu_kien",
      "dangBaiLabel": "Xác suất thực tế",
      "difficulty": "kho",
      "status": "active",
      "content": "Hộp có 6 bi xanh và 4 bi đỏ. Lấy lần lượt 2 bi không hoàn lại. Biết bi đầu là đỏ, xác suất bi thứ hai cũng là đỏ bằng (làm tròn 2 chữ số thập phân)?",
      "answer": "0.33",
      "explanation": "Sau khi lấy 1 bi đỏ, hộp còn 9 bi gồm 6 xanh và 3 đỏ. Vậy xác suất bi thứ hai là đỏ bằng $\\frac{3}{9} = \\frac{1}{3} \\approx 0{,}33$.",
      "createdBy": "Giáo viên A",
      "createdAt": "2026-12-08T09:00:00Z"
    },
    {
      "id": 20,
      "topicId": 1,
      "format": "trac_nghiem",
      "dangBai": "tiem_can",
      "dangBaiLabel": "Tiệm cận hàm phân thức",
      "difficulty": "de",
      "status": "active",
      "content": "Tiệm cận đứng của đồ thị hàm số $y = \\frac{x + 3}{x - 2}$ là đường thẳng:",
      "options": [
        "$x = -3$",
        "$x = 2$",
        "$y = 1$",
        "$y = -3$"
      ],
      "answer": "1",
      "explanation": "Nghiệm của mẫu là $x = 2$ (không làm tử bằng $0$) nên TCĐ là $x = 2$.",
      "createdBy": "Giáo viên A",
      "createdAt": "2026-12-08T10:00:00Z"
    },
    {
      "id": 21,
      "topicId": 3,
      "format": "trac_nghiem",
      "dangBai": "vector_oxyz",
      "dangBaiLabel": "Độ dài vector Oxyz",
      "difficulty": "de",
      "status": "active",
      "content": "Trong không gian $Oxyz$, độ dài của vector $\\vec{a} = (3; 0; -4)$ bằng:",
      "options": [
        "$1$",
        "$5$",
        "$7$",
        "$25$"
      ],
      "answer": "1",
      "explanation": "$|\\vec{a}| = \\sqrt{3^2 + 0^2 + (-4)^2} = \\sqrt{25} = 5$.",
      "createdBy": "Giáo viên B",
      "createdAt": "2026-12-09T08:00:00Z"
    },
    {
      "id": 22,
      "topicId": 2,
      "format": "trac_nghiem",
      "dangBai": "tich_phan_co_ban",
      "dangBaiLabel": "Nguyên hàm hàm mũ",
      "difficulty": "de",
      "status": "archived",
      "content": "Nguyên hàm của hàm số $f(x) = e^x + 2x$ là:",
      "options": [
        "$e^x + x^2 + C$",
        "$e^x + 2 + C$",
        "$xe^{x-1} + x^2 + C$",
        "$e^x + 2x^2 + C$"
      ],
      "answer": "0",
      "explanation": "$\\int (e^x + 2x)\\,dx = e^x + x^2 + C$. (Câu hỏi mẫu đã lưu trữ).",
      "createdBy": "Giáo viên A",
      "createdAt": "2026-11-20T08:00:00Z"
    }
  ],
  "exams": [
    {
      "id": 1,
      "title": "Đề luyện nhanh THPTQG 2025 — Cấu trúc mới (5 câu)",
      "description": "Đủ cả 3 phần: Trắc nghiệm 4 lựa chọn, Đúng/Sai 4 ý và Trả lời ngắn kèm lời giải KaTeX.",
      "topicId": null,
      "mode": "quiz",
      "durationMinutes": 10,
      "difficulty": "trung_binh",
      "questionIds": [
        1,
        2,
        3,
        4,
        5
      ],
      "status": "published",
      "attemptCount": 142,
      "createdBy": "Giáo viên A",
      "createdAt": "2026-12-05T08:00:00Z"
    },
    {
      "id": 2,
      "title": "Chuyên đề 1: Ứng dụng đạo hàm & Khảo sát hàm số",
      "description": "Rèn kỹ năng tính đơn điệu, cực trị, tiệm cận và GTLN-GTNN trên đoạn.",
      "topicId": 1,
      "mode": "quiz",
      "durationMinutes": 15,
      "difficulty": "trung_binh",
      "questionIds": [
        1,
        4,
        6,
        18,
        20
      ],
      "status": "published",
      "attemptCount": 98,
      "createdBy": "Giáo viên A",
      "createdAt": "2026-12-06T08:00:00Z"
    },
    {
      "id": 3,
      "title": "Chuyên đề 2: Nguyên hàm - Tích phân & Diện tích",
      "description": "Tổng hợp bài toán tích phân xác định và ứng dụng hình phẳng.",
      "topicId": 2,
      "mode": "quiz",
      "durationMinutes": 15,
      "difficulty": "trung_binh",
      "questionIds": [
        2,
        7,
        8,
        17
      ],
      "status": "published",
      "attemptCount": 74,
      "createdBy": "Giáo viên A",
      "createdAt": "2026-12-07T08:00:00Z"
    },
    {
      "id": 4,
      "title": "Đề thi thử THPTQG 2025 — Đề số 01 (Tổng hợp 3 phần)",
      "description": "Mô phỏng phòng thi thật đủ 3 phần: Phần I (MCQ), Phần II (Đúng/Sai), Phần III (Trả lời ngắn).",
      "topicId": null,
      "mode": "mock",
      "durationMinutes": 45,
      "difficulty": "trung_binh",
      "questionIds": [
        1,
        2,
        3,
        6,
        7,
        9,
        10,
        11,
        13,
        14,
        4,
        12,
        16,
        17,
        5,
        8,
        15,
        18,
        19
      ],
      "status": "published",
      "attemptCount": 215,
      "createdBy": "Giáo viên A",
      "createdAt": "2026-12-08T08:00:00Z"
    },
    {
      "id": 5,
      "title": "Đề thi thử THPTQG 2025 — Đề số 02 (Hình học Oxyz & Xác suất)",
      "description": "Tập trung tăng tốc các câu vận dụng về Oxyz, xác suất Bayes và thống kê mẫu ghép nhóm.",
      "topicId": 3,
      "mode": "mock",
      "durationMinutes": 30,
      "difficulty": "kho",
      "questionIds": [
        3,
        9,
        10,
        11,
        13,
        21,
        12,
        16,
        5,
        15,
        19
      ],
      "status": "published",
      "attemptCount": 86,
      "createdBy": "Giáo viên B",
      "createdAt": "2026-12-10T08:00:00Z"
    },
    {
      "id": 6,
      "title": "Đề thi thử học kỳ II (Bản nháp)",
      "description": "Đang kiểm duyệt ma trận câu hỏi trước khi xuất bản.",
      "topicId": null,
      "mode": "mock",
      "durationMinutes": 90,
      "difficulty": "kho",
      "questionIds": [
        1,
        4,
        12,
        16,
        19
      ],
      "status": "draft",
      "attemptCount": 0,
      "createdBy": "Giáo viên B",
      "createdAt": "2026-12-17T08:00:00Z"
    },
    {
      "id": 7,
      "title": "Đề thi thử THPTQG 2025 — Đề chuẩn 60 phút (3 phần)",
      "description": "Đề thi thử chuẩn thời lượng 60 phút bao gồm đủ 3 dạng thức: Trắc nghiệm, Đúng/Sai và Trả lời ngắn.",
      "topicId": null,
      "mode": "mock",
      "durationMinutes": 60,
      "difficulty": "trung_binh",
      "questionIds": [
        1,
        2,
        3,
        6,
        7,
        9,
        10,
        11,
        13,
        14,
        20,
        21,
        4,
        12,
        16,
        17,
        5,
        8,
        15,
        18,
        19
      ],
      "status": "published",
      "attemptCount": 54,
      "createdBy": "Giáo viên A",
      "createdAt": "2026-12-18T08:00:00Z"
    }
  ],
  "attempts": [
    {
      "id": 1,
      "studentId": 1,
      "studentName": "Nguyễn Văn A",
      "examId": 2,
      "examTitle": "Chuyên đề 1: Ứng dụng đạo hàm & Khảo sát hàm số",
      "score": 6.4,
      "maxScore": 10,
      "durationUsedSeconds": 740,
      "correctCount": 3,
      "totalQuestions": 5,
      "answers": {},
      "correctByDang": {
        "tim_cuc_tri": {
          "correct": 2,
          "total": 2,
          "label": "Tìm cực trị hàm số"
        },
        "tiem_can": {
          "correct": 1,
          "total": 2,
          "label": "Tiệm cận & đồ thị phân thức"
        },
        "don_dieu": {
          "correct": 0,
          "total": 1,
          "label": "Tính đơn điệu hàm số"
        }
      },
      "teacherFeedback": "Em nắm chắc phần cực trị, cần xem lại điều kiện đơn điệu trên khoảng chứa điểm gián đoạn.",
      "gradedBy": "Giáo viên A",
      "status": "graded",
      "submittedAt": "2026-11-28T15:20:00Z"
    },
    {
      "id": 2,
      "studentId": 1,
      "studentName": "Nguyễn Văn A",
      "examId": 3,
      "examTitle": "Chuyên đề 2: Nguyên hàm - Tích phân & Diện tích",
      "score": 7.2,
      "maxScore": 10,
      "durationUsedSeconds": 680,
      "correctCount": 3,
      "totalQuestions": 4,
      "answers": {},
      "correctByDang": {
        "tich_phan_co_ban": {
          "correct": 2,
          "total": 3,
          "label": "Tích phân cơ bản"
        },
        "dien_tich_hinh_phang": {
          "correct": 1,
          "total": 1,
          "label": "Diện tích hình phẳng"
        }
      },
      "status": "completed",
      "submittedAt": "2026-12-02T19:40:00Z"
    },
    {
      "id": 3,
      "studentId": 1,
      "studentName": "Nguyễn Văn A",
      "examId": 4,
      "examTitle": "Đề thi thử THPTQG 2025 — Đề số 01 (Tổng hợp 3 phần)",
      "score": 7.8,
      "maxScore": 10,
      "durationUsedSeconds": 2350,
      "correctCount": 15,
      "totalQuestions": 19,
      "answers": {},
      "correctByDang": {
        "tim_cuc_tri": {
          "correct": 3,
          "total": 3,
          "label": "Tìm cực trị hàm số"
        },
        "tich_phan_co_ban": {
          "correct": 3,
          "total": 3,
          "label": "Tích phân cơ bản"
        },
        "vector_oxyz": {
          "correct": 2,
          "total": 2,
          "label": "Vector không gian Oxyz"
        },
        "xac_suat_dieu_kien": {
          "correct": 0,
          "total": 2,
          "label": "Xác suất có điều kiện"
        },
        "bayes": {
          "correct": 0,
          "total": 1,
          "label": "Công thức Bayes & Toàn phần"
        },
        "thong_ke_ghep_nhom": {
          "correct": 2,
          "total": 2,
          "label": "Thống kê mẫu ghép nhóm"
        }
      },
      "status": "completed",
      "submittedAt": "2026-12-07T20:15:00Z"
    },
    {
      "id": 4,
      "studentId": 1,
      "studentName": "Nguyễn Văn A",
      "examId": 5,
      "examTitle": "Đề thi thử THPTQG 2025 — Đề số 02 (Hình học Oxyz & Xác suất)",
      "score": 8.1,
      "maxScore": 10,
      "durationUsedSeconds": 1620,
      "correctCount": 9,
      "totalQuestions": 11,
      "answers": {},
      "correctByDang": {
        "vector_oxyz": {
          "correct": 3,
          "total": 3,
          "label": "Vector không gian Oxyz"
        },
        "the_tich_khoi": {
          "correct": 2,
          "total": 2,
          "label": "Thể tích khối đa diện"
        },
        "khoang_cach_mat_phang": {
          "correct": 0,
          "total": 1,
          "label": "Khoảng cách trong Oxyz"
        },
        "bayes": {
          "correct": 1,
          "total": 1,
          "label": "Công thức Bayes & Toàn phần"
        }
      },
      "teacherFeedback": "Tiến bộ rõ rệt! Cần chú ý bước thay số trị tuyệt đối ở công thức khoảng cách Oxyz.",
      "gradedBy": "Giáo viên B",
      "status": "graded",
      "submittedAt": "2026-12-13T18:50:00Z"
    },
    {
      "id": 5,
      "studentId": 1,
      "studentName": "Nguyễn Văn A",
      "examId": 1,
      "examTitle": "Đề luyện nhanh THPTQG 2025 — Cấu trúc mới (5 câu)",
      "score": 8.8,
      "maxScore": 10,
      "durationUsedSeconds": 480,
      "correctCount": 4,
      "totalQuestions": 5,
      "answers": {},
      "correctByDang": {
        "tim_cuc_tri": {
          "correct": 1,
          "total": 1,
          "label": "Tìm cực trị hàm số"
        },
        "tich_phan_co_ban": {
          "correct": 1,
          "total": 1,
          "label": "Tích phân cơ bản"
        },
        "vector_oxyz": {
          "correct": 1,
          "total": 1,
          "label": "Vector không gian Oxyz"
        },
        "tiem_can": {
          "correct": 1,
          "total": 1,
          "label": "Tiệm cận & đồ thị phân thức"
        },
        "khoang_cach_mat_phang": {
          "correct": 0,
          "total": 1,
          "label": "Khoảng cách trong Oxyz"
        }
      },
      "status": "completed",
      "submittedAt": "2026-12-18T16:10:00Z"
    },
    {
      "id": 6,
      "studentId": 2,
      "studentName": "Trần Thị B",
      "examId": 4,
      "examTitle": "Đề thi thử THPTQG 2025 — Đề số 01 (Tổng hợp 3 phần)",
      "score": 9.4,
      "maxScore": 10,
      "durationUsedSeconds": 2100,
      "correctCount": 18,
      "totalQuestions": 19,
      "answers": {},
      "correctByDang": {
        "tim_cuc_tri": {
          "correct": 3,
          "total": 3,
          "label": "Tìm cực trị hàm số"
        },
        "tich_phan_co_ban": {
          "correct": 3,
          "total": 3,
          "label": "Tích phân cơ bản"
        },
        "bayes": {
          "correct": 1,
          "total": 1,
          "label": "Công thức Bayes & Toàn phần"
        }
      },
      "teacherFeedback": "Bài làm xuất sắc, trình bày logic.",
      "gradedBy": "Giáo viên A",
      "status": "graded",
      "submittedAt": "2026-12-17T20:00:00Z"
    },
    {
      "id": 7,
      "studentId": 3,
      "studentName": "Lê Văn C",
      "examId": 4,
      "examTitle": "Đề thi thử THPTQG 2025 — Đề số 01 (Tổng hợp 3 phần)",
      "score": 8.6,
      "maxScore": 10,
      "durationUsedSeconds": 2420,
      "correctCount": 16,
      "totalQuestions": 19,
      "answers": {},
      "correctByDang": {
        "tim_cuc_tri": {
          "correct": 3,
          "total": 3,
          "label": "Tìm cực trị hàm số"
        },
        "xac_suat_dieu_kien": {
          "correct": 1,
          "total": 2,
          "label": "Xác suất có điều kiện"
        }
      },
      "status": "completed",
      "submittedAt": "2026-12-16T21:10:00Z"
    },
    {
      "id": 8,
      "studentId": 4,
      "studentName": "Phạm Thị D",
      "examId": 4,
      "examTitle": "Đề thi thử THPTQG 2025 — Đề số 01 (Tổng hợp 3 phần)",
      "score": 5.2,
      "maxScore": 10,
      "durationUsedSeconds": 2590,
      "correctCount": 10,
      "totalQuestions": 19,
      "answers": {},
      "correctByDang": {
        "tim_cuc_tri": {
          "correct": 2,
          "total": 3,
          "label": "Tìm cực trị hàm số"
        },
        "khoang_cach_mat_phang": {
          "correct": 0,
          "total": 1,
          "label": "Khoảng cách trong Oxyz"
        },
        "bayes": {
          "correct": 0,
          "total": 1,
          "label": "Công thức Bayes & Toàn phần"
        }
      },
      "status": "completed",
      "submittedAt": "2026-12-15T19:00:00Z"
    },
    {
      "id": 9,
      "studentId": 5,
      "studentName": "Hoàng Văn E",
      "examId": 5,
      "examTitle": "Đề thi thử THPTQG 2025 — Đề số 02 (Hình học Oxyz & Xác suất)",
      "score": 4.8,
      "maxScore": 10,
      "durationUsedSeconds": 1750,
      "correctCount": 5,
      "totalQuestions": 11,
      "answers": {},
      "correctByDang": {
        "vector_oxyz": {
          "correct": 2,
          "total": 3,
          "label": "Vector không gian Oxyz"
        },
        "bayes": {
          "correct": 0,
          "total": 1,
          "label": "Công thức Bayes & Toàn phần"
        }
      },
      "status": "completed",
      "submittedAt": "2026-12-14T20:00:00Z"
    },
    {
      "id": 10,
      "studentId": 6,
      "studentName": "Vũ Thị F",
      "examId": 4,
      "examTitle": "Đề thi thử THPTQG 2025 — Đề số 01 (Tổng hợp 3 phần)",
      "score": 9,
      "maxScore": 10,
      "durationUsedSeconds": 2240,
      "correctCount": 17,
      "totalQuestions": 19,
      "answers": {},
      "correctByDang": {
        "tim_cuc_tri": {
          "correct": 3,
          "total": 3,
          "label": "Tìm cực trị hàm số"
        },
        "tich_phan_co_ban": {
          "correct": 3,
          "total": 3,
          "label": "Tích phân cơ bản"
        }
      },
      "status": "completed",
      "submittedAt": "2026-12-17T19:30:00Z"
    }
  ],
  "formulas": [
    {
      "id": 1,
      "topicId": 1,
      "title": "Đạo hàm hàm phân thức bậc nhất trên bậc nhất",
      "latex": "\\left(\\frac{ax + b}{cx + d}\\right)' = \\frac{ad - bc}{(cx + d)^2}",
      "note": "ad - bc > 0: đồng biến; ad - bc < 0: nghịch biến trên từng khoảng xác định.",
      "tags": [
        "đạo hàm",
        "phân thức"
      ],
      "bookmarked": true,
      "status": "active"
    },
    {
      "id": 2,
      "topicId": 1,
      "title": "Điều kiện hàm bậc 3 có 2 cực trị",
      "latex": "b^2 - 3ac > 0",
      "note": "Áp dụng cho y = ax³ + bx² + cx + d (a ≠ 0).",
      "tags": [
        "cực trị",
        "bậc 3"
      ],
      "bookmarked": true,
      "status": "active"
    },
    {
      "id": 3,
      "topicId": 1,
      "title": "Tiệm cận đứng và ngang của hàm hữu tỉ",
      "latex": "x = -\\frac{d}{c}, \\quad y = \\frac{a}{c}",
      "note": "Điều kiện: c ≠ 0 và ad - bc ≠ 0.",
      "tags": [
        "tiệm cận"
      ],
      "bookmarked": false,
      "status": "active"
    },
    {
      "id": 4,
      "topicId": 2,
      "title": "Công thức Newton–Leibniz",
      "latex": "\\int_a^b f(x)\\,dx = F(b) - F(a)",
      "note": "Trong đó F'(x) = f(x) trên đoạn [a; b].",
      "tags": [
        "tích phân"
      ],
      "bookmarked": true,
      "status": "active"
    },
    {
      "id": 5,
      "topicId": 2,
      "title": "Nguyên hàm từng phần",
      "latex": "\\int u\\,dv = uv - \\int v\\,du",
      "note": "Quy tắc ưu tiên đặt u: Nhất lô, nhì đa, tam lượng, tứ mũ.",
      "tags": [
        "nguyên hàm",
        "từng phần"
      ],
      "bookmarked": false,
      "status": "active"
    },
    {
      "id": 6,
      "topicId": 2,
      "title": "Diện tích hình phẳng",
      "latex": "S = \\int_a^b |f(x) - g(x)|\\,dx",
      "note": "Giải phương trình hoành độ giao điểm f(x) = g(x) để tách dấu.",
      "tags": [
        "ứng dụng",
        "diện tích"
      ],
      "bookmarked": true,
      "status": "active"
    },
    {
      "id": 7,
      "topicId": 2,
      "title": "Thể tích khối tròn xoay quanh Ox",
      "latex": "V = \\pi \\int_a^b [f(x)]^2\\,dx",
      "note": "Lưu ý luôn có hệ số π phía trước tích phân.",
      "tags": [
        "thể tích",
        "tròn xoay"
      ],
      "bookmarked": false,
      "status": "active"
    },
    {
      "id": 8,
      "topicId": 3,
      "title": "Khoảng cách từ điểm M đến mặt phẳng (P)",
      "latex": "d(M, (P)) = \\frac{|Ax_0 + By_0 + Cz_0 + D|}{\\sqrt{A^2 + B^2 + C^2}}",
      "note": "Với (P): Ax + By + Cz + D = 0 và M(x₀; y₀; z₀).",
      "tags": [
        "oxyz",
        "khoảng cách"
      ],
      "bookmarked": true,
      "status": "active"
    },
    {
      "id": 9,
      "topicId": 3,
      "title": "Tích vô hướng và góc giữa hai vector",
      "latex": "\\cos(\\vec{u}, \\vec{v}) = \\frac{\\vec{u} \\cdot \\vec{v}}{|\\vec{u}|\\cdot|\\vec{v}|}",
      "note": "Hai vector vuông góc khi và chỉ khi tích vô hướng bằng 0.",
      "tags": [
        "vector",
        "oxyz"
      ],
      "bookmarked": false,
      "status": "active"
    },
    {
      "id": 10,
      "topicId": 3,
      "title": "Thể tích khối chóp & khối nón",
      "latex": "V_{\\text{chóp}} = \\frac{1}{3} S_{\\text{đáy}} \\cdot h, \\quad V_{\\text{nón}} = \\frac{1}{3}\\pi r^2 h",
      "note": "Ghi nhớ hệ số 1/3 đối với các khối có đỉnh nhọn.",
      "tags": [
        "thể tích",
        "3d"
      ],
      "bookmarked": false,
      "status": "active"
    },
    {
      "id": 11,
      "topicId": 3,
      "title": "Diện tích mặt cầu & thể tích khối cầu",
      "latex": "S_{\\text{cầu}} = 4\\pi R^2, \\quad V_{\\text{cầu}} = \\frac{4}{3}\\pi R^3",
      "note": "R là bán kính mặt cầu.",
      "tags": [
        "mặt cầu",
        "3d"
      ],
      "bookmarked": false,
      "status": "active"
    },
    {
      "id": 12,
      "topicId": 4,
      "title": "Xác suất có điều kiện",
      "latex": "P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}",
      "note": "Yêu cầu P(B) > 0.",
      "tags": [
        "xác suất"
      ],
      "bookmarked": true,
      "status": "active"
    },
    {
      "id": 13,
      "topicId": 4,
      "title": "Công thức Bayes",
      "latex": "P(A \\mid B) = \\frac{P(A)P(B \\mid A)}{P(A)P(B \\mid A) + P(\\overline{A})P(B \\mid \\overline{A})}",
      "note": "Phân biệt kỹ chiều điều kiện A|B và B|A.",
      "tags": [
        "bayes",
        "toàn phần"
      ],
      "bookmarked": false,
      "status": "active"
    },
    {
      "id": 14,
      "topicId": 5,
      "title": "Khoảng tứ phân vị",
      "latex": "\\Delta_Q = Q_3 - Q_1",
      "note": "Dùng đo độ phân tán của 50% dữ liệu ở giữa.",
      "tags": [
        "thống kê"
      ],
      "bookmarked": false,
      "status": "active"
    },
    {
      "id": 15,
      "topicId": 5,
      "title": "Phương sai mẫu số liệu ghép nhóm",
      "latex": "s^2 = \\frac{1}{n}\\sum_{i=1}^{k} m_i(c_i - \\bar{x})^2",
      "note": "Độ lệch chuẩn s = √(s²).",
      "tags": [
        "phương sai",
        "thống kê"
      ],
      "bookmarked": false,
      "status": "active"
    },
    {
      "id": 16,
      "topicId": 6,
      "title": "Công thức đổi cơ số Lôgarit",
      "latex": "\\log_a b = \\frac{\\log_c b}{\\log_c a} = \\frac{1}{\\log_b a}",
      "note": "Điều kiện: a, b, c > 0 và a, c ≠ 1; b ≠ 1 khi nghịch đảo.",
      "tags": [
        "lôgarit"
      ],
      "bookmarked": false,
      "status": "active"
    }
  ],
  "notifications": [
    {
      "id": 1,
      "userId": 1,
      "title": "Giáo viên B đã nhận xét bài làm của bạn",
      "message": "Đề thi thử số 02 (8,1 điểm): Tiến bộ rõ rệt! Cần chú ý dấu trị tuyệt đối ở công thức khoảng cách Oxyz.",
      "type": "grade",
      "read": false,
      "link": "my-progress.html",
      "createdAt": "2026-12-18T17:00:00Z"
    },
    {
      "id": 2,
      "userId": null,
      "title": "Đã xuất bản Đề thi thử THPTQG 2025 — Đề số 01",
      "message": "Đề thi gồm đủ 3 phần: Trắc nghiệm, Đúng/Sai và Trả lời ngắn kèm lời giải chi tiết.",
      "type": "info",
      "read": false,
      "link": "mock-exam.html",
      "createdAt": "2026-12-17T08:00:00Z"
    },
    {
      "id": 3,
      "userId": 1,
      "title": "Chuỗi học tập 14 ngày liên tiếp!",
      "message": "Bạn đã duy trì chuỗi học Toán liên tục 14 ngày. Hãy tiếp tục hoàn thành chuyên đề Xác suất có điều kiện.",
      "type": "success",
      "read": true,
      "link": "my-progress.html",
      "createdAt": "2026-12-16T20:00:00Z"
    },
    {
      "id": 4,
      "userId": 12,
      "targetRole": "admin",
      "title": "Có 1 tài khoản đang chờ phê duyệt",
      "message": "Tài khoản Đặng Văn K (Lớp 12A3) vừa đăng ký và đang chờ quản trị viên duyệt.",
      "type": "warning",
      "read": false,
      "link": "admin-users.html",
      "createdAt": "2026-12-18T14:05:00Z"
    },
    {
      "id": 5,
      "userId": 10,
      "targetRole": "teacher",
      "title": "Học sinh nộp bài cần chấm phản hồi",
      "message": "Phạm Thị D và Hoàng Văn E có điểm dưới 5,5 ở đợt thi thử mới nhất. Nên gửi nhận xét hỗ trợ.",
      "type": "warning",
      "read": false,
      "link": "class-stats.html",
      "createdAt": "2026-12-16T09:00:00Z"
    }
  ],
  "studyPlans": [
    {
      "id": 1,
      "studentId": 1,
      "topicId": 4,
      "dangBai": "xac_suat_dieu_kien",
      "title": "Ôn sơ đồ cây & Xác suất có điều kiện",
      "reason": "Mảng kiến thức còn yếu qua Đề thi thử số 01.",
      "priority": "cao",
      "recommendedExercises": 12,
      "status": "accepted",
      "source": "ai",
      "createdAt": "2026-12-15T09:00:00Z"
    },
    {
      "id": 2,
      "studentId": 1,
      "topicId": 3,
      "dangBai": "khoang_cach_mat_phang",
      "title": "Thực hành 3D khoảng cách điểm tới mặt phẳng Oxyz",
      "reason": "Nhầm dấu ở câu trả lời ngắn Phần III.",
      "priority": "trung_binh",
      "recommendedExercises": 10,
      "status": "accepted",
      "source": "manual",
      "createdAt": "2026-12-16T09:00:00Z"
    }
  ],
  "enrolledTopicIds": {
    "1": [
      1,
      2,
      3,
      4,
      5
    ]
  },
  "completedLessonIds": {
    "1": [
      1,
      2,
      7
    ]
  },
  "newsletterSubscribers": [
    {
      "id": 1,
      "email": "hocsinh.a@mathviz.edu.vn",
      "createdAt": "2026-12-01T10:00:00Z"
    }
  ],
  "siteSettings": {
    "examTitle": "Kỳ thi Tốt nghiệp THPT Quốc Gia 2025",
    "examTargetDate": "2027-06-26",
    "defaultExamDuration": 60,
    "maintenanceMode": false,
    "allowPublicRegistration": true,
    "maintenanceBanner": "Đã cập nhật ngân hàng câu hỏi chuẩn cấu trúc 3 phần mới (Trắc nghiệm, Đúng/Sai, Trả lời ngắn).",
    "showMaintenanceBanner": false,
    "aiEnabled": true,
    "weeklyNewsletterCount": 1248,
    "updatedAt": "2026-12-18T10:00:00Z"
  },
  "activityLogs": [
    {
      "id": 1,
      "actorId": 12,
      "actorName": "Quản trị viên A",
      "actorRole": "admin",
      "action": "UPDATE_SETTINGS",
      "targetType": "siteSettings",
      "targetId": null,
      "detail": "Cập nhật cấu hình kỳ thi mục tiêu 2025 và bật trợ lý AI",
      "createdAt": "2026-12-18T10:00:00Z"
    },
    {
      "id": 2,
      "actorId": 10,
      "actorName": "Giáo viên A",
      "actorRole": "teacher",
      "action": "PUBLISH_EXAM",
      "targetType": "exam",
      "targetId": 7,
      "detail": "Xuất bản Đề thi thử THPTQG 2025 — Đề chuẩn 60 phút (3 phần)",
      "createdAt": "2026-12-18T08:05:00Z"
    },
    {
      "id": 3,
      "actorId": 11,
      "actorName": "Giáo viên B",
      "actorRole": "teacher",
      "action": "GRADE_ATTEMPT",
      "targetType": "attempt",
      "targetId": 4,
      "detail": "Chấm phản hồi bài thi thử số 02 cho học sinh Nguyễn Văn A (8,1 điểm)",
      "createdAt": "2026-12-18T17:00:00Z"
    },
    {
      "id": 4,
      "actorId": 1,
      "actorName": "Nguyễn Văn A",
      "actorRole": "student",
      "action": "SUBMIT_EXAM",
      "targetType": "attempt",
      "targetId": 5,
      "detail": "Hoàn thành Đề luyện nhanh THPTQG 2025 — Cấu trúc mới (8,8 điểm)",
      "createdAt": "2026-12-18T16:10:00Z"
    },
    {
      "id": 5,
      "actorId": null,
      "actorName": "Khách tham quan",
      "actorRole": "guest",
      "action": "REGISTER_LEAD",
      "targetType": "lead",
      "targetId": 1,
      "detail": "Đăng ký quan tâm chuyên đề Ứng dụng đạo hàm & Khảo sát hàm số",
      "createdAt": "2026-12-18T09:30:00Z"
    }
  ],
  "leads": [
    {
      "id": 1,
      "name": "Phạm Minh H",
      "email": "minhh.guest@example.com",
      "phone": "0912345678",
      "topicId": 1,
      "topicTitle": "Ứng dụng đạo hàm & Khảo sát hàm số",
      "grade": "12",
      "note": "Muốn nhận tài liệu và đề luyện chuyên đề Hàm số",
      "createdAt": "2026-12-18T09:30:00Z"
    },
    {
      "id": 2,
      "name": "Nguyễn Thảo N",
      "email": "thaon.guest@example.com",
      "phone": "0987654321",
      "topicId": 3,
      "topicTitle": "Hình học không gian & Tọa độ Oxyz",
      "grade": "12",
      "note": "Cần thêm hướng dẫn trực quan 3D phần khoảng cách Oxyz",
      "createdAt": "2026-12-19T08:15:00Z"
    }
  ]
};
