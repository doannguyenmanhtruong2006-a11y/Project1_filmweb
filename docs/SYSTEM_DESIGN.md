# TÀI LIỆU PHÂN TÍCH & THIẾT KẾ HỆ THỐNG (SYSTEM DESIGN)

> **Dự án:** FILMWEB - Nền tảng Xem phim Trực tuyến & Quản trị Nội dung (CMS)  
> **Học phần:** IT3150 - Project 1 | Đại học Bách Khoa Hà Nội (HUST)  
> **Công nghệ áp dụng:** React 19 (Vite), Tailwind CSS, Lucide Icons, Video.js, Node.js (Express + Multer), Prisma ORM, PostgreSQL.

---

## 1. KIẾN TRÚC TỔNG THỂ HỆ THỐNG (SYSTEM ARCHITECTURE)

Hệ thống được thiết kế theo mô hình **Client - Server** phân tầng (3-Tier Architecture) giúp tách biệt hoàn toàn giữa giao diện người dùng, logic xử lý nghiệp vụ và lưu trữ dữ liệu.

```mermaid
graph TD
    Client["Client Layer (Frontend)<br>React 19 + Vite + Tailwind CSS + Lucide + Video.js"]
    Server["Application Layer (Backend)<br>Node.js + Express RESTful API + JWT + Multer Static Media"]
    DB[("Data Layer (Database)<br>PostgreSQL 16 + Prisma ORM Client")]

    Client -- "HTTP / JSON REST Request<br>(Kèm Bearer Token)" --> Server
    Server -- "JSON Response Data<br>(Status 200, 201, 400, 401...)" --> Client
    Server -- "Prisma Client ORM Queries<br>(findMany, create, update, delete)" --> DB
    DB -- "PostgreSQL Records / Tables" --> Server
```

### 1.1. Tổ chức mã nguồn theo tầng

**Tầng Backend (`movie-cms/backend`)**
- `server.js`: khởi động Express, kiểm tra biến môi trường bắt buộc (`JWT_SECRET`), gắn 9 nhóm router.
- `routes/`: mỗi nhóm nghiệp vụ một file (`auth`, `movies`, `genres`, `episodes`, `bookmarks`, `reviews`, `users`, `dashboard`, `upload`).
- `middleware/auth.js`: `verifyToken` và `verifyAdmin` dùng chung cho mọi router.
- `lib/prisma.js`: **một** `PrismaClient` dùng chung toàn server (tránh mở quá nhiều kết nối tới PostgreSQL).

**Tầng Frontend (`movie-cms/frontend/src`)**
- `pages/`: các trang chính (Trang chủ, Chi tiết phim, Đăng nhập, 404) và thư mục `pages/admin/` cho trang quản trị.
- `config/http.js`: bộ chặn (interceptor) Axios dùng chung — tự đăng xuất khi Backend trả về `401`.
- `components/`, `hooks/`, `utils/`: thành phần giao diện và logic dùng lại (VideoPlayer, ProtectedRoute, `useScrolled`, `getYouTubeId`).

Trang quản trị được chia theo chức năng thay vì dồn vào một file:

```mermaid
graph TD
    AP["AdminPage<br>(khung trang + chọn màn hình)"]
    UD["useAdminData<br>(dữ liệu dùng chung + fetchData)"]
    API["adminApi<br>(ghép Base URL + gắn token)"]
    SB["AdminSidebar"]
    V1["DashboardView"]
    V2["MoviesView<br>+ EpisodesModal"]
    V3["GenresView<br>+ GenreFormModal"]
    V4["UsersView<br>+ UserFormModal"]
    V5["TrashView<br>(3 tab Phim / Thể loại / Người dùng)"]
    MF["MovieFormModal<br>(dùng chung cho Dashboard & Movies)"]

    AP --> UD
    AP --> SB
    AP --> V1 & V2 & V3 & V4 & V5
    AP --> MF
    UD --> API
    V2 & V3 & V4 & V5 & MF --> API
```

