# MathViz THPT — Hệ thống hỗ trợ giảng dạy và học tập môn Toán THPT (BTL-03 · CSE122)

Ứng dụng web luyện thi và trực quan hóa Toán THPT Quốc Gia theo cấu trúc đề thi mới 2025, xây dựng hoàn toàn bằng **HTML5, CSS3 và Vanilla JavaScript thuần** (không cần bước build hay framework), định hướng thẩm mỹ **Modern Academic Tech** (Light Mode mặc định `#F8FAFC` + Dark Mode `#0B0F19`, công thức **KaTeX**, đồ thị hàm số & bảng biến thiên động **2D SVG**, mô hình hình học không gian **3D Three.js / Oxyz** có nét khuất, chuyển động mượt **GSAP**).

---

## 1. Công nghệ sử dụng
- **Nền tảng cốt lõi:** HTML5 ngữ nghĩa, CSS3 thuần (`css/tokens.css`, `css/style.css`, `css/responsive.css` với 3 mốc `<768px`, `768–1024px`, `>1024px` + `@media print`), Vanilla JavaScript (`window.MathViz` với classic `<script defer>` để mở được cả qua `http://localhost` lẫn nhấp đúp `file://`).
- **Thư viện nạp qua CDN:** KaTeX `0.16.11`, Lucide Icons `0.460.0`, Chart.js `4.4.4`, Three.js `0.147.0`, GSAP `3.12.5`, `canvas-confetti` `1.9.3`.
- **Dữ liệu Mock API (Chế độ kép):** `db.json` + `js/db-seed.js` (`localStorage` mặc định chạy ngay lập tức); hỗ trợ chuyển sang HTTP `json-server` tại cổng `3001` và tự đồng bộ ngược về `localStorage`.

---

## 2. Hướng dẫn chạy dự án

### Cách 1: Mở trực tuyến trên GitHub Pages
Truy cập trực tiếp: https://tuannhhna.github.io/BTL-03-MathViz-THPT/pages/index.html

### Cách 2: Mở trực tiếp `file://` (không cần cài đặt)
Nhấp đúp vào tệp `pages/index.html` (hoặc `index.html` ở thư mục gốc máy cục bộ để tự chuyển hướng) bằng trình duyệt (Chrome / Edge / Firefox). Dữ liệu được nạp tự động từ `js/db-seed.js` (`window.MathVizSeed`) vào `localStorage`.

### Cách 3: Chạy bằng VS Code Live Server (khuyên dùng khi phát triển)
1. Mở thư mục dự án trong VS Code.
2. Nhấn chuột phải vào `pages/index.html` → chọn **Open with Live Server** (hoặc chạy `npx http-server -p 5500`).

### Cách 4: Chạy kèm JSON Server ở cổng `3001`
```bash
npx json-server --watch db.json --port 3001
```
Sau đó mở **Cài đặt** (`pages/settings.html`) hoặc **QA State Drawer** (nút thanh trượt ở góc dưới bên phải) → chọn nguồn dữ liệu `JSON Server (:3001)`. Nếu server `:3001` chưa bật, hệ thống tự động fallback mượt về `localStorage`.

---

## 3. Cấu trúc thư mục chuẩn

| Thư mục / Tệp | Vai trò & nội dung |
|---|---|
| `pages/*.html` (23 tệp) | Toàn bộ 23 màn hình (Khách: `index`, `topics`, `sample-library`; Học sinh: `lesson-view`, `quiz-taking`, `mock-exam`, `my-progress`, `formula-sheet`; Giáo viên: `lesson-editor`, `question-bank`, `exam-manager`, `class-stats`; Quản trị: `admin-users`, `admin-topics`, `admin-dashboard`; Dùng chung: `login`, `register`, `forgot-password`, `profile`, `settings`, `notifications`, `403`, `404`). |
| `css/` | `tokens.css`, `style.css`, `responsive.css` — Design Tokens Light/Dark, component styles, sidebar cố định trên desktop, `@media print`, responsive 3 mốc (`<768px`, `768–1024px`, `>1024px`). |
| `js/` | `db-seed.js`, `api.js`, `auth.js`, `main.js` — dữ liệu seed đồng bộ `db.json`, Mock API chế độ kép, phân quyền RBAC 4 vai trò, bố cục kép (`Public` + `Workspace Sidebar`), đồng bộ màu/ảnh avatar trên header & sidebar, QA Drawer & KaTeX helpers. |
| `js/modules/` | 4 module dùng chung: `math-graph.js` (đồ thị 2D + BBT), `math-3d.js` (Lab 3D Three.js có nét khuất & mặt cắt rõ nét), `exam-engine.js` (chấm thi 2025, kiểm tra đủ câu gồm cả 4 ý Đúng/Sai, `correctByDang` dưới bản đồ câu hỏi), `ai-engine.js` (`OPT-AI-01/02/03`). |
| `js/pages/` | 15 tệp JS controller cho toàn bộ 23 màn hình (`home.js`, `topics.js`, `sample-library.js`, `lesson-view.js`, `exam-pages.js`, `my-progress.js`, `formula-sheet.js`, `lesson-editor.js`, `question-bank.js`, `exam-manager.js`, `class-stats.js`, `admin-users.js`, `admin-topics.js`, `admin-dashboard.js`, `shared-pages.js`). |
| `assets/` | Thư mục lưu tài nguyên tĩnh bổ sung (hình ảnh, biểu tượng). |
| `db.json` | Dữ liệu mẫu gốc cho Mock API. |
| `design/` | Liên kết Figma của 3 thành viên (`figma-link.txt`) và mockup HTML SV3. |
| `docs/` | 6 tài liệu dự án: đề xuất, kiểm kê màn hình, phân công, báo cáo AI, quy trình Git/Trello & hướng dẫn OBS/Bảo vệ. |

