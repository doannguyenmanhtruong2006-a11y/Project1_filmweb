#  FILMWEB - NỀN TẢNG XEM PHIM TRỰC TUYẾN & QUẢN TRỊ NỘI DUNG (CMS)

> **Học phần:** IT3150 - Project 1  
> **Trường:** Đại học Bách Khoa Hà Nội (HUST)  
> **Tiến độ:** Tuần 8/8 (Hoàn thiện Core Features, Gia cố bảo mật, Tái cấu trúc mã nguồn & Tài liệu kỹ thuật)  
> **Công nghệ chính:** React 19, Vite, Tailwind CSS, Lucide Icons, Video.js, Node.js (Express + Multer), Prisma ORM, PostgreSQL
> **Bản chạy trực tuyến:** https://project1-filmweb.vercel.app (máy chủ miễn phí, lần mở đầu có thể chờ khoảng 1 phút)

---

##  1. GIỚI THIỆU ĐỀ TÀI

**FILMWEB** là ứng dụng web toàn diện phục vụ nhu cầu xem phim trực tuyến của khán giả và quản trị nội dung (CMS) dành cho quản trị viên. Dự án được thiết kế và xây dựng theo chuẩn mô hình kiến trúc phân tầng 3 lớp (3-Tier Architecture), giao diện mang phong cách Dark Cinema hiện đại lấy cảm hứng từ Netflix, hỗ trợ đa nền tảng và tối ưu hóa trải nghiệm truyền phát video.

---

##  2. KIẾN TRÚC & CÔNG NGHỆ ÁP DỤNG

| Tầng hệ thống | Công nghệ | Chi tiết sử dụng |
| :--- | :--- | :--- |
| **Frontend** | React 19 + Vite | Giao diện Single Page Application (SPA), cấu hình tập trung qua `VITE_API_URL`, trang 404 |
| **Styling & Icons** | Tailwind CSS + Lucide | Dark Cinema theme (`#141414`), icon SVG đơn sắc tối giản, responsive đa màn hình |
| **Media Player** | Video.js v8.24 + YouTube | Hỗ trợ phát MP4 nội bộ, HLS (`.m3u8`), YouTube Stream, chọn chất lượng (`1080p/720p/480p/Auto`), Cinema Mode |
| **Backend** | Node.js + Express + Multer | RESTful APIs, middleware JWT, tải lên & phục vụ trực tiếp Video (tối đa 2GB) và Poster |
| **Bảo mật & Auth**| JWT + Bcrypt | Mã hóa mật khẩu 60 ký tự, phân quyền `ADMIN` / `USER` kiểm tra lại trong Database ở mỗi request, tự đăng xuất khi phiên hết hạn |
| **Database & ORM**| PostgreSQL + Prisma | Hệ quản trị CSDL quan hệ, truy vấn Type-safe qua Prisma Client |
| **Triển khai** | Docker Compose | 1 lệnh dựng PostgreSQL + Backend + Frontend (Nginx), tự nạp dữ liệu mẫu |
| **Deploy trực tuyến** | Vercel + Render + Neon | Giao diện trên Vercel, API trên Render (Docker), PostgreSQL trên Neon; tự deploy lại khi push lên `master` |
| **Lưu trữ cục bộ** | LocalStorage API | Lưu tiến trình xem dở (Continue Watching) không tốn tài nguyên DB |

---

##  3. CÁC TÍNH NĂNG NỔI BẬT

###  Phía Khán giả & Người dùng (Client Portal)
- **Trang chủ Điện ảnh:** Banner trình chiếu Slideshow tự động đổi phim nổi bật mỗi 4 giây.
- **Tiếp tục xem (Continue Watching):** Tự động ghi nhớ thời điểm đang xem dở (giây, phút, tập phim) và hiển thị thanh tiến độ `%` phong cách Netflix ngay ngoài trang chủ.
- **Tìm kiếm tức thì & Bộ lọc đa tiêu chí:** Live Search hỗ trợ tiếng Việt không dấu (tên phim, đạo diễn, quốc gia, năm, thể loại) kèm dropdown gợi ý nhanh ngay trên Navbar; lọc theo Thể loại, Năm phát hành và Sắp xếp.
- **Chi tiết phim, Trailer tại chỗ & Phim cùng thể loại:** Phát Trailer chính thức ngay trên trang (MP4 nội bộ hoặc YouTube), gợi ý các phim tương tự cùng thể loại, trình phát Video.js hỗ trợ MP4/HLS/YouTube, chọn chất lượng, chuyển tập, Chế độ Rạp phim và tự động tăng lượt xem sau 5s.
- **Yêu thích (Bookmarks):** Lưu/Bỏ lưu phim vào danh sách yêu thích cá nhân với 1 click.
- **Đánh giá & Bình luận (Reviews):** Chấm điểm 1–5 sao, để lại nhận xét và xem điểm đánh giá trung bình từ cộng đồng.
- **Hồ sơ cá nhân:** Xem thông tin, chỉnh sửa tên hiển thị và tự đổi mật khẩu tài khoản.
- **Phiên đăng nhập an toàn:** Khi token hết hạn hoặc tài khoản bị Admin khóa, hệ thống tự đăng xuất và đưa về trang Đăng nhập kèm thông báo.

