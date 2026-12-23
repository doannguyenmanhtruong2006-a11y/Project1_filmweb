require("dotenv").config();

// Kiểm tra biến môi trường bắt buộc trước khi khởi động
if (!process.env.JWT_SECRET) {
  console.error("❌ Thiếu biến môi trường JWT_SECRET trong file .env. Xem mẫu trong .env.example");
  process.exit(1);
}
const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();
app.set("trust proxy", 1); // Hỗ trợ nhận diện HTTPS sau reverse proxy khi deploy (Render/Railway)

// Cấu hình Middleware cơ bản
// CORS: chạy trên máy thì cho phép mọi nguồn. Khi deploy, đặt biến CORS_ORIGIN bằng địa chỉ
// giao diện (ví dụ https://filmweb.vercel.app; nhiều địa chỉ cách nhau bởi dấu phẩy)
const allowedOrigins = (process.env.CORS_ORIGIN || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);
app.use(cors(allowedOrigins.length > 0 ? { origin: allowedOrigins } : undefined));
app.use(express.json()); // Cho phép server đọc dữ liệu JSON

// Cấu hình Static Directory cho Video và File tải lên
const videosDir = path.join(__dirname, "public/videos");
const uploadsDir = path.join(__dirname, "public/uploads");
if (!fs.existsSync(videosDir)) fs.mkdirSync(videosDir, { recursive: true });
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

app.use("/videos", express.static(videosDir));
app.use("/uploads", express.static(uploadsDir));

// Gọi hệ thống Router
const authRoutes = require("./routes/auth");
const movieRoutes = require("./routes/movies");
const genreRoutes = require("./routes/genres");
const episodeRoutes = require("./routes/episodes");
const bookmarkRoutes = require("./routes/bookmarks");
const userRoutes = require("./routes/users");
const dashboardRoutes = require("./routes/dashboard");
const reviewRoutes = require("./routes/reviews");
const uploadRoutes = require("./routes/upload");

// Cắm đường ống Router vào app
app.use("/", authRoutes);
app.use("/", movieRoutes);
app.use("/", genreRoutes);
app.use("/", episodeRoutes);
app.use("/", bookmarkRoutes);
app.use("/", userRoutes);
app.use("/", dashboardRoutes);
app.use("/", reviewRoutes);
app.use("/", uploadRoutes);
// API kiểm tra server
app.get("/", (req, res) => {
  res.send("Backend Server Web Phim đang chạy!");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
});


