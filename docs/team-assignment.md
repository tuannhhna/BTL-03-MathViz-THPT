# Phân công Nhóm 3 Sinh viên — BTL-03: MathViz THPT (CSE122)

> **Mã công việc:** `COMMON-02`  
> **Học phần:** Phát triển ứng dụng Web cơ bản — CSE122  
> **Đề tài:** BTL-03 — MathViz THPT (Hệ thống hỗ trợ giảng dạy và học tập môn Toán THPT)  
> **Bảng Trello:** https://trello.com/b/LFg9eFTp/btl-03-mathviz-thpt  
> **Hạn chót nộp bài:** `31/12/2026`

---

## 1. Bảng phân công chính & Trách nhiệm chéo (theo Mục 15)

| Thành viên | Vai trò / Phụ trách chính | Danh sách màn hình & Module phụ trách | Trách nhiệm chéo (Mục 15) | Quy ước tên Video OBS |
|---|---|---|---|---|
| **SV1 — Quý Nguyên** | **Khách** (3 màn hình) + **Học sinh** (5 màn hình) | `index.html`, `topics.html`, `sample-library.html`, `lesson-view.html` *(gồm `graph-plotter` / `math-graph.js`, `geometry-3d` / `math-3d.js`)*, `quiz-taking.html`, `mock-exam.html`, `my-progress.html`, `formula-sheet.html` | **Một phần giao diện dùng chung** (`login.html`, `register.html`); **Responsive** toàn dự án (`css/responsive.css`) | `SV1-01-index.mp4` … `SV1-10-register.mp4` |
| **SV2 — Tuấn Anh** | **Giáo viên** (4 màn hình) | `lesson-editor.html`, `question-bank.html`, `exam-manager.html`, `class-stats.html` + `notifications.html` | **JavaScript / Dữ liệu / Mock API** (`db.json`, `js/db-seed.js`, `js/api.js`, validation dùng chung); **Review PR** toàn nhóm trước khi merge `dev` | `SV2-01-lesson-editor.mp4` … `SV2-05-notifications.mp4` |
| **SV3 — Thế Dương** *(Nhóm trưởng)* | **Quản trị viên** (3 màn hình) + **tích hợp bố cục, điều hướng, dashboard** | `admin-users.html`, `admin-topics.html`, `admin-dashboard.html` + `forgot-password.html`, `profile.html`, `settings.html`, `403.html`, `404.html` | **Nhất quán toàn dự án** (`css/tokens.css`, `css/style.css`, `js/main.js`, phân quyền/điều hướng, khả năng tiếp cận); **Đảm bảo chất lượng (QA) & Phát hành** | `SV3-01-admin-users.mp4` … `SV3-08-404.mp4` |

*(Nhóm tự bổ sung MSSV và thông tin liên hệ chính thức trước khi nộp báo cáo cuối kỳ.)*

---

## 2. 3 Trách nhiệm chéo bắt buộc (Mục 15)

Mỗi thành viên **đều phải thực hiện đầy đủ** trên các màn hình mình phụ trách theo lát cắt dọc (`Mockup → HTML → CSS → JS → Dữ liệu → Responsive → Git/PR → Video OBS`), đồng thời có người chủ trì phần nền tảng dùng chung:

1. **Hệ thống thiết kế / Điều hướng / Khả năng tiếp cận**
   - Chủ trì khung chung: **SV3 — Thế Dương (Nhóm trưởng)** (`css/tokens.css`, `css/style.css`, `js/main.js`).
   - Thực hiện bắt buộc trên màn hình cá nhân: cả 3 SV dùng đúng design tokens, HTML ngữ nghĩa, `label`, `alt`, độ tương phản màu và điều hướng bàn phím.
2. **JavaScript / Dữ liệu / Tương tác**
   - Chủ trì tầng chung: **SV2 — Tuấn Anh** (`db.json`, `js/db-seed.js`, `js/api.js`, validation, review PR).
   - Thực hiện bắt buộc trên màn hình cá nhân: cả 3 SV tự viết tương tác JS, kiểm tra hợp lệ biểu mẫu, gọi mock API và tuân thủ xóa mềm (`Hủy` / `Đóng` / `Lưu trữ` / `Vô hiệu hóa`).
3. **Responsive / Tích hợp / Phát hành / Đảm bảo chất lượng**
   - Chủ trì Responsive: **SV1 — Quý Nguyên** (`css/responsive.css`).
   - Chủ trì Tích hợp, QA & Phát hành: **SV3 — Thế Dương (Nhóm trưởng)** (phối hợp **SV1** kiểm thử đa thiết bị & **SV2** kiểm thử dữ liệu/API).

---

## 3. Lộ trình & Deadline từng giai đoạn (21/12/2026 → 31/12/2026)

