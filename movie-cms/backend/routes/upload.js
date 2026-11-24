const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { verifyToken, verifyAdmin } = require("../middleware/auth");

// Đảm bảo thư mục lưu trữ tồn tại
const videosDir = path.join(__dirname, "../public/videos");
const imagesDir = path.join(__dirname, "../public/uploads");

if (!fs.existsSync(videosDir)) {
  fs.mkdirSync(videosDir, { recursive: true });
}
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}

// Cấu hình Multer cho Video
const videoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, videosDir);
  },
  filename: (req, file, cb) => {
    // Chuẩn hóa tên file: timestamp-ten-file
    const ext = path.extname(file.originalname);
    const basename = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, "_");
    cb(null, `${Date.now()}_${basename}${ext}`);
  },
});

const videoFilter = (req, file, cb) => {
  const allowed = [".mp4", ".mkv", ".webm", ".avi", ".mov", ".m4v", ".ts"];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext) || file.mimetype.startsWith("video/")) {
    cb(null, true);
  } else {
    cb(new Error("Chỉ chấp nhận các file định dạng video (.mp4, .webm, .mkv, .mov)"));
  }
};

const uploadVideo = multer({
  storage: videoStorage,
  fileFilter: videoFilter,
  limits: { fileSize: 2000 * 1024 * 1024 }, // Hỗ trợ file lên tới 2GB
});

// Cấu hình Multer cho Ảnh Thumbnail / Poster
const imageStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, imagesDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const basename = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, "_");
    cb(null, `${Date.now()}_${basename}${ext}`);
  },
});

const imageFilter = (req, file, cb) => {
  const allowed = [".jpg", ".jpeg", ".png", ".webp", ".gif"];
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.includes(ext) || file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Chỉ chấp nhận các file ảnh (.jpg, .jpeg, .png, .webp)"));
  }
};

const uploadImage = multer({
  storage: imageStorage,
  fileFilter: imageFilter,
  limits: { fileSize: 20 * 1024 * 1024 }, // Tối đa 20MB
});

// 1. API Upload Video cho tập phim (Chỉ Admin)
// POST /upload/video
router.post("/upload/video", verifyToken, verifyAdmin, (req, res) => {
  uploadVideo.single("video")(req, res, (err) => {
    if (err) {
      console.error("Lỗi upload video:", err.message);
      return res.status(400).json({ error: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ error: "Vui lòng chọn 1 file video để tải lên" });
    }

    const host = req.get("host");
    const protocol = req.protocol;
    const fileUrl = `${protocol}://${host}/videos/${req.file.filename}`;

    res.json({
      message: "Tải lên video thành công!",
      filename: req.file.filename,
      size: req.file.size,
      url: fileUrl,
    });
  });
});

// 2. API Upload Ảnh Poster / Thumbnail (Chỉ Admin)
// POST /upload/image
router.post("/upload/image", verifyToken, verifyAdmin, (req, res) => {
  uploadImage.single("image")(req, res, (err) => {
    if (err) {
      console.error("Lỗi upload ảnh:", err.message);
      return res.status(400).json({ error: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ error: "Vui lòng chọn 1 file ảnh để tải lên" });
    }

    const host = req.get("host");
    const protocol = req.protocol;
    const fileUrl = `${protocol}://${host}/uploads/${req.file.filename}`;

    res.json({
      message: "Tải lên ảnh thành công!",
      filename: req.file.filename,
      size: req.file.size,
      url: fileUrl,
    });
  });
});

module.exports = router;
