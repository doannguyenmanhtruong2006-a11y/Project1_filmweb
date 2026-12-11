
import { useState, useCallback } from "react";
import { api } from "./adminApi";
import { API_BASE_URL } from "../../config/api";

/**
 * Hook giữ toàn bộ dữ liệu dùng chung của trang quản trị:
 * phim, thể loại, người dùng, 3 loại thùng rác và số liệu thống kê.
 * Các view nhận dữ liệu + hàm set tương ứng qua props `data`.
 */
export function useAdminData() {
  const [moviesList, setMoviesList] = useState([]);
  const [genresList, setGenresList] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [trashList, setTrashList] = useState([]);
  const [trashGenresList, setTrashGenresList] = useState([]);
  const [trashUsersList, setTrashUsersList] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Gọi API lấy dữ liệu thật từ Backend (Phim, Thể loại, Người dùng & Thùng rác)
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [moviesRes, genresRes, usersRes, trashRes, trashGenresRes, trashUsersRes, statsRes] = await Promise.all([
        api.get(`/movies`),
        api.get(`/genres`),
        api.get(`/users`).catch(() => ({ data: [] })),
        api.get(`/movies/trash`).catch(() => ({ data: [] })),
        api.get(`/genres/trash`).catch(() => ({ data: [] })),
        api.get(`/users/trash`).catch(() => ({ data: [] })),
        api.get(`/admin/dashboard-stats`).catch(() => ({ data: null })),
      ]);

      setMoviesList(moviesRes.data);
      setGenresList(genresRes.data);
      setUsersList(usersRes.data || []);
      setTrashList(trashRes.data || []);
      setTrashGenresList(trashGenresRes.data || []);
      setTrashUsersList(trashUsersRes.data || []);
      if (statsRes.data) {
        setDashboardStats(statsRes.data);
      }
      setLoading(false);
    } catch (err) {
      console.error("Lỗi khi tải dữ liệu:", err);
      setError(`Không thể kết nối đến máy chủ Backend (${API_BASE_URL}). Vui lòng đảm bảo backend đang chạy.`);
      setLoading(false);
    }
  }, []);

  return {
    moviesList, setMoviesList,
    genresList, setGenresList,
    usersList, setUsersList,
    trashList, setTrashList,
    trashGenresList, setTrashGenresList,
    trashUsersList, setTrashUsersList,
    dashboardStats,
    loading,
    error,
    fetchData,
  };
}