###  Phía Quản trị viên (Admin CMS)
- **Bảng điều khiển (Dashboard):** 6 thẻ chỉ số thời gian thực (KPIs), biểu đồ phân bổ thể loại phim, bảng kiểm tra trạng thái hạ tầng (Server, DB, Prisma, Video Engine), Top 5 phim xem nhiều nhất, Top 5 phim điểm cao nhất và các đánh giá mới nhất.
- **Quản lý Phim, Trailer & Upload Media từ máy:** Thêm mới, chỉnh sửa thông tin phim, tải lên trực tiếp file Poster (tối đa 20MB) và file Video/Trailer từ máy tính (tối đa 2GB) hoặc gắn link MP4/HLS/YouTube.
- **Quản lý Thể loại:** CRUD danh mục thể loại kèm kiểm tra trùng tên và tự động đếm số lượng phim thực tế.
- **Quản lý Người dùng:** Danh sách tài khoản, thêm người dùng mới, nâng/hạ quyền `ADMIN`/`USER`.
- **Thùng rác Hệ thống (Soft Delete Bin):** Cơ chế bảo vệ dữ liệu 2 lớp, cho phép khôi phục nguyên vẹn 100% phim/thể loại/user hoặc dọn dẹp vĩnh viễn (Hard Delete).

---

##  4. TÀI LIỆU KỸ THUẬT DỰ ÁN (DOCUMENTATION)

Toàn bộ tài liệu phân tích thiết kế và đặc tả kỹ thuật được quản lý chi tiết trong thư mục [`/docs`](docs/):

-  **[Tài liệu Phân tích & Thiết kế hệ thống (SYSTEM_DESIGN.md)](docs/SYSTEM_DESIGN.md):** Kiến trúc 3 tầng, Sơ đồ Use Case, Biểu đồ ERD dữ liệu quan hệ, Bảng từ điển dữ liệu (Data Dictionary) và 4 giải pháp kỹ thuật cốt lõi.
-  **[Tài liệu Đặc tả API RESTful (API_SPECIFICATION.md)](docs/API_SPECIFICATION.md):** Đặc tả chi tiết 25+ Endpoints, phương thức HTTP, Headers, Body mẫu và Response JSON.
-  **[Bộ sưu tập kiểm thử Postman (filmweb_postman_collection.json)](docs/filmweb_postman_collection.json):** Tích hợp sẵn biến môi trường và script tự động lưu Token để import và kiểm thử toàn bộ API trên Postman.

---

##  5. CẤU TRÚC MÃ NGUỒN (PROJECT STRUCTURE)

```text
Project1_filmweb/
├── docker-compose.yml             # Chạy toàn bộ hệ thống bằng Docker (db + backend + frontend)
├── docker/db/init.sql             # Dữ liệu khởi tạo cho PostgreSQL trong Docker
├── docs/                          # Tài liệu thiết kế, đặc tả API, Postman collection
└── movie-cms/
    ├── backend/                   # Node.js + Express REST API
    │   ├── server.js              # Điểm khởi động, kiểm tra biến môi trường, gắn các router
    │   ├── lib/prisma.js          # Một PrismaClient dùng chung cho toàn bộ server
    │   ├── middleware/auth.js     # verifyToken (JWT + kiểm tra tài khoản trong DB) & verifyAdmin
    │   ├── routes/                # auth, movies, genres, episodes, bookmarks, reviews, users, dashboard, upload
    │   ├── prisma/schema.prisma   # Lược đồ cơ sở dữ liệu
    │   ├── crawl.js               # Script cào dữ liệu phim mẫu từ TMDB
    │   └── public/                # videos/ & uploads/ (file người dùng tải lên)
    └── frontend/                  # React 19 + Vite + Tailwind CSS
        └── src/
            ├── App.jsx            # Định tuyến (lazy-load trang Admin & trang Xem phim)
            ├── config/            # api.js (VITE_API_URL), http.js (tự đăng xuất khi gặp lỗi 401)
            ├── hooks/             # useScrolled (thanh menu đổi nền khi cuộn)
            ├── utils/             # video.js (nhận diện link YouTube)
            ├── components/        # VideoPlayer, ProfileModal, ProtectedRoute
            └── pages/
                ├── HomePage.jsx, MovieDetail.jsx, LoginPage.jsx, NotFoundPage.jsx
                └── admin/         # Trang quản trị (CMS)
                    ├── AdminPage.jsx       # Khung trang: sidebar + màn hình đang chọn
                    ├── useAdminData.js     # Dữ liệu dùng chung (phim, thể loại, người dùng, thùng rác, thống kê)
                    ├── adminApi.js         # Gọi API: tự ghép địa chỉ Backend & gắn token
                    └── views/              # Dashboard, Movies, Genres, Users, Trash (+ các modal)
```

