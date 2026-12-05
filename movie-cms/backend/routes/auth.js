const express = require("express");
const router = express.Router(); // Dùng Router thay cho app
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "CHIA_KHOA_BI_MAT";

// API: Đăng ký tài khoản mới
router.post("/register", async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const trimmedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const trimmedUsername = typeof username === "string" ? username.trim() : "";

    if (!trimmedEmail || !password) {
      return res.status(400).json({ error: "Vui lòng nhập email và mật khẩu" });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      return res.status(400).json({ error: "Định dạng email không hợp lệ" });
    }

    if (typeof password !== "string" || password.length < 6) {
      return res.status(400).json({ error: "Mật khẩu phải có độ dài ít nhất 6 ký tự" });
    }

    const existingUser = await prisma.users.findUnique({
      where: { email: trimmedEmail },
    });
    if (existingUser)
      return res.status(400).json({ error: "Email này đã được sử dụng" });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await prisma.users.create({
      data: {
        username: trimmedUsername || trimmedEmail.split("@")[0],
        email: trimmedEmail,
        password: hashedPassword,
      },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        created_at: true,
      },
    });
    res.status(201).json({ message: "Đăng ký thành công!", user: newUser });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Lỗi hệ thống khi đăng ký" });
  }
});

// API: Đăng nhập
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const trimmedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!trimmedEmail || !password) {
      return res.status(400).json({ error: "Vui lòng nhập đầy đủ email và mật khẩu" });
    }

    const user = await prisma.users.findUnique({ where: { email: trimmedEmail } });
    if (!user) return res.status(404).json({ error: "Email không tồn tại" });

    // Kiểm tra tài khoản đã bị xóa mềm vào thùng rác chưa
    if (user.is_deleted) {
      return res.status(403).json({
        error: "Tài khoản của bạn đã bị tạm khóa hoặc chuyển vào thùng rác. Vui lòng liên hệ Quản trị viên!",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid)
      return res.status(401).json({ error: "Mật khẩu không chính xác" });

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }, // Tăng thời hạn Token lên 7 ngày để thoải mái làm đồ án / test
    );
    res.json({
      message: "Đăng nhập thành công",
      token: token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Lỗi hệ thống khi đăng nhập" });
  }
});

// Xuất router ra để file server.js có thể mang vào dùng
module.exports = router;
