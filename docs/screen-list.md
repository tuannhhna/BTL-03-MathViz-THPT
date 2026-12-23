# Bảng kiểm kê màn hình (23 tệp `.html` — BTL-03: MathViz THPT)

Tất cả 23 màn hình được xây dựng bằng **HTML5 + CSS3 (`css/tokens.css`, `css/style.css`, `css/responsive.css`) + Vanilla JavaScript (`js/`, `js/modules/`, `js/pages/`)**.

| # | Vai trò | Màn hình | Tệp HTML | JS Controller | CRUD | Phụ trách | Trạng thái bao phủ |
|---|---|---|---|---|---|---|---|
| 1 | Khách | Trang chủ giới thiệu (6 section) | `pages/index.html` (`index.html` gốc chuyển hướng) | `js/pages/home.js` | R / C (Newsletter) | SV1 | **Hoàn thành (`feature/sv1-index`)** — Light/Dark, Lọc Lớp 10/11/12, CTA Đăng ký/Đăng nhập, Hero KaTeX, Mini-Quiz 3 phần, Chart.js, Newsletter Validation/CRUD, Loading/Empty/Error, Responsive |
| 2 | Khách | Danh sách chuyên đề | `topics.html` | `js/pages/topics.js` | R | SV1 | Loading, Empty, Error, Filter |
| 3 | Khách | Thư viện đề mẫu & 3D | `sample-library.html` | `js/pages/sample-library.js` | R | SV1 | Lab 2D/3D tương tác công khai |
| 4 | Học sinh | Học bài tương tác | `lesson-view.html` | `js/pages/lesson-view.js` | R | SV1 | Loading, Empty, Error, 2D/3D, AI-1 |
| 5 | Học sinh | Làm đề luyện | `quiz-taking.html` | `js/pages/exam-pages.js` | R/C | SV1 | Timer, Slide, Grading, Retry Wrong |
| 6 | Học sinh | Thi thử toàn đề | `mock-exam.html` | `js/pages/exam-pages.js` | R/C | SV1 | 3 phần THPTQG 2025, Confetti |
| 7 | Học sinh | Bảng điểm & Tiến độ | `my-progress.html` | `js/pages/my-progress.js` | R | SV1 | Loading, Empty, Error, Chart.js, AI-2 |
| 8 | Học sinh | Bảng công thức | `formula-sheet.html` | `js/pages/formula-sheet.js` | R | SV1 | Search, Bookmark, Copy LaTeX, Flashcard |
| 9 | Giáo viên | Soạn bài giảng | `lesson-editor.html` | `js/pages/lesson-editor.js` | C/R/U/D (Đóng) | SV2 | Validation, KaTeX preview, Confirm |
| 10 | Giáo viên | Ngân hàng câu hỏi | `question-bank.html` | `js/pages/question-bank.js` | C/R/U/D (Lưu trữ) | SV2 | Filter, AI-3, Confirm Archive |
| 11 | Giáo viên | Quản lý đề & chấm | `exam-manager.html` | `js/pages/exam-manager.js` | C/R/U (Hủy) | SV2 | Builder, Grading, Notification |
| 12 | Giáo viên | Thống kê lớp | `class-stats.html` | `js/pages/class-stats.js` | R | SV2 | Histogram, Weak Student Alert, CSV |
| 13 | Quản trị | Quản lý tài khoản | `admin-users.html` | `js/pages/admin-users.js` | C/R/U/D (Vô hiệu) | SV3 | Approve, Reject, Disable, Role |
| 14 | Quản trị | Quản lý chuyên đề | `admin-topics.html` | `js/pages/admin-topics.js` | C/R/U/D (Lưu trữ) | SV3 | Reorder Up/Down, CRUD |
| 15 | Quản trị | Bảng điều khiển Admin | `admin-dashboard.html` | `js/pages/admin-dashboard.js` | R/U | SV3 | KPIs, Chart.js, System Config |
| 16 | Dùng chung | Đăng nhập | `login.html` | `js/pages/shared-pages.js` | R | SV1 | Validation, Blocked Statuses |
| 17 | Dùng chung | Đăng ký | `register.html` | `js/pages/shared-pages.js` | C | SV1 | Teacher → Pending workflow |
| 18 | Dùng chung | Quên mật khẩu | `forgot-password.html` | `js/pages/shared-pages.js` | U | SV1 | 3 bước + OTP mô phỏng (`202503`) |
| 19 | Dùng chung | Hồ sơ cá nhân | `profile.html` | `js/pages/shared-pages.js` | R/U | SV3 | Update Profile |
| 20 | Dùng chung | Cài đặt | `settings.html` | `js/pages/shared-pages.js` | R/U | SV3 | Theme, Motion, KaTeX, API, Reset |
| 21 | Dùng chung | Thông báo | `notifications.html` | `js/pages/shared-pages.js` | R/U/D | SV3 | Unread Filter, Mark Read |
| 22 | Dùng chung | Không có quyền | `403.html` | `js/pages/shared-pages.js` | R | SV3 | RBAC Guard |
| 23 | Dùng chung | Không tìm thấy | `404.html` | `js/pages/shared-pages.js` | R | SV3 | Math Fallback |
