// URL máy chủ Backend (ưu tiên biến môi trường VITE_API_URL khi deploy)
export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");
