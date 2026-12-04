const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET || "CHIA_KHOA_BI_MAT";

// Bác bảo vệ 1: Kiểm tra xem có thẻ Token không
const verifyToken = (req, res, next) => {
  let token = req.header("Authorization");
  if (!token)
    return res
      .status(401)
      .json({ error: "Từ chối truy cập! Bạn chưa đăng nhập." });

  if (token.startsWith("Bearer ")) {
    token = token.slice(7).trim();
  }

  try {
    const verified = jwt.verify(token, JWT_SECRET);
    req.user = verified;
    next();
  } catch (error) {
    res.status(401).json({ error: "Phiên đăng nhập đã hết hạn hoặc không hợp lệ. Vui lòng đăng nhập lại!" });
  }
};

// Bác bảo vệ 2: Kiểm tra xem có phải Admin không
const verifyAdmin = (req, res, next) => {
  if (req.user && req.user.role === "ADMIN") {
    next();
  } else {
    res
      .status(403)
      .json({ error: "Không đủ thẩm quyền! Chỉ Admin mới được làm việc này." });
  }
};

// Xuất 2 bác bảo vệ ra để các file khác có thể gọi tới
module.exports = { verifyToken, verifyAdmin };
