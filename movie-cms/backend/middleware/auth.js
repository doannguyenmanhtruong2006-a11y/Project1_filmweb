const jwt = require("jsonwebtoken");
const prisma = require("../lib/prisma");

// Bắt buộc phải có JWT_SECRET trong file .env (không dùng giá trị mặc định nữa,
// vì nếu lộ giá trị mặc định thì ai cũng tự tạo được token ADMIN)
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  console.error("❌ Thiếu biến môi trường JWT_SECRET trong file .env. Server dừng lại.");
  process.exit(1);
}

// Bác bảo vệ 1: Kiểm tra token + kiểm tra lại tài khoản trong Database
const verifyToken = async (req, res, next) => {
  let token = req.header("Authorization");
  if (!token)
    return res
      .status(401)
      .json({ error: "Từ chối truy cập! Bạn chưa đăng nhập." });

  if (token.startsWith("Bearer ")) {
    token = token.slice(7).trim();
  }

  let verified;
  try {
    verified = jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ error: "Phiên đăng nhập đã hết hạn hoặc không hợp lệ. Vui lòng đăng nhập lại!" });
  }

  try {
    // Đọc lại user từ DB: tài khoản bị xóa mềm hoặc bị hạ quyền sẽ mất hiệu lực ngay,
    // không phải đợi token hết hạn 7 ngày
    const user = await prisma.users.findUnique({
      where: { id: verified.userId },
      select: { id: true, role: true, is_deleted: true },
    });

    if (!user || user.is_deleted) {
      return res.status(401).json({ error: "Tài khoản không tồn tại hoặc đã bị khóa. Vui lòng đăng nhập lại!" });
    }

    req.user = { ...verified, userId: user.id, role: user.role || "USER" };
    next();
  } catch (error) {
    console.error("Lỗi khi xác thực tài khoản:", error);
    res.status(500).json({ error: "Lỗi hệ thống khi xác thực tài khoản" });
  }
};

// Bác bảo vệ 2: Kiểm tra xem có phải Admin không (role lấy từ DB ở bước trên)
const verifyAdmin = (req, res, next) => {
  if (req.user && req.user.role === "ADMIN") {
    next();
  } else {
    res
      .status(403)
      .json({ error: "Không đủ thẩm quyền! Chỉ Admin mới được làm việc này." });
  }
};

// Xuất ra để các file khác có thể gọi tới
module.exports = { verifyToken, verifyAdmin, JWT_SECRET };