Mỗi màn hình tự quản lý trạng thái riêng của nó (ô tìm kiếm, phân trang, modal đang mở); chỉ danh sách dữ liệu dùng chung nằm trong `useAdminData`.

---

## 2. PHÂN TÍCH YÊU CẦU & BIỂU ĐỒ USE CASE (USE CASE DIAGRAM)

### 2.1. Các tác nhân trong hệ thống (Actors)
1. **Khách vãng lai (Guest):** Xem danh sách phim, tìm kiếm, lọc đa tiêu chí, xem trailer, xem thông tin phim, xem video các tập phim.
2. **Thành viên đã đăng ký (User):** Kế thừa toàn bộ quyền của Khách, có thêm: Đăng nhập/Đăng xuất, Quản lý hồ sơ, Đổi mật khẩu, Lưu/Bỏ lưu phim yêu thích (Bookmarks), Đánh giá số sao (1-5 sao) và để lại bình luận cho phim.
3. **Quản trị viên (Admin):** Kế thừa toàn bộ quyền của User, có toàn quyền quản trị CMS: Xem Dashboard thống kê số liệu, Thêm/Sửa/Xóa phim, Quản lý tập phim & link video stream, Quản lý danh mục thể loại, Quản lý tài khoản và phân quyền, Xóa/Khôi phục thùng rác (Soft Delete/Restore/Force Delete).

```mermaid
graph LR
    Guest(["👤 Khách (Guest)"])
    User(["🙋 Người dùng (User)"])
    Admin(["👑 Quản trị viên (Admin)"])

    Guest --> UC1["Xem danh sách & Lọc phim"]
    Guest --> UC2["Tìm kiếm phim đa tiêu chí"]
    Guest --> UC3["Xem phim & Tiếp tục xem"]
    Guest --> UC4["Đăng ký / Đăng nhập"]

    User --> UC1
    User --> UC2
    User --> UC3
    User --> UC5["Lưu phim yêu thích (Bookmark)"]
    User --> UC6["Đánh giá & Bình luận phim"]
    User --> UC7["Đổi mật khẩu & Cập nhật hồ sơ"]

    Admin --> UC5
    Admin --> UC6
    Admin --> UC7
    Admin --> UC8["Xem Bảng điều khiển (Dashboard)"]
    Admin --> UC9["Quản lý Phim & Tập phim (CRUD)"]
    Admin --> UC10["Quản lý Thể loại (CRUD)"]
    Admin --> UC11["Quản lý Người dùng & Phân quyền"]
    Admin --> UC12["Quản lý Thùng rác (Khôi phục/Xóa vĩnh viễn)"]
    Admin --> UC13["Upload Video/Poster từ máy & Quản lý Trailer"]
```

---

## 3. THIẾT KẾ CƠ SỞ DỮ LIỆU (DATABASE ERD & SCHEMA)

### 3.1. Sơ đồ Quan hệ Thực thể (Entity-Relationship Diagram - ERD)

```mermaid
erDiagram
    USERS ||--o{ BOOKMARKS : "lưu"
    MOVIES ||--o{ BOOKMARKS : "được lưu bởi"
    USERS ||--o{ REVIEWS : "đánh giá"
    MOVIES ||--o{ REVIEWS : "nhận đánh giá"
    MOVIES ||--o{ EPISODES : "chứa"
    MOVIES ||--|{ MOVIE_GENRES : "thuộc"
    GENRES ||--|{ MOVIE_GENRES : "bao gồm"

    USERS {
        int id PK
        string username
        string email UK
        string password
        string role "ADMIN | USER"
        datetime created_at
        boolean is_deleted
        datetime deleted_at
    }

    MOVIES {
        int id PK
        string title
        text description
        string thumbnail_url
        int release_year
        int view_count
        float imdb_score
        string age_rating
        int duration_min
        string director
        string country
        string trailer_url
        boolean is_deleted
        datetime deleted_at
    }

    GENRES {
        int id PK
        string name "không trùng (kiểm tra ở Backend)"
        boolean is_deleted
        datetime deleted_at
    }

    MOVIE_GENRES {
        int movie_id PK, FK
        int genre_id PK, FK
    }

    EPISODES {
        int id PK
        int movie_id FK
        int episode_number
        string video_url
    }

    BOOKMARKS {
        int user_id PK, FK
        int movie_id PK, FK
    }

    REVIEWS {
        int id PK
        int user_id FK
        int movie_id FK
        int rating "1 - 5"
        text comment
        datetime created_at
    }
```

