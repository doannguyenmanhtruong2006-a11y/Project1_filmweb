import { Navigate } from "react-router-dom";

/**
 * Giải mã payload của JWT ở client để kiểm tra hạn sử dụng (exp)
 * (Lưu ý: Xác thực chữ ký thực sự vẫn do Backend đảm nhiệm)
 */
function isTokenExpired(rawToken) {
  try {
    const cleanToken = rawToken.startsWith("Bearer ")
      ? rawToken.slice(7).trim()
      : rawToken.trim();
    const parts = cleanToken.split(".");
    if (parts.length !== 3) return true;

    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    const payload = JSON.parse(jsonPayload);
    if (payload.exp && Date.now() >= payload.exp * 1000) {
      return true;
    }
    return false;
  } catch {
    return true;
  }
}

/**
 * Component Bốt gác bảo vệ (Protected Route)
 * - Kiểm tra token đăng nhập tồn tại và còn hạn (exp)
 * - Kiểm tra quyền hạn (Role) của tài khoản
 * - Nếu không hợp lệ hoặc hết hạn: Xóa phiên cũ và chuyển về /login hoặc /
 */
function ProtectedRoute({ children, requiredRole = "ADMIN" }) {
  const token = localStorage.getItem("token");
  const savedUser = localStorage.getItem("user");

  // 1. Chưa đăng nhập hoặc Token không hợp lệ / đã hết hạn
  if (!token || !savedUser || isTokenExpired(token)) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    return <Navigate to="/login" replace />;
  }

  let user;
  try {
    user = JSON.parse(savedUser);
  } catch {
    user = null;
  }

  // Trường hợp dữ liệu user bị hỏng
  if (!user) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    return <Navigate to="/login" replace />;
  }

  // 2. Có đăng nhập nhưng sai Quyền (ví dụ tài khoản USER cố vào trang ADMIN)
  // (Đây chỉ là chặn giao diện; quyền thật sự vẫn do Backend kiểm tra ở mọi API)
  if (requiredRole && user.role !== requiredRole) {
    alert("⚠️ Bạn không có quyền truy cập trang quản trị! Vui lòng đăng nhập tài khoản ADMIN.");
    return <Navigate to="/" replace />;
  }

  // 3. Hợp lệ hoàn toàn: Mở cổng cho vào trang đích
  return children;
}

export default ProtectedRoute;
