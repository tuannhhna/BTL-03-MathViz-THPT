# [SV1-01] Wireframe & Mockup cho 10 màn hình của SV1

| Thuộc tính | Chi tiết |
|---|---|
| **Mã task** | `SV1-01` |
| **Người phụ trách** | `SV1 - Quý Nguyên` |
| **Nhánh Git** | `docs/sv1-mockups` |
| **Deadline** | `22/12/2026 (23:59)` |
| **Figma File (Live)** | https://www.figma.com/design/k8DN0PKGgMvMUXRTUoMlVu |
| **Tệp liên kết Figma** | [`figma-design.txt`](./figma-design.txt) |
| **Board HTML tương tác** | [`index.html`](./index.html) |

## 1. Cấu trúc tệp Figma (3 trang chuẩn)
1. **`01 - Design System & Dùng chung (login, register)`** (`node-id=0-1`): Local Variable Collection `MathViz Tokens` (27 tokens), Typography Scale (`Be Vietnam Pro`), 7 Master Components (`Header/Guest`, `Header/Student`, `Header/Mobile`, `Footer`, `State/Loading`, `State/Empty`, `State/Error`), Design System Overview và Hi-Fi Desktop (`1440px`) + Mobile (`390px`/`375px`) + UI States (`Loading / Validation / Error`) cho `login.html`, `register.html`.
2. **`02 - Khách (index, topics, sample-library)`** (`node-id=2-2`): Hi-Fi Desktop (`1440px`) + Mobile (`390px`/`375px`) + UI States (`Loading / Empty / Error`) cho `index.html`, `topics.html`, `sample-library.html`.
3. **`03 - Học sinh (lesson, quiz, mock-exam, progress, formula)`** (`node-id=2-3`): Hi-Fi Desktop (`1440px`) + Mobile (`390px`/`375px`) + UI States (`Loading / Empty / Error`) cho `lesson-view.html`, `quiz-taking.html`, `mock-exam.html`, `my-progress.html`, `formula-sheet.html` (bao phủ đủ 4 điểm nhấn Mục 11).

> **Lưu ý nhỏ về Figma Starter Plan:** Tài khoản Starter giới hạn 3 trang/file và 1 mode biến/collection, nên biến màu trong Figma được tạo ở mode `Light`, còn bảng HTML tương tác [`index.html`](./index.html) hỗ trợ đầy đủ cả **Light Mode** và **Dark Mode (`#0B0F19` / `#111827`)** đồng bộ theo `css/tokens.css`.

## 2. Design System Tokens (đồng bộ `css/tokens.css`)
| Token | Light Mode (Mặc định) | Dark Mode | Công dụng |
|---|---|---|---|
| `--bg` | `#F8FAFC` | `#0B0F19` | Nền trang chính |
| `--surface` | `#FFFFFF` | `#111827` | Nền card / sidebar / modal |
| `--surface-muted` | `#F1F5F9` | `#1E293B` | Nền phụ / skeleton / table head |
| `--border` | `#E2E8F0` | `rgba(148,163,184,0.20)` | Đường viền mảnh |
| `--text` | `#0F172A` | `#F8FAFC` | Chữ chính |
| `--text-muted` | `#475569` | `#94A3B8` | Nhãn phụ / metadata |
| `--primary` | `#4F46E5` | `#6366F1` | Nhấn chính (Indigo) |
| `--secondary` | `#7C3AED` | `#8B5CF6` | Nhấn phụ (Violet) |
| `--success` | `#10B981` | `#10B981` | Đúng / Hoạt động (Emerald) |
| `--warning` | `#F59E0B` | `#F59E0B` | Chờ duyệt / Cảnh báo (Amber) |
| `--danger` | `#EF4444` | `#F87171` | Lỗi / Vô hiệu hóa (Rose) |

## 3. Bảng kiểm kê 10 màn hình SV1 (Desktop + Mobile + States)
| # | Màn hình | Phân hệ | Desktop (`1440px`) | Mobile (`375px`) | Trạng thái UI đã thiết kế | Trang thực thi |
|---|---|---|---|---|---|---|
| 01 | `index.html` | Khách (`R`) | Header + Hero + Đồ thị demo + 3 khối + 4 điểm nhấn | Hero dọc + mini đồ thị + thẻ khối | Loading, Empty, Error, Dark Mode | `../../../index.html` |
| 02 | `topics.html` | Khách (`R/C`) | Filter bar + Lưới 3×2 + Form đăng ký quan tâm | Search + chip lọc + card 1 cột | Loading, Empty, Error, Validation | `../../../topics.html` |
| 03 | `sample-library.html` | Khách (`R`) | Lưới đề/đồ thị mẫu + Tooltip ký hiệu + Modal xem nhanh | Chip lọc + card đồ thị + nút xem nhanh | Loading, Empty, Error, Modal | `../../../sample-library.html` |
| 04 | `lesson-view.html` | Học sinh (`R/U` • Điểm nhấn #1, #2, #4) | Sidebar mục lục + Canvas đồ thị/BBT + Hình 3D + Dạng/mẹo/bẫy | Thanh mục lục thu gọn + đồ thị + BBT + 3D | Loading, Empty, Error, Dark Mode | `../../../lesson-view.html` |
| 05 | `quiz-taking.html` | Học sinh (`R/C` • Điểm nhấn #3) | Timer + Câu hỏi + Bảng câu 1–20 + Chấm tức thì | Sticky timer + câu hỏi + nút bảng câu | Loading, Empty, Error, Review câu sai | `../../../quiz-taking.html` |
| 06 | `mock-exam.html` | Học sinh (`R/C`) | Header tối 90 phút + Phiếu trả lời 50 câu + Phân tích điểm | Sticky timer tối + câu hỏi + phiếu trả lời | Loading, Empty, Error (Lưu nháp LocalStorage), Locked | `../../../mock-exam.html` |
| 07 | `my-progress.html` | Học sinh (`R`) | 4 KPI + Biểu đồ điểm + Tỉ lệ đúng `correctByDang` + Bảng lịch sử | KPI 2×2 + cảnh báo dạng yếu + card list | Loading, Empty, Error, Dark Mode | `../../../my-progress.html` |
| 08 | `formula-sheet.html` | Học sinh (`R`) | Search + Tabs lọc + Lưới 3×2 công thức + In nhanh | Search + chip lọc + card 1 cột | Loading, Empty, Error, Bookmarked | `../../../formula-sheet.html` |
| 09 | `login.html` | Dùng chung (`R`) | Split brand panel + Form đăng nhập + 3 tài khoản demo | Stack 1 cột + nút demo nhanh | Loading, Validation, Error, Dark Mode | `../../../login.html` |
| 10 | `register.html` | Dùng chung (`C`) | Promo + Form đăng ký + Thanh độ mạnh mật khẩu + Chọn vai trò | Stack 1 cột + chọn vai trò | Loading, Validation, Error, Dark Mode | `../../../register.html` |

## 4. Lệnh Git để tạo nhánh & PR (khi thư mục được gắn Git repo)
```bash
git checkout -b docs/sv1-mockups
git add design/figma-link.txt design/mockups/sv1
git commit -m "docs: thêm wireframe và mockup 10 màn hình SV1 (SV1-01)"
git push -u origin docs/sv1-mockups
```
*(Ghi chú: Thư mục làm việc hiện chưa khởi tạo `.git` nên nhóm có thể commit qua GitHub Web hoặc chạy lệnh trên trong kho Git chính của nhóm.)*
