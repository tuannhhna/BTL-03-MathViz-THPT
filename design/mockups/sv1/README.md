# [SV1-01] Mockup 10 màn hình SV1 — Giao diện Sáng & Tối (Đồng bộ mã nguồn thực tế)

| Thuộc tính | Chi tiết |
|---|---|
| **Mã task** | `SV1-01` |
| **Nhánh Git** | `docs/sv1-mockups` |
| **Link Figma (bổ sung chung)** | https://www.figma.com/design/XuiD998YWtC1abaQIGQAG7/MathViz-THPT?node-id=0-1&p=f |
| **Link Figma SV1 tham khảo cũ** | https://www.figma.com/design/k8DN0PKGgMvMUXRTUoMlVu |
| **Board HTML tương tác** | [`index.html`](./index.html) |
| **Tệp liên kết Figma** | [`figma-design.txt`](./figma-design.txt) |
| **Vector Figma — Bản Sáng** | [`sv1-mockups-light.svg`](./sv1-mockups-light.svg) |
| **Vector Figma — Bản Tối** | [`sv1-mockups-dark.svg`](./sv1-mockups-dark.svg) |

## 1. Danh mục 5 tệp bàn giao trong `design/mockups/sv1/`
1. **`index.html`** — Board xem trước tương tác (standalone + liên kết `css/tokens.css`), có 5 tab cho mỗi màn hình: `Wireframe Low-Fi`, `Desktop Sáng (1440px)`, `Desktop Tối (1440px)`, `Mobile Sáng & Tối (375px)`, `Trạng thái UI (Loading / Empty / Error)`.
2. **`sv1-mockups-light.svg`** — Bản vẽ vector thuần chuẩn Light Mode (`#F8FAFC / #FFFFFF / #0F172A / #4F46E5`) gồm đủ 10 màn hình (Desktop + Mobile + UI States).
3. **`sv1-mockups-dark.svg`** — Bản vẽ vector thuần chuẩn Dark Mode (`#0B0F19 / #111827 / #F8FAFC / #6366F1`) gồm đủ 10 màn hình (Desktop + Mobile + UI States).
4. **`figma-design.txt`** — Tổng hợp link Figma chính, danh sách tệp SVG và kiểm kê 10 màn hình SV1.
5. **`README.md`** — Tài liệu hướng dẫn, bảng token và bảng kiểm kê chi tiết.

