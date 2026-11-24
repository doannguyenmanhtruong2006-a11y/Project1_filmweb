# 🎬 FILMWEB - NỀN TẢNG XEM PHIM TRỰC TUYẾN & QUẢN TRỊ NỘI DUNG (CMS)

> **Học phần:** IT3150 - Project 1  
> **Trường:** Đại học Bách Khoa Hà Nội (HUST)  
> **Tiến độ:** Tuần 6/8 (Đã hoàn thiện Core Features, API Spec & System Design)  
> **Công nghệ chính:** React 18, Vite, Tailwind CSS, Video.js, Node.js (Express), Prisma ORM, PostgreSQL

---

## 📌 1. GIỚI THIỆU ĐỀ TÀI

**FILMWEB** là ứng dụng web toàn diện phục vụ nhu cầu xem phim trực tuyến của khán giả và quản trị nội dung (CMS) dành cho quản trị viên. Dự án được thiết kế và xây dựng theo chuẩn mô hình kiến trúc phân tầng 3 lớp (3-Tier Architecture), giao diện mang phong cách Dark Cinema hiện đại lấy cảm hứng từ Netflix, hỗ trợ đa nền tảng và tối ưu hóa trải nghiệm truyền phát video.

---

## 🛠️ 2. KIẾN TRÚC & CÔNG NGHỆ ÁP DỤNG

| Tầng hệ thống | Công nghệ | Chi tiết sử dụng |
| :--- | :--- | :--- |
| **Frontend** | React 18 + Vite | Giao diện Single Page Application (SPA), render tốc độ cao |
| **Styling** | Tailwind CSS | Dark Cinema theme (`#141414`), responsive đa kích thước màn hình |
| **Media Player** | Video.js v8.24 | Hỗ trợ phát MP4 Full HD và HLS Stream (`.m3u8`), Cinema Mode, tua 10s |
| **Backend** | Node.js + Express | RESTful APIs, kiến trúc phân tầng middleware, router độc lập |
| **Bảo mật & Auth**| JWT + Bcrypt | Mã hóa mật khẩu 60 ký tự, phân quyền nghiêm ngặt `ADMIN` và `USER` |
| **Database & ORM**| PostgreSQL + Prisma | Hệ quản trị CSDL quan hệ, truy vấn Type-safe qua Prisma Client |
| **Lưu trữ cục bộ** | LocalStorage API | Lưu tiến trình xem dở (Continue Watching) không tốn tài nguyên DB |

---

## 🌟 3. CÁC TÍNH NĂNG NỔI BẬT

### 👥 Phía Khán giả & Người dùng (Client Portal)
- **Trang chủ Điện ảnh:** Banner trình chiếu Slideshow tự động đổi phim nổi bật mỗi 4 giây.
- **Tiếp tục xem (Continue Watching):** Tự động ghi nhớ thời điểm đang xem dở (giây, phút, tập phim) và hiển thị thanh tiến độ `%` phong cách Netflix ngay ngoài trang chủ.
- **Bộ lọc đa tiêu chí:** Lọc linh hoạt theo Thể loại, Năm phát hành, Tìm kiếm từ khóa (tên phim, đạo diễn) và Sắp xếp (Mới nhất, Xem nhiều nhất, Điểm IMDb cao nhất).
- **Chi tiết & Trình phát Video chuyên nghiệp:** Phát video trực tiếp (MP4/HLS), chuyển tập phim mượt mà, chuyển đổi Chế độ Rạp phim (Cinema Mode), tự động ghi nhận lượt xem sau 5s.
- **Yêu thích (Bookmarks):** Lưu/Bỏ lưu phim vào danh sách yêu thích cá nhân với 1 click.
- **Đánh giá & Bình luận (Reviews):** Chấm điểm 1–5 sao, để lại nhận xét và xem điểm đánh giá trung bình từ cộng đồng.
- **Hồ sơ cá nhân:** Xem thông tin, chỉnh sửa tên hiển thị và tự đổi mật khẩu tài khoản.

### 👑 Phía Quản trị viên (Admin CMS)
- **Bảng điều khiển (Dashboard):** 6 thẻ chỉ số thời gian thực (KPIs), biểu đồ phân bổ thể loại phim, bảng kiểm tra trạng thái hạ tầng (Server, DB, Prisma, Video Engine), Top 5 phim xem nhiều nhất, Top 5 phim điểm cao nhất và các đánh giá mới nhất.
- **Quản lý Phim & Video:** Thêm mới, chỉnh sửa thông tin phim, quản lý danh sách các tập phim và cập nhật link stream video.
- **Quản lý Thể loại:** CRUD danh mục thể loại kèm kiểm tra trùng tên và tự động đếm số lượng phim thực tế.
- **Quản lý Người dùng:** Danh sách tài khoản, thêm người dùng mới, nâng/hạ quyền `ADMIN`/`USER`.
- **Thùng rác Hệ thống (Soft Delete Bin):** Cơ chế bảo vệ dữ liệu 2 lớp, cho phép khôi phục nguyên vẹn 100% phim/thể loại/user hoặc dọn dẹp vĩnh viễn (Hard Delete).