---

##  6. HƯỚNG DẪN CÀI ĐẶT & KHỞI CHẠY (LOCAL SETUP)

### Cách 1 (khuyến nghị): Chạy toàn bộ bằng Docker — không cần cài PostgreSQL

Chỉ cần cài [Docker Desktop](https://www.docker.com/products/docker-desktop/). Tại thư mục gốc dự án:

```bash
# Lần đầu: tạo file cấu hình (sau đó mở .env, đổi JWT_SECRET thành chuỗi ngẫu nhiên)
copy .env.example .env        # Windows PowerShell  (macOS/Linux: cp .env.example .env)

# Mỗi lần chạy: dựng & khởi động Database + Backend + Frontend
docker compose up --build
```

| Thành phần | Địa chỉ |
| :--- | :--- |
| Website (Frontend) | http://localhost:3000 |
| API (Backend) | http://localhost:5000 |
| PostgreSQL trong Docker | `localhost:5433` (user `postgres`, mật khẩu theo `POSTGRES_PASSWORD` trong `.env`) |

> Nếu cổng 3000 hoặc 5433 đã bị chương trình khác dùng, đặt `FRONTEND_PORT` / `DB_PORT` khác trong file `.env`.

- Lần chạy đầu, PostgreSQL tự nạp dữ liệu mẫu từ `docker/db/init.sql` (phim, thể loại, tài khoản demo).
- Dừng hệ thống: `Ctrl + C` hoặc `docker compose down`. Xóa cả dữ liệu database trong Docker để nạp lại từ đầu: `docker compose down -v`.
- Video tải lên được lưu ở `movie-cms/backend/public/videos/` trên máy thật (dùng chung với container). Các file video **không** được đưa lên GitHub vì dung lượng lớn — khi clone sang máy khác, những tập phim dùng video tải lên sẽ không phát được, các tập dùng link YouTube/HLS vẫn phát bình thường.

### Cách 2: Chạy thủ công (cài PostgreSQL trên máy)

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
# Chỉnh sửa file .env (xem bảng biến môi trường bên dưới)

# 4. Đồng bộ Schema vào Database PostgreSQL
npx prisma db push

# 5. Khởi động Backend Server
npm start
# Backend sẽ chạy tại: http://localhost:5000 (hoặc theo biến PORT trong .env)
```

#### Các biến môi trường của Backend (`movie-cms/backend/.env`)

| Biến | Bắt buộc | Ý nghĩa |
| :--- | :---: | :--- |
| `DATABASE_URL` | ✅ | Chuỗi kết nối PostgreSQL, ví dụ `postgresql://postgres:password@localhost:5432/movie_db?schema=public` |
| `JWT_SECRET` | ✅ | Khóa bí mật ký token đăng nhập. **Server sẽ không khởi động nếu thiếu.** Tạo chuỗi ngẫu nhiên bằng lệnh: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `PORT` | | Cổng chạy server (mặc định `5000`) |
| `TMDB_API_KEY` | | Chỉ cần khi chạy script cào dữ liệu mẫu `node crawl.js` / `node fix-missing-data.js`. Lấy tại [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api) |

> ⚠️ File `.env` chứa thông tin bí mật và đã được đưa vào `.gitignore` — **không commit file này lên GitHub**.

### Bước 2: Cài đặt & Khởi chạy Frontend
Mở một cửa sổ Terminal mới:
```bash
# 1. Di chuyển vào thư mục frontend
cd movie-cms/frontend

# 2. Cài đặt các gói phụ thuộc
npm install

# 3. (Tùy chọn) Tạo file .env nếu muốn trỏ sang Backend Deploy
cp .env.example .env

# 4. Khởi động Vite Dev Server
npm run dev
# Frontend sẽ chạy tại: http://localhost:5173
```

### Cách 3: Deploy trực tuyến (Vercel + Render + Neon, miễn phí)

| Thành phần | Dịch vụ | Địa chỉ |
| :--- | :--- | :--- |
| Giao diện (React) | Vercel | https://project1-filmweb.vercel.app |
| Máy chủ API (Express) | Render, gói Free, chạy bằng `movie-cms/backend/Dockerfile` | https://project1-filmweb.onrender.com |
| Cơ sở dữ liệu | Neon PostgreSQL, vùng Singapore | (chuỗi kết nối giữ bí mật) |

**Các bước:**

1. **Neon:** tạo project, bấm *Connect*, tắt *Connection pooling* rồi copy chuỗi kết nối. Nạp dữ liệu mẫu một lần từ thư mục gốc dự án:
   ```bash
   # PowerShell
   docker run --rm -v "${PWD}\docker\db:/data" postgres:18-alpine psql "<DATABASE_URL>" -v ON_ERROR_STOP=1 -f /data/init.sql
   # Git Bash
   MSYS_NO_PATHCONV=1 docker run --rm -v "$(pwd -W)/docker/db:/data" postgres:18-alpine psql "<DATABASE_URL>" -v ON_ERROR_STOP=1 -f /data/init.sql
   ```
2. **Render:** *New → Web Service* từ repo, Root Directory `movie-cms/backend`, Region Singapore, gói Free. Biến môi trường: `DATABASE_URL` (chuỗi Neon), `JWT_SECRET` (chuỗi ngẫu nhiên mới), `CORS_ORIGIN` (địa chỉ Vercel).
3. **Vercel:** *Add New → Project* từ repo, Root Directory `movie-cms/frontend`, Framework Vite. Biến môi trường `VITE_API_URL` = địa chỉ Render (phải đặt trước khi build). File `movie-cms/frontend/vercel.json` đưa mọi đường dẫn về `index.html` để mở thẳng `/movie/:id` không bị 404.
4. Mỗi lần push lên nhánh `master`, Render và Vercel tự deploy lại.

**Giới hạn của gói miễn phí:**

- Render ngủ sau 15 phút không có truy cập; lần mở đầu tiên phải chờ khoảng 1 phút.
- Ổ đĩa của Render không lưu lâu dài: video và ảnh tải lên ở bản online sẽ mất khi máy chủ khởi động lại hoặc ngủ. Bản online nên dùng link video công khai (YouTube, MP4, HLS); muốn thử tải video lớn thì chạy bằng Docker trên máy (Cách 1).

---

##  7. TÀI KHOẢN TRẢI NGHIỆM DEMO (TEST ACCOUNTS)

| Vai trò | Email | Mật khẩu | Mục đích sử dụng |
| :--- | :--- | :---: | :--- |
| **Quản trị viên (ADMIN)** | `truong@gmail.com` | `123456` | Trải nghiệm toàn bộ Dashboard, Quản lý phim, Quản lý user, Thùng rác |
| **Người dùng (USER)** | `sinhvien@gmail.com`| `123456` | Trải nghiệm Xem phim, Bookmark, Đánh giá nhận xét, Đổi mật khẩu |

> Trang đăng nhập có nút **"Điền nhanh"** cho các tài khoản trên. Hộp **Demo Admin** chỉ hiện khi chạy trên máy (`npm run dev`, hoặc Docker với `VITE_SHOW_ADMIN_DEMO=true`, mặc định đã bật). Bản trực tuyến trên Vercel chỉ hiện hộp **Demo User**, và tài khoản quản trị ở bản trực tuyến dùng mật khẩu riêng, không công khai.

---

##  8. LỘ TRÌNH ĐỒ ÁN 8 TUẦN (WORKFLOW IT3150 HUST)

- [x] **Tuần 1 - 2 (Phase 1):** Xác định Scope, Chọn Tech Stack, Thiết kế ERD Database.
- [x] **Tuần 3 - 4 (Phase 2):** Database Migrations, API RESTful CRUD, Xác thực JWT, Crawl dữ liệu mẫu.
- [x] **Tuần 5 - 6 (Phase 3):** Tích hợp Video Player, Bookmark, Continue Watching, Admin Dashboard, Reviews & Hoàn thành tài liệu API Spec.
- [x] **Tuần 7 (Phase 4 - Đã xong bước chuẩn bị):** Tối ưu UI (Lucide SVG, Live Search, Quality Selector, 404), Upload Media, chuẩn hóa `VITE_API_URL` & `dotenv` sẵn sàng Deploy Cloud (Vercel + Render + Neon/Supabase).
- [x] **Tuần 8 (Phase 4 - Gia cố & Tái cấu trúc):** Bắt buộc `JWT_SECRET`, kiểm tra lại tài khoản/quyền trong DB ở mỗi request, đưa API key ra `.env`, tự đăng xuất khi gặp lỗi 401, chặn xem bookmark của người khác; sạch ESLint, lazy-load giảm dung lượng trang chủ (~1.28 MB → ~370 KB); tách trang Admin 4.600+ dòng thành các component theo chức năng.
- [ ] **Tuần 8 (Phase 4 - Tiếp theo):** Triển khai Cloud (nếu cần), soạn thảo Quyển Báo cáo kỹ thuật (PDF/Word), Slide bảo vệ & Video Demo.

---

*Dự án thuộc học phần IT3150 - Đại học Bách Khoa Hà Nội. Nghiêm cấm sao chép vì mục đích thương mại.*