## 2. Cách bổ sung nhanh 2 bản Sáng & Tối vào Figma `MathViz-THPT`
1. Mở [file Figma MathViz-THPT](https://www.figma.com/design/XuiD998YWtC1abaQIGQAG7/MathViz-THPT?node-id=0-1&p=f).
2. Kéo thả 2 tệp **`sv1-mockups-light.svg`** và **`sv1-mockups-dark.svg`** trực tiếp vào vùng trống trên canvas.
3. Figma sẽ tự động tách toàn bộ frame, card, nút, đồ thị và chữ thành layer vector chỉnh sửa được 100%.

> **Ghi chú:** Tài khoản Figma Starter giới hạn 3 trang/file và hiện đã hết hạn mức gọi MCP, nên 2 bản vector SVG được xuất sạch để bổ sung ngay vào file Figma sẵn có mà không mất cấu trúc layer.

## 3. Design System Tokens (đồng bộ `css/tokens.css`)
| Token | Light Mode (Mặc định) | Dark Mode (`html.dark`) | Công dụng |
|---|---|---|---|
| `--bg` | `#F8FAFC` | `#0B0F19` | Nền trang chính |
| `--surface` | `#FFFFFF` | `#111827` | Nền card / sidebar / modal |
| `--surface-muted` | `#F1F5F9` | `#1E293B` | Nền phụ / skeleton / đồ thị |
| `--border` | `#E2E8F0` | `rgba(148,163,184,0.20)` | Đường viền mảnh |
| `--text` | `#0F172A` | `#F8FAFC` | Chữ chính |
| `--text-muted` | `#475569` | `#94A3B8` | Nhãn phụ / metadata |
| `--primary` | `#4F46E5` | `#6366F1` | Nhấn chính (Indigo) |
| `--secondary` | `#7C3AED` | `#8B5CF6` | Nhấn phụ (Violet) |
| `--success` | `#10B981` | `#10B981` | Đúng / Hoạt động (Emerald) |
| `--warning` | `#F59E0B` | `#F59E0B` | Chờ duyệt / Cảnh báo (Amber) |
| `--danger` | `#EF4444` | `#F87171` | Lỗi / Vô hiệu hóa (Rose) |

## 4. Bảng kiểm kê 10 màn hình SV1 (Desktop + Mobile + Sáng/Tối + UI States)
| # | Màn hình | Vai trò | Nội dung đồng bộ mã nguồn thực tế | Trạng thái UI | Trang thực thi |
|---|---|---|---|---|---|
| 01 | `pages/index.html` | Khách | Hero Oxy + câu hỏi xem trước, Bento 5 chuyên đề, Mini-Quiz 5 câu 2025, Chart & Chuỗi 14 ngày, BXH tuần | Loading, Empty, Error, Light/Dark | `../../../pages/index.html` |
| 02 | `pages/topics.html` | Khách | Filter bar 3 cột (Search, Khối lớp, Phân môn), thẻ chuyên đề thật (`db.json`), Vào học / Lưu lộ trình | Loading, Empty, Error, Reset lọc | `../../../pages/topics.html` |
| 03 | `pages/sample-library.html` | Khách | Tabs Lab Đồ thị 2D & BBT (`y = x³ - 3x`) / Hình học 3D Oxyz, đề thi thử mẫu, công thức nền tảng | Loading, Empty, Error, Fallback 2D | `../../../pages/sample-library.html` |
| 04 | `pages/lesson-view.html` | Học sinh | Sidebar danh mục bài giảng (5 bài), 4 tab (Lý thuyết, Lab 2D/3D, Mẹo bẫy, AI-1), Đánh dấu đã học | Loading, Empty, Error, AI-1 Error | `../../../pages/lesson-view.html` |
| 05 | `pages/quiz-taking.html` | Học sinh | Đồng hồ đếm giờ, bảng câu hỏi + đánh dấu cờ, lời giải KaTeX, làm lại câu sai | Loading, Empty, Error, Retry Wrong | `../../../pages/quiz-taking.html` |
| 06 | `pages/mock-exam.html` | Học sinh | Thi thử 3 phần chuẩn 2025 (TN / Đúng-Sai 0,1-0,25-0,5-1,0đ / Trả lời ngắn), Confetti ≥ 8,0 | Loading, Empty, Error, Tự nộp hết giờ | `../../../pages/mock-exam.html` |
| 07 | `pages/my-progress.html` | Học sinh | 4 KPI, 2 biểu đồ Chart.js (xu hướng điểm, % đúng theo dạng bài), trợ lý AI-2 & kế hoạch đã lưu | Loading, Empty, Error, AI-2 Error | `../../../pages/my-progress.html` |
| 08 | `pages/formula-sheet.html` | Học sinh | Search + lọc chuyên đề + Chỉ mục đã lưu, chuyển đổi Lưới thẻ / Flashcard, Copy LaTeX & Bookmark | Loading, Empty, Error, Flashcard | `../../../pages/formula-sheet.html` |
| 09 | `pages/login.html` | Dùng chung | Card trên lưới `bg-coord-grid`, Email/Mật khẩu, hộp tài khoản kiểm thử tượng trưng | Loading, Validation, Error, Chặn RBAC | `../../../pages/login.html` |
| 10 | `pages/register.html` | Dùng chung | Form `.auth-card.wide`, chọn vai trò Học sinh / Giáo viên (chờ Admin duyệt) | Loading, Validation, Error | `../../../pages/register.html` |

## 5. Lệnh Git chuẩn (nhánh `docs/sv1-mockups`)
```bash
git checkout -b docs/sv1-mockups
git add design/mockups/sv1
git commit -m "docs: làm lại mockup 10 màn hình SV1 giao diện Sáng/Tối theo mã nguồn thực tế (SV1-01)"
git push -u origin docs/sv1-mockups
```
