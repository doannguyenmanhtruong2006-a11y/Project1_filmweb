# TÀI LIỆU ĐẶC TẢ API HỆ THỐNG FILMWEB (API SPECIFICATION)

> **Học phần:** IT3150 - Project 1 (Hệ thống Quản lý Danh mục & Phát trực tuyến Phim)  
> **Đại học:** Đại học Bách Khoa Hà Nội (HUST)  
> **Phiên bản:** 1.5.0 (xem [Lịch sử thay đổi](#lịch-sử-thay-đổi) ở cuối tài liệu)  
> **Base URL:** `http://localhost:5000` (hoặc biến môi trường `VITE_API_URL` khi deploy)  
> **Định dạng dữ liệu:** `application/json` (riêng Upload file dùng `multipart/form-data`)  
> **Cơ chế xác thực:** JSON Web Token (JWT) qua Header `Authorization: Bearer <token>` hoặc `<token>`

---

## MỤC LỤC
1. [Quy ước chung & Mã lỗi HTTP](#1-quy-ước-chung--mã-lỗi-http)
2. [Nhóm 1: Xác thực & Hồ sơ Cá nhân (Authentication & Profile)](#nhóm-1-xác-thực--hồ-sơ-cá-nhân)
3. [Nhóm 2: Quản lý Phim (Movies Management)](#nhóm-2-quản-lý-phim)
4. [Nhóm 3: Quản lý Thể loại (Genres Management)](#nhóm-3-quản-lý-thể-loại)
5. [Nhóm 4: Quản lý Tập phim & Video Stream (Episodes Management)](#nhóm-4-quản-lý-tập-phim--video-stream)
6. [Nhóm 5: Quản lý Người dùng & Phân quyền (Admin Users)](#nhóm-5-quản-lý-người-dùng--phân-quyền)
7. [Nhóm 6: Danh sách Phim Yêu thích (Bookmarks)](#nhóm-6-danh-sách-phim-yêu-thích)
8. [Nhóm 7: Đánh giá & Bình luận Khán giả (Reviews & Ratings)](#nhóm-7-đánh-giá--bình-luận-khán-giả)
9. [Nhóm 8: Bảng điều khiển Quản trị (Admin Dashboard Stats)](#nhóm-8-bảng-điều-khiển-quản-trị)
10. [Nhóm 9: Tải lên Media - Video & Ảnh Poster (Upload)](#nhóm-9-tải-lên-media---video--ảnh-poster)

---

## 1. QUY ƯỚC CHUNG & MÃ LỖI HTTP

### 1.1. Phân quyền truy cập (Authorization Levels)
* **Public:** Mọi người dùng đều có thể truy cập mà không cần đăng nhập.
* **User:** Bắt buộc đăng nhập, gửi kèm JWT Token hợp lệ trong Header `Authorization`. Ở mỗi request, Backend đọc lại tài khoản trong Database: tài khoản đã bị chuyển vào thùng rác sẽ bị từ chối dù token còn hạn.
* **Admin:** Bắt buộc có JWT Token và tài khoản phải có `role = "ADMIN"` **trong Database tại thời điểm gọi API** (không dựa vào `role` ghi trong token — Admin bị hạ quyền sẽ mất quyền ngay lập tức).

### 1.2. Mã phản hồi HTTP (HTTP Status Codes)
* `200 OK`: Yêu cầu thực hiện thành công.
* `201 Created`: Tạo tài nguyên mới thành công.
* `400 Bad Request`: Dữ liệu gửi lên không hợp lệ hoặc thiếu trường bắt buộc.
* `401 Unauthorized`: Chưa đăng nhập, Token hết hạn / không hợp lệ, hoặc tài khoản đã bị khóa (chuyển vào thùng rác). Frontend tự đăng xuất và chuyển về trang Đăng nhập khi nhận mã này.
* `403 Forbidden`: Không có quyền hạn thực hiện (ví dụ: User gọi API của Admin).
* `404 Not Found`: Không tìm thấy tài nguyên theo ID yêu cầu.
* `500 Internal Server Error`: Lỗi phát sinh từ máy chủ Backend.

---

## NHÓM 1: XÁC THỰC & HỒ SƠ CÁ NHÂN

### 1.1. Đăng ký tài khoản mới
* **Endpoint:** `POST /register`
* **Quyền hạn:** `Public`
* **Request Body (JSON):**
  ```json
  {
    "username": "Nguyen Van A",
    "email": "nguyenvana@gmail.com",
    "password": "mypassword123"
  }
  ```
* **Response Thành công (`201 Created`):**
  ```json
  {
    "message": "Đăng ký thành công!",
    "user": {
      "id": 6,
      "username": "Nguyen Van A",
      "email": "nguyenvana@gmail.com",
      "role": "USER",
      "created_at": "2026-11-21T10:00:00.000Z"
    }
  }
  ```
* **Response Thất bại (`400 Bad Request`):**
  ```json
  {
    "error": "Email này đã được sử dụng"
  }
  ```

---

### 1.2. Đăng nhập hệ thống
* **Endpoint:** `POST /login`
* **Quyền hạn:** `Public`
* **Request Body (JSON):**
  ```json
  {
    "email": "truong@gmail.com",
    "password": "123456"
  }
  ```
* **Response Thành công (`200 OK`):**
  ```json
  {
    "message": "Đăng nhập thành công",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "username": "Truong Admin",
      "email": "truong@gmail.com",
      "role": "ADMIN"
    }
  }
  ```
* **Response Thất bại (`401 Unauthorized`):**
  ```json
  {
    "error": "Mật khẩu không chính xác"
  }
  ```

---

### 1.3. Lấy thông tin hồ sơ của tôi
* **Endpoint:** `GET /users/me`
* **Quyền hạn:** `User / Admin` (Cần Token)
* **Response Thành công (`200 OK`):**
  ```json
  {
    "id": 1,
    "username": "Truong Admin",
    "email": "truong@gmail.com",
    "role": "ADMIN",
    "created_at": "2026-10-25T08:00:00.000Z",
    "bookmarks_count": 5
  }
  ```

---

### 1.4. Cập nhật họ tên hiển thị
* **Endpoint:** `PUT /users/profile`
* **Quyền hạn:** `User / Admin` (Cần Token)
* **Request Body (JSON):**
  ```json
  {
    "username": "Trường IT3150 HUST"
  }
  ```
* **Response Thành công (`200 OK`):**
  ```json
  {
    "message": "Cập nhật hồ sơ thành công!",
    "user": {
      "id": 1,
      "username": "Trường IT3150 HUST",
      "email": "truong@gmail.com",
      "role": "ADMIN"
    }
  }
  ```

---

### 1.5. Tự đổi mật khẩu tài khoản
* **Endpoint:** `PUT /users/change-password`
* **Quyền hạn:** `User / Admin` (Cần Token)
* **Request Body (JSON):**
  ```json
  {
    "currentPassword": "oldpass123",
    "newPassword": "newpass456"
  }
  ```
* **Ràng buộc:** `newPassword` tối thiểu **6 ký tự** (giống khi đăng ký).
* **Response Thất bại (`400 Bad Request`):** Thiếu trường, mật khẩu mới quá ngắn, hoặc `"Mật khẩu hiện tại không chính xác!"`.
* **Response Thành công (`200 OK`):**
  ```json
  {
    "message": "Đổi mật khẩu thành công! Vui lòng sử dụng mật khẩu mới trong lần đăng nhập tiếp theo."
  }
  ```

---

## NHÓM 2: QUẢN LÝ PHIM

### 2.1. Lấy danh sách phim hoạt động
* **Endpoint:** `GET /movies`
* **Quyền hạn:** `Public`
* **Response Thành công (`200 OK`):** Mảng danh sách các bộ phim kèm danh sách thể loại liên kết.
  ```json
  [
    {
      "id": 11,
      "title": "Inception",
      "description": "Kẻ trộm tài liệu bí mật qua công nghệ chia sẻ giấc mơ...",
      "thumbnail_url": "https://image.tmdb.org/t/p/w500/...",
      "trailer_url": "https://www.youtube.com/watch?v=YoHD9XEInc0",
      "release_year": 2010,
      "view_count": 15,
      "imdb_score": 8.8,
      "duration_min": 148,
      "age_rating": "PG-13",
      "director": "Christopher Nolan",
      "country": "Mỹ",
      "genres": [
        { "id": 1, "name": "Hành Động" },
        { "id": 5, "name": "Khoa Học Viễn Tưởng" }
      ]
    }
  ]
  ```

---

### 2.2. Lấy chi tiết 1 bộ phim
* **Endpoint:** `GET /movies/:id`
* **Quyền hạn:** `Public`
* **Response Thành công (`200 OK`):** Chi tiết đầy đủ thông tin phim, thể loại và đạo diễn.

---

### 2.3. Tăng lượt xem phim (Increment View Count)
* **Endpoint:** `POST /movies/:id/view`
* **Quyền hạn:** `Public` (Kích hoạt tự động khi người dùng xem phim từ 5 giây trở lên)
* **Response Thành công (`200 OK`):**
  ```json
  {
    "message": "Đã tăng lượt xem cho phim \"Dune: Hành Tinh Cát 2\"!",
    "view_count": 16
  }
  ```
* **Response Thất bại (`404 Not Found`):** Phim không tồn tại hoặc đã nằm trong Thùng rác (không tăng lượt xem).

---

### 2.4. Thêm phim mới
* **Endpoint:** `POST /movies`
* **Quyền hạn:** `Admin` (Cần Token Admin)
* **Request Body (JSON):**
  ```json
  {
    "title": "Interstellar",
    "description": "Hành trình xuyên không gian tìm kiếm ngôi nhà mới cho nhân loại...",
    "release_year": 2014,
    "thumbnail_url": "https://image.tmdb.org/t/p/w500/...",
    "trailer_url": "https://www.youtube.com/watch?v=zSWdZVtXT7E",
    "imdb_score": 8.7,
    "age_rating": "P",
    "duration_min": 169,
    "director": "Christopher Nolan",
    "country": "Mỹ",
    "genre_ids": [1, 5]
  }
  ```
* **Response Thành công (`201 Created`):** Trả về bản ghi phim vừa tạo kèm các thể loại liên kết.

---

### 2.5. Cập nhật thông tin phim
* **Endpoint:** `PUT /movies/:id`
* **Quyền hạn:** `Admin` (Cần Token Admin)
* **Request Body (JSON):** Cập nhật bất kỳ trường nào cần sửa (title, description, genre_ids...).

---

### 2.6. Chuyển phim vào Thùng rác (Xóa mềm - Soft Delete)
* **Endpoint:** `DELETE /movies/:id`
* **Quyền hạn:** `Admin` (Cần Token Admin)
* **Response Thành công (`200 OK`):**
  ```json
  {
    "message": "Đã chuyển phim \"Inception\" vào Thùng rác!",
    "movieId": 11
  }
  ```

---

### 2.7. Xem danh sách phim trong Thùng rác
* **Endpoint:** `GET /movies/trash`
* **Quyền hạn:** `Admin` (Cần Token Admin)
* **Response Thành công (`200 OK`):** Danh sách các phim có `is_deleted = true`, kèm thời điểm xóa `deleted_at`.

---

### 2.8. Khôi phục phim từ Thùng rác
* **Endpoint:** `PUT /movies/:id/restore`
* **Quyền hạn:** `Admin` (Cần Token Admin)
* **Response Thành công (`200 OK`):**
  ```json
  {
    "message": "Đã khôi phục thành công phim \"Inception\"!"
  }
  ```

---

### 2.9. Xóa vĩnh viễn phim khỏi Database (Hard Delete)
* **Endpoint:** `DELETE /movies/:id/force`
* **Quyền hạn:** `Admin` (Cần Token Admin)
* **Response Thành công (`200 OK`):** Xóa hoàn toàn bản ghi khỏi PostgreSQL (kèm xóa cascade các tập và bookmark).

---

## NHÓM 3: QUẢN LÝ THỂ LOẠI

| Method | Endpoint | Quyền hạn | Mô tả chức năng |
| :--- | :--- | :--- | :--- |
| `GET` | `/genres` | `Public` | Lấy toàn bộ thể loại hoạt động kèm số lượng phim (`movie_count`) |
| `POST` | `/genres` | `Admin` | Thêm thể loại mới (kiểm tra trùng tên) |
| `PUT` | `/genres/:id` | `Admin` | Đổi tên thể loại |
| `DELETE` | `/genres/:id` | `Admin` | Chuyển thể loại vào Thùng rác |
| `GET` | `/genres/trash` | `Admin` | Xem danh sách thể loại đã xóa |
| `PUT` | `/genres/:id/restore`| `Admin` | Khôi phục thể loại và tự động gán lại nhãn cho các phim |
| `DELETE` | `/genres/:id/force`| `Admin` | Xóa vĩnh viễn thể loại khỏi cơ sở dữ liệu |

---

## NHÓM 4: QUẢN LÝ TẬP PHIM & VIDEO STREAM

### 4.1. Lấy danh sách tập phim theo phim
* **Endpoint:** `GET /movies/:id/episodes`
* **Quyền hạn:** `Public`
* **Response Thành công (`200 OK`):**
  ```json
  [
    {
      "id": 238,
      "movie_id": 11,
      "episode_number": 1,
      "video_url": "https://vjs.zencdn.net/v/oceans.mp4"
    },
    {
      "id": 239,
      "movie_id": 11,
      "episode_number": 2,
      "video_url": "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8"
    }
  ]
  ```

---

### 4.2. Thêm tập phim mới
* **Endpoint:** `POST /episodes`
* **Quyền hạn:** `Admin` (Cần Token Admin)
* **Request Body (JSON):**
  ```json
  {
    "movie_id": 11,
    "episode_number": 3,
    "video_url": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
  }
  ```

---

### 4.3. Cập nhật tập phim
* **Endpoint:** `PUT /episodes/:id`
* **Quyền hạn:** `Admin` (Cần Token Admin)

---

### 4.4. Xóa tập phim
* **Endpoint:** `DELETE /episodes/:id`
* **Quyền hạn:** `Admin` (Cần Token Admin)

---

## NHÓM 5: QUẢN LÝ NGƯỜI DÙNG & PHÂN QUYỀN

### 5.1. Danh sách người dùng hoạt động
* **Endpoint:** `GET /users`
* **Quyền hạn:** `Admin` (Cần Token Admin)

### 5.2. Tạo tài khoản mới bởi Admin
* **Endpoint:** `POST /users`
* **Quyền hạn:** `Admin` (Cần Token Admin)
* **Request Body:** `{ "username": "Mod", "email": "mod@gmail.com", "password": "123456", "role": "ADMIN" }`
* **Ràng buộc:** `password` tối thiểu **6 ký tự**; email không được trùng tài khoản đã có.

### 5.3. Cập nhật vai trò / thông tin người dùng
* **Endpoint:** `PUT /users/:id`
* **Quyền hạn:** `Admin` (Cần Token Admin)

### 5.4. Xóa mềm người dùng (Khóa tài khoản)
* **Endpoint:** `DELETE /users/:id`
* **Quyền hạn:** `Admin` (Cần Token Admin)

### 5.5. Xem thùng rác người dùng & Khôi phục & Xóa vĩnh viễn
* `GET /users/trash`: Xem danh sách user bị khóa.
* `PUT /users/:id/restore`: Khôi phục tài khoản hoạt động trở lại.
* `DELETE /users/:id/force`: Xóa vĩnh viễn tài khoản khỏi PostgreSQL.

---

## NHÓM 6: DANH SÁCH PHIM YÊU THÍCH (BOOKMARKS)

### 6.1. Bật/Tắt lưu phim yêu thích (Toggle Bookmark)
* **Endpoint:** `POST /bookmarks/toggle/:id`
* **Quyền hạn:** `User / Admin` (Cần Token)
* **Response Thành công (`200 OK`):**
  ```json
  {
    "is_bookmarked": true,
    "message": "Đã thêm phim vào danh sách yêu thích!"
  }
  ```
  *(Khi gọi lại lần 2 sẽ trả về `is_bookmarked: false` kèm thông báo "Đã bỏ lưu phim...")*

---

### 6.2. Kiểm tra phim đã lưu chưa
* **Endpoint:** `GET /bookmarks/check/:id`
* **Quyền hạn:** `User / Admin` (Cần Token)
* **Response:** `{ "is_bookmarked": true }`

---

### 6.3. Lấy danh sách phim yêu thích của tôi
* **Endpoint:** `GET /bookmarks`
* **Quyền hạn:** `User / Admin` (Cần Token)
* **Response Thành công (`200 OK`):** Danh sách các bookmark kèm đầy đủ thông tin chi tiết của bộ phim (`m.title`, `m.thumbnail_url`, `m.imdb_score`...).

---

### 6.4. Xem danh sách yêu thích theo ID người dùng (endpoint cũ, giữ để tương thích)
* **Endpoint:** `GET /users/:id/bookmarks`
* **Quyền hạn:** **Chủ tài khoản** (`:id` trùng với người đang đăng nhập) hoặc `Admin`
* **Response Thất bại (`403 Forbidden`):** `{ "error": "Bạn không có quyền xem danh sách yêu thích của người khác!" }`

---

## NHÓM 7: ĐÁNH GIÁ & BÌNH LUẬN KHÁN GIẢ (REVIEWS)

### 7.1. Lấy danh sách đánh giá của 1 phim
* **Endpoint:** `GET /movies/:id/reviews`
* **Quyền hạn:** `Public`
* **Response Thành công (`200 OK`):**
  ```json
  {
    "average_rating": 4.8,
    "total_reviews": 5,
    "reviews": [
      {
        "id": 1,
        "rating": 5,
        "comment": "Phim quá xuất sắc, kỹ xảo và âm thanh đỉnh cao!",
        "created_at": "2026-11-21T10:30:00.000Z",
        "user": {
          "id": 1,
          "username": "Truong Admin",
          "email": "truong@gmail.com",
          "role": "ADMIN"
        }
      }
    ]
  }
  ```

---

### 7.2. Gửi nhận xét & chấm điểm sao (1 - 5 sao)
* **Endpoint:** `POST /movies/:id/reviews`
* **Quyền hạn:** `User / Admin` (Cần Token)
* **Request Body (JSON):**
  ```json
  {
    "rating": 5,
    "comment": "Xem xong tập 1 thấy cuốn hút thực sự, chấm 5 sao!"
  }
  ```
* **Response Thành công (`201 Created`):**
  ```json
  {
    "message": "Đã gửi đánh giá thành công!",
    "review": {
      "id": 2,
      "rating": 5,
      "comment": "Xem xong tập 1 thấy cuốn hút thực sự, chấm 5 sao!",
      "created_at": "2026-11-21T11:00:00.000Z",
      "user": { "id": 1, "username": "Truong Admin" }
    }
  }
  ```
* **Response Thất bại:** `400` nếu `rating` ngoài khoảng 1–5; `404` nếu phim không tồn tại hoặc đã nằm trong Thùng rác.
* *(Mỗi người dùng chỉ có 1 đánh giá cho mỗi phim — gửi lại sẽ cập nhật đánh giá cũ.)*

---

### 7.3. Xóa bình luận
* **Endpoint:** `DELETE /reviews/:id`
* **Quyền hạn:** `Tác giả bài viết` hoặc `Admin` (Cần Token)
* **Response:** `{ "message": "Đã xóa đánh giá thành công!" }`

---

## NHÓM 8: BẢNG ĐIỀU KHIỂN QUẢN TRỊ (ADMIN DASHBOARD)

### 8.1. Lấy toàn bộ số liệu thống kê hệ thống
* **Endpoint:** `GET /admin/dashboard-stats`
* **Quyền hạn:** `Admin` (Cần Token Admin)
* **Response Thành công (`200 OK`):**
  ```json
  {
    "summary": {
      "total_movies": 120,
      "total_users": 2,
      "total_episodes": 240,
      "total_reviews": 12,
      "total_views": 1540,
      "avg_imdb": 7.3,
      "trash_count": 3,
      "trash_movies_count": 2,
      "trash_genres_count": 1,
      "trash_users_count": 0
    },
    "top_viewed_movies": [
      {
        "id": 11,
        "title": "Inception",
        "thumbnail_url": "...",
        "release_year": 2010,
        "view_count": 120,
        "imdb_score": 8.8
      }
    ],
    "top_rated_movies": [
      {
        "id": 12,
        "title": "The Dark Knight",
        "thumbnail_url": "...",
        "release_year": 2008,
        "imdb_score": 9.0,
        "view_count": 95,
        "director": "Christopher Nolan"
      }
    ],
    "genre_distribution": [
      { "id": 1, "name": "Hành Động", "count": 45 },
      { "id": 2, "name": "Phiêu Lưu", "count": 38 }
    ],
    "recent_reviews": [
      {
        "id": 1,
        "rating": 5,
        "comment": "Phim hay tuyệt vời!",
        "created_at": "2026-11-21T10:00:00.000Z",
        "user": { "username": "Truong" },
        "movie": { "title": "Inception" }
      }
    ]
  }
  ```

---

## NHÓM 9: TẢI LÊN MEDIA - VIDEO & ẢNH POSTER

### 9.1. Upload file Video (Phim / Trailer) từ máy tính lên Server
* **Endpoint:** `POST /upload/video`
* **Quyền hạn:** `Admin` (Cần Token Admin)
* **Content-Type:** `multipart/form-data`
* **Form Field:** `video` (Hỗ trợ `.mp4`, `.mkv`, `.webm`, `.avi`, `.mov`, `.m4v`, `.ts`; dung lượng tối đa **2GB**)
* **Thư mục lưu trữ & Static Route:** Lưu vào `backend/public/videos/` và phục vụ trực tiếp qua `GET /videos/:filename` (hỗ trợ HTTP Range Requests để tua video mượt).
* **Response Thành công (`200 OK`):**
  ```json
  {
    "message": "Tải lên video thành công!",
    "filename": "1795512113445_my_movie.mp4",
    "size": 52428800,
    "url": "http://localhost:5000/videos/1795512113445_my_movie.mp4"
  }
  ```

---

### 9.2. Upload file Ảnh Poster / Thumbnail từ máy tính lên Server
* **Endpoint:** `POST /upload/image`
* **Quyền hạn:** `Admin` (Cần Token Admin)
* **Content-Type:** `multipart/form-data`
* **Form Field:** `image` (Hỗ trợ `.jpg`, `.jpeg`, `.png`, `.webp`, `.gif`; dung lượng tối đa **20MB**)
* **Thư mục lưu trữ & Static Route:** Lưu vào `backend/public/uploads/` và phục vụ qua `GET /uploads/:filename`.
* **Response Thành công (`200 OK`):**
  ```json
  {
    "message": "Tải lên ảnh thành công!",
    "filename": "1795512150000_poster.jpg",
    "size": 245120,
    "url": "http://localhost:5000/uploads/1795512150000_poster.jpg"
  }
  ```

---

## LỊCH SỬ THAY ĐỔI

### 1.5.0 (Tuần 8)
* **Bảo mật:** `JWT_SECRET` bắt buộc khai báo trong `.env` (server không khởi động nếu thiếu). Mỗi request đọc lại tài khoản trong Database: tài khoản bị khóa nhận `401`, quyền Admin lấy theo Database.
* `GET /users/:id/bookmarks`: chỉ chủ tài khoản hoặc Admin được xem (trước đây mọi người dùng đăng nhập đều xem được).
* `PUT /users/change-password`: mật khẩu mới tối thiểu 6 ký tự (trước đây 3).
* `POST /movies/:id/view` và `POST /movies/:id/reviews`: trả `404` với phim đã nằm trong Thùng rác.
* Sửa tài liệu cho khớp mã nguồn: trường `currentPassword` (không phải `oldPassword`), `bookmarks_count` trong `GET /users/me`, nội dung phản hồi của `POST /movies/:id/view`.

