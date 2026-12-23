# [SV3-01] Wireframe & Mockup cho 8 màn hình của SV3

| Thuộc tính | Chi tiết |
|---|---|
| **Mã task** | `SV3-01` |
| **Người phụ trách** | `SV3 - Thế Dương (Nhóm trưởng)` |
| **Nhánh Git** | `docs/sv3-mockups` |
| **Deadline** | `22/12/2026 (23:59)` |
| **Figma File (Live)** | https://www.figma.com/design/XuiD998YWtC1abaQIGQAG7 |
| **Board HTML tương tác** | [`index.html`](./index.html) |

## 1. Cấu trúc tệp Figma (3 trang chuẩn)
1. **`00 — Design System & Wireframes`**: Local Variable Collection `MathViz Tokens` (16 biến màu), Typography Scale (`Plus Jakarta Sans` / `Be Vietnam Pro` / `JetBrains Mono`), 10 Master Components (`Button/*`, `Badge/*`, `Input/*`) và lưới 4×2 Low-Fi Wireframe cho cả 8 màn hình.
2. **`01 — Admin Screens (3)`**: Hi-Fi Desktop (`1440px`) + Mobile (`375px`) + UI States (`Modal / Confirm / Loading / Empty / Error / Dark Mode`) cho `admin-users`, `admin-topics`, `admin-dashboard`.
3. **`02 — Shared Screens (5)`**: Hi-Fi Desktop (`1440px`) + Mobile (`375px`) + UI States (`3-step OTP / Validation / Toast / Dark Mode`) cho `forgot-password`, `profile`, `settings`, `403`, `404`.

> **Lưu ý nhỏ về Figma Starter Plan:** Tài khoản Starter giới hạn 3 trang/file và 1 mode biến/collection, nên biến màu được tạo ở mode `Light`, còn các frame Dark Mode (`#0B0F19` / `#111827`) được thiết kế đầy đủ bằng mã màu chuẩn từ `css/tokens.css`.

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

## 3. Bảng kiểm kê 8 màn hình SV3 (Desktop + Mobile + States)
| # | Màn hình | Phân hệ | Desktop (`1440px`) | Mobile (`375px`) | Trạng thái UI đã thiết kế | Trang thực thi |
|---|---|---|---|---|---|---|
| 01 | `admin-users.html` | Quản trị | Sidebar + KPI + Filter 3 cột + Bảng 6 cột | Card dọc + hamburger | Modal tạo TK + Validation, Confirm vô hiệu hóa, Loading, Empty, Error | `../../../admin-users.html` |
| 02 | `admin-topics.html` | Quản trị | Sidebar + Badge + Card sắp xếp `↑/↓` | Card dọc + nút hành động | Modal tạo/sửa chuyên đề, Confirm lưu trữ, Empty | `../../../admin-topics.html` |
| 03 | `admin-dashboard.html` | Quản trị | Sidebar + 4 KPI + Bar/Doughnut + Config form | KPI 2×2 + progress bar | Dark Mode (`#0B0F19`), Maintenance Banner, AI Toggle, Save Toast | `../../../admin-dashboard.html` |
| 04 | `forgot-password.html` | Dùng chung | Card 460px căn giữa trên lưới Oxy | Card co giãn 375px | Bước 1/3 Email, Bước 2/3 OTP (`202503`), Bước 3/3 Mật khẩu mới, Lỗi OTP | `../../../forgot-password.html` |
| 05 | `profile.html` | Dùng chung | Floating Nav + Avatar XL + Form sửa hồ sơ | Stack 1 cột | Học sinh (hiện điểm mục tiêu), Giáo viên/Admin (ẩn), Toast lưu thành công | `../../../profile.html` |
| 06 | `settings.html` | Dùng chung | Floating Nav + Panel Theme/KaTeX/API/Reset | Stack 1 cột | Light Mode, Dark Mode (`#0B0F19`), Confirm Reset `db.json` | `../../../settings.html` |
| 07 | `403.html` | Dùng chung | Card 460px • Shield Alert + vai trò | Card 375px | Light Mode, Dark Mode, Biến thể thông báo theo vai trò (Khách/HS/GV) | `../../../403.html` |
| 08 | `404.html` | Dùng chung | Card 460px • `lim(x→404) page(x) = ∅` | Card 375px | Light Mode, Dark Mode, CTA về Trang chủ / Chuyên đề | `../../../404.html` |

## 4. Lệnh Git để tạo nhánh & PR (khi thư mục được gắn Git repo)
```bash
git checkout -b docs/sv3-mockups
git add design/figma-link.txt design/mockups/sv3
git commit -m "docs(sv3-01): add Figma wireframe and mockup board for 8 SV3 screens"
git push -u origin docs/sv3-mockups
```
*(Ghi chú: Thư mục làm việc hiện chưa khởi tạo `.git` nên nhóm chạy lệnh trên trong kho Git chính của nhóm.)*