---

## 📚 4. TÀI LIỆU KỸ THUẬT DỰ ÁN (DOCUMENTATION)

Toàn bộ tài liệu phân tích thiết kế và đặc tả kỹ thuật được quản lý chi tiết trong thư mục [`/docs`](docs/):

- 📐 **[Tài liệu Phân tích & Thiết kế hệ thống (SYSTEM_DESIGN.md)](docs/SYSTEM_DESIGN.md):** Kiến trúc 3 tầng, Sơ đồ Use Case, Biểu đồ ERD dữ liệu quan hệ, Bảng từ điển dữ liệu (Data Dictionary) và 4 giải pháp kỹ thuật cốt lõi.
- 🔌 **[Tài liệu Đặc tả API RESTful (API_SPECIFICATION.md)](docs/API_SPECIFICATION.md):** Đặc tả chi tiết 25+ Endpoints, phương thức HTTP, Headers, Body mẫu và Response JSON.
- 🧪 **[Bộ sưu tập kiểm thử Postman (filmweb_postman_collection.json)](docs/filmweb_postman_collection.json):** Tích hợp sẵn biến môi trường và script tự động lưu Token để import và kiểm thử toàn bộ API trên Postman.

---

## 🚀 5. HƯỚNG DẪN CÀI ĐẶT & KHỞI CHẠY (LOCAL SETUP)

### Yêu cầu tiên quyết:
- [Node.js](https://nodejs.org/) (phiên bản `>= 18.x`)
- [PostgreSQL](https://www.postgresql.org/) (đang chạy cổng `5432`)

### Bước 1: Cấu hình Cơ sở dữ liệu & Khởi chạy Backend
```bash
# 1. Di chuyển vào thư mục backend
cd movie-cms/backend

# 2. Cài đặt các gói phụ thuộc
npm install

# 3. Tạo file cấu hình môi trường từ file mẫu
cp .env.example .env
# Chỉnh sửa file .env với thông tin tài khoản PostgreSQL của bạn

# 4. Đồng bộ Schema vào Database PostgreSQL
npx prisma db push

# 5. Khởi động Backend Server
node server.js
# Backend sẽ chạy tại: http://localhost:5000
```

### Bước 2: Cài đặt & Khởi chạy Frontend
Mở một cửa sổ Terminal mới:
```bash
# 1. Di chuyển vào thư mục frontend
cd movie-cms/frontend

# 2. Cài đặt các gói phụ thuộc
npm install

# 3. Khởi động Vite Dev Server
npm run dev
# Frontend sẽ chạy tại: http://localhost:5173
```

---

## 🔑 6. TÀI KHOẢN TRẢI NGHIỆM DEMO (TEST ACCOUNTS)

| Vai trò | Email | Mật khẩu | Mục đích sử dụng |
| :--- | :--- | :---: | :--- |
| **Quản trị viên (ADMIN)** | `truong@gmail.com` | `123456` | Trải nghiệm toàn bộ Dashboard, Quản lý phim, Quản lý user, Thùng rác |
| **Người dùng (USER)** | `sinhvien@gmail.com`| `123456` | Trải nghiệm Xem phim, Bookmark, Đánh giá nhận xét, Đổi mật khẩu |

---

## 🗓️ 7. LỘ TRÌNH ĐỒ ÁN 8 TUẦN (WORKFLOW IT3150 HUST)

- [x] **Tuần 1 - 2 (Phase 1):** Xác định Scope, Chọn Tech Stack, Thiết kế ERD Database.
- [x] **Tuần 3 - 4 (Phase 2):** Database Migrations, API RESTful CRUD, Xác thực JWT, Crawl dữ liệu mẫu.
- [x] **Tuần 5 - 6 (Phase 3):** Tích hợp Video Player, Bookmark, Continue Watching, Admin Dashboard, Reviews & Hoàn thành tài liệu API Spec.
- [ ] **Tuần 7 (Phase 4 - Tiếp theo):** Tối ưu hóa, Triển khai Cloud (Vercel + Render + Neon/Supabase).
- [ ] **Tuần 8 (Phase 4):** Soạn thảo Quyển Báo cáo kỹ thuật (PDF/Word), Slide bảo vệ & Video Demo.

---

*Dự án thuộc học phần IT3150 - Đại học Bách Khoa Hà Nội. Nghiêm cấm sao chép vì mục đích thương mại.*
