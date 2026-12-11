import axios from "axios";

/**
 * Bộ chặn (interceptor) dùng chung cho mọi request axios trong ứng dụng.
 *
 * Khi backend trả về 401 cho một request CÓ gửi token (token hết hạn, sai chữ ký,
 * hoặc tài khoản đã bị khóa / chuyển vào thùng rác), frontend sẽ:
 *   1. Xóa phiên đăng nhập cũ trong localStorage
 *   2. Chuyển về trang /login kèm thông báo "phiên đăng nhập đã hết hạn"
 *
 * Request KHÔNG gửi token (ví dụ: đăng nhập sai mật khẩu) sẽ không bị ảnh hưởng.
 */
let isRedirecting = false;

function getAuthHeader(config) {
  const headers = config?.headers;
  if (!headers) return null;
  if (typeof headers.get === "function") return headers.get("Authorization");
  return headers.Authorization || headers.authorization || null;
}

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const sentToken = Boolean(getAuthHeader(error.config));

    if (status === 401 && sentToken && !isRedirecting) {
      isRedirecting = true;
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      if (window.location.pathname !== "/login") {
        window.location.assign("/login?expired=1");
      }
    }

    return Promise.reject(error);
  }
);
