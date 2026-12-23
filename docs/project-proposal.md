# Đề xuất dự án — BTL-03: MathViz THPT (CSE122)

## 1. Lĩnh vực

Giáo dục trung học phổ thông (THPT) / Giảng dạy Toán học phổ thông

## 2. Tóm tắt sản phẩm

**MathViz THPT – Hệ thống hỗ trợ giảng dạy và học tập môn Toán THPT** giúp **giáo viên** dựng học liệu trực quan và giúp **học sinh** tiếp thu dễ hiểu, sinh động. Sản phẩm tập trung phát triển **frontend nhiều trang, nhiều vai trò**, dữ liệu qua mock API.

## 3. Ngữ cảnh

Toán THPT là môn trọng tâm của kỳ thi THPT Quốc gia, gồm đại số, giải tích, hình học và xác suất thống kê. Học sinh thường ôn thi trắc nghiệm với khối lượng câu hỏi lớn, gặp khó khi hình dung đồ thị hàm số, hình không gian và các dạng bài phức tạp. Giáo viên cần công cụ phân loại dạng bài, xây dựng ngân hàng câu hỏi và bám sát lộ trình ôn thi của từng học sinh.

## 4. Phát biểu vấn đề

- **P1.** Học sinh khó hình dung đồ thị hàm số, khảo sát hàm số và hình học không gian trên giấy.
- **P2.** Ngân hàng câu hỏi và đề luyện ôn thi rải rác, chưa được phân loại rõ theo dạng bài và mức độ khó.
- **P3.** Giáo viên tốn thời gian phân loại dạng bài, ra đề và chấm bài luyện thi, khó theo dõi lộ trình từng học sinh.
- **P4.** Học sinh thiếu sân luyện trắc nghiệm tự động có phản hồi, giải thích và đếm thời gian như thi thật.

## 5. Mục tiêu

- **O1.** Biến bài toán ôn luyện Toán THPT thành sản phẩm Frontend có hành trình người dùng rõ ràng.
- **O2.** Cung cấp đầy đủ giao diện cho từng vai trò: Khách, Học sinh, Giáo viên, Quản trị viên.
- **O3.** Thể hiện CRUD/trạng thái nghiệp vụ: chuyên đề, bài giảng, câu hỏi, đề luyện, bài làm, kết quả.
- **O4.** Dùng JavaScript/DOM để vẽ đồ thị, mô phỏng hình không gian, thi trắc nghiệm đúng giờ, tìm kiếm, lọc.
- **O5.** Xây dựng dữ liệu bằng mock API.
- **O6.** Thiết kế ít nhất 3 cách truyền đạt kiến thức trực quan (mục 11) đặc thù Toán THPT.
- **O7.** (Tùy chọn) Bổ sung AI hỗ trợ phân loại dạng bài, gợi ý lộ trình ôn thi cho học sinh.

## 6. Triển khai
- Xây dựng bằng **HTML5, CSS3 và Vanilla JavaScript thuần** với đầy đủ 4 vai trò (Khách, Học sinh, Giáo viên, Quản trị viên) trên **15 màn hình nghiệp vụ cốt lõi + 8 màn hình dùng chung = 23 tệp `.html`**.
- Triển khai trọn vẹn 4 trụ cột trực quan hóa Toán học:
  1. Đồ thị hàm số động 2D & Bảng biến thiên thời gian thực (bậc 3, trùng phương, phân thức, lượng giác, mũ; tích phân xác định & tiếp tuyến).
  2. Phòng thí nghiệm Hình học không gian 3D & hệ trục `Oxyz` bằng Three.js UMD (có fallback Canvas 2D khi thiết bị thiếu WebGL).
  3. Sơ đồ phân loại dạng bài, mẹo giải nhanh & bẫy thường gặp.
  4. Phòng thi thử 3 phần chuẩn THPTQG 2025 kèm đồng hồ đếm ngược, chấm điểm tức thì, lời giải accordion KaTeX và làm lại câu sai.
- Tích hợp 3 tính năng AI offline theo chuẩn vòng đời `Nhập → Kiểm tra hợp lệ → Xử lý → Kết quả + Giải thích → Chấp nhận / Chỉnh sửa / Từ chối → Lưu` kèm fallback khi lỗi/không chắc chắn.
- Toàn bộ tài khoản trong hệ thống đều sử dụng **tên tượng trưng** (`Nguyễn Văn A`, `Trần Thị B`, `Giáo viên A`, `Quản trị viên A`…).