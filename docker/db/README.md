# Dữ liệu khởi tạo cho PostgreSQL trong Docker

File `init.sql` trong thư mục này được PostgreSQL (container `db`) **tự động chạy một lần**,
khi database trong Docker còn trống (lần đầu `docker compose up`).

## Tạo / cập nhật `init.sql` từ database trên máy

Chạy ở thư mục gốc dự án (Windows PowerShell, PostgreSQL cài tại `C:\Program Files\PostgreSQL\18`):

```powershell
& "C:\Program Files\PostgreSQL\18\bin\pg_dump.exe" -h localhost -p 5432 -U postgres -d movie_db --no-owner --no-privileges -f docker\db\init.sql
```

Sau khi cập nhật `init.sql`, cần xóa database cũ trong Docker để nó được nạp lại:

```powershell
docker compose down -v
docker compose up --build
```

> Chỉ dùng `--no-owner --no-privileges` để file nạp được vào bất kỳ PostgreSQL nào.
> File chỉ chứa dữ liệu demo (tài khoản `truong@gmail.com`, `sinhvien@gmail.com`), có thể commit lên GitHub.