---

### 3.2. Từ điển Dữ liệu (Data Dictionary)

#### Bảng 1: `users` (Tài khoản người dùng & Quản trị)
| Tên cột | Kiểu dữ liệu | Khóa | Cho phép Null | Ý nghĩa |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `INT` (Auto Increment) | **PK** | No | Mã định danh duy nhất của người dùng |
| `username` | `VARCHAR(255)` | | Yes | Tên hiển thị người dùng |
| `email` | `VARCHAR(255)` | **UK** | No | Email đăng nhập (duy nhất) |
| `password` | `VARCHAR(255)` | | No | Mật khẩu băm (Bcrypt 60 ký tự) |
| `role` | `VARCHAR(50)` | | Yes | Vai trò: `"ADMIN"` hoặc `"USER"` (Mặc định: USER) |
| `created_at` | `TIMESTAMP` | | Yes | Thời điểm đăng ký tài khoản |
| `is_deleted` | `BOOLEAN` | | Yes | Đánh dấu xóa mềm vào thùng rác (`true`/`false`) |
| `deleted_at` | `TIMESTAMP` | | Yes | Thời điểm tài khoản bị chuyển vào thùng rác |

#### Bảng 2: `movies` (Danh mục Phim)
| Tên cột | Kiểu dữ liệu | Khóa | Cho phép Null | Ý nghĩa |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `INT` (Auto Increment) | **PK** | No | Mã định danh phim |
| `title` | `VARCHAR(255)` | | No | Tiêu đề phim |
| `description`| `TEXT` | | Yes | Tóm tắt cốt truyện phim |
| `thumbnail_url`| `VARCHAR(255)` | | Yes | Đường dẫn ảnh poster/backdrop |
| `release_year`| `INT` | | Yes | Năm phát hành |
| `view_count` | `INT` | | Yes | Tổng lượt xem tích lũy (Mặc định: 0) |
| `imdb_score` | `FLOAT` | | Yes | Điểm đánh giá IMDb (VD: 8.8) |
| `age_rating` | `VARCHAR(10)` | | Yes | Phân loại độ tuổi (P, C13, C16, C18...) |
| `duration_min`| `INT` | | Yes | Thời lượng phim (phút) |
| `director` | `VARCHAR(100)` | | Yes | Tên đạo diễn |
| `country` | `VARCHAR(50)` | | Yes | Quốc gia sản xuất |
| `trailer_url` | `VARCHAR(500)` | | Yes | Đường dẫn Trailer chính thức (YouTube hoặc file MP4 cục bộ) |
| `is_deleted` | `BOOLEAN` | | Yes | Trạng thái xóa mềm |
| `deleted_at` | `TIMESTAMP` | | Yes | Thời điểm chuyển vào thùng rác |

#### Bảng 3: `genres` (Danh mục Thể loại)
| Tên cột | Kiểu dữ liệu | Khóa | Cho phép Null | Ý nghĩa |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `INT` (Auto Increment) | **PK** | No | Mã thể loại |
| `name` | `VARCHAR(255)` | | No | Tên thể loại (Hành Động, Kinh Dị, v.v.). Không cho phép trùng tên — Backend kiểm tra không phân biệt hoa/thường trước khi thêm/sửa |
| `is_deleted` | `BOOLEAN` | | Yes | Trạng thái xóa mềm |
| `deleted_at` | `TIMESTAMP` | | Yes | Thời điểm xóa mềm |