| Giai đoạn | Thời gian | Việc chung (`COMMON`) | SV1 — Quý Nguyên | SV2 — Tuấn Anh | SV3 — Thế Dương (Nhóm trưởng) |
|---|---|---|---|---|---|
| **Khởi tạo bảng Trello** | `20/12` *(Xong)* | `COMMON-03` | — | — | Dựng board 5 cột & nạp thẻ |
| **GĐ 1A: Phạm vi, Repo, Sitemap** | `21/12 (23:59)` | `COMMON-01`, `COMMON-02`, `COMMON-04`, `COMMON-05` | Lead Sitemap & User Flow | Lead khởi tạo Repo & nhánh | Lead Proposal, Screen list & Phân công |
| **GĐ 1A: Thiết kế Figma & Schema** | `22/12 (23:59)` | `COMMON-06`, `COMMON-07` | `SV1-01` (Mockup 10 màn) | `SV2-01` (Mockup 5 màn) | `SV3-01` (Mockup 8 màn) |
| **GĐ 1B: Khóa nền tảng chung** | `23/12 (23:59)` | — | `SV1-02` (`index.html`) | `SV2-02` (`db.json`), `SV2-03` (`api.js` & validation) | `SV3-02` (`style.css`), `SV3-03` (`main.js` & Guard) |
| **GĐ 2: Màn hình cốt lõi đợt 1** | `24/12 (23:59)` | — | `SV1-03` (`topics`), `SV1-04` (`sample-library`), `SV1-12` (`login`, `register`) | `SV2-04` (`lesson-editor`) | `SV3-04` (`admin-users`) |
| **GĐ 2: Màn hình cốt lõi đợt 2** | `25/12 (23:59)` | — | `SV1-05` (`lesson-view` lõi), `SV1-11` (`formula-sheet`) | `SV2-05` (`question-bank` + Mục 11) | `SV3-05` (`admin-topics` + tab công thức) |
| **GĐ 2–3: Đồ thị động & Quản lý đề** | `26/12 (23:59)` | — | `SV1-06` (`graph-plotter` / đồ thị động) | `SV2-06` (`exam-manager`) | `SV3-06` (`admin-dashboard`), `SV3-07` (`forgot-password`, `profile`) |
| **GĐ 3: Hình 3D, Thi & Thống kê** | `27/12 (23:59)` | — | `SV1-07` (`geometry-3d`), `SV1-08` (`quiz-taking`) | `SV2-07` (`class-stats`), `SV2-08` (`notifications`) | `SV3-08` (`settings`, `403`, `404`) |
| **GĐ 3: Hoàn tất màn & Review PR** | `28/12 (23:59)` | — | `SV1-09` (`mock-exam`), `SV1-10` (`my-progress`), `SV1-13` (`responsive.css`) | `SV2-09` (Review PR chốt merge `dev`) | Hỗ trợ ghép nhánh & sửa lỗi UI |
| **GĐ 4A: Đóng băng code, E2E & QA** | `29/12 (23:59)` | `COMMON-08`, `COMMON-09` | Phối hợp QA đa thiết bị *(+ `OPT-AI-01/02` nếu dư giờ)* | Phối hợp QA API/CRUD *(+ `OPT-AI-02/03` nếu dư giờ)* | `SV3-09` (Nhất quán UI/A11y & chuẩn bị phát hành) |
| **GĐ 4B: Quay Video OBS & AI Report** | `30/12 (23:59)` | — | `SV1-14` (Video OBS), `SV1-15` (AI Report) | `SV2-10` (Video OBS), `SV2-11` (AI Report) | `SV3-10` (Video OBS), `SV3-11` (AI Report) |
| **GĐ 4C: Chốt nộp bài (Hạn cuối)** | `31/12` | `COMMON-10` (`12:00`), `COMMON-11` (`15:00`), `COMMON-12` (`22:00`) | Duyệt chéo OBS & diễn tập sửa nóng | Tổng hợp AI report & diễn tập sửa nóng | Chốt `README.md`, merge `main` & phát hành |

---

## 4. Quy ước làm việc nhóm

### 4.1. Quy trình Git & GitHub
- **Nhánh chính:** `main` (bản phát hành ổn định), `dev` (nhánh tích hợp), nhánh tính năng theo từng task (`feature/...`, `style/...`, `fix/...`, `refactor/...`, `docs/...`).
- **Luồng làm việc:** Nhận task trên Trello → tạo nhánh riêng → code → commit → push → tạo Pull Request vào `dev` → **SV2 — Tuấn Anh** review → merge `dev` → kiểm thử tích hợp → merge `main`.
- **Quy tắc commit (Conventional Commit):** dùng tiền tố `feat:`, `fix:`, `style:`, `refactor:`, `docs:` (cho phép viết mô tả bằng tiếng Việt rõ nghĩa). Không dùng `update`, `done`, `final`, `fix code`.

### 4.2. Quy trình Trello & Cập nhật tiến độ
- Board chuẩn 5 cột: `TỒN ĐỌNG` → `CẦN LÀM` → `ĐANG LÀM` → `CHỜ DUYỆT` → `HOÀN THÀNH`.
- Mỗi thẻ hoàn thành phải đính kèm đủ: **nhánh Git**, **link PR/Commit**, **link Video OBS** (với thẻ màn hình) và hoàn tất checklist DoD 11 mục.
- **Lịch đồng bộ nhanh:** rà soát tiến độ 15 phút mỗi tối lúc `21:00` (qua Zalo/Discord/Google Meet) để xử lý kịp thời các blocker trước deadline `23:59` từng ngày.

### 4.3. Chuẩn minh chứng Video OBS & Bảo vệ
- **Nguyên tắc:** `1 màn hình đã duyệt trong bảng kiểm kê = 1 video OBS giảng giải`.
- Mỗi video bắt buộc có đủ 7 nội dung: (1) khuôn mặt + giọng giải thích; (2) mở mockup Figma/Canva; (3) mở đúng tệp HTML/CSS/JS; (4) giải thích bố cục & logic nghiệp vụ; (5) thực hiện 1 thay đổi nhỏ tại chỗ (live-edit) rồi chạy lại; (6) commit Git nêu rõ task/nhánh/commit; (7) làm lại được 1 thao tác theo yêu cầu.
- Mỗi sinh viên đều chủ động chuẩn bị trước **bài tập sửa nóng 5–10 phút** (thêm filter, đổi table ↔ card, thêm field + validation, xử lý trạng thái API rỗng/lỗi).
