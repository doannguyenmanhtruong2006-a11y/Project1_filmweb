
import axios from "axios";
import { API_BASE_URL } from "../../config/api";

/**
 * Lớp gọi API dùng chung cho trang quản trị.
 * - Tự ghép địa chỉ Backend (API_BASE_URL) vào đường dẫn
 * - Tự gắn token đăng nhập (Authorization) nếu có
 * Nhờ vậy các component chỉ cần viết: api.get("/movies"), api.delete(`/movies/${id}`), ...
 * (Lỗi 401 vẫn được bộ chặn chung trong src/config/http.js xử lý)
 */
function withAuth(config = {}) {
  const token = localStorage.getItem("token");
  if (!token) return config;
  return { ...config, headers: { Authorization: token, ...config.headers } };
}

export const api = {
  get: (path, config) => axios.get(API_BASE_URL + path, withAuth(config)),
  post: (path, data, config) => axios.post(API_BASE_URL + path, data, withAuth(config)),
  put: (path, data, config) => axios.put(API_BASE_URL + path, data, withAuth(config)),
  delete: (path, config) => axios.delete(API_BASE_URL + path, withAuth(config)),
};

// Header cho các request tải file lên (ảnh poster, video)
export const MULTIPART = { headers: { "Content-Type": "multipart/form-data" } };