#### Bảng 4: `movie_genres` (Bảng trung gian Quan hệ Nhiều - Nhiều giữa Phim và Thể loại)
| Tên cột | Kiểu dữ liệu | Khóa | Ràng buộc | Ý nghĩa |
| :--- | :--- | :---: | :--- | :--- |
| `movie_id` | `INT` | **PK, FK** | `ON DELETE CASCADE` | Tham chiếu tới `movies.id` |
| `genre_id` | `INT` | **PK, FK** | `ON DELETE CASCADE` | Tham chiếu tới `genres.id` |

#### Bảng 5: `episodes` (Tập phim & Luồng Video Stream)
| Tên cột | Kiểu dữ liệu | Khóa | Cho phép Null | Ý nghĩa |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `INT` (Auto Increment) | **PK** | No | Mã tập phim |
| `movie_id` | `INT` | **FK** | Yes | Tham chiếu tới `movies.id` |
| `episode_number`| `INT` | | Yes | Số thứ tự tập (1, 2, 3...) |
| `video_url` | `VARCHAR(255)` | | Yes | Đường dẫn stream video (MP4 hoặc HLS `.m3u8`) |

#### Bảng 6: `bookmarks` (Phim yêu thích của Người dùng)
| Tên cột | Kiểu dữ liệu | Khóa | Ràng buộc | Ý nghĩa |
| :--- | :--- | :---: | :--- | :--- |
| `user_id` | `INT` | **PK, FK** | `ON DELETE CASCADE` | Tham chiếu tới `users.id` |
| `movie_id` | `INT` | **PK, FK** | `ON DELETE CASCADE` | Tham chiếu tới `movies.id` |

#### Bảng 7: `reviews` (Đánh giá & Bình luận Khán giả)
| Tên cột | Kiểu dữ liệu | Khóa | Cho phép Null | Ý nghĩa |
| :--- | :--- | :---: | :---: | :--- |
| `id` | `INT` (Auto Increment) | **PK** | No | Mã đánh giá |
| `user_id` | `INT` | **FK** | No | Tham chiếu tới `users.id` (người viết) |
| `movie_id` | `INT` | **FK** | No | Tham chiếu tới `movies.id` (phim được đánh giá) |
| `rating` | `INT` | | No | Điểm số đánh giá từ 1 đến 5 sao |
| `comment` | `TEXT` | | Yes | Nội dung bình luận nhận xét |
| `created_at` | `TIMESTAMP` | | Yes | Thời gian gửi bình luận |

---

## 4. CÁC GIẢI PHÁP KỸ THUẬT NỔI BẬT (HIGHLIGHTED SOLUTIONS)

1. **Bảo mật và Phân quyền JWT (JSON Web Token):**
   - Mật khẩu lưu trữ trong database được mã hóa một chiều qua thuật toán **Bcrypt** với salt round = 10, đảm bảo chống rò rỉ dữ liệu ngay cả khi cơ sở dữ liệu bị lộ.
   - Khi đăng nhập thành công, Server cấp Token ký bằng chữ ký số `HMAC-SHA256` có thời hạn 7 ngày. Mọi yêu cầu nhạy cảm đều đi qua 2 Middleware: `verifyToken` (xác thực tính hợp lệ) và `verifyAdmin` (kiểm tra quyền hạn Quản trị).
   - Khóa ký `JWT_SECRET` **bắt buộc** khai báo trong `.env`; nếu thiếu, server dừng ngay khi khởi động (không dùng giá trị mặc định — tránh việc ai biết giá trị mặc định cũng tự tạo được token ADMIN). Các khóa bên thứ ba (TMDB API Key) cũng được đưa ra `.env`, không ghi cứng trong mã nguồn.
   - **Thu hồi quyền tức thì:** ở mỗi request, `verifyToken` đọc lại tài khoản trong Database. Tài khoản đã bị chuyển vào thùng rác bị từ chối ngay (`401`), và quyền `ADMIN`/`USER` luôn lấy theo Database chứ không theo nội dung token — Admin bị hạ quyền sẽ mất quyền ngay, không phải chờ token 7 ngày hết hạn.
   - **Kiểm soát truy cập theo chủ sở hữu:** danh sách phim yêu thích `GET /users/:id/bookmarks` chỉ chủ tài khoản hoặc Admin được xem; bình luận chỉ tác giả hoặc Admin được xóa.
   - **Phía Frontend:** một bộ chặn Axios dùng chung (`config/http.js`) bắt mọi phản hồi `401` của request có gửi token, tự xóa phiên cũ và chuyển về trang Đăng nhập kèm thông báo "Phiên đăng nhập đã hết hạn hoặc tài khoản đã bị khóa".

