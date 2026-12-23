# MathViz THPT — Hệ thống hỗ trợ giảng dạy và học tập môn Toán THPT (BTL-03 · CSE122)

Ứng dụng web luyện thi và trực quan hóa Toán THPT Quốc Gia theo cấu trúc đề thi mới 2025, xây dựng hoàn toàn bằng **HTML5, CSS3 và Vanilla JavaScript thuần** (không cần cài đặt Node/npm để chạy giao diện), định hướng thẩm mỹ **Modern Academic Tech** (Light Mode mặc định `#F8FAFC` + Dark Mode `#0B0F19`, công thức **KaTeX**, đồ thị hàm số & bảng biến thiên động 2D, mô hình hình học không gian **3D Three.js / Oxyz**, chuyển động mượt **GSAP**).

## 1. Liên kết Thiết kế & Tiến độ triển khai
- **Figma Mockups (SV1-01 — 100% Vector/Text, Sáng & Tối):** https://www.figma.com/design/XuiD998YWtC1abaQIGQAG7/MathViz-THPT?node-id=2-4
- **Trang chủ giới thiệu (`pages/index.html` — nhánh `feature/sv1-index`):** Đã hoàn thành 6 section chuẩn (Hero Oxy Spotlight + Câu hỏi xem trước KaTeX + CTA Đăng ký/Đăng nhập, Bento chuyên đề + bộ lọc khóa Lớp 10/11/12, Mini-Quiz 5 câu chuẩn 2025, Biểu đồ Chart.js + Chuỗi 14 ngày, Bảng xếp hạng tuần, Footer kèm form đăng ký nhận đề hàng tuần có Validation & CRUD).
- **Video OBS minh họa:** `[Cập nhật sau khi quay — tên file: SV1-01-index.mp4]`

## 2. Công nghệ sử dụng
- **Nền tảng cốt lõi:** HTML5 ngữ nghĩa, CSS3 thuần (Design Tokens, Bento Grid, Glassmorphism, responsive `1024px / 768px / 480px`), Vanilla JavaScript (`window.MathViz` với `<script defer>` mở được cả qua `http://localhost` lẫn nhấp đúp `file://`).
- **Thư viện nạp qua CDN:** KaTeX `0.16.11`, Lucide Icons `0.460.0`, Chart.js `4.4.4`, Three.js `0.147.0`, GSAP `3.12.5`, `canvas-confetti` `1.9.3`.
- **Dữ liệu Mock API (Chế độ kép):** `db.json` + `js/db-seed.js` (`localStorage` mặc định chạy ngay lập tức); hỗ trợ chuyển sang HTTP `json-server` tại cổng `3001`.

## 3. Hướng dẫn chạy dự án
### Cách 1: Mở trực tiếp (không cần cài đặt)
Nhấp đúp tệp `index.html` ở thư mục gốc (tự chuyển hướng vào `pages/index.html`) hoặc mở trực tiếp `pages/index.html` bằng trình duyệt.

### Cách 2: Chạy bằng VS Code Live Server (khuyên dùng)
1. Mở thư mục dự án trong VS Code.
2. Nhấn chuột phải vào `index.html` → chọn **Open with Live Server**.

### Cách 3: (Tùy chọn) Chạy kèm JSON Server ở cổng 3001
```bash
npx json-server --watch db.json --port 3001
```
Sau đó mở **QA State Drawer** (icon thanh trượt góc dưới bên phải) → đổi nguồn dữ liệu sang `JSON Server (:3001)`.

## 4. Cấu trúc thư mục hiện tại
- `index.html` (gốc): Chuyển hướng vào `pages/index.html`.
- `pages/index.html`: Trang chủ giới thiệu vai trò Khách (6 section, bộ lọc Lớp 10/11/12, CTA Đăng ký/Đăng nhập).
- `css/`: `tokens.css`, `style.css`, `responsive.css`.
- `js/`: `db-seed.js`, `api.js`, `auth.js`, `main.js`.
- `js/modules/`: `exam-engine.js` (chấm 3 phần THPTQG 2025).
- `js/pages/`: `home.js` (Hero preview, bộ lọc 10/11/12, Mini-Quiz, Chart.js, Leaderboard, QA Loading/Empty/Error).
- `db.json`: Dữ liệu mẫu dùng chung cho toàn nhóm.
- `docs/`: `screen-list.md`, `ai-usage-report.md`, `project-proposal.md`, `team-assignment.md`.
- `design/`: `figma-link.txt`, `mockups/`.

## 5. Tài khoản kiểm thử (100% tên tượng trưng)
Hệ thống **không** có nút chuyển nhanh vai trò — đổi vai trò thực hiện chuẩn qua Đăng xuất → Đăng nhập (`login.html`):

| Vai trò | Họ tên tượng trưng | Email | Mật khẩu | Trạng thái |
|---|---|---|---|---|
| Học sinh | Nguyễn Văn A | `hocsinh.a@mathviz.edu.vn` | `123456` | Hoạt động |
| Giáo viên | Giáo viên A | `giaovien.a@mathviz.edu.vn` | `123456` | Hoạt động |
| Quản trị viên | Quản trị viên A | `admin@mathviz.edu.vn` | `123456` | Hoạt động |
| Học sinh | Đặng Văn K | `hocsinh.k@mathviz.edu.vn` | `123456` | Chờ duyệt (bị chặn login) |
| Học sinh | Bùi Thị L | `hocsinh.l@mathviz.edu.vn` | `123456` | Vô hiệu hóa (bị chặn login) |
| Giáo viên | Ngô Văn M | `hocsinh.m@mathviz.edu.vn` | `123456` | Bị từ chối (bị chặn login) |

## 6. Công cụ kiểm thử trạng thái QA
Nhấn icon thanh trượt ở góc dưới bên phải để chuyển đổi các trạng thái mô phỏng **Bình thường / Đang tải (Loading Skeleton) / Rỗng (Empty State) / Lỗi (Error State + Thử lại)**, đổi nguồn API (`LocalStorage` / `JSON Server`) hoặc đặt lại dữ liệu mẫu `db.json` phục vụ quay video OBS (`SV1-01-index.mp4`).