---

## 4. 4 Điểm nhấn truyền đạt kiến thức (Mục 11)

| # | Điểm nhấn | Tệp triển khai chính | Chức năng nổi bật |
|---|---|---|---|
| 1 | **Đồ thị hàm số động 2D & Bảng biến thiên** | `js/modules/math-graph.js` | 7 họ hàm (Bậc 2, Bậc 3, Trùng phương, Phân thức hữu tỉ, Lượng giác, Mũ, Lôgarit); kéo slider mượt không mất focus; xử lý biên (`a=0`, `c=0&&d=0`, `ad-bc=0`, miền $\log$); tiếp tuyến & tích phân Simpson. |
| 2 | **Hình học không gian 3D & hệ trục `Oxyz`** | `js/modules/math-3d.js` | Tái sử dụng 1 `WebGLRenderer`, vẽ **nét khuất đứt đoạn** (`LineDashedMaterial` + `GreaterDepth`) cho khối chóp/lăng trụ, mặt cắt ngang, xoay + zoom 2 ngón, tính tọa độ & khoảng cách `Oxyz` thực tế kèm công thức KaTeX $V, S_{xq}, S_{tp}$. |
| 3 | **Phòng thi thử chuẩn THPTQG 2025** | `js/modules/exam-engine.js`, `mock-exam.html`, `quiz-taking.html` | Đủ 3 phần (`trac_nghiem`, `dung_sai` `0,1/0,25/0,5/1,0`, `tra_loi_ngan`), đồng hồ đếm ngược, bản đồ câu hỏi, bảng phân tích **`correctByDang`**, lời giải KaTeX + mẹo giải nhanh + bẫy thường gặp & **Làm lại câu sai**. |
| 4 | **Sổ tay công thức KaTeX + Flashcard & In** | `formula-sheet.html`, `js/pages/formula-sheet.js`, `css/style.css` | Lọc theo khối lớp `10/11/12`, chuyên đề & từ khóa; Bookmark đồng bộ API; sao chép mã LaTeX; thẻ lật **Flashcard**; nút **In nhanh (`@media print`)**. |

---

## 5. Tài khoản kiểm thử (100% tên tượng trưng — đủ 4 vai trò + 3 trạng thái chặn)

Hệ thống **không** đặt nút chuyển nhanh vai trò trên giao diện chính — việc chuyển vai trò thực hiện chuẩn qua Đăng xuất → Đăng nhập (`login.html`):

| Vai trò | Họ tên tượng trưng | Email | Mật khẩu | Trạng thái & Hành vi |
|---|---|---|---|---|
| **Khách** | Khách tham quan *(không cần đăng nhập)* | `—` | `—` | Truy cập `pages/index.html`, `pages/topics.html`, `pages/sample-library.html`; thử Mini-Quiz & Lab 2D/3D |
| **Học sinh** | Nguyễn Văn A | `hocsinh.a@mathviz.edu.vn` | `123456` | Hoạt động → vào `my-progress.html` |
| **Giáo viên** | Giáo viên A | `giaovien.a@mathviz.edu.vn` | `123456` | Hoạt động → vào `class-stats.html` |
| **Quản trị viên** | Quản trị viên A | `admin@mathviz.edu.vn` | `123456` | Hoạt động → vào `admin-dashboard.html` |
| Học sinh (Chặn) | Đặng Văn K | `hocsinh.k@mathviz.edu.vn` | `123456` | `pending` (Chờ duyệt — bị chặn đăng nhập) |
| Học sinh (Chặn) | Bùi Thị L | `hocsinh.l@mathviz.edu.vn` | `123456` | `disabled` (Vô hiệu hóa — bị chặn đăng nhập) |
| Giáo viên (Chặn) | Ngô Văn M | `hocsinh.m@mathviz.edu.vn` | `123456` | `rejected` (Bị từ chối — bị chặn đăng nhập) |

---

## 6. Liên kết nhanh tài liệu, Figma, Trello & Video OBS

- **Đề xuất dự án (Mục 23):** [`docs/project-proposal.md`](docs/project-proposal.md)
- **Bảng kiểm kê 23 màn hình:** [`docs/screen-list.md`](docs/screen-list.md)
- **Phân công nhóm & 51 thẻ Trello:** [`docs/team-assignment.md`](docs/team-assignment.md)
- **Báo cáo & Khai báo AI (SV1/SV2/SV3):** [`docs/ai-usage-report.md`](docs/ai-usage-report.md)
- **Quy trình Git, Conventional Commit & Trello:** [`docs/git-trello-workflow.md`](docs/git-trello-workflow.md)
- **Kịch bản quay OBS 7 bước & 10 bài Bảo vệ:** [`docs/obs-defense-guide.md`](docs/obs-defense-guide.md)
- **Design System, Sitemap, User Flow & Figma:** [`design/figma-link.txt`](design/figma-link.txt)
- **Board HTML Mockup SV3:** [`design/mockups/sv3/sv3-mockup/index.html`](design/mockups/sv3/sv3-mockup/index.html)
- **Kho mã nguồn GitHub:** https://github.com/tuannhhna/BTL-03-MathViz-THPT
- **Trang web trực tuyến (GitHub Pages):** https://tuannhhna.github.io/BTL-03-MathViz-THPT/pages/index.html
- **Bảng Trello `BTL-03 — MathViz THPT`:** https://trello.com/b/LFg9eFTp/btl-03-mathviz-thpt
- **Danh sách Pull Requests:** `[PLACEHOLDER_PR_LINKS]`
- **Thư mục Video OBS 23 màn hình:** `[PLACEHOLDER_OBS_VIDEO_LINKS]`