2. **Cơ chế Xóa mềm (Soft Delete & Trash Bin):**
   - Áp dụng cho cả 3 bảng chính: `movies`, `genres`, `users`.
   - Khi xóa, hệ thống chỉ cập nhật cờ `is_deleted = true` và ghi nhận timestamp `deleted_at`, không xóa dữ liệu vật lý.
   - Cho phép khôi phục nguyên vẹn 100% dữ liệu bất cứ lúc nào, hoặc dọn dẹp triệt để (Hard Delete) qua giao diện Quản trị Thùng rác.

3. **Trình phát Video Player đa nguồn & Chất lượng linh hoạt (Video.js + YouTube Embed):**
   - Tự động nhận diện nguồn phát: Luồng MP4 cục bộ, truyền phát thích ứng HLS (`application/x-mpegURL` / `.m3u8`), hoặc nhúng trình phát YouTube bản quyền tại chỗ.
   - Tích hợp Chế độ Rạp chiếu phim (Cinema Mode), tua nhanh/lùi 10 giây bằng phím tắt, menu chọn chất lượng (`1080p`, `720p`, `480p`, `Auto`), phát Trailer tại chỗ không rời trang và tự động ghi nhận lượt xem sau 5 giây playback.

4. **Tiếp tục xem (Continue Watching) & Tìm kiếm thông minh không dấu:**
   - Sử dụng `localStorage` phía trình duyệt để lưu lại tiến trình xem (phim nào, tập mấy, dừng ở giây thứ bao nhiêu, `%` hoàn thành) giúp khôi phục tức thì mà không tạo áp lực ghi liên tục lên PostgreSQL.
   - Bộ tìm kiếm Live Search chuẩn hóa Unicode (`normalizeText`) hỗ trợ gõ tiếng Việt không dấu theo tên phim, đạo diễn, quốc gia, năm và thể loại, kèm gợi ý tức thì ngay trên thanh điều hướng.

5. **Tải lên & Phục vụ Media trực tiếp từ máy chủ (Multer + Static Streaming):**
   - Tích hợp `multer` cho phép Quản trị viên tải trực tiếp file video phim/trailer (tối đa 2GB) vào `public/videos/` và ảnh poster (tối đa 20MB) vào `public/uploads/`.
   - Express Static Serving tự động hỗ trợ HTTP Range Requests (`206 Partial Content`) giúp người xem tua nhanh video cục bộ mượt mà.

6. **Tối ưu hiệu năng tải trang (Code-splitting):**
   - Trang Quản trị, trang Xem phim (kèm thư viện Video.js) và trang Đăng nhập được tải theo nhu cầu bằng `React.lazy` + `Suspense`.
   - Người xem vào Trang chủ chỉ phải tải khoảng **370 KB** JavaScript thay vì **1.28 MB** như trước; code quản trị và trình phát video chỉ tải khi mở đúng trang đó.

7. **Chất lượng mã nguồn:**
   - Frontend đạt **0 lỗi ESLint** (bao gồm bộ luật `react-hooks`): không gọi `setState` đồng bộ trong `useEffect`, khai báo đầy đủ dependency, tránh lỗi "giá trị cũ" (stale closure) trong các sự kiện của Video.js.
   - Trang Quản trị được tách từ một file hơn 4.600 dòng thành các component theo chức năng (xem mục 1.1); logic tìm kiếm / chọn nhiều dòng / phân trang của 3 tab Thùng rác dùng chung một hook `useTrashTable`.

