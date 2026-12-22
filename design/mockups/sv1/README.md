# Mockup Giao diện SV1 — BTL-03: MathViz THPT

## Thông tin Task
- **Mã task:** `SV1-01`
- **Người phụ trách:** SV1 - Quý Nguyên
- **Nhánh Git:** `docs/sv1-mockups`
- **Deadline:** 22/12/2026 (23:59)
- **Phạm vi:** Thiết kế Desktop (`1440px`) + Mobile (`390px` — Responsive `< 768px`) + 3 trạng thái UI (`Loading` / `Empty` / `Error`) cho **10 màn hình** (3 trang Khách, 5 trang Học sinh, 2 trang dùng chung).

## Liên kết Figma
- **File Figma Design (SV1-01 Mockups — 10 Màn hình):** [BTL-03 MathViz THPT - SV1-01 Mockups (10 Màn hình)](https://www.figma.com/design/k8DN0PKGgMvMUXRTUoMlVu)
- **Board FigJam (COMMON-05 Sitemap & User Flow):** [BTL-03 MathViz THPT - COMMON-05 Sitemap & User Flow](https://www.figma.com/board/XoFjMU37MPCEfN2Oxaa7t6)

---

## Mini Design System (đồng bộ `css/tokens.css` & `COMMON-06`)

Vì chưa có tệp `COMMON-06` / `css/tokens.css` trên nhánh chính khi thực hiện task, bộ mockup đã thiết lập nền tảng **Mini Design System (`MathViz Tokens`)** ở Page 1 để giữ nhất quán 100% và sẵn sàng ánh xạ 1-1 sang CSS variables khi SV3 hoàn tất `COMMON-06`:

- **Font chữ chuẩn tiếng Việt:** `Be Vietnam Pro` (`Regular`, `Medium`, `SemiBold`, `Bold`)
- **Bộ biến `MathViz Tokens` (27 tokens, mode `Light`):**
  - **Màu thương hiệu:** `--color-primary: #2563EB`, `--color-primary-soft: #EFF6FF`, `--color-accent: #4F46E5`, `--color-teal: #0D9488`
  - **Màu nền & viền:** `--color-bg-page: #F8FAFC`, `--color-bg-surface: #FFFFFF`, `--color-bg-subtle: #F1F5F9`, `--color-border: #E2E8F0`
  - **Màu chữ:** `--color-text-primary: #0F172A`, `--color-text-secondary: #475569`, `--color-text-muted: #64748B`, `--color-text-inverse: #FFFFFF`
  - **Màu trạng thái:** Success (`#16A34A` / `#DCFCE7`), Warning (`#D97706` / `#FEF3C7`), Danger (`#DC2626` / `#FEE2E2`)
  - **Khoảng cách & bo góc:** Spacing `4 / 8 / 16 / 24 / 32px`, Radius `6 / 10 / 16 / 999px`
- **7 Component tái sử dụng:** `Header / Guest Desktop`, `Header / Student Desktop`, `Header / Mobile`, `Footer / Desktop`, `State / Loading Skeleton`, `State / Empty View`, `State / Error Banner`.

---

## Bảng kiểm kê 10 màn hình SV1

| STT | Tệp giao diện | Nhóm vai trò | CRUD | Desktop 1440px | Mobile 390px | 3 Trạng thái UI | Link trực tiếp Figma |
|---|---|---|---|:-:|:-:|:-:|---|
| 00 | Mini Design System | Nền tảng | — | — | — | — | [Xem frame (`2-129`)](https://www.figma.com/design/k8DN0PKGgMvMUXRTUoMlVu?node-id=2-129) |
| 01 | `pages/index.html` | Khách | `R` | ✓ | ✓ | Loading / Empty / Error | [Xem frame (`4-62`)](https://www.figma.com/design/k8DN0PKGgMvMUXRTUoMlVu?node-id=4-62) |
| 02 | `pages/topics.html` | Khách | `R / C` | ✓ | ✓ | Loading / Empty / Error | [Xem frame (`4-252`)](https://www.figma.com/design/k8DN0PKGgMvMUXRTUoMlVu?node-id=4-252) |
| 03 | `pages/sample-library.html` | Khách | `R` | ✓ | ✓ | Loading / Empty / Error | [Xem frame (`4-502`)](https://www.figma.com/design/k8DN0PKGgMvMUXRTUoMlVu?node-id=4-502) |
| 04 | `pages/lesson-view.html` | Học sinh *(Điểm nhấn #1, #2, #4)* | `R / U` | ✓ | ✓ | Loading / Empty / Error | [Xem frame (`5-62`)](https://www.figma.com/design/k8DN0PKGgMvMUXRTUoMlVu?node-id=5-62) |
| 05 | `pages/quiz-taking.html` | Học sinh *(Điểm nhấn #3)* | `R / C` | ✓ | ✓ | Loading / Empty / Error | [Xem frame (`5-291`)](https://www.figma.com/design/k8DN0PKGgMvMUXRTUoMlVu?node-id=5-291) |
| 06 | `pages/mock-exam.html` | Học sinh | `R / C` | ✓ | ✓ | Loading / Empty / Error | [Xem frame (`6-119`)](https://www.figma.com/design/k8DN0PKGgMvMUXRTUoMlVu?node-id=6-119) |
| 07 | `pages/my-progress.html` | Học sinh | `R` | ✓ | ✓ | Loading / Empty / Error | [Xem frame (`6-347`)](https://www.figma.com/design/k8DN0PKGgMvMUXRTUoMlVu?node-id=6-347) |
| 08 | `pages/formula-sheet.html` | Học sinh | `R` | ✓ | ✓ | Loading / Empty / Error | [Xem frame (`6-578`)](https://www.figma.com/design/k8DN0PKGgMvMUXRTUoMlVu?node-id=6-578) |
| 09 | `pages/login.html` | Dùng chung | `R` | ✓ | ✓ | Loading / Validation / Error | [Xem frame (`3-36`)](https://www.figma.com/design/k8DN0PKGgMvMUXRTUoMlVu?node-id=3-36) |
| 10 | `pages/register.html` | Dùng chung | `C` | ✓ | ✓ | Loading / Validation / Error | [Xem frame (`3-186`)](https://www.figma.com/design/k8DN0PKGgMvMUXRTUoMlVu?node-id=3-186) |

---

## Xem trước giao diện (PNG xuất từ Figma)

### 00. Mini Design System Overview
![Mini Design System](./00-design-system.png)

### 01. Trang chủ giới thiệu (`pages/index.html` — Khách)
![index.html](./01-index.png)

### 02. Danh sách chuyên đề (`pages/topics.html` — Khách)
![topics.html](./02-topics.png)

### 03. Thư viện đề mẫu (`pages/sample-library.html` — Khách)
![sample-library.html](./03-sample-library.png)

### 04. Học bài tương tác: Đồ thị động & Hình 3D (`pages/lesson-view.html` — Học sinh)
![lesson-view.html](./04-lesson-view.png)

### 05. Làm đề luyện đếm giờ & Chấm tức thì (`pages/quiz-taking.html` — Học sinh)
![quiz-taking.html](./05-quiz-taking.png)

### 06. Thi thử THPT QG (`pages/mock-exam.html` — Học sinh)
![mock-exam.html](./06-mock-exam.png)

### 07. Bảng điểm & Tiến độ của tôi (`pages/my-progress.html` — Học sinh)
![my-progress.html](./07-my-progress.png)

### 08. Bảng công thức Toán THPT (`pages/formula-sheet.html` — Học sinh)
![formula-sheet.html](./08-formula-sheet.png)

### 09. Đăng nhập (`pages/login.html` — Dùng chung)
- Thiết kế hoàn chỉnh Desktop (`1440px`), Mobile (`390px`) và 3 trạng thái (`Loading` / `Validation` / `Error`) trên Page 1 của Figma:
  [Mở trực tiếp frame `09 - login.html` trên Figma](https://www.figma.com/design/k8DN0PKGgMvMUXRTUoMlVu?node-id=3-36)
  *(Chưa tự động xuất PNG do giới hạn lượt gọi MCP trên gói Figma Starter; có thể xuất trực tiếp từ Figma khi cần).*

### 10. Đăng ký tài khoản (`pages/register.html` — Dùng chung)
- Thiết kế hoàn chỉnh Desktop (`1440px`), Mobile (`390px`) và 3 trạng thái (`Loading` / `Validation` / `Error`) trên Page 1 của Figma:
  [Mở trực tiếp frame `10 - register.html` trên Figma](https://www.figma.com/design/k8DN0PKGgMvMUXRTUoMlVu?node-id=3-186)
  *(Chưa tự động xuất PNG do giới hạn lượt gọi MCP trên gói Figma Starter; có thể xuất trực tiếp từ Figma khi cần).*
