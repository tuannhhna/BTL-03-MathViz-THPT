# Phân công Nhóm 3 Sinh viên — BTL-03: MathViz THPT (CSE122)

## 1. Bảng phân công chính & Trách nhiệm chéo (theo Mục 15)

| Thành viên | Vai trò / Phụ trách chính | Danh sách màn hình & Module phụ trách | Trách nhiệm chéo (Mục 15) | Quy ước tên Video OBS |
|---|---|---|---|---|
| **SV1 — Quý Nguyên** | **Khách** (3 màn hình) + **Học sinh** (5 màn hình) | `index.html`, `topics.html`, `sample-library.html`, `lesson-view.html` *(gồm `graph-plotter` / `math-graph.js`, `geometry-3d` / `math-3d.js`)*, `quiz-taking.html`, `mock-exam.html`, `my-progress.html`, `formula-sheet.html` | **Một phần giao diện dùng chung** (`login.html`, `register.html`); **Responsive** toàn dự án (`css/responsive.css`) | `SV1-01-index.mp4` … `SV1-10-register.mp4` |
| **SV2 — Tuấn Anh** | **Giáo viên** (4 màn hình) | `lesson-editor.html`, `question-bank.html`, `exam-manager.html`, `class-stats.html` + `notifications.html` | **JavaScript / Dữ liệu / Mock API** (`db.json`, `js/db-seed.js`, `js/api.js`, validation dùng chung); **Review PR** toàn nhóm trước khi merge `dev` | `SV2-01-lesson-editor.mp4` … `SV2-05-notifications.mp4` |
| **SV3 — Thế Dương** *(Nhóm trưởng)* | **Quản trị viên** (3 màn hình) + **tích hợp bố cục, điều hướng, dashboard** | `admin-users.html`, `admin-topics.html`, `admin-dashboard.html` + `forgot-password.html`, `profile.html`, `settings.html`, `403.html`, `404.html` | **Nhất quán toàn dự án** (`css/tokens.css`, `css/style.css`, `js/main.js`, phân quyền/điều hướng, khả năng tiếp cận); **Đảm bảo chất lượng (QA) & Phát hành** | `SV3-01-admin-users.mp4` … `SV3-08-404.mp4` |

---

## 2. 3 Trách nhiệm chéo bắt buộc (Mục 15)

Mỗi thành viên **đều phải thực hiện đầy đủ** trên các màn hình mình phụ trách theo lát cắt dọc (`Mockup → HTML → CSS → JS → Dữ liệu → Responsive → Git/PR → Video OBS`), đồng thời có người chủ trì phần nền tảng dùng chung:

1. **Hệ thống thiết kế / Điều hướng / Khả năng tiếp cận**
   - **SV3 — Thế Dương (Nhóm trưởng)** (`css/tokens.css`, `css/style.css`, `js/main.js`).
   - Thực hiện bắt buộc trên màn hình cá nhân: cả 3 SV dùng đúng design tokens, HTML ngữ nghĩa, `label`, `alt`, độ tương phản màu và điều hướng bàn phím.
2. **JavaScript / Dữ liệu / Tương tác**
   - **SV2 — Tuấn Anh** (`db.json`, `js/db-seed.js`, `js/api.js`, validation, review PR).
   - Thực hiện bắt buộc trên màn hình cá nhân: cả 3 SV tự viết tương tác JS, kiểm tra hợp lệ biểu mẫu, gọi mock API và tuân thủ xóa mềm (`Hủy` / `Đóng` / `Lưu trữ` / `Vô hiệu hóa`).
3. **Responsive / Tích hợp / Phát hành / Đảm bảo chất lượng**
   - **SV1 — Quý Nguyên** (`css/responsive.css`).
   - Tích hợp, QA & Phát hành: **SV3 — Thế Dương (Nhóm trưởng)** (phối hợp **SV1** kiểm thử đa thiết bị & **SV2** kiểm thử dữ liệu/API).

---
