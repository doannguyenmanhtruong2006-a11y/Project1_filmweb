# FILMWEB — Frontend (React 19 + Vite)

Giao diện người xem và trang Quản trị (CMS) của dự án FILMWEB. Hướng dẫn cài đặt toàn bộ hệ thống xem [README ở thư mục gốc](../../README.md).

## Lệnh thường dùng

| Lệnh | Tác dụng |
| :--- | :--- |
| `npm install` | Cài đặt thư viện |
| `npm run dev` | Chạy môi trường phát triển tại `http://localhost:5173` |
| `npm run build` | Đóng gói bản production vào thư mục `dist/` |
| `npm run preview` | Chạy thử bản đã đóng gói |
| `npm run lint` | Kiểm tra mã nguồn bằng ESLint (hiện tại: 0 lỗi) |

## Biến môi trường (`.env`, không bắt buộc)

| Biến | Mặc định | Ý nghĩa |
| :--- | :--- | :--- |
| `VITE_API_URL` | `http://localhost:5000` | Địa chỉ Backend (đổi khi deploy, ví dụ URL của Render) |

## Cấu trúc `src/`

```text
src/
├── App.jsx              # Định tuyến; trang Admin, Xem phim, Đăng nhập được tải theo nhu cầu (React.lazy)
├── main.jsx             # Điểm khởi động, nạp config/http.js
├── config/
│   ├── api.js           # API_BASE_URL (đọc từ VITE_API_URL)
│   └── http.js          # Interceptor Axios: gặp 401 khi có token → xóa phiên, chuyển về /login?expired=1
├── hooks/useScrolled.js # Thanh menu chuyển sang nền đặc khi cuộn trang
├── utils/video.js       # getYouTubeId()
├── components/          # VideoPlayer (Video.js + YouTube), ProfileModal, ProtectedRoute
└── pages/
    ├── HomePage.jsx     # Trang chủ: banner, Tiếp tục xem, tìm kiếm & bộ lọc, phân trang
    ├── MovieDetail.jsx  # Chi tiết phim, trailer, trình phát tập phim, đánh giá
    ├── LoginPage.jsx    # Đăng nhập / Đăng ký
    ├── NotFoundPage.jsx # Trang 404
    └── admin/           # Trang Quản trị (chỉ ADMIN)
        ├── AdminPage.jsx        # Khung trang: sidebar + màn hình đang chọn + modal phim dùng chung
        ├── AdminSidebar.jsx     # Menu bên trái
        ├── AdminViewShell.jsx   # Thanh tiêu đề, nút tải lại, thông báo lỗi dùng chung
        ├── useAdminData.js      # Dữ liệu dùng chung (phim, thể loại, người dùng, thùng rác, thống kê)
        ├── adminApi.js          # api.get/post/put/delete: tự ghép API_BASE_URL và gắn token
        └── views/
            ├── DashboardView.jsx
            ├── MoviesView.jsx, MovieFormModal.jsx, EpisodesModal.jsx
            ├── GenresView.jsx, GenreFormModal.jsx
            ├── UsersView.jsx, UserFormModal.jsx
            └── trash/           # TrashView + 3 tab, useTrashTable, TrashToolbar, TrashPagination
```

## Quy ước khi thêm màn hình quản trị mới

1. Tạo `views/TenView.jsx`, nhận `data` (từ `useAdminData`) qua props, tự giữ state riêng (tìm kiếm, phân trang, modal).
2. Bọc nội dung trong `<AdminViewShell title=… subtitle=… actions=… modals=…>`; modal đặt vào prop `modals` (không đặt trong nội dung, vì khối nội dung có `space-y-6` sẽ làm lệch modal).
3. Gọi API qua `api` trong `adminApi.js` — không cần tự gắn token.
4. Thêm mục menu trong `AdminSidebar.jsx` và một dòng `activeMenu === "…"` trong `AdminPage.jsx`.
