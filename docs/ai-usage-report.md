# Khai báo sử dụng công cụ AI (AI Usage Disclosure — BTL-03)

## 1. Công cụ hỗ trợ
- Trợ lý lập trình AI hỗ trợ thiết kế mockup Figma (`SV1-01`), chuẩn hóa mã nguồn **HTML5 / CSS3 / Vanilla JavaScript thuần** cho trang chủ `pages/index.html` (`feature/sv1-index`), đồng bộ dữ liệu mẫu `db.json` & `js/db-seed.js`, và kiểm thử tự động trên trình duyệt headless Chrome (CDP).

## 2. Phân biệt tính năng thật vs mô phỏng (Mock)
- **Thật trên Frontend (`pages/index.html` & nền tảng dùng chung):**
  - Render công thức toán học **KaTeX** trong câu hỏi xem trước và lời giải Mini-Quiz.
  - Mini-Quiz 5 câu chấm điểm trực tiếp theo cấu trúc 3 phần THPTQG 2025 (Trắc nghiệm 4 lựa chọn, Đúng/Sai bậc `0,1 / 0,25 / 0,5 / 1,0`, Trả lời ngắn `±0,01`), có hiệu ứng Confetti khi đạt `≥ 8,0đ`.
  - Lọc động **Khóa luyện thi Lớp 10 / 11 / 12** ngay trên Bento Grid.
  - Biểu đồ xu hướng điểm số **Chart.js** tự cập nhật màu trục/lưới theo Light/Dark Mode.
  - Form đăng ký nhận đề thi hàng tuần có kiểm tra hợp lệ (Validation + `aria-invalid` + `aria-live`), trạng thái vô hiệu hóa khi đang gửi, và lưu trữ CRUD vào `localStorage`.
  - Hỗ trợ đầy đủ trạng thái QA: **Loading Skeleton**, **Empty State**, **Error State + Thử lại**.
- **Mô phỏng (Mock / Offline Engine):**
  - Cơ sở dữ liệu qua `db.json` + `js/db-seed.js` (`localStorage`) kèm tùy chọn chuyển sang `json-server` tại `http://localhost:3001`.
  - Xác thực đăng nhập và phân quyền RBAC phía client với tài khoản tượng trưng.

## 3. Tự kiểm chứng của SV1 (`feature/sv1-index`)
- Kiểm tra 0 lỗi Console / 0 Uncaught Exception khi mở `pages/index.html` trên Chrome.
- Kiểm thử tự động qua Chrome CDP: Hero Preview Card, lọc khóa Lớp 10/11/12, Newsletter Validation (email sai & email hợp lệ tăng `weeklyNewsletterCount`), 3 trạng thái QA (`loading`, `empty`, `error` + nút Thử lại), và kiểm tra trực quan ở 4 khung hình: Desktop Light (`1440×900`), Desktop Dark (`1440×900`), Tablet (`768×1024`), Mobile (`375×812`).
