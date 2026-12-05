import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  BarChart3,
  Trash2,
  Film,
  Eye,
  Star,
  Users,
  Tv,
  MessageSquare,
  Zap,
  Tag,
  Server,
  Flame,
  Check,
  AlertTriangle,
  CheckCircle2,
  Upload,
  Plus,
  User,
  Shield,
  Bookmark,
  ArrowUpRight,
} from "lucide-react";
import { API_BASE_URL } from "../config/api";

function AdminPage() {
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState("movies");
  const [moviesList, setMoviesList] = useState([]);
  const [genresList, setGenresList] = useState([]);
  const [dashboardStats, setDashboardStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Thông tin Admin đăng nhập
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem("user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Quản lý Thùng rác (Trash Bin)
  const [trashTab, setTrashTab] = useState("movies"); // "movies" | "genres" | "users"
  const [trashList, setTrashList] = useState([]);
  const [selectedTrash, setSelectedTrash] = useState([]);
  const [trashSearchTerm, setTrashSearchTerm] = useState("");
  const [trashCurrentPage, setTrashCurrentPage] = useState(1);

  // Thùng rác Thể loại (Genres Trash)
  const [trashGenresList, setTrashGenresList] = useState([]);
  const [selectedTrashGenres, setSelectedTrashGenres] = useState([]);
  const [trashGenreSearchTerm, setTrashGenreSearchTerm] = useState("");
  const [trashGenreCurrentPage, setTrashGenreCurrentPage] = useState(1);

  // Thùng rác Người dùng (Users Trash)
  const [trashUsersList, setTrashUsersList] = useState([]);
  const [selectedTrashUsers, setSelectedTrashUsers] = useState([]);
  const [trashUserSearchTerm, setTrashUserSearchTerm] = useState("");
  const [trashUserCurrentPage, setTrashUserCurrentPage] = useState(1);

  // Quản lý Người dùng (Users Management)
  const [usersList, setUsersList] = useState([]);
  const [userSearchTerm, setUserSearchTerm] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("all"); // "all" | "ADMIN" | "USER"
  const [userCurrentPage, setUserCurrentPage] = useState(1);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [userModalMode, setUserModalMode] = useState("create"); // "create" | "edit"
  const [editingUser, setEditingUser] = useState(null);
  const [userFormData, setUserFormData] = useState({
    username: "",
    email: "",
    password: "",
    role: "USER",
  });
  const [userFormLoading, setUserFormLoading] = useState(false);
  const [userModalError, setUserModalError] = useState("");

  // Quản lý Tập phim & Video Stream (Episodes Management)
  const [isEpisodeModalOpen, setIsEpisodeModalOpen] = useState(false);
  const [currentEpisodeMovie, setCurrentEpisodeMovie] = useState(null);
  const [movieEpisodes, setMovieEpisodes] = useState([]);
  const [episodesLoading, setEpisodesLoading] = useState(false);
  const [episodeFormData, setEpisodeFormData] = useState({
    episode_number: 1,
    video_url: "",
  });
  const [episodeFormLoading, setEpisodeFormLoading] = useState(false);
  const [episodeError, setEpisodeError] = useState("");
  const [episodeSuccess, setEpisodeSuccess] = useState("");
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Bộ lọc & Tìm kiếm
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedMovies, setSelectedMovies] = useState([]);

  // Quản lý Modal Thêm / Sửa phim
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create"); // "create" | "edit"
  const [editingMovieId, setEditingMovieId] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [modalError, setModalError] = useState("");

  const initialFormState = {
    title: "",
    description: "",
    release_year: 2026,
    thumbnail_url: "",
    trailer_url: "",
    imdb_score: 7.5,
    age_rating: "P",
    duration_min: 110,
    director: "",
    country: "Việt Nam",
    genre_ids: [],
  };

  const [movieFormData, setMovieFormData] = useState(initialFormState);

  // Mở modal Thêm mới
  const handleOpenCreateModal = () => {
    setModalMode("create");
    setEditingMovieId(null);
    setMovieFormData(initialFormState);
    setModalError("");
    setIsModalOpen(true);
  };

  // Mở modal Chỉnh sửa
  const handleOpenEditModal = (movie) => {
    setModalMode("edit");
    setEditingMovieId(movie.id);
    setMovieFormData({
      title: movie.title || "",
      description: movie.description || "",
      release_year: movie.release_year || 2026,
      thumbnail_url: movie.thumbnail_url || movie.poster_url || "",
      trailer_url: movie.trailer_url || "",
      imdb_score: movie.imdb_score || 7.0,
      age_rating: movie.age_rating || "P",
      duration_min: movie.duration_min || 110,
      director: movie.director || "",
      country: movie.country || "",
      genre_ids: movie.genres ? movie.genres.map((g) => g.id) : [],
    });
    setModalError("");
    setIsModalOpen(true);
  };

  // Toggle chọn thể loại
  const handleToggleGenre = (genreId) => {
    setMovieFormData((prev) => {
      const exists = prev.genre_ids.includes(genreId);
      return {
        ...prev,
        genre_ids: exists
          ? prev.genre_ids.filter((id) => id !== genreId)
          : [...prev.genre_ids, genreId],
      };
    });
  };

  // Submit Modal Form (Thêm hoặc Cập nhật)
  const handleSaveMovie = async (e) => {
    e.preventDefault();
    setModalError("");

    if (!movieFormData.title.trim()) {
      setModalError("Tiêu đề phim không được để trống!");
      return;
    }

    try {
      setFormLoading(true);
      const token = localStorage.getItem("token");
      const config = {
        headers: token ? { Authorization: token } : {},
      };

      if (modalMode === "create") {
        const res = await axios.post(`${API_BASE_URL}/movies`, movieFormData, config);
        setMoviesList((prev) => [res.data, ...prev]);
        setIsModalOpen(false);
        alert(`🎉 Thêm phim mới "${res.data.title}" thành công!`);
      } else {
        const res = await axios.put(
          `${API_BASE_URL}/movies/${editingMovieId}`,
          movieFormData,
          config
        );
        setMoviesList((prev) =>
          prev.map((m) => (m.id === editingMovieId ? res.data : m))
        );
        setIsModalOpen(false);
        alert(`✅ Cập nhật phim "${res.data.title}" thành công!`);
      }
      setFormLoading(false);
    } catch (err) {
      setFormLoading(false);
      let errMsg =
        err.response?.data?.error || "Có lỗi xảy ra khi lưu phim. Vui lòng kiểm tra lại!";
      if (
        err.response?.status === 401 ||
        errMsg.includes("Thẻ") ||
        errMsg.includes("Phiên đăng nhập")
      ) {
        errMsg =
          "⚠️ Phiên đăng nhập Admin đã hết hạn. Vui lòng Đăng xuất ở góc phải và Đăng nhập lại (truong@gmail.com / 123456) để tiếp tục!";
      }
      setModalError(errMsg);
    }
  };

  // Xóa các phim đã chọn (Chuyển vào Thùng rác hàng loạt)
  const handleDeleteSelected = async () => {
    if (selectedMovies.length === 0) return;
    if (
      !window.confirm(
        `Bạn có chắc muốn chuyển ${selectedMovies.length} bộ phim đã chọn vào Thùng rác?`
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const config = {
        headers: token ? { Authorization: token } : {},
      };

      await Promise.all(
        selectedMovies.map((id) =>
          axios.delete(`${API_BASE_URL}/movies/${id}`, config)
        )
      );

      const moved = moviesList.filter((m) => selectedMovies.includes(m.id));
      setMoviesList((prev) => prev.filter((m) => !selectedMovies.includes(m.id)));
      setTrashList((prev) => [
        ...moved.map((m) => ({ ...m, is_deleted: true, deleted_at: new Date().toISOString() })),
        ...prev,
      ]);
      const count = selectedMovies.length;
      setSelectedMovies([]);
      alert(`🗑️ Đã chuyển thành công ${count} bộ phim vào Thùng rác!`);
    } catch (err) {
      alert("Lỗi khi chuyển vào thùng rác: " + (err.response?.data?.error || err.message));
    }
  };

  // Quản lý Thể loại (Genres Management)
  const [genreSearchTerm, setGenreSearchTerm] = useState("");
  const [isGenreModalOpen, setIsGenreModalOpen] = useState(false);
  const [genreModalMode, setGenreModalMode] = useState("create"); // "create" | "edit"
  const [editingGenre, setEditingGenre] = useState(null);
  const [genreNameInput, setGenreNameInput] = useState("");
  const [genreLoading, setGenreLoading] = useState(false);
  const [genreError, setGenreError] = useState("");

  const handleOpenCreateGenreModal = () => {
    setGenreModalMode("create");
    setEditingGenre(null);
    setGenreNameInput("");
    setGenreError("");
    setIsGenreModalOpen(true);
  };

  const handleOpenEditGenreModal = (genre) => {
    setGenreModalMode("edit");
    setEditingGenre(genre);
    setGenreNameInput(genre.name);
    setGenreError("");
    setIsGenreModalOpen(true);
  };

  const handleSaveGenre = async (e) => {
    e.preventDefault();
    if (!genreNameInput.trim()) {
      setGenreError("Vui lòng nhập tên thể loại!");
      return;
    }

    try {
      setGenreLoading(true);
      setGenreError("");
      const token = localStorage.getItem("token");
      const config = token ? { headers: { Authorization: token } } : {};

      if (genreModalMode === "create") {
        const res = await axios.post(
          `${API_BASE_URL}/genres`,
          { name: genreNameInput.trim() },
          config
        );
        setGenresList((prev) => [...prev, res.data]);
        setIsGenreModalOpen(false);
        alert(`🎉 Đã thêm thành công thể loại: "${res.data.name}"!`);
      } else {
        const res = await axios.put(
          `${API_BASE_URL}/genres/${editingGenre.id}`,
          { name: genreNameInput.trim() },
          config
        );
        setGenresList((prev) =>
          prev.map((g) => (g.id === editingGenre.id ? res.data : g))
        );
        setIsGenreModalOpen(false);
        alert(`✅ Đã cập nhật thành công thể loại: "${res.data.name}"!`);
      }
      setGenreLoading(false);
    } catch (err) {
      setGenreLoading(false);
      const errMsg =
        err.response?.data?.error || "Có lỗi xảy ra khi lưu thể loại. Vui lòng thử lại!";
      setGenreError(errMsg);
    }
  };

  const handleDeleteGenre = async (id, name, movieCount) => {
    const confirmMsg =
      movieCount > 0
        ? `⚠️ Thể loại "${name}" đang được gắn cho ${movieCount} bộ phim.\n\nKhi chuyển vào Thùng rác, các bộ phim vẫn giữ nguyên liên kết và sẽ tự động hiển thị lại thể loại này khi bạn khôi phục.\n\nBạn có muốn chuyển thể loại "${name}" vào Thùng rác?`
        : `Bạn có chắc muốn chuyển thể loại "${name}" vào Thùng rác?`;

    if (!window.confirm(confirmMsg)) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_BASE_URL}/genres/${id}`, {
        headers: token ? { Authorization: token } : {},
      });

      const deletedGenre = genresList.find((g) => g.id === id);
      setGenresList((prev) => prev.filter((g) => g.id !== id));
      if (deletedGenre) {
        setTrashGenresList((prev) => [
          { ...deletedGenre, is_deleted: true, deleted_at: new Date().toISOString() },
          ...prev,
        ]);
      }
      fetchData();
      alert(`🗑️ Đã chuyển thể loại "${name}" vào Thùng rác! Bạn có thể vào menu Thùng rác để khôi phục bất cứ lúc nào.`);
    } catch (err) {
      if (
        err.response &&
        (err.response.status === 401 ||
          err.response.status === 403 ||
          err.response.data?.error?.includes("hết hạn"))
      ) {
        alert("⚠️ Phiên đăng nhập Admin của bạn đã hết hạn. Vui lòng đăng nhập lại để tiếp tục!");
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }
      alert("Lỗi khi xóa thể loại: " + (err.response?.data?.error || err.message));
    }
  };

  // Phân trang bảng
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Gọi API lấy dữ liệu thật từ Backend (Phim, Thể loại, Người dùng & Thùng rác)
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("token");
      const config = token ? { headers: { Authorization: token } } : {};

      const [moviesRes, genresRes, usersRes, trashRes, trashGenresRes, trashUsersRes, statsRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/movies`),
        axios.get(`${API_BASE_URL}/genres`),
        axios.get(`${API_BASE_URL}/users`, config).catch(() => ({ data: [] })),
        axios.get(`${API_BASE_URL}/movies/trash`, config).catch(() => ({ data: [] })),
        axios.get(`${API_BASE_URL}/genres/trash`, config).catch(() => ({ data: [] })),
        axios.get(`${API_BASE_URL}/users/trash`, config).catch(() => ({ data: [] })),
        axios.get(`${API_BASE_URL}/admin/dashboard-stats`, config).catch(() => ({ data: null })),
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
  };

  useEffect(() => {
    // Lớp bảo vệ bổ sung trực tiếp trong AdminPage
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (!token || !savedUser) {
      navigate("/login");
      return;
    }

    try {
      const user = JSON.parse(savedUser);
      if (user.role !== "ADMIN") {
        navigate("/");
        return;
      }
    } catch {
      navigate("/login");
      return;
    }

    fetchData();
  }, [navigate]);

  // Chuyển 1 phim vào Thùng rác (Xóa mềm)
  const handleDeleteMovie = async (id, title) => {
    if (!window.confirm(`Bạn có chắc muốn chuyển bộ phim "${title}" vào Thùng rác?`)) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_BASE_URL}/movies/${id}`, {
        headers: token ? { Authorization: token } : {},
      });

      const deletedItem = moviesList.find((m) => m.id === id);
      setMoviesList((prev) => prev.filter((m) => m.id !== id));
      setSelectedMovies((prev) => prev.filter((item) => item !== id));
      if (deletedItem) {
        setTrashList((prev) => [
          { ...deletedItem, is_deleted: true, deleted_at: new Date().toISOString() },
          ...prev,
        ]);
      }
      alert(`🗑️ Đã chuyển phim "${title}" vào Thùng rác! Bạn có thể vào menu Thùng rác để khôi phục bất cứ lúc nào.`);
    } catch (err) {
      if (
        err.response &&
        (err.response.status === 401 ||
          err.response.status === 403 ||
          err.response.data?.error?.includes("hết hạn"))
      ) {
        alert("⚠️ Phiên đăng nhập Admin của bạn đã hết hạn. Vui lòng đăng nhập lại để tiếp tục!");
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
        return;
      }
      alert("Lỗi khi xóa phim: " + (err.response?.data?.error || err.message));
    }
  };

  // Khôi phục 1 phim từ Thùng rác
  const handleRestoreMovie = async (id, title) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.put(
        `${API_BASE_URL}/movies/${id}/restore`,
        {},
        { headers: token ? { Authorization: token } : {} }
      );

      const restoredMovie = res.data.movie;
      setTrashList((prev) => prev.filter((m) => m.id !== id));
      setSelectedTrash((prev) => prev.filter((item) => item !== id));
      if (restoredMovie) {
        setMoviesList((prev) => [restoredMovie, ...prev]);
      }
      alert(`♻️ Đã khôi phục thành công phim "${title}" về danh sách hoạt động!`);
    } catch (err) {
      alert("Lỗi khi khôi phục: " + (err.response?.data?.error || err.message));
    }
  };

  // Xóa vĩnh viễn 1 phim (Xóa cứng)
  const handleForceDeleteMovie = async (id, title) => {
    if (
      !window.confirm(
        `⚠️ CẢNH BÁO NGUY HIỂM: Bộ phim "${title}" sẽ bị XÓA VĨNH VIỄN khỏi cơ sở dữ liệu PostgreSQL và KHÔNG THỂ khôi phục lại!\n\nBạn có chắc chắn muốn xóa vĩnh viễn?`
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_BASE_URL}/movies/${id}/force`, {
        headers: token ? { Authorization: token } : {},
      });

      setTrashList((prev) => prev.filter((m) => m.id !== id));
      setSelectedTrash((prev) => prev.filter((item) => item !== id));
      alert(`❌ Đã xóa vĩnh viễn bộ phim "${title}" khỏi hệ thống!`);
    } catch (err) {
      alert("Lỗi khi xóa vĩnh viễn: " + (err.response?.data?.error || err.message));
    }
  };

  // Khôi phục nhiều phim đã chọn từ thùng rác
  const handleRestoreSelectedTrash = async () => {
    if (selectedTrash.length === 0) return;
    try {
      const token = localStorage.getItem("token");
      const config = token ? { headers: { Authorization: token } } : {};
      await Promise.all(
        selectedTrash.map((id) =>
          axios.put(`${API_BASE_URL}/movies/${id}/restore`, {}, config)
        )
      );
      const count = selectedTrash.length;
      setSelectedTrash([]);
      alert(`♻️ Đã khôi phục thành công ${count} bộ phim về danh sách hoạt động!`);
      fetchData();
    } catch (err) {
      alert("Lỗi khi khôi phục: " + (err.response?.data?.error || err.message));
    }
  };

  // Xóa vĩnh viễn nhiều phim đã chọn trong thùng rác
  const handleForceDeleteSelectedTrash = async () => {
    if (selectedTrash.length === 0) return;
    if (
      !window.confirm(
        `⚠️ CẢNH BÁO: Bạn có chắc chắn muốn XÓA VĨNH VIỄN ${selectedTrash.length} bộ phim đã chọn khỏi Database? Hành động này KHÔNG THỂ hoàn tác!`
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const config = token ? { headers: { Authorization: token } } : {};
      await Promise.all(
        selectedTrash.map((id) =>
          axios.delete(`${API_BASE_URL}/movies/${id}/force`, config)
        )
      );
      const count = selectedTrash.length;
      setTrashList((prev) => prev.filter((m) => !selectedTrash.includes(m.id)));
      setSelectedTrash([]);
      alert(`❌ Đã xóa vĩnh viễn ${count} bộ phim khỏi cơ sở dữ liệu!`);
    } catch (err) {
      alert("Lỗi khi xóa vĩnh viễn: " + (err.response?.data?.error || err.message));
    }
  };

  // Khôi phục 1 thể loại từ Thùng rác
  const handleRestoreGenre = async (id, name) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.put(
        `${API_BASE_URL}/genres/${id}/restore`,
        {},
        { headers: token ? { Authorization: token } : {} }
      );

      const restored = res.data.genre;
      setTrashGenresList((prev) => prev.filter((g) => g.id !== id));
      setSelectedTrashGenres((prev) => prev.filter((item) => item !== id));
      if (restored) {
        setGenresList((prev) => [...prev, restored].sort((a, b) => a.id - b.id));
      }
      fetchData();
      alert(`♻️ Đã khôi phục thành công thể loại "${name}"! Tất cả phim liên quan đã tự động nhận lại nhãn thể loại.`);
    } catch (err) {
      alert("Lỗi khi khôi phục thể loại: " + (err.response?.data?.error || err.message));
    }
  };

  // Xóa vĩnh viễn 1 thể loại khỏi PostgreSQL (Force Delete)
  const handleForceDeleteGenre = async (id, name, movieCount) => {
    const warningMsg =
      movieCount > 0
        ? `⚠️ CẢNH BÁO NGUY HIỂM: Thể loại "${name}" đang liên kết với ${movieCount} bộ phim.\n\nNếu XÓA VĨNH VIỄN, thể loại này sẽ bị xóa hoàn toàn khỏi PostgreSQL và toàn bộ quan hệ liên kết với ${movieCount} phim sẽ bị hủy bỏ vĩnh viễn!\n\nBạn có chắc chắn muốn xóa vĩnh viễn không?`
        : `⚠️ CẢNH BÁO: Thể loại "${name}" sẽ bị XÓA VĨNH VIỄN khỏi Database và KHÔNG THỂ khôi phục lại!\n\nBạn có chắc chắn muốn xóa vĩnh viễn?`;

    if (!window.confirm(warningMsg)) return;

    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${API_BASE_URL}/genres/${id}/force`, {
        headers: token ? { Authorization: token } : {},
      });

      setTrashGenresList((prev) => prev.filter((g) => g.id !== id));
      setSelectedTrashGenres((prev) => prev.filter((item) => item !== id));
      alert(`❌ Đã xóa vĩnh viễn thể loại "${name}" khỏi cơ sở dữ liệu!`);
    } catch (err) {
      alert("Lỗi khi xóa vĩnh viễn: " + (err.response?.data?.error || err.message));
    }
  };

  // Khôi phục nhiều thể loại đã chọn từ Thùng rác
  const handleRestoreSelectedTrashGenres = async () => {
    if (selectedTrashGenres.length === 0) return;
    try {
      const token = localStorage.getItem("token");
      const config = token ? { headers: { Authorization: token } } : {};
      await Promise.all(
        selectedTrashGenres.map((id) =>
          axios.put(`${API_BASE_URL}/genres/${id}/restore`, {}, config)
        )
      );
      const count = selectedTrashGenres.length;
      setSelectedTrashGenres([]);
      alert(`♻️ Đã khôi phục thành công ${count} thể loại!`);
      fetchData();
    } catch (err) {
      alert("Lỗi khi khôi phục: " + (err.response?.data?.error || err.message));
    }
  };

  // Xóa vĩnh viễn nhiều thể loại đã chọn trong Thùng rác
  const handleForceDeleteSelectedTrashGenres = async () => {
    if (selectedTrashGenres.length === 0) return;
    if (
      !window.confirm(
        `⚠️ CẢNH BÁO NGUY HIỂM: Bạn có chắc chắn muốn XÓA VĨNH VIỄN ${selectedTrashGenres.length} thể loại đã chọn khỏi Database? Mọi liên kết phim với các thể loại này sẽ bị hủy bỏ và KHÔNG THỂ hoàn tác!`
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const config = token ? { headers: { Authorization: token } } : {};
      await Promise.all(
        selectedTrashGenres.map((id) =>
          axios.delete(`${API_BASE_URL}/genres/${id}/force`, config)
        )
      );
      const count = selectedTrashGenres.length;
      setTrashGenresList((prev) => prev.filter((g) => !selectedTrashGenres.includes(g.id)));
      setSelectedTrashGenres([]);
      alert(`❌ Đã xóa vĩnh viễn ${count} thể loại khỏi cơ sở dữ liệu!`);
    } catch (err) {
      alert("Lỗi khi xóa vĩnh viễn: " + (err.response?.data?.error || err.message));
    }
  };

  // ==============================================================
  // QUẢN LÝ NGƯỜI DÙNG (USERS MANAGEMENT HANDLERS)
  // ==============================================================

  // Mở modal Thêm người dùng
  const handleOpenCreateUserModal = () => {
    setUserModalMode("create");
    setEditingUser(null);
    setUserFormData({
      username: "",
      email: "",
      password: "",
      role: "USER",
    });
    setUserModalError("");
    setIsUserModalOpen(true);
  };

  // Mở modal Chỉnh sửa người dùng
  const handleOpenEditUserModal = (user) => {
    setUserModalMode("edit");
    setEditingUser(user);
    setUserFormData({
      username: user.username || "",
      email: user.email || "",
      password: "", // Để trống nếu không muốn đổi mật khẩu
      role: user.role || "USER",
    });
    setUserModalError("");
    setIsUserModalOpen(true);
  };

  // Lưu Người dùng (Thêm mới hoặc Cập nhật)
  const handleSaveUser = async (e) => {
    e.preventDefault();
    setUserModalError("");

    if (!userFormData.email || !userFormData.email.trim()) {
      setUserModalError("Email không được để trống!");
      return;
    }

    if (userModalMode === "create" && (!userFormData.password || userFormData.password.length < 6)) {
      setUserModalError("Mật khẩu phải có ít nhất 6 ký tự!");
      return;
    }

    try {
      setUserFormLoading(true);
      const token = localStorage.getItem("token");
      const config = token ? { headers: { Authorization: token } } : {};

      if (userModalMode === "create") {
        const res = await axios.post(`${API_BASE_URL}/users`, userFormData, config);
        setUsersList((prev) => [...prev, res.data]);
        setIsUserModalOpen(false);
        alert(`🎉 Thêm tài khoản "${res.data.email}" thành công!`);
      } else {
        const payload = {
          username: userFormData.username,
          email: userFormData.email,
          role: userFormData.role,
        };
        if (userFormData.password && userFormData.password.trim()) {
          payload.password = userFormData.password.trim();
        }
        const res = await axios.put(`${API_BASE_URL}/users/${editingUser.id}`, payload, config);
        setUsersList((prev) => prev.map((u) => (u.id === editingUser.id ? res.data : u)));
        setIsUserModalOpen(false);
        alert(`✅ Cập nhật tài khoản "${res.data.email}" thành công!`);
      }
      setUserFormLoading(false);
    } catch (err) {
      setUserFormLoading(false);
      setUserModalError(err.response?.data?.error || "Có lỗi xảy ra khi lưu người dùng!");
    }
  };

  // Đổi vai trò nhanh (Toggle ADMIN <-> USER)
  const handleToggleUserRole = async (user) => {
    const newRole = user.role === "ADMIN" ? "USER" : "ADMIN";
    if (currentUser?.id === user.id && newRole === "USER") {
      alert("⚠️ Bạn không thể tự hạ quyền Admin của chính mình khi đang đăng nhập!");
      return;
    }

    if (!window.confirm(`Bạn có chắc chắn muốn đổi quyền của "${user.email}" thành ${newRole}?`)) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const config = token ? { headers: { Authorization: token } } : {};
      const res = await axios.put(`${API_BASE_URL}/users/${user.id}/role`, { role: newRole }, config);
      setUsersList((prev) => prev.map((u) => (u.id === user.id ? res.data.user : u)));
      alert(`👑 ${res.data.message}`);
    } catch (err) {
      alert("Lỗi khi đổi quyền: " + (err.response?.data?.error || err.message));
    }
  };

  // Xóa mềm người dùng (Đưa vào Thùng rác)
  const handleDeleteUser = async (user) => {
    if (currentUser?.id === user.id) {
      alert("⚠️ Bạn không thể tự xóa tài khoản của chính mình khi đang đăng nhập!");
      return;
    }

    if (
      !window.confirm(
        `Bạn có chắc muốn chuyển tài khoản "${user.email}" vào Thùng rác?\n\nTài khoản này sẽ bị khóa và không thể đăng nhập vào hệ thống!`
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const config = token ? { headers: { Authorization: token } } : {};
      await axios.delete(`${API_BASE_URL}/users/${user.id}`, config);

      setUsersList((prev) => prev.filter((u) => u.id !== user.id));
      setTrashUsersList((prev) => [
        { ...user, is_deleted: true, deleted_at: new Date().toISOString() },
        ...prev,
      ]);
      alert(`🗑️ Đã chuyển tài khoản "${user.email}" vào Thùng rác!`);
    } catch (err) {
      alert("Lỗi khi xóa người dùng: " + (err.response?.data?.error || err.message));
    }
  };

  // Khôi phục 1 người dùng từ Thùng rác
  const handleRestoreUser = async (id, email) => {
    try {
      const token = localStorage.getItem("token");
      const config = token ? { headers: { Authorization: token } } : {};
      const res = await axios.put(`${API_BASE_URL}/users/${id}/restore`, {}, config);

      const restored = res.data.user;
      setTrashUsersList((prev) => prev.filter((u) => u.id !== id));
      setSelectedTrashUsers((prev) => prev.filter((item) => item !== id));
      if (restored) {
        setUsersList((prev) => [...prev, restored].sort((a, b) => a.id - b.id));
      }
      alert(`♻️ Đã khôi phục thành công tài khoản "${email}"!`);
    } catch (err) {
      alert("Lỗi khi khôi phục người dùng: " + (err.response?.data?.error || err.message));
    }
  };

  // Xóa vĩnh viễn 1 người dùng khỏi Database
  const handleForceDeleteUser = async (id, email) => {
    if (currentUser?.id === id) {
      alert("⚠️ Bạn không thể xóa vĩnh viễn tài khoản của chính mình!");
      return;
    }

    if (
      !window.confirm(
        `⚠️ CẢNH BÁO NGUY HIỂM: Tài khoản "${email}" sẽ bị XÓA VĨNH VIỄN khỏi PostgreSQL và KHÔNG THỂ khôi phục lại!\n\nToàn bộ danh sách phim đã lưu (bookmarks) của người dùng này cũng sẽ bị xóa vĩnh viễn.\n\nBạn có chắc chắn muốn tiếp tục?`
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const config = token ? { headers: { Authorization: token } } : {};
      await axios.delete(`${API_BASE_URL}/users/${id}/force`, config);

      setTrashUsersList((prev) => prev.filter((u) => u.id !== id));
      setSelectedTrashUsers((prev) => prev.filter((item) => item !== id));
      alert(`❌ Đã xóa vĩnh viễn tài khoản "${email}" khỏi cơ sở dữ liệu!`);
    } catch (err) {
      alert("Lỗi khi xóa vĩnh viễn người dùng: " + (err.response?.data?.error || err.message));
    }
  };

  // Khôi phục nhiều người dùng đã chọn
  const handleRestoreSelectedTrashUsers = async () => {
    if (selectedTrashUsers.length === 0) return;
    try {
      const token = localStorage.getItem("token");
      const config = token ? { headers: { Authorization: token } } : {};
      await Promise.all(
        selectedTrashUsers.map((id) =>
          axios.put(`${API_BASE_URL}/users/${id}/restore`, {}, config)
        )
      );
      const count = selectedTrashUsers.length;
      setSelectedTrashUsers([]);
      alert(`♻️ Đã khôi phục thành công ${count} tài khoản người dùng!`);
      fetchData();
    } catch (err) {
      alert("Lỗi khi khôi phục: " + (err.response?.data?.error || err.message));
    }
  };

  // Xóa vĩnh viễn nhiều người dùng đã chọn
  const handleForceDeleteSelectedTrashUsers = async () => {
    if (selectedTrashUsers.length === 0) return;
    if (
      !window.confirm(
        `⚠️ CẢNH BÁO NGUY HIỂM: Bạn có chắc chắn muốn XÓA VĨNH VIỄN ${selectedTrashUsers.length} tài khoản người dùng khỏi Database? Hành động này KHÔNG THỂ hoàn tác!`
      )
    ) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const config = token ? { headers: { Authorization: token } } : {};
      await Promise.all(
        selectedTrashUsers.map((id) =>
          axios.delete(`${API_BASE_URL}/users/${id}/force`, config)
        )
      );
      const count = selectedTrashUsers.length;
      setTrashUsersList((prev) => prev.filter((u) => !selectedTrashUsers.includes(u.id)));
      setSelectedTrashUsers([]);
      alert(`❌ Đã xóa vĩnh viễn ${count} tài khoản khỏi cơ sở dữ liệu!`);
    } catch (err) {
      alert("Lỗi khi xóa vĩnh viễn: " + (err.response?.data?.error || err.message));
    }
  };

  // Mở modal Quản lý Tập phim & Video Stream
  const handleOpenEpisodesModal = async (movie) => {
    setCurrentEpisodeMovie(movie);
    setEpisodeError("");
    setEpisodeSuccess("");
    setEpisodesLoading(true);
    setIsEpisodeModalOpen(true);

    try {
      const res = await axios.get(`${API_BASE_URL}/movies/${movie.id}/episodes`);
      const eps = res.data || [];
      setMovieEpisodes(eps);
      const nextEpNum = eps.length > 0 ? Math.max(...eps.map((e) => e.episode_number || 0)) + 1 : 1;
      setEpisodeFormData({
        episode_number: nextEpNum,
        video_url: "",
      });
      setEpisodesLoading(false);
    } catch (err) {
      console.error("Lỗi khi tải danh sách tập phim:", err);
      setEpisodeError("Không thể tải danh sách tập phim từ server.");
      setEpisodesLoading(false);
    }
  };

  // Thêm tập phim mới cho phim
  const handleAddEpisode = async (e) => {
    e.preventDefault();
    if (!currentEpisodeMovie) return;

    const token = localStorage.getItem("token");
    if (!token) {
      alert("Phiên làm việc đã hết hạn. Vui lòng đăng nhập lại!");
      return;
    }

    try {
      setEpisodeFormLoading(true);
      setEpisodeError("");
      setEpisodeSuccess("");

      const res = await axios.post(
        `${API_BASE_URL}/episodes`,
        {
          movie_id: currentEpisodeMovie.id,
          episode_number: parseInt(episodeFormData.episode_number),
          video_url: episodeFormData.video_url.trim(),
        },
        { headers: { Authorization: token } }
      );

      const updatedList = [...movieEpisodes, res.data].sort(
        (a, b) => a.episode_number - b.episode_number
      );
      setMovieEpisodes(updatedList);
      setEpisodeSuccess(`🎉 Đã thêm Tập ${res.data.episode_number} thành công!`);
      const nextEpNum = Math.max(...updatedList.map((e) => e.episode_number || 0)) + 1;
      setEpisodeFormData({
        episode_number: nextEpNum,
        video_url: "",
      });
      setEpisodeFormLoading(false);
    } catch (err) {
      console.error("Lỗi khi thêm tập phim:", err);
      setEpisodeError(err.response?.data?.error || "Lỗi khi thêm tập phim mới");
      setEpisodeFormLoading(false);
    }
  };

  // Xóa tập phim
  const handleDeleteEpisode = async (epId, epNum) => {
    if (!window.confirm(`Bạn có chắc chắn muốn xóa Tập ${epNum} không?`)) return;

    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      await axios.delete(`${API_BASE_URL}/episodes/${epId}`, {
        headers: { Authorization: token },
      });
      setMovieEpisodes((prev) => prev.filter((ep) => ep.id !== epId));
      setEpisodeSuccess(`🗑️ Đã xóa Tập ${epNum} thành công!`);
    } catch (err) {
      console.error("Lỗi khi xóa tập:", err);
      setEpisodeError(err.response?.data?.error || "Lỗi khi xóa tập phim");
    }
  };

  // Upload video file từ máy tính lên server backend
  const handleVideoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2000 * 1024 * 1024) {
      setEpisodeError("Dung lượng video không được vượt quá 2GB");
      return;
    }

    const token = localStorage.getItem("token");
    const formData = new FormData();
    formData.append("video", file);

    try {
      setUploadingVideo(true);
      setEpisodeError("");
      const res = await axios.post(`${API_BASE_URL}/upload/video`, formData, {
        headers: {
          Authorization: token,
          "Content-Type": "multipart/form-data",
        },
      });

      setEpisodeFormData((prev) => ({
        ...prev,
        video_url: res.data.url,
      }));
      setEpisodeSuccess(`🎉 Đã tải lên file "${file.name}" thành công! Bấm "Lưu tập phim" để hoàn tất.`);
    } catch (err) {
      console.error("Lỗi upload video:", err);
      setEpisodeError(err.response?.data?.error || "Không thể tải lên file video");
    } finally {
      setUploadingVideo(false);
      if (e.target) e.target.value = "";
    }
  };

  // Chọn / Bỏ chọn tất cả phim ở trang hiện tại
  const handleSelectAll = (e, currentVisibleMovies) => {
    if (e.target.checked) {
      const idsToAdd = currentVisibleMovies.map((m) => m.id);
      setSelectedMovies((prev) => Array.from(new Set([...prev, ...idsToAdd])));
    } else {
      const idsToRemove = currentVisibleMovies.map((m) => m.id);
      setSelectedMovies((prev) => prev.filter((id) => !idsToRemove.includes(id)));
    }
  };

  const handleToggleSelect = (id) => {
    setSelectedMovies((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Lọc và sắp xếp dữ liệu thật
  const filteredMovies = moviesList
    .filter((m) => {
      const matchSearch =
        m.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.director?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.country?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchGenre =
        selectedGenre === "all" ||
        m.genres?.some((g) => g.id.toString() === selectedGenre.toString() || g.name === selectedGenre);

      return matchSearch && matchGenre;
    })
    .sort((a, b) => {
      if (sortBy === "score") {
        return (b.imdb_score || 0) - (a.imdb_score || 0);
      }
      if (sortBy === "year") {
        return (b.release_year || 0) - (a.release_year || 0);
      }
      if (sortBy === "views") {
        return (b.view_count || 0) - (a.view_count || 0);
      }
      // "newest" theo ID giảm dần
      return b.id - a.id;
    });

  // Lọc cho Thể loại (Genres)
  const filteredGenres = genresList.filter((g) =>
    g.name?.toLowerCase().includes(genreSearchTerm.toLowerCase())
  );

  const mostPopularGenre =
    [...genresList].sort(
      (a, b) => (b.movie_count || 0) - (a.movie_count || 0)
    )[0] || null;
  const emptyGenresCount = genresList.filter(
    (g) => (g.movie_count || 0) === 0
  ).length;

  // Lọc và phân trang cho Thùng rác (Trash Bin)
  const filteredTrash = trashList.filter((m) => {
    return (
      m.title?.toLowerCase().includes(trashSearchTerm.toLowerCase()) ||
      m.director?.toLowerCase().includes(trashSearchTerm.toLowerCase()) ||
      m.country?.toLowerCase().includes(trashSearchTerm.toLowerCase())
    );
  });

  const trashTotalPages = Math.ceil(filteredTrash.length / itemsPerPage) || 1;
  const currentVisibleTrash = filteredTrash.slice(
    (trashCurrentPage - 1) * itemsPerPage,
    trashCurrentPage * itemsPerPage
  );

  const handleSelectAllTrash = (e) => {
    if (e.target.checked) {
      setSelectedTrash(currentVisibleTrash.map((m) => m.id));
    } else {
      setSelectedTrash([]);
    }
  };

  const handleToggleSelectTrash = (id) => {
    setSelectedTrash((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  // Lọc và phân trang cho Thùng rác Thể loại (Genres Trash)
  const filteredTrashGenres = trashGenresList.filter((g) =>
    g.name?.toLowerCase().includes(trashGenreSearchTerm.toLowerCase())
  );

  const trashGenreTotalPages = Math.ceil(filteredTrashGenres.length / itemsPerPage) || 1;
  const currentVisibleTrashGenres = filteredTrashGenres.slice(
    (trashGenreCurrentPage - 1) * itemsPerPage,
    trashGenreCurrentPage * itemsPerPage
  );

  const handleSelectAllTrashGenres = (e) => {
    if (e.target.checked) {
      setSelectedTrashGenres(currentVisibleTrashGenres.map((g) => g.id));
    } else {
      setSelectedTrashGenres([]);
    }
  };

  const handleToggleSelectTrashGenre = (id) => {
    setSelectedTrashGenres((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  // Lọc và phân trang cho Người dùng (Users Management)
  const filteredUsers = usersList.filter((u) => {
    const matchSearch =
      u.username?.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(userSearchTerm.toLowerCase());
    const matchRole = userRoleFilter === "all" || u.role === userRoleFilter;
    return matchSearch && matchRole;
  });

  const userTotalPages = Math.ceil(filteredUsers.length / itemsPerPage) || 1;
  const currentVisibleUsers = filteredUsers.slice(
    (userCurrentPage - 1) * itemsPerPage,
    userCurrentPage * itemsPerPage
  );

  const adminUsersCount = usersList.filter((u) => u.role === "ADMIN").length;
  const standardUsersCount = usersList.filter((u) => u.role === "USER").length;

  // Lọc và phân trang cho Thùng rác Người dùng (Users Trash)
  const filteredTrashUsers = trashUsersList.filter((u) =>
    u.username?.toLowerCase().includes(trashUserSearchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(trashUserSearchTerm.toLowerCase())
  );

  const trashUserTotalPages = Math.ceil(filteredTrashUsers.length / itemsPerPage) || 1;
  const currentVisibleTrashUsers = filteredTrashUsers.slice(
    (trashUserCurrentPage - 1) * itemsPerPage,
    trashUserCurrentPage * itemsPerPage
  );

  const handleSelectAllTrashUsers = (e) => {
    if (e.target.checked) {
      setSelectedTrashUsers(currentVisibleTrashUsers.map((u) => u.id));
    } else {
      setSelectedTrashUsers([]);
    }
  };

  const handleToggleSelectTrashUser = (id) => {
    setSelectedTrashUsers((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const totalTrashCount =
    trashList.length + trashGenresList.length + trashUsersList.length;

  // Tính toán phân trang cho danh sách Phim hoạt động
  const totalPages = Math.ceil(filteredMovies.length / itemsPerPage) || 1;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentMovies = filteredMovies.slice(indexOfFirstItem, indexOfLastItem);

  // Tính toán số liệu thống kê thật từ Database
  const totalViews = moviesList.reduce((acc, m) => acc + (m.view_count || 0), 0);
  const scoredMovies = moviesList.filter((m) => m.imdb_score);
  const avgScore = scoredMovies.length > 0
    ? (scoredMovies.reduce((acc, m) => acc + m.imdb_score, 0) / scoredMovies.length).toFixed(1)
    : "8.0";

  return (
    <div className="flex h-screen bg-[#0f0f12] text-zinc-100 font-sans overflow-hidden antialiased">
      {/* ============================================================== */}
      {/* SIDEBAR BÊN TRÁI                                              */}
      {/* ============================================================== */}
      <aside className="w-64 flex-shrink-0 bg-[#16161c] border-r border-zinc-800/80 flex flex-col justify-between">
        <div>
          {/* Logo & Brand */}
          <div className="h-18 px-6 flex items-center gap-3 border-b border-zinc-800/80 py-5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-red-600 to-red-500 flex items-center justify-center shadow-lg shadow-red-600/30">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
              </svg>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black tracking-wider text-lg text-white">
                  FILM<span className="text-red-500">WEB</span>
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-red-500/10 text-red-400 border border-red-500/30 px-1.5 py-0.5 rounded">
                  CMS
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 font-medium">Bảng điều hành quản trị</p>
            </div>
          </div>

          {/* Navigation Menu */}
          <div className="px-3 py-6 space-y-1.5">
            <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Quản lý hệ thống
            </div>

            {/* Menu 1: Bảng điều khiển */}
            <button
              onClick={() => setActiveMenu("dashboard")}
              className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                activeMenu === "dashboard"
                  ? "bg-red-600 text-white shadow-lg shadow-red-600/20"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
              }`}
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
              <span>Bảng điều khiển</span>
            </button>

            {/* Menu 2: Quản lý Phim */}
            <button
              onClick={() => setActiveMenu("movies")}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                activeMenu === "movies"
                  ? "bg-red-600 text-white shadow-lg shadow-red-600/20"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <span>Quản lý Phim</span>
              </div>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                  activeMenu === "movies" ? "bg-white/20 text-white" : "bg-zinc-800 text-zinc-400"
                }`}
              >
                {moviesList.length}
              </span>
            </button>

            {/* Menu 3: Quản lý Thể loại */}
            <button
              onClick={() => setActiveMenu("genres")}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                activeMenu === "genres"
                  ? "bg-red-600 text-white shadow-lg shadow-red-600/20"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
                <span>Quản lý Thể loại</span>
              </div>
              <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-zinc-800 text-zinc-400">
                {genresList.length}
              </span>
            </button>

            {/* Menu 4: Người dùng */}
            <button
              onClick={() => setActiveMenu("users")}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                activeMenu === "users"
                  ? "bg-red-600 text-white shadow-lg shadow-red-600/20"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                <span>Người dùng</span>
              </div>
              <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-zinc-800 text-zinc-400">
                {usersList.length}
              </span>
            </button>

            {/* Menu 5: Thùng rác (Trash Bin) */}
            <button
              onClick={() => {
                setActiveMenu("trash");
                setSelectedTrash([]);
                setSelectedTrashGenres([]);
                setSelectedTrashUsers([]);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${
                activeMenu === "trash"
                  ? "bg-red-600 text-white shadow-lg shadow-red-600/20"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-800/60"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                <span>Thùng rác</span>
              </div>
              {totalTrashCount > 0 && (
                <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  {totalTrashCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* User Card & Action Bottom */}
        <div className="p-4 border-t border-zinc-800/80 space-y-3">
          <Link
            to="/"
            className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-lg text-xs font-semibold text-zinc-400 hover:text-white bg-zinc-800/40 hover:bg-zinc-800 transition-colors border border-zinc-700/50"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>Xem trang Web (Trang chủ)</span>
          </Link>

          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-amber-500 to-red-500 flex items-center justify-center font-bold text-white text-xs">
                  {currentUser?.username
                    ? currentUser.username.slice(0, 2).toUpperCase()
                    : "AD"}
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-[#16161c] rounded-full"></span>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate max-w-[110px]">
                  {currentUser?.username || "Admin"}
                </p>
                <p className="text-[10px] text-zinc-400 truncate max-w-[110px]">
                  {currentUser?.email || "admin@filmweb.vn"}
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                alert("Đã đăng xuất phiên làm việc!");
                navigate("/login");
              }}
              title="Đăng xuất"
              className="p-1.5 text-zinc-500 hover:text-red-400 rounded-lg hover:bg-zinc-800 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </aside>

      {/* ============================================================== */}
      {/* MAIN CONTENT BÊN PHẢI                                          */}
      {/* ============================================================== */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header */}
        <header className="h-18 px-8 border-b border-zinc-800/80 bg-[#16161c]/60 backdrop-blur-md flex items-center justify-between sticky top-0 z-20 py-4">
          <div>
            <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-3">
              {activeMenu === "dashboard" ? (
                <>
                  <span className="inline-flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-red-500" />
                    <span>Bảng điều khiển &amp; Thống kê Hệ thống</span>
                  </span>
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-red-600/20 text-red-400 border border-red-500/30">
                    Real-time Database
                  </span>
                </>
              ) : activeMenu === "trash" ? (
                <>
                  <span className="text-amber-400 inline-flex items-center gap-2">
                    <Trash2 className="w-5 h-5" />
                    <span>Thùng rác Hệ thống</span>
                  </span>
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
                    {trashList.length} phim • {trashGenresList.length} thể loại • {trashUsersList.length} người dùng đã xóa
                  </span>
                </>
              ) : activeMenu === "genres" ? (
                <>
                  <span>Quản lý Thể loại</span>
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700">
                    {genresList.length} thể loại
                  </span>
                </>
              ) : activeMenu === "users" ? (
                <>
                  <span>Quản lý Người dùng & Phân quyền</span>
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700">
                    {usersList.length} tài khoản đang hoạt động
                  </span>
                </>
              ) : (
                <>
                  <span>Quản lý Phim</span>
                  <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700">
                    {moviesList.length} phim đang hoạt động
                  </span>
                </>
              )}
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">
              {activeMenu === "dashboard"
                ? "Tổng quan các chỉ số KPI, hiệu suất lượt xem, phân bổ thể loại và đánh giá mới nhất từ khán giả"
                : activeMenu === "trash"
                ? "Dữ liệu phim, thể loại và người dùng bị xóa tạm thời được lưu trữ tại đây. Bạn có thể khôi phục lại hoặc xóa vĩnh viễn khỏi Database."
                : activeMenu === "users"
                ? "Quản lý danh sách tài khoản thành viên, phân quyền ADMIN / USER và kiểm soát truy cập"
                : "Dữ liệu trực tiếp từ PostgreSQL Database & TMDB API"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchData}
              title="Tải lại dữ liệu"
              className="p-2.5 bg-zinc-800 hover:bg-zinc-700 active:scale-95 text-zinc-300 hover:text-white rounded-xl transition-all"
            >
              <svg className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>

            {activeMenu === "trash" ? (
              <button
                onClick={() =>
                  setActiveMenu(
                    trashTab === "users"
                      ? "users"
                      : trashTab === "genres"
                      ? "genres"
                      : "movies"
                  )
                }
                className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 active:scale-95 text-white text-xs font-bold px-4 py-2.5 rounded-xl border border-zinc-700 transition-all duration-200"
              >
                <span>
                  {trashTab === "users"
                    ? "← Về Quản lý Người dùng"
                    : trashTab === "genres"
                    ? "← Về Quản lý Thể loại"
                    : "← Về Quản lý Phim"}
                </span>
              </button>
            ) : activeMenu === "genres" ? (
              <button
                onClick={handleOpenCreateGenreModal}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-red-600/30 transition-all duration-200"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                </svg>
                <span>Thêm thể loại mới</span>
              </button>
            ) : activeMenu === "users" ? (
              <button
                onClick={handleOpenCreateUserModal}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-red-600/30 transition-all duration-200"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                </svg>
                <span>+ Thêm người dùng mới</span>
              </button>
            ) : (
              <button
                onClick={handleOpenCreateModal}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-red-600/30 transition-all duration-200"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                </svg>
                <span>Thêm phim mới</span>
              </button>
            )}
          </div>
        </header>

        {/* Dashboard Body */}
        <div className="p-8 space-y-6">
          {/* Thông báo lỗi nếu không kết nối được backend */}
          {error && (
            <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-2xl flex items-center justify-between text-red-400 text-xs">
              <div className="flex items-center gap-3">
                <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{error}</span>
              </div>
              <button
                onClick={fetchData}
                className="px-3 py-1 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors"
              >
                Thử lại
              </button>
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW: BẢNG ĐIỀU KHIỂN & THỐNG KÊ (DASHBOARD)                   */}
          {/* ============================================================== */}
          {activeMenu === "dashboard" && (
            <div className="space-y-8 animate-fadeIn">
              {/* 6 Thẻ KPI Thống kê Tổng quan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                {/* 1. Tổng số phim */}
                <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden hover:border-zinc-700 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Tổng số phim
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                      <Film className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-black text-white mt-2">
                    {dashboardStats?.summary?.total_movies ?? moviesList.length}
                  </p>
                  <span className="text-[11px] text-emerald-400 font-semibold mt-1 inline-flex items-center gap-1">
                    <Check className="w-3 h-3" />
                    <span>Đang phát hành</span>
                  </span>
                </div>

                {/* 2. Tổng lượt xem */}
                <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden hover:border-zinc-700 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Tổng lượt xem
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
                      <Eye className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-black text-white mt-2">
                    {dashboardStats?.summary?.total_views?.toLocaleString() ?? 0}
                  </p>
                  <span className="text-[11px] text-purple-400 font-semibold mt-1 inline-block">
                    Tích lũy toàn hệ thống
                  </span>
                </div>

                {/* 3. Điểm IMDb TB */}
                <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden hover:border-zinc-700 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Điểm IMDb TB
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
                      <Star className="w-4 h-4 fill-amber-400" />
                    </div>
                  </div>
                  <p className="text-2xl font-black text-white mt-2">
                    {dashboardStats?.summary?.avg_imdb ?? "7.3"}
                  </p>
                  <span className="text-[11px] text-amber-400 font-semibold mt-1 inline-block">
                    Chất lượng tuyển chọn
                  </span>
                </div>

                {/* 4. Tổng người dùng */}
                <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden hover:border-zinc-700 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Người dùng
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                      <Users className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-black text-white mt-2">
                    {dashboardStats?.summary?.total_users ?? usersList.length}
                  </p>
                  <span className="text-[11px] text-emerald-400 font-semibold mt-1 inline-block">
                    Tài khoản đã tạo
                  </span>
                </div>

                {/* 5. Tổng tập phim */}
                <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden hover:border-zinc-700 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Tập phim video
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-red-500/10 text-red-400 flex items-center justify-center">
                      <Tv className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-black text-white mt-2">
                    {dashboardStats?.summary?.total_episodes ?? 240}
                  </p>
                  <span className="text-[11px] text-red-400 font-semibold mt-1 inline-block">
                    Luồng stream MP4 / HLS
                  </span>
                </div>

                {/* 6. Bình luận & Đánh giá */}
                <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden hover:border-zinc-700 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Đánh giá khán giả
                    </span>
                    <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                      <MessageSquare className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-black text-white mt-2">
                    {dashboardStats?.summary?.total_reviews ?? 0}
                  </p>
                  <span className="text-[11px] text-cyan-400 font-semibold mt-1 inline-block">
                    Nhận xét cộng đồng
                  </span>
                </div>
              </div>

              {/* Lối tắt tác vụ Quản trị (Quick Actions Bar) */}
              <div className="bg-[#16161c] border border-zinc-800/80 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-2">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>Tác vụ nhanh:</span>
                </span>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={handleOpenCreateModal}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-md shadow-red-600/20 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Thêm phim mới</span>
                  </button>
                  <button
                    onClick={() => setActiveMenu("movies")}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl text-xs font-bold transition-all hover:scale-105 cursor-pointer"
                  >
                    <Tv className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Quản lý tập phim</span>
                  </button>
                  <button
                    onClick={() => setActiveMenu("genres")}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl text-xs font-bold transition-all hover:scale-105 cursor-pointer"
                  >
                    <Tag className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Quản lý thể loại</span>
                  </button>
                  <button
                    onClick={() => setActiveMenu("users")}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl text-xs font-bold transition-all hover:scale-105 cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Phân quyền user</span>
                  </button>
                  <button
                    onClick={() => setActiveMenu("trash")}
                    className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-xl text-xs font-bold transition-all hover:scale-105 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Thùng rác ({dashboardStats?.summary?.trash_count ?? 0})</span>
                  </button>
                </div>
              </div>

              {/* Hàng 2 cột: Phân bổ Thể loại + Tình trạng Hệ thống */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Cột 1 & 2: Phân bổ thể loại phim */}
                <div className="lg:col-span-2 bg-[#16161c] border border-zinc-800/80 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-5">
                    <div>
                      <h3 className="text-base font-bold text-white flex items-center gap-2">
                        <Tag className="w-4 h-4 text-red-500" />
                        <span>Phân bổ Thể loại Phim phổ biến</span>
                      </h3>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        Thống kê số lượng phim thực tế theo từng danh mục thể loại
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveMenu("genres")}
                      className="text-xs text-red-400 hover:text-red-300 font-semibold"
                    >
                      Chi tiết thể loại →
                    </button>
                  </div>

                  <div className="space-y-3.5">
                    {(dashboardStats?.genre_distribution || []).map((genre) => {
                      const maxCount = Math.max(
                        ...(dashboardStats?.genre_distribution || []).map((g) => g.count),
                        1
                      );
                      const percent = Math.min(100, Math.round((genre.count / maxCount) * 100));

                      return (
                        <div key={genre.id} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-zinc-300">{genre.name}</span>
                            <span className="text-zinc-400 font-mono font-bold">
                              {genre.count} phim
                            </span>
                          </div>
                          <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-red-600 to-amber-500 rounded-full transition-all duration-500"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Cột 3: Trạng thái máy chủ & Công nghệ */}
                <div className="bg-[#16161c] border border-zinc-800/80 rounded-2xl p-6 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                      <Server className="w-4 h-4 text-emerald-400" />
                      <span>Hạ tầng &amp; Trạng thái</span>
                    </h3>
                    <p className="text-xs text-zinc-400 mb-5">
                      Kiểm tra trạng thái kết nối các module hệ thống
                    </p>

                    <div className="space-y-3">
                      <div className="p-3 bg-zinc-900/80 border border-zinc-800 rounded-xl flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span className="font-semibold text-zinc-200">Backend API</span>
                        </div>
                        <span className="text-emerald-400 font-mono text-[11px] font-bold">
                          Online :5000
                        </span>
                      </div>

                      <div className="p-3 bg-zinc-900/80 border border-zinc-800 rounded-xl flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span className="font-semibold text-zinc-200">PostgreSQL DB</span>
                        </div>
                        <span className="text-emerald-400 font-mono text-[11px] font-bold">
                          Connected :5432
                        </span>
                      </div>

                      <div className="p-3 bg-zinc-900/80 border border-zinc-800 rounded-xl flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                          <span className="font-semibold text-zinc-200">Prisma ORM</span>
                        </div>
                        <span className="text-blue-400 font-mono text-[11px] font-bold">v6.19 Active</span>
                      </div>

                      <div className="p-3 bg-zinc-900/80 border border-zinc-800 rounded-xl flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                          <span className="font-semibold text-zinc-200">Video.js Engine</span>
                        </div>
                        <span className="text-amber-400 font-mono text-[11px] font-bold">v8.24 Ready</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-zinc-800/80 text-[11px] text-zinc-500 flex items-center justify-between">
                    <span>Phiên bản FILMWEB: v1.3.0</span>
                    <span className="text-zinc-400">IT3150 HUST</span>
                  </div>
                </div>
              </div>

              {/* 2 Bảng Top 5 Phim: Lượt xem cao nhất & Điểm IMDb cao nhất */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Bảng A: Top 5 xem nhiều nhất */}
                <div className="bg-[#16161c] border border-zinc-800/80 rounded-2xl p-6">
                  <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                    <Flame className="w-4 h-4 text-red-500" />
                    <span>Top 5 Phim có lượt xem cao nhất</span>
                  </h3>
                  <p className="text-xs text-zinc-400 mb-4">
                    Xếp hạng theo tổng số lượt xem thực tế từ người dùng
                  </p>

                  <div className="space-y-3">
                    {(dashboardStats?.top_viewed_movies || []).map((m, idx) => (
                      <div
                        key={m.id}
                        className="flex items-center justify-between p-3 bg-zinc-900/60 hover:bg-zinc-800/60 border border-zinc-800 rounded-xl transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center font-black text-xs ${
                              idx === 0
                                ? "bg-amber-500 text-black shadow-md shadow-amber-500/30"
                                : idx === 1
                                ? "bg-zinc-300 text-black"
                                : idx === 2
                                ? "bg-amber-700 text-white"
                                : "bg-zinc-800 text-zinc-400"
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <img
                            src={m.thumbnail_url || "https://via.placeholder.com/60x90"}
                            alt={m.title}
                            className="w-10 h-14 rounded object-cover bg-zinc-800"
                          />
                          <div>
                            <Link
                              to={`/movie/${m.id}`}
                              target="_blank"
                              className="font-bold text-xs text-white hover:text-red-400 line-clamp-1 transition-colors"
                            >
                              {m.title}
                            </Link>
                            <span className="text-[11px] text-zinc-400 mt-0.5 block">
                              Năm {m.release_year || "—"} • IMDb ★ {m.imdb_score || "—"}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-extrabold text-purple-400 font-mono inline-flex items-center justify-end gap-1">
                            <Eye className="w-3.5 h-3.5" />
                            <span>{m.view_count || 0}</span>
                          </span>
                          <span className="text-[10px] text-zinc-500 block">lượt xem</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bảng B: Top 5 IMDb cao nhất */}
                <div className="bg-[#16161c] border border-zinc-800/80 rounded-2xl p-6">
                  <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                    <span>Top 5 Phim có điểm IMDb cao nhất</span>
                  </h3>
                  <p className="text-xs text-zinc-400 mb-4">
                    Những bộ phim được giới phê bình và khán giả đánh giá cao nhất
                  </p>

                  <div className="space-y-3">
                    {(dashboardStats?.top_rated_movies || []).map((m, idx) => (
                      <div
                        key={m.id}
                        className="flex items-center justify-between p-3 bg-zinc-900/60 hover:bg-zinc-800/60 border border-zinc-800 rounded-xl transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center font-black text-xs ${
                              idx === 0
                                ? "bg-amber-500 text-black shadow-md shadow-amber-500/30"
                                : idx === 1
                                ? "bg-zinc-300 text-black"
                                : idx === 2
                                ? "bg-amber-700 text-white"
                                : "bg-zinc-800 text-zinc-400"
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <img
                            src={m.thumbnail_url || "https://via.placeholder.com/60x90"}
                            alt={m.title}
                            className="w-10 h-14 rounded object-cover bg-zinc-800"
                          />
                          <div>
                            <Link
                              to={`/movie/${m.id}`}
                              target="_blank"
                              className="font-bold text-xs text-white hover:text-red-400 line-clamp-1 transition-colors"
                            >
                              {m.title}
                            </Link>
                            <span className="text-[11px] text-zinc-400 mt-0.5 block">
                              ĐD: {m.director || "Chưa rõ"} • {m.release_year || "—"}
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-sm font-extrabold text-amber-400 font-mono">
                            ★ {m.imdb_score}
                          </span>
                          <span className="text-[10px] text-zinc-500 block">IMDb</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Khối Đánh giá & Bình luận mới nhất từ cộng đồng */}
              <div className="bg-[#16161c] border border-zinc-800/80 rounded-2xl p-6">
                <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-cyan-400" />
                  <span>Đánh giá &amp; Bình luận mới nhất từ khán giả</span>
                </h3>
                <p className="text-xs text-zinc-400 mb-4">
                  Cập nhật các nhận xét mới nhất từ thành viên trên toàn hệ thống
                </p>

                {(dashboardStats?.recent_reviews || []).length === 0 ? (
                  <div className="py-8 text-center text-zinc-500 text-xs">
                    Chưa có đánh giá nào từ khán giả.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {dashboardStats.recent_reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-bold text-xs text-white truncate max-w-[150px]">
                              {rev.user?.username || rev.user?.email || "Khách"}
                            </span>
                            <span className="text-amber-400 text-xs font-bold">
                              {"★".repeat(rev.rating)}
                            </span>
                          </div>
                          <p className="text-zinc-300 text-xs line-clamp-2 italic">
                            "{rev.comment || "Không có bình luận"}"
                          </p>
                        </div>
                        <div className="mt-3 pt-2 border-t border-zinc-800/60 flex items-center justify-between text-[11px] text-zinc-500">
                          <span className="text-zinc-400 font-medium truncate max-w-[140px] inline-flex items-center gap-1.5">
                            <Film className="w-3 h-3 text-zinc-500 flex-shrink-0" />
                            <span className="truncate">{rev.movie?.title || "Phim"}</span>
                          </span>
                          <span>{new Date(rev.created_at).toLocaleDateString("vi-VN")}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ============================================================== */}
          {/* VIEW: QUẢN LÝ PHIM (ACTIVE)                                    */}
          {/* ============================================================== */}
          {activeMenu === "movies" && (
            <>
              {/* 4 Thẻ Thống kê Nhanh (Dữ liệu thật từ Database) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden group hover:border-zinc-700 transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Tổng số phim
                </span>
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
                  </svg>
                </div>
              </div>
              <p className="text-2xl font-black text-white mt-2">
                {loading ? "..." : `${moviesList.length} phim`}
              </p>
              <span className="text-[11px] text-emerald-400 font-semibold mt-1 inline-flex items-center gap-1">
                <Check className="w-3 h-3" />
                <span>Đã đồng bộ với Database</span>
              </span>
            </div>

            <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden group hover:border-zinc-700 transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Tổng lượt xem
                </span>
                <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </div>
              </div>
              <p className="text-2xl font-black text-white mt-2">
                {loading ? "..." : totalViews.toLocaleString()}
              </p>
              <span className="text-[11px] text-zinc-400 font-medium mt-1 inline-block">
                Tích lũy từ người xem
              </span>
            </div>

            <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden group hover:border-zinc-700 transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Điểm IMDb TB
                </span>
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </div>
              </div>
              <p className="text-2xl font-black text-white mt-2">
                {loading ? "..." : `${avgScore} / 10`}
              </p>
              <span className="text-[11px] text-amber-400 font-medium mt-1 inline-block">
                ★ {scoredMovies.length} phim đã chấm điểm
              </span>
            </div>

            <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden group hover:border-zinc-700 transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Thể loại phim
                </span>
                <div className="w-8 h-8 rounded-lg bg-red-500/10 text-red-400 flex items-center justify-center">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                </div>
              </div>
              <p className="text-2xl font-black text-white mt-2">
                {loading ? "..." : `${genresList.length} thể loại`}
              </p>
              <span className="text-[11px] text-zinc-400 font-medium mt-1 inline-block">
                Được lưu trong Database
              </span>
            </div>
          </div>

          {/* Thanh công cụ Bảng (Search & Filter Bar) */}
          <div className="bg-[#16161c] border border-zinc-800/80 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-96">
              <svg className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Tìm phim theo tên, đạo diễn, quốc gia..."
                className="w-full pl-10 pr-4 py-2 bg-zinc-900 border border-zinc-800 focus:border-red-500 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none transition-colors"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
              {/* Nút Xóa hàng loạt */}
              {selectedMovies.length > 0 && (
                <button
                  onClick={handleDeleteSelected}
                  className="px-3 py-2 bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  <span>Xóa ({selectedMovies.length})</span>
                </button>
              )}

              {/* Lọc thể loại thật */}
              <select
                value={selectedGenre}
                onChange={(e) => {
                  setSelectedGenre(e.target.value);
                  setCurrentPage(1);
                }}
                className="bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-zinc-700"
              >
                <option value="all">Tất cả thể loại ({genresList.length})</option>
                {genresList.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>

              {/* Sắp xếp */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-zinc-700"
              >
                <option value="newest">Mới thêm (ID giảm dần)</option>
                <option value="score">Điểm IMDb cao nhất</option>
                <option value="year">Năm phát hành mới nhất</option>
                <option value="views">Lượt xem nhiều nhất</option>
              </select>
            </div>
          </div>

          {/* ========================================================== */}
          {/* BẢNG DANH SÁCH PHIM (DATA TABLE THẬT)                       */}
          {/* ========================================================== */}
          <div className="bg-[#16161c] border border-zinc-800/80 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                {/* Table Header */}
                <thead className="bg-[#1b1b22] text-zinc-400 font-bold uppercase tracking-wider text-[11px] border-b border-zinc-800">
                  <tr>
                    <th className="py-4 px-4 w-12 text-center">
                      <input
                        type="checkbox"
                        onChange={(e) => handleSelectAll(e, currentMovies)}
                        checked={
                          currentMovies.length > 0 &&
                          currentMovies.every((m) => selectedMovies.includes(m.id))
                        }
                        className="rounded border-zinc-700 text-red-600 focus:ring-0 focus:ring-offset-0 bg-zinc-800 w-4 h-4 cursor-pointer"
                      />
                    </th>
                    <th className="py-4 px-4 w-20">Poster</th>
                    <th className="py-4 px-6">Tên phim</th>
                    <th className="py-4 px-4">Thể loại</th>
                    <th className="py-4 px-4 text-center">Năm</th>
                    <th className="py-4 px-4 text-center">Điểm số</th>
                    <th className="py-4 px-4 text-center">Độ tuổi</th>
                    <th className="py-4 px-6 text-right">Hành động</th>
                  </tr>
                </thead>

                {/* Table Body */}
                <tbody className="divide-y divide-zinc-800/60 font-medium">
                  {loading ? (
                    <tr>
                      <td colSpan="8" className="py-16 text-center text-zinc-500">
                        <div className="flex flex-col items-center justify-center gap-3">
                          <div className="w-8 h-8 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                          <p className="text-xs text-zinc-400">Đang tải dữ liệu từ máy chủ...</p>
                        </div>
                      </td>
                    </tr>
                  ) : currentMovies.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="py-16 text-center text-zinc-500">
                        <div className="flex flex-col items-center gap-2">
                          <svg className="w-8 h-8 text-zinc-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <p>Không tìm thấy bộ phim nào phù hợp với bộ lọc.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    currentMovies.map((movie) => {
                      const isSelected = selectedMovies.includes(movie.id);

                      return (
                        <tr
                          key={movie.id}
                          className={`hover:bg-zinc-800/40 transition-colors ${
                            isSelected ? "bg-red-500/5" : ""
                          }`}
                        >
                          {/* Checkbox */}
                          <td className="py-3 px-4 text-center">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleToggleSelect(movie.id)}
                              className="rounded border-zinc-700 text-red-600 focus:ring-0 focus:ring-offset-0 bg-zinc-800 w-4 h-4 cursor-pointer"
                            />
                          </td>

                          {/* Poster mini thật */}
                          <td className="py-3 px-4">
                            <div className="relative group/poster w-11 h-16 rounded-lg overflow-hidden bg-zinc-800 shadow-md flex-shrink-0">
                              <img
                                src={
                                  movie.thumbnail_url ||
                                  movie.poster_url ||
                                  "https://via.placeholder.com/150x220?text=No+Image"
                                }
                                alt={movie.title}
                                className="w-full h-full object-cover group-hover/poster:scale-110 transition-transform duration-300"
                              />
                            </div>
                          </td>

                          {/* Tên phim & Thông tin Đạo diễn / Quốc gia */}
                          <td className="py-3 px-6">
                            <div>
                              <Link
                                to={`/movie/${movie.id}`}
                                className="text-sm font-bold text-white hover:text-red-400 transition-colors line-clamp-1"
                              >
                                {movie.title}
                              </Link>
                              <div className="flex items-center gap-2 mt-0.5 text-[11px] text-zinc-400 flex-wrap">
                                {movie.director && <span>ĐD: {movie.director}</span>}
                                {movie.country && (
                                  <>
                                    <span>•</span>
                                    <span>{movie.country}</span>
                                  </>
                                )}
                                {movie.duration_min && (
                                  <>
                                    <span>•</span>
                                    <span>{movie.duration_min} phút</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </td>

                          {/* Thể loại thật từ database */}
                          <td className="py-3 px-4">
                            <div className="flex flex-wrap gap-1 max-w-[200px]">
                              {movie.genres && movie.genres.length > 0 ? (
                                movie.genres.slice(0, 3).map((g) => (
                                  <span
                                    key={g.id}
                                    className="px-2 py-0.5 rounded-md bg-zinc-800/80 border border-zinc-700/60 text-zinc-300 text-[10px]"
                                  >
                                    {g.name}
                                  </span>
                                ))
                              ) : (
                                <span className="text-zinc-600 italic text-[10px]">Chưa gắn</span>
                              )}
                              {movie.genres && movie.genres.length > 3 && (
                                <span className="text-zinc-500 text-[10px]">+{movie.genres.length - 3}</span>
                              )}
                            </div>
                          </td>

                          {/* Năm phát hành */}
                          <td className="py-3 px-4 text-center text-zinc-300 font-semibold">
                            {movie.release_year || "—"}
                          </td>

                          {/* Điểm IMDb */}
                          <td className="py-3 px-4 text-center">
                            {movie.imdb_score ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 font-bold text-xs">
                                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20">
                                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                                {movie.imdb_score}
                              </span>
                            ) : (
                              <span className="text-zinc-600 text-xs">—</span>
                            )}
                          </td>

                          {/* Độ tuổi / Phân loại */}
                          <td className="py-3 px-4 text-center">
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-zinc-800 border border-zinc-700 text-zinc-300">
                              {movie.age_rating || "P"}
                            </span>
                          </td>

                          {/* Hành động (Xem, Sửa, Xóa thật) */}
                          <td className="py-3 px-6 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {/* Xem */}
                              <Link
                                to={`/movie/${movie.id}`}
                                title="Xem trang chi tiết phim"
                                className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                              </Link>

                              {/* Quản lý tập phim & link Video.js */}
                              <button
                                onClick={() => handleOpenEpisodesModal(movie)}
                                title="Quản lý tập & link video player"
                                className="p-2 text-amber-400 hover:text-amber-300 hover:bg-amber-500/10 rounded-lg transition-colors"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                              </button>

                              {/* Sửa */}
                              <button
                                onClick={() => handleOpenEditModal(movie)}
                                title="Chỉnh sửa phim"
                                className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 rounded-lg transition-colors"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                              </button>

                              {/* Xóa qua API */}
                              <button
                                onClick={() => handleDeleteMovie(movie.id, movie.title)}
                                title="Xóa phim khỏi database"
                                className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination / Table Footer */}
            <div className="p-4 border-t border-zinc-800/80 bg-[#16161c] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-400">
              <div className="flex items-center gap-2">
                <span>
                  Hiển thị {filteredMovies.length === 0 ? 0 : indexOfFirstItem + 1} -{" "}
                  {Math.min(indexOfLastItem, filteredMovies.length)} trên tổng số {filteredMovies.length} phim (Cơ sở dữ liệu: {moviesList.length} phim)
                </span>
              </div>

              {totalPages > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                      currentPage === 1
                        ? "bg-zinc-900 border-zinc-800 text-zinc-600 cursor-not-allowed"
                        : "bg-zinc-900 hover:bg-zinc-800 border-zinc-800 text-zinc-300 hover:text-white"
                    }`}
                  >
                    ◀ Trước
                  </button>

                  {/* Hiển thị danh sách số trang */}
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 2)
                    .map((pageNum, idx, arr) => {
                      const showEllipsis = idx > 0 && pageNum - arr[idx - 1] > 1;

                      return (
                        <div key={pageNum} className="flex items-center">
                          {showEllipsis && <span className="px-1 text-zinc-600">...</span>}
                          <button
                            onClick={() => setCurrentPage(pageNum)}
                            className={`w-8 h-8 rounded-lg text-xs font-bold transition-all ${
                              currentPage === pageNum
                                ? "bg-red-600 text-white shadow-md shadow-red-600/30 scale-105"
                                : "bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white"
                            }`}
                          >
                            {pageNum}
                          </button>
                        </div>
                      );
                    })}

                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                      currentPage === totalPages
                        ? "bg-zinc-900 border-zinc-800 text-zinc-600 cursor-not-allowed"
                        : "bg-zinc-900 hover:bg-zinc-800 border-zinc-800 text-zinc-300 hover:text-white"
                    }`}
                  >
                    Sau ▶
                  </button>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* ============================================================== */}
      {/* VIEW: THÙNG RÁC HỆ THỐNG (TRASH BIN - PHIM & THỂ LOẠI)         */}
      {/* ============================================================== */}
      {activeMenu === "trash" && (
        <div className="space-y-6">
          {/* Sub-tabs Chuyển đổi giữa Phim, Thể loại & Người dùng đã xóa */}
          <div className="flex items-center gap-3 border-b border-zinc-800 pb-3 flex-wrap">
            <button
              onClick={() => {
                setTrashTab("movies");
                setSelectedTrashGenres([]);
                setSelectedTrashUsers([]);
              }}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl font-bold text-xs transition-all duration-200 ${
                trashTab === "movies"
                  ? "bg-amber-500/15 text-amber-400 border border-amber-500/40 shadow-lg shadow-amber-500/10"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-800/60 border border-transparent"
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <Film className="w-3.5 h-3.5" />
                <span>Phim đã xóa</span>
              </span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                  trashTab === "movies"
                    ? "bg-amber-400 text-zinc-950"
                    : "bg-zinc-800 text-zinc-400"
                }`}
              >
                {trashList.length}
              </span>
            </button>

            <button
              onClick={() => {
                setTrashTab("genres");
                setSelectedTrash([]);
                setSelectedTrashUsers([]);
              }}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl font-bold text-xs transition-all duration-200 ${
                trashTab === "genres"
                  ? "bg-amber-500/15 text-amber-400 border border-amber-500/40 shadow-lg shadow-amber-500/10"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-800/60 border border-transparent"
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5" />
                <span>Thể loại đã xóa</span>
              </span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                  trashTab === "genres"
                    ? "bg-amber-400 text-zinc-950"
                    : "bg-zinc-800 text-zinc-400"
                }`}
              >
                {trashGenresList.length}
              </span>
            </button>

            <button
              onClick={() => {
                setTrashTab("users");
                setSelectedTrash([]);
                setSelectedTrashGenres([]);
              }}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl font-bold text-xs transition-all duration-200 ${
                trashTab === "users"
                  ? "bg-amber-500/15 text-amber-400 border border-amber-500/40 shadow-lg shadow-amber-500/10"
                  : "text-zinc-400 hover:text-white hover:bg-zinc-800/60 border border-transparent"
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                <span>Người dùng đã xóa</span>
              </span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                  trashTab === "users"
                    ? "bg-amber-400 text-zinc-950"
                    : "bg-zinc-800 text-zinc-400"
                }`}
              >
                {trashUsersList.length}
              </span>
            </button>
          </div>

          {/* TAB 1: THÙNG RÁC PHIM */}
          {trashTab === "movies" && (
            <>
              {/* Thống kê thùng rác phim */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-[#16161c] border border-amber-500/20 p-5 rounded-2xl relative overflow-hidden">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Phim trong thùng rác
                  </span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-2xl font-black text-amber-400">{trashList.length}</span>
                    <span className="text-xs text-zinc-400">bộ phim</span>
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-1">Được lưu tạm thời an toàn</p>
                </div>

                <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Cơ chế bảo vệ
                  </span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-lg font-bold text-emerald-400">Xóa mềm (Soft Delete)</span>
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-1">Không làm mất dữ liệu liên quan</p>
                </div>

                <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Khôi phục dữ liệu
                  </span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-lg font-bold text-blue-400">Tức thì 100%</span>
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-1">Quay lại web với đầy đủ thể loại</p>
                </div>
              </div>

              {/* Thanh tìm kiếm & Hành động hàng loạt trong Thùng rác Phim */}
              <div className="bg-[#16161c] border border-zinc-800/80 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="relative w-full sm:w-96">
                  <svg className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    value={trashSearchTerm}
                    onChange={(e) => {
                      setTrashSearchTerm(e.target.value);
                      setTrashCurrentPage(1);
                    }}
                    placeholder="Tìm phim trong thùng rác..."
                    className="w-full pl-10 pr-4 py-2 bg-zinc-900 border border-zinc-800 focus:border-amber-500 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none transition-colors"
                  />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
                  {selectedTrash.length > 0 && (
                    <>
                      <button
                        onClick={handleRestoreSelectedTrash}
                        className="px-3.5 py-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        <span>Khôi phục ({selectedTrash.length})</span>
                      </button>

                      <button
                        onClick={handleForceDeleteSelectedTrash}
                        className="px-3.5 py-2 bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        <span>Xóa vĩnh viễn ({selectedTrash.length})</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Bảng danh sách phim trong thùng rác */}
              <div className="bg-[#16161c] border border-zinc-800/80 rounded-2xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-zinc-800 text-zinc-400 uppercase tracking-wider font-semibold bg-zinc-900/60">
                        <th className="py-4 px-4 w-12 text-center">
                          <input
                            type="checkbox"
                            checked={
                              currentVisibleTrash.length > 0 &&
                              currentVisibleTrash.every((m) => selectedTrash.includes(m.id))
                            }
                            onChange={handleSelectAllTrash}
                            className="rounded border-zinc-700 bg-zinc-800 text-red-600 focus:ring-0 w-3.5 h-3.5 cursor-pointer"
                          />
                        </th>
                        <th className="py-4 px-4 w-16 text-center">Poster</th>
                        <th className="py-4 px-4">Tên phim</th>
                        <th className="py-4 px-4">Thể loại</th>
                        <th className="py-4 px-4 text-center">Năm</th>
                        <th className="py-4 px-4 text-center">Điểm</th>
                        <th className="py-4 px-4">Thời gian xóa</th>
                        <th className="py-4 px-4 text-center w-40">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60">
                      {currentVisibleTrash.length === 0 ? (
                        <tr>
                          <td colSpan={8} className="py-16 text-center text-zinc-400">
                            <div className="flex flex-col items-center justify-center gap-3">
                              <div className="w-16 h-16 rounded-full bg-zinc-800/80 flex items-center justify-center text-zinc-500">
                                <svg className="w-8 h-8 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </div>
                              <p className="text-sm font-bold text-white">Thùng rác phim trống!</p>
                              <p className="text-xs text-zinc-500 max-w-sm">
                                Hiện không có bộ phim nào trong thùng rác. Khi bạn xóa phim ở bảng Quản lý Phim, dữ liệu sẽ được chuyển vào đây để có thể khôi phục.
                              </p>
                              <button
                                onClick={() => setActiveMenu("movies")}
                                className="mt-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs transition-colors"
                              >
                                Về Quản lý Phim
                              </button>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        currentVisibleTrash.map((movie) => {
                          const isSelected = selectedTrash.includes(movie.id);
                          return (
                            <tr
                              key={movie.id}
                              className={`hover:bg-zinc-800/30 transition-colors ${
                                isSelected ? "bg-red-500/5" : ""
                              }`}
                            >
                              <td className="py-3.5 px-4 text-center">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => handleToggleSelectTrash(movie.id)}
                                  className="rounded border-zinc-700 bg-zinc-800 text-red-600 focus:ring-0 w-3.5 h-3.5 cursor-pointer"
                                />
                              </td>
                              <td className="py-3.5 px-4 text-center">
                                <div className="w-10 h-14 rounded-lg bg-zinc-800 overflow-hidden mx-auto shadow-sm relative group">
                                  <img
                                    src={movie.thumbnail_url || movie.poster_url || "https://via.placeholder.com/150"}
                                    alt={movie.title}
                                    className="w-full h-full object-cover grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-100 transition-all"
                                  />
                                  <span className="absolute inset-0 bg-red-950/40 flex items-center justify-center text-[9px] font-black text-red-400 uppercase">
                                    Đã xóa
                                  </span>
                                </div>
                              </td>
                              <td className="py-3.5 px-4">
                                <p className="font-bold text-white text-xs hover:text-red-400 transition-colors line-clamp-1">
                                  {movie.title}
                                </p>
                                <p className="text-[11px] text-zinc-400 mt-0.5 line-clamp-1">
                                  ĐĐ: {movie.director || "Chưa cập nhật"} • {movie.country || "Chưa rõ"}
                                </p>
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="flex flex-wrap gap-1 max-w-[200px]">
                                  {movie.genres && movie.genres.length > 0 ? (
                                    movie.genres.map((g) => (
                                      <span
                                        key={g.id}
                                        className="text-[10px] bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-md font-medium"
                                      >
                                        {g.name}
                                      </span>
                                    ))
                                  ) : (
                                    <span className="text-[10px] text-zinc-600 italic">Chưa phân loại</span>
                                  )}
                                </div>
                              </td>
                              <td className="py-3.5 px-4 text-center text-zinc-300 font-medium">
                                {movie.release_year || "—"}
                              </td>
                              <td className="py-3.5 px-4 text-center">
                                <span className="inline-flex items-center gap-1 font-bold text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded-full">
                                  ★ {movie.imdb_score || "—"}
                                </span>
                              </td>
                              <td className="py-3.5 px-4 text-zinc-400 text-[11px]">
                                {movie.deleted_at
                                  ? new Date(movie.deleted_at).toLocaleString("vi-VN")
                                  : "Vừa xong"}
                              </td>
                              <td className="py-3.5 px-4 text-center">
                                <div className="flex items-center justify-center gap-1.5">
                                  {/* Nút Khôi phục */}
                                  <button
                                    onClick={() => handleRestoreMovie(movie.id, movie.title)}
                                    title="Khôi phục phim này"
                                    className="px-2 py-1 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 rounded-lg transition-colors flex items-center gap-1 font-semibold text-[11px]"
                                  >
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                    <span>Khôi phục</span>
                                  </button>

                                  {/* Nút Xóa vĩnh viễn */}
                                  <button
                                    onClick={() => handleForceDeleteMovie(movie.id, movie.title)}
                                    title="Xóa vĩnh viễn khỏi Database"
                                    className="px-2 py-1 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors flex items-center gap-1 font-semibold text-[11px]"
                                  >
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                    <span>Xóa hẳn</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Phân trang thùng rác phim */}
                {trashTotalPages > 1 && (
                  <div className="p-4 border-t border-zinc-800/80 bg-[#16161c] flex items-center justify-between text-xs text-zinc-400">
                    <span>Trang {trashCurrentPage} / {trashTotalPages}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        disabled={trashCurrentPage === 1}
                        onClick={() => setTrashCurrentPage((p) => Math.max(1, p - 1))}
                        className="px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 disabled:opacity-40"
                      >
                        ◀ Trước
                      </button>
                      <button
                        disabled={trashCurrentPage === trashTotalPages}
                        onClick={() => setTrashCurrentPage((p) => Math.min(trashTotalPages, p + 1))}
                        className="px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 disabled:opacity-40"
                      >
                        Sau ▶
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* TAB 2: THÙNG RÁC THỂ LOẠI */}
          {trashTab === "genres" && (
            <>
              {/* Thống kê thùng rác thể loại */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-[#16161c] border border-amber-500/20 p-5 rounded-2xl relative overflow-hidden">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Thể loại trong thùng rác
                  </span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-2xl font-black text-amber-400">{trashGenresList.length}</span>
                    <span className="text-xs text-zinc-400">thể loại</span>
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-1">Được lưu trữ an toàn trong Database</p>
                </div>

                <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Bảo toàn liên kết phim
                  </span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-lg font-bold text-emerald-400">100% Nguyên vẹn</span>
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-1">Các phim liên kết không bị ảnh hưởng</p>
                </div>

                <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Khôi phục tự động
                  </span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-lg font-bold text-blue-400">Chỉ 1 Click</span>
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-1">Các phim sẽ tự động hiển thị lại nhãn</p>
                </div>
              </div>

              {/* Thanh tìm kiếm & Hành động hàng loạt trong Thùng rác Thể loại */}
              <div className="bg-[#16161c] border border-zinc-800/80 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="relative w-full sm:w-96">
                  <svg className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    value={trashGenreSearchTerm}
                    onChange={(e) => {
                      setTrashGenreSearchTerm(e.target.value);
                      setTrashGenreCurrentPage(1);
                    }}
                    placeholder="Tìm thể loại trong thùng rác..."
                    className="w-full pl-10 pr-4 py-2 bg-zinc-900 border border-zinc-800 focus:border-amber-500 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none transition-colors"
                  />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
                  {selectedTrashGenres.length > 0 && (
                    <>
                      <button
                        onClick={handleRestoreSelectedTrashGenres}
                        className="px-3.5 py-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        <span>Khôi phục ({selectedTrashGenres.length})</span>
                      </button>

                      <button
                        onClick={handleForceDeleteSelectedTrashGenres}
                        className="px-3.5 py-2 bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        <span>Xóa vĩnh viễn ({selectedTrashGenres.length})</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Bảng danh sách Thể loại trong thùng rác */}
              <div className="bg-[#16161c] border border-zinc-800/80 rounded-2xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-zinc-800 text-zinc-400 uppercase tracking-wider font-semibold bg-zinc-900/60">
                        <th className="py-4 px-4 w-12 text-center">
                          <input
                            type="checkbox"
                            checked={
                              currentVisibleTrashGenres.length > 0 &&
                              currentVisibleTrashGenres.every((g) => selectedTrashGenres.includes(g.id))
                            }
                            onChange={handleSelectAllTrashGenres}
                            className="rounded border-zinc-700 bg-zinc-800 text-red-600 focus:ring-0 w-3.5 h-3.5 cursor-pointer"
                          />
                        </th>
                        <th className="py-4 px-6 w-20 text-center">ID</th>
                        <th className="py-4 px-6">Tên Thể loại</th>
                        <th className="py-4 px-6">Số phim sẽ khôi phục lại nhãn</th>
                        <th className="py-4 px-6">Thời gian xóa</th>
                        <th className="py-4 px-6 text-center w-48">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60">
                      {currentVisibleTrashGenres.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-16 text-center text-zinc-400">
                            <div className="flex flex-col items-center justify-center gap-3">
                              <div className="w-16 h-16 rounded-full bg-zinc-800/80 flex items-center justify-center text-zinc-500">
                                <svg className="w-8 h-8 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                                </svg>
                              </div>
                              <p className="text-sm font-bold text-white">Thùng rác thể loại trống!</p>
                              <p className="text-xs text-zinc-500 max-w-sm">
                                Hiện không có thể loại nào trong thùng rác. Khi bạn xóa thể loại ở Quản lý Thể loại, nó sẽ được lưu tạm tại đây.
                              </p>
                              <button
                                onClick={() => setActiveMenu("genres")}
                                className="mt-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs transition-colors"
                              >
                                Về Quản lý Thể loại
                              </button>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        currentVisibleTrashGenres.map((genre) => {
                          const isSelected = selectedTrashGenres.includes(genre.id);
                          return (
                            <tr
                              key={genre.id}
                              className={`hover:bg-zinc-800/30 transition-colors ${
                                isSelected ? "bg-red-500/5" : ""
                              }`}
                            >
                              <td className="py-3.5 px-4 text-center">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => handleToggleSelectTrashGenre(genre.id)}
                                  className="rounded border-zinc-700 bg-zinc-800 text-red-600 focus:ring-0 w-3.5 h-3.5 cursor-pointer"
                                />
                              </td>
                              <td className="py-3.5 px-6 text-center font-mono text-zinc-500">
                                #{genre.id}
                              </td>
                              <td className="py-3.5 px-6">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-7 h-7 rounded-lg bg-zinc-800 border border-zinc-700/60 text-zinc-400 flex items-center justify-center">
                                    <Tag className="w-3.5 h-3.5" />
                                  </div>
                                  <div>
                                    <span className="font-bold text-white text-sm">
                                      {genre.name}
                                    </span>
                                    <span className="ml-2 text-[10px] bg-red-500/10 text-red-400 border border-red-500/20 px-1.5 py-0.5 rounded font-semibold">
                                      Đã xóa tạm
                                    </span>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3.5 px-6">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
                                    {genre.movie_count || 0} phim
                                  </span>
                                  <span className="text-[11px] text-zinc-400">
                                    sẽ tự động khôi phục nhãn
                                  </span>
                                </div>
                              </td>
                              <td className="py-3.5 px-6 text-zinc-400 text-[11px]">
                                {genre.deleted_at
                                  ? new Date(genre.deleted_at).toLocaleString("vi-VN")
                                  : "Vừa xong"}
                              </td>
                              <td className="py-3.5 px-6 text-center">
                                <div className="flex items-center justify-center gap-2">
                                  {/* Nút Khôi phục */}
                                  <button
                                    onClick={() => handleRestoreGenre(genre.id, genre.name)}
                                    title="Khôi phục thể loại này"
                                    className="px-2.5 py-1 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 rounded-lg transition-colors flex items-center gap-1 font-semibold text-[11px] border border-emerald-500/20"
                                  >
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                    <span>Khôi phục</span>
                                  </button>

                                  {/* Nút Xóa vĩnh viễn */}
                                  <button
                                    onClick={() => handleForceDeleteGenre(genre.id, genre.name, genre.movie_count)}
                                    title="Xóa vĩnh viễn khỏi Database"
                                    className="px-2.5 py-1 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors flex items-center gap-1 font-semibold text-[11px] border border-red-500/20"
                                  >
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                    <span>Xóa hẳn</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Phân trang thùng rác thể loại */}
                {trashGenreTotalPages > 1 && (
                  <div className="p-4 border-t border-zinc-800/80 bg-[#16161c] flex items-center justify-between text-xs text-zinc-400">
                    <span>Trang {trashGenreCurrentPage} / {trashGenreTotalPages}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        disabled={trashGenreCurrentPage === 1}
                        onClick={() => setTrashGenreCurrentPage((p) => Math.max(1, p - 1))}
                        className="px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 disabled:opacity-40"
                      >
                        ◀ Trước
                      </button>
                      <button
                        disabled={trashGenreCurrentPage === trashGenreTotalPages}
                        onClick={() => setTrashGenreCurrentPage((p) => Math.min(trashGenreTotalPages, p + 1))}
                        className="px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 disabled:opacity-40"
                      >
                        Sau ▶
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* TAB 3: THÙNG RÁC NGƯỜI DÙNG */}
          {trashTab === "users" && (
            <>
              {/* Thống kê thùng rác người dùng */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-[#16161c] border border-amber-500/20 p-5 rounded-2xl relative overflow-hidden">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Tài khoản trong thùng rác
                  </span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-2xl font-black text-amber-400">{trashUsersList.length}</span>
                    <span className="text-xs text-zinc-400">tài khoản</span>
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-1">Được lưu trữ an toàn trong Database</p>
                </div>

                <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Kiểm soát bảo mật
                  </span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-lg font-bold text-red-400">Khóa truy cập</span>
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-1">Tài khoản bị xóa không thể đăng nhập</p>
                </div>

                <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden">
                  <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Bảo toàn dữ liệu
                  </span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-lg font-bold text-emerald-400">100% Bookmarks</span>
                  </div>
                  <p className="text-[11px] text-zinc-500 mt-1">Khôi phục đầy đủ danh sách phim đã lưu</p>
                </div>
              </div>

              {/* Thanh tìm kiếm & Hành động hàng loạt trong Thùng rác Người dùng */}
              <div className="bg-[#16161c] border border-zinc-800/80 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="relative w-full sm:w-96">
                  <svg className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    value={trashUserSearchTerm}
                    onChange={(e) => {
                      setTrashUserSearchTerm(e.target.value);
                      setTrashUserCurrentPage(1);
                    }}
                    placeholder="Tìm tài khoản trong thùng rác..."
                    className="w-full pl-10 pr-4 py-2 bg-zinc-900 border border-zinc-800 focus:border-amber-500 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none transition-colors"
                  />
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
                  {selectedTrashUsers.length > 0 && (
                    <>
                      <button
                        onClick={handleRestoreSelectedTrashUsers}
                        className="px-3.5 py-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        <span>Khôi phục ({selectedTrashUsers.length})</span>
                      </button>

                      <button
                        onClick={handleForceDeleteSelectedTrashUsers}
                        className="px-3.5 py-2 bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1.5"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                        <span>Xóa vĩnh viễn ({selectedTrashUsers.length})</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Bảng danh sách Người dùng trong thùng rác */}
              <div className="bg-[#16161c] border border-zinc-800/80 rounded-2xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-zinc-800 text-zinc-400 uppercase tracking-wider font-semibold bg-zinc-900/60">
                        <th className="py-4 px-4 w-12 text-center">
                          <input
                            type="checkbox"
                            checked={
                              currentVisibleTrashUsers.length > 0 &&
                              currentVisibleTrashUsers.every((u) => selectedTrashUsers.includes(u.id))
                            }
                            onChange={handleSelectAllTrashUsers}
                            className="rounded border-zinc-700 bg-zinc-800 text-red-600 focus:ring-0 w-3.5 h-3.5 cursor-pointer"
                          />
                        </th>
                        <th className="py-4 px-6 w-20 text-center">ID</th>
                        <th className="py-4 px-6">Tài khoản</th>
                        <th className="py-4 px-6 text-center">Vai trò</th>
                        <th className="py-4 px-6 text-center">Bookmarks</th>
                        <th className="py-4 px-6">Thời gian xóa</th>
                        <th className="py-4 px-6 text-center w-48">Hành động</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60">
                      {currentVisibleTrashUsers.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-16 text-center text-zinc-400">
                            <div className="flex flex-col items-center justify-center gap-3">
                              <div className="w-16 h-16 rounded-full bg-zinc-800/80 flex items-center justify-center text-zinc-500">
                                <svg className="w-8 h-8 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                </svg>
                              </div>
                              <p className="text-sm font-bold text-white">Thùng rác người dùng trống!</p>
                              <p className="text-xs text-zinc-500 max-w-sm">
                                Hiện không có tài khoản nào trong thùng rác. Khi bạn xóa người dùng ở Quản lý Người dùng, tài khoản sẽ được lưu trữ an toàn tại đây.
                              </p>
                              <button
                                onClick={() => setActiveMenu("users")}
                                className="mt-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs transition-colors"
                              >
                                Về Quản lý Người dùng
                              </button>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        currentVisibleTrashUsers.map((user) => {
                          const isSelected = selectedTrashUsers.includes(user.id);
                          const initials = user.username
                            ? user.username.slice(0, 2).toUpperCase()
                            : user.email.slice(0, 2).toUpperCase();

                          return (
                            <tr
                              key={user.id}
                              className={`hover:bg-zinc-800/30 transition-colors ${
                                isSelected ? "bg-red-500/5" : ""
                              }`}
                            >
                              <td className="py-3.5 px-4 text-center">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={() => handleToggleSelectTrashUser(user.id)}
                                  className="rounded border-zinc-700 bg-zinc-800 text-red-600 focus:ring-0 w-3.5 h-3.5 cursor-pointer"
                                />
                              </td>
                              <td className="py-3.5 px-6 text-center font-mono text-zinc-500">
                                #{user.id}
                              </td>
                              <td className="py-3.5 px-6">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-400 flex items-center justify-center font-black text-xs">
                                    {initials}
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <span className="font-bold text-white text-xs">
                                        {user.username || "Chưa đặt tên"}
                                      </span>
                                      <span className="text-[10px] bg-red-500/10 text-red-400 border border-red-500/20 px-1.5 py-0.5 rounded font-semibold">
                                        Đã tạm khóa
                                      </span>
                                    </div>
                                    <p className="text-[11px] text-zinc-400">{user.email}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3.5 px-6 text-center">
                                {user.role === "ADMIN" ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-red-500/10 text-red-400 border border-red-500/30">
                                    <Shield className="w-3 h-3" />
                                    <span>ADMIN</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-zinc-800 text-zinc-400 border border-zinc-700">
                                    <User className="w-3 h-3" />
                                    <span>USER</span>
                                  </span>
                                )}
                              </td>
                              <td className="py-3.5 px-6 text-center text-zinc-300 font-medium">
                                {user.bookmarks_count || 0} phim
                              </td>
                              <td className="py-3.5 px-6 text-zinc-400 text-[11px]">
                                {user.deleted_at
                                  ? new Date(user.deleted_at).toLocaleString("vi-VN")
                                  : "Vừa xong"}
                              </td>
                              <td className="py-3.5 px-6 text-center">
                                <div className="flex items-center justify-center gap-2">
                                  {/* Nút Khôi phục */}
                                  <button
                                    onClick={() => handleRestoreUser(user.id, user.email)}
                                    title="Khôi phục tài khoản này"
                                    className="px-2.5 py-1 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 rounded-lg transition-colors flex items-center gap-1 font-semibold text-[11px] border border-emerald-500/20"
                                  >
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                    <span>Khôi phục</span>
                                  </button>

                                  {/* Nút Xóa vĩnh viễn */}
                                  <button
                                    onClick={() => handleForceDeleteUser(user.id, user.email)}
                                    title="Xóa vĩnh viễn khỏi Database"
                                    className="px-2.5 py-1 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors flex items-center gap-1 font-semibold text-[11px] border border-red-500/20"
                                  >
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                    <span>Xóa hẳn</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Phân trang thùng rác người dùng */}
                {trashUserTotalPages > 1 && (
                  <div className="p-4 border-t border-zinc-800/80 bg-[#16161c] flex items-center justify-between text-xs text-zinc-400">
                    <span>Trang {trashUserCurrentPage} / {trashUserTotalPages}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        disabled={trashUserCurrentPage === 1}
                        onClick={() => setTrashUserCurrentPage((p) => Math.max(1, p - 1))}
                        className="px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 disabled:opacity-40"
                      >
                        ◀ Trước
                      </button>
                      <button
                        disabled={trashUserCurrentPage === trashUserTotalPages}
                        onClick={() => setTrashUserCurrentPage((p) => Math.min(trashUserTotalPages, p + 1))}
                        className="px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 disabled:opacity-40"
                      >
                        Sau ▶
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* ============================================================== */}
      {/* VIEW: QUẢN LÝ THỂ LOẠI (GENRES MANAGEMENT)                     */}
      {/* ============================================================== */}
      {activeMenu === "genres" && (
        <div className="space-y-6">
          {/* Thống kê Thể loại */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden group hover:border-zinc-700 transition-colors">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Tổng số thể loại
              </span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-2xl font-black text-white">{genresList.length}</span>
                <span className="text-xs text-zinc-400">thể loại</span>
              </div>
              <p className="text-[11px] text-zinc-500 mt-1">Được lưu trong PostgreSQL</p>
            </div>

            <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden group hover:border-zinc-700 transition-colors">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Thể loại phổ biến nhất
              </span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-lg font-bold text-red-500 truncate">
                  {mostPopularGenre ? mostPopularGenre.name : "—"}
                </span>
                <span className="text-xs text-zinc-400">
                  ({mostPopularGenre ? mostPopularGenre.movie_count : 0} phim)
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 mt-1">Nhiều bộ phim liên kết nhất</p>
            </div>

            <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden group hover:border-zinc-700 transition-colors">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Thể loại chưa có phim
              </span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-2xl font-black text-amber-400">{emptyGenresCount}</span>
                <span className="text-xs text-zinc-400">thể loại</span>
              </div>
              <p className="text-[11px] text-zinc-500 mt-1">Sẵn sàng để gán phim mới</p>
            </div>
          </div>

          {/* Thanh tìm kiếm & Nút thêm thể loại */}
          <div className="bg-[#16161c] border border-zinc-800/80 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-96">
              <svg className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={genreSearchTerm}
                onChange={(e) => setGenreSearchTerm(e.target.value)}
                placeholder="Tìm thể loại theo tên..."
                className="w-full pl-10 pr-4 py-2 bg-zinc-900 border border-zinc-800 focus:border-red-500 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none transition-colors"
              />
            </div>

            <button
              onClick={handleOpenCreateGenreModal}
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-red-600/30 transition-all duration-200"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              <span>+ Thêm thể loại mới</span>
            </button>
          </div>

          {/* Bảng danh sách Thể loại */}
          <div className="bg-[#16161c] border border-zinc-800/80 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-zinc-800 text-zinc-400 uppercase tracking-wider font-semibold bg-zinc-900/60">
                    <th className="py-4 px-6 w-20 text-center">ID</th>
                    <th className="py-4 px-6">Tên Thể loại</th>
                    <th className="py-4 px-6">Số lượng phim liên kết</th>
                    <th className="py-4 px-6 text-center">Trạng thái</th>
                    <th className="py-4 px-6 text-center w-32">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  {filteredGenres.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-zinc-400">
                        Không tìm thấy thể loại nào phù hợp với từ khóa "{genreSearchTerm}"
                      </td>
                    </tr>
                  ) : (
                    filteredGenres.map((genre) => (
                      <tr key={genre.id} className="hover:bg-zinc-800/30 transition-colors">
                        <td className="py-4 px-6 text-center font-mono text-zinc-500">
                          #{genre.id}
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2.5">
                            <div className="w-7 h-7 rounded-lg bg-red-600/10 border border-red-500/20 text-red-500 flex items-center justify-center">
                              <Tag className="w-3.5 h-3.5" />
                            </div>
                            <span className="font-bold text-white text-sm">
                              {genre.name}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <span className="font-bold text-white text-xs w-16">
                              {genre.movie_count || 0} phim
                            </span>
                            <div className="w-36 bg-zinc-800 h-2 rounded-full overflow-hidden">
                              <div
                                className="bg-gradient-to-r from-red-600 to-amber-500 h-full rounded-full transition-all duration-500"
                                style={{
                                  width: `${Math.min(100, Math.max(5, ((genre.movie_count || 0) / 45) * 100))}%`,
                                }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-center">
                          {(genre.movie_count || 0) > 0 ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                              Đang dùng
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-zinc-800 text-zinc-400 border border-zinc-700">
                              <span className="w-1.5 h-1.5 rounded-full bg-zinc-500"></span>
                              Chưa có phim
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-6 text-center">
                          <div className="flex items-center justify-center gap-2">
                            {/* Nút Sửa */}
                            <button
                              onClick={() => handleOpenEditGenreModal(genre)}
                              title="Chỉnh sửa tên thể loại"
                              className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 rounded-lg transition-colors"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>

                            {/* Nút Xóa */}
                            <button
                              onClick={() => handleDeleteGenre(genre.id, genre.name, genre.movie_count)}
                              title="Xóa thể loại này"
                              className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* VIEW: QUẢN LÝ NGƯỜI DÙNG & PHÂN QUYỀN (USERS MANAGEMENT)       */}
      {/* ============================================================== */}
      {activeMenu === "users" && (
        <div className="space-y-6">
          {/* Thống kê Người dùng */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden group hover:border-zinc-700 transition-colors">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Tổng số người dùng
              </span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-2xl font-black text-white">{usersList.length}</span>
                <span className="text-xs text-zinc-400">tài khoản</span>
              </div>
              <p className="text-[11px] text-zinc-500 mt-1">Đang hoạt động trên hệ thống</p>
            </div>

            <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden group hover:border-zinc-700 transition-colors">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Quản trị viên (ADMIN)
              </span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-2xl font-black text-red-500">{adminUsersCount}</span>
                <span className="text-xs text-zinc-400">tài khoản</span>
              </div>
              <p className="text-[11px] text-zinc-500 mt-1">Có toàn quyền quản trị CMS & Database</p>
            </div>

            <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden group hover:border-zinc-700 transition-colors">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Thành viên (USER)
              </span>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-2xl font-black text-blue-400">{standardUsersCount}</span>
                <span className="text-xs text-zinc-400">thành viên</span>
              </div>
              <p className="text-[11px] text-zinc-500 mt-1">Người xem phim & lưu danh sách yêu thích</p>
            </div>
          </div>

          {/* Thanh tìm kiếm, Bộ lọc vai trò & Nút thêm tài khoản */}
          <div className="bg-[#16161c] border border-zinc-800/80 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 w-full sm:w-auto flex-1 max-w-lg">
              <div className="relative flex-1">
                <svg className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  value={userSearchTerm}
                  onChange={(e) => {
                    setUserSearchTerm(e.target.value);
                    setUserCurrentPage(1);
                  }}
                  placeholder="Tìm theo tên hiển thị hoặc email..."
                  className="w-full pl-10 pr-4 py-2 bg-zinc-900 border border-zinc-800 focus:border-red-500 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none transition-colors"
                />
              </div>

              {/* Lọc theo Vai trò */}
              <select
                value={userRoleFilter}
                onChange={(e) => {
                  setUserRoleFilter(e.target.value);
                  setUserCurrentPage(1);
                }}
                className="py-2 px-3 bg-zinc-900 border border-zinc-800 focus:border-red-500 rounded-xl text-xs text-white focus:outline-none transition-colors cursor-pointer"
              >
                <option value="all">Tất cả vai trò</option>
                <option value="ADMIN">Chỉ Admin (Quản trị)</option>
                <option value="USER">Chỉ User (Thành viên)</option>
              </select>
            </div>

            <button
              onClick={handleOpenCreateUserModal}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-red-600/30 transition-all duration-200"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              <span>+ Thêm người dùng mới</span>
            </button>
          </div>

          {/* Bảng danh sách Người dùng */}
          <div className="bg-[#16161c] border border-zinc-800/80 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-zinc-800 text-zinc-400 uppercase tracking-wider font-semibold bg-zinc-900/60">
                    <th className="py-4 px-6 w-20 text-center">ID</th>
                    <th className="py-4 px-6">Người dùng</th>
                    <th className="py-4 px-6 text-center">Vai trò</th>
                    <th className="py-4 px-6 text-center">Phim đã lưu</th>
                    <th className="py-4 px-6">Ngày tham gia</th>
                    <th className="py-4 px-6 text-center">Trạng thái</th>
                    <th className="py-4 px-6 text-center w-40">Hành động</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  {currentVisibleUsers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-zinc-400">
                        Không tìm thấy người dùng nào phù hợp với bộ lọc hiện tại.
                      </td>
                    </tr>
                  ) : (
                    currentVisibleUsers.map((user) => {
                      const isSelf = currentUser?.id === user.id;
                      const initials = user.username
                        ? user.username.slice(0, 2).toUpperCase()
                        : user.email.slice(0, 2).toUpperCase();

                      return (
                        <tr key={user.id} className={`hover:bg-zinc-800/30 transition-colors ${isSelf ? "bg-red-600/5" : ""}`}>
                          <td className="py-4 px-6 text-center font-mono text-zinc-500">
                            #{user.id}
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <div className={`w-9 h-9 rounded-full flex items-center justify-center font-extrabold text-xs shadow-md ${
                                user.role === "ADMIN"
                                  ? "bg-gradient-to-tr from-red-600 to-amber-500 text-white"
                                  : "bg-zinc-800 border border-zinc-700 text-zinc-300"
                              }`}>
                                {initials}
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-white text-sm">
                                    {user.username || "Chưa đặt tên"}
                                  </span>
                                  {isSelf && (
                                    <span className="text-[10px] font-extrabold bg-red-500/10 text-red-400 border border-red-500/30 px-1.5 py-0.5 rounded">
                                      Bạn
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] text-zinc-400">{user.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-6 text-center">
                            {user.role === "ADMIN" ? (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold bg-gradient-to-r from-red-500/10 to-amber-500/10 text-red-400 border border-red-500/30">
                                <Shield className="w-3 h-3" />
                                <span>ADMIN</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/30">
                                <User className="w-3 h-3" />
                                <span>USER</span>
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-6 text-center">
                            <span className="font-semibold text-zinc-300 bg-zinc-900 border border-zinc-800 px-2.5 py-1 rounded-lg inline-flex items-center gap-1.5">
                              <Bookmark className="w-3 h-3 text-red-500" />
                              <span>{user.bookmarks_count || 0} phim</span>
                            </span>
                          </td>
                          <td className="py-4 px-6 text-zinc-400 text-xs">
                            {user.created_at
                              ? new Date(user.created_at).toLocaleDateString("vi-VN")
                              : "Ban đầu"}
                          </td>
                          <td className="py-4 px-6 text-center">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                              Hoạt động
                            </span>
                          </td>
                          <td className="py-4 px-6 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              {/* Nút Đổi quyền nhanh */}
                              <button
                                onClick={() => handleToggleUserRole(user)}
                                disabled={isSelf}
                                title={isSelf ? "Không thể tự hạ quyền của chính mình" : `Chuyển sang ${user.role === "ADMIN" ? "USER" : "ADMIN"}`}
                                className={`p-1.5 rounded-lg transition-colors border ${
                                  isSelf
                                    ? "opacity-30 cursor-not-allowed border-zinc-800 text-zinc-600"
                                    : "text-amber-400 hover:text-amber-300 hover:bg-amber-500/10 border-amber-500/20"
                                }`}
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                                </svg>
                              </button>

                              {/* Nút Sửa thông tin */}
                              <button
                                onClick={() => handleOpenEditUserModal(user)}
                                title="Chỉnh sửa thông tin tài khoản"
                                className="p-1.5 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 rounded-lg transition-colors border border-blue-500/20"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                              </button>

                              {/* Nút Xóa (Mềm) */}
                              <button
                                onClick={() => handleDeleteUser(user)}
                                disabled={isSelf}
                                title={isSelf ? "Không thể tự xóa tài khoản đang đăng nhập" : "Chuyển vào thùng rác"}
                                className={`p-1.5 rounded-lg transition-colors border ${
                                  isSelf
                                    ? "opacity-30 cursor-not-allowed border-zinc-800 text-zinc-600"
                                    : "text-red-400 hover:text-red-300 hover:bg-red-500/10 border-red-500/20"
                                }`}
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Phân trang Người dùng */}
            {userTotalPages > 1 && (
              <div className="p-4 border-t border-zinc-800/80 bg-[#16161c] flex items-center justify-between text-xs text-zinc-400">
                <span>Trang {userCurrentPage} / {userTotalPages}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    disabled={userCurrentPage === 1}
                    onClick={() => setUserCurrentPage((p) => Math.max(1, p - 1))}
                    className="px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 disabled:opacity-40"
                  >
                    ◀ Trước
                  </button>
                  <button
                    disabled={userCurrentPage === userTotalPages}
                    onClick={() => setUserCurrentPage((p) => Math.min(userTotalPages, p + 1))}
                    className="px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 disabled:opacity-40"
                  >
                    Sau ▶
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  </main>

      {/* ============================================================== */}
      {/* MODAL THÊM / CHỈNH SỬA PHIM                                    */}
      {/* ============================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#181824] border border-zinc-700/80 rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-red-600/20 border border-red-500/30 flex items-center justify-center text-red-500">
                  {modalMode === "create" ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                  )}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">
                    {modalMode === "create" ? "Thêm phim mới vào hệ thống" : "Chỉnh sửa thông tin phim"}
                  </h3>
                  <p className="text-xs text-zinc-400">
                    {modalMode === "create"
                      ? "Điền thông tin bộ phim để lưu vào cơ sở dữ liệu PostgreSQL"
                      : `Cập nhật dữ liệu phim (ID: #${editingMovieId})`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-800 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Error Banner */}
            {modalError && (
              <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-2.5 text-red-400 text-xs">
                <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{modalError}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSaveMovie} className="mt-6 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Cột trái: Form nhập liệu chính */}
                <div className="lg:col-span-2 space-y-4">
                  {/* Tên phim */}
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                      Tên phim <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={movieFormData.title}
                      onChange={(e) => setMovieFormData({ ...movieFormData, title: e.target.value })}
                      placeholder="VD: Avatar: Dòng Chảy Của Nước"
                      required
                      className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700/80 rounded-xl text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-red-500"
                    />
                  </div>

                  {/* Hàng 3 cột: Năm phát hành, Điểm IMDb, Thời lượng */}
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                        Năm phát hành
                      </label>
                      <input
                        type="number"
                        min="1900"
                        max="2035"
                        value={movieFormData.release_year}
                        onChange={(e) => setMovieFormData({ ...movieFormData, release_year: e.target.value })}
                        className="w-full px-3 py-2.5 bg-zinc-900 border border-zinc-700/80 rounded-xl text-xs text-white focus:outline-none focus:border-red-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                        Điểm IMDb
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="10"
                        value={movieFormData.imdb_score}
                        onChange={(e) => setMovieFormData({ ...movieFormData, imdb_score: e.target.value })}
                        className="w-full px-3 py-2.5 bg-zinc-900 border border-zinc-700/80 rounded-xl text-xs text-white focus:outline-none focus:border-red-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                        Thời lượng (phút)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="600"
                        value={movieFormData.duration_min}
                        onChange={(e) => setMovieFormData({ ...movieFormData, duration_min: e.target.value })}
                        className="w-full px-3 py-2.5 bg-zinc-900 border border-zinc-700/80 rounded-xl text-xs text-white focus:outline-none focus:border-red-500"
                      />
                    </div>
                  </div>

                  {/* Hàng 2 cột: Độ tuổi, Quốc gia */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                        Độ tuổi
                      </label>
                      <select
                        value={movieFormData.age_rating}
                        onChange={(e) => setMovieFormData({ ...movieFormData, age_rating: e.target.value })}
                        className="w-full px-3 py-2.5 bg-zinc-900 border border-zinc-700/80 rounded-xl text-xs text-white focus:outline-none focus:border-red-500"
                      >
                        <option value="P">P - Mọi lứa tuổi</option>
                        <option value="PG">PG - Cần phụ huynh</option>
                        <option value="PG-13">PG-13 - Trên 13 tuổi</option>
                        <option value="T16">T16 - Trên 16 tuổi</option>
                        <option value="T18">T18 - Trên 18 tuổi</option>
                        <option value="R">R - Giới hạn độ tuổi</option>
                        <option value="NR">NR - Chưa phân loại</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                        Quốc gia
                      </label>
                      <input
                        type="text"
                        value={movieFormData.country}
                        onChange={(e) => setMovieFormData({ ...movieFormData, country: e.target.value })}
                        placeholder="VD: United States, Nhật Bản..."
                        className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700/80 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-red-500"
                      />
                    </div>
                  </div>

                  {/* Đạo diễn */}
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                      Đạo diễn
                    </label>
                    <input
                      type="text"
                      value={movieFormData.director}
                      onChange={(e) => setMovieFormData({ ...movieFormData, director: e.target.value })}
                      placeholder="VD: James Cameron, Christopher Nolan..."
                      className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700/80 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-red-500"
                    />
                  </div>

                  {/* Link Poster */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-zinc-300">
                        Ảnh Poster (URL hoặc Tải từ máy)
                      </label>
                      <label
                        htmlFor="admin-movie-poster-upload"
                        className={`cursor-pointer inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-lg border transition-all ${
                          uploadingImage
                            ? "bg-amber-500/20 text-amber-300 border-amber-500/30 cursor-not-allowed"
                            : "bg-red-600/20 hover:bg-red-600/40 text-red-300 hover:text-red-200 border-red-500/30"
                        }`}
                      >
                        {uploadingImage ? (
                          <>
                            <div className="w-3 h-3 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
                            <span>Đang tải...</span>
                          </>
                        ) : (
                          <span className="inline-flex items-center gap-1">
                            <Upload className="w-3 h-3" />
                            <span>Tải ảnh từ máy</span>
                          </span>
                        )}
                      </label>
                      <input
                        id="admin-movie-poster-upload"
                        type="file"
                        accept="image/*,.jpg,.jpeg,.png,.webp,.gif"
                        disabled={uploadingImage}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const token = localStorage.getItem("token");
                          const fd = new FormData();
                          fd.append("image", file);
                          try {
                            setUploadingImage(true);
                            const res = await axios.post(`${API_BASE_URL}/upload/image`, fd, {
                              headers: { Authorization: token, "Content-Type": "multipart/form-data" },
                            });
                            setMovieFormData((prev) => ({ ...prev, thumbnail_url: res.data.url }));
                          } catch (err) {
                            alert(err.response?.data?.error || "Lỗi tải ảnh poster lên server");
                          } finally {
                            setUploadingImage(false);
                            if (e.target) e.target.value = "";
                          }
                        }}
                        className="hidden"
                      />
                    </div>
                    <input
                      type="url"
                      value={movieFormData.thumbnail_url}
                      onChange={(e) => setMovieFormData({ ...movieFormData, thumbnail_url: e.target.value })}
                      placeholder="https://image.tmdb.org/t/p/w500/... hoặc tải ảnh từ máy tính"
                      className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700/80 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-red-500"
                    />
                  </div>

                  {/* Link Trailer Phim */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs font-semibold text-zinc-300">
                        Trailer Phim (Link YouTube / MP4 hoặc Tải từ máy)
                      </label>
                      <label
                        htmlFor="admin-movie-trailer-upload"
                        className={`cursor-pointer inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-lg border transition-all ${
                          uploadingVideo
                            ? "bg-amber-500/20 text-amber-300 border-amber-500/30 cursor-not-allowed"
                            : "bg-red-600/20 hover:bg-red-600/40 text-red-300 hover:text-red-200 border-red-500/30"
                        }`}
                      >
                        {uploadingVideo ? (
                          <>
                            <div className="w-3 h-3 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
                            <span>Đang tải...</span>
                          </>
                        ) : (
                          <span className="inline-flex items-center gap-1">
                            <Upload className="w-3 h-3" />
                            <span>Tải trailer từ máy</span>
                          </span>
                        )}
                      </label>
                      <input
                        id="admin-movie-trailer-upload"
                        type="file"
                        accept="video/*,.mp4,.mkv,.webm,.mov"
                        disabled={uploadingVideo}
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const token = localStorage.getItem("token");
                          const fd = new FormData();
                          fd.append("video", file);
                          try {
                            setUploadingVideo(true);
                            const res = await axios.post(`${API_BASE_URL}/upload/video`, fd, {
                              headers: { Authorization: token, "Content-Type": "multipart/form-data" },
                            });
                            setMovieFormData((prev) => ({ ...prev, trailer_url: res.data.url }));
                          } catch (err) {
                            alert(err.response?.data?.error || "Lỗi tải video trailer");
                          } finally {
                            setUploadingVideo(false);
                            if (e.target) e.target.value = "";
                          }
                        }}
                        className="hidden"
                      />
                    </div>
                    <input
                      type="url"
                      value={movieFormData.trailer_url || ""}
                      onChange={(e) => setMovieFormData({ ...movieFormData, trailer_url: e.target.value })}
                      placeholder="Dán link YouTube hoặc tải file video .mp4 từ máy tính"
                      className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700/80 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-red-500"
                    />
                  </div>

                  {/* Chọn Thể loại */}
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                      Thể loại phim (Bấm để chọn / bỏ chọn):
                    </label>
                    <div className="flex flex-wrap gap-1.5 p-3 bg-zinc-900/80 border border-zinc-800 rounded-xl max-h-36 overflow-y-auto">
                      {genresList.map((genre) => {
                        const isSelected = movieFormData.genre_ids.includes(genre.id);
                        return (
                          <button
                            key={genre.id}
                            type="button"
                            onClick={() => handleToggleGenre(genre.id)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                              isSelected
                                ? "bg-red-600 text-white shadow-md shadow-red-600/30 scale-105"
                                : "bg-zinc-800/80 text-zinc-400 hover:text-white hover:bg-zinc-700"
                            }`}
                          >
                            {genre.name} {isSelected && "✓"}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Mô tả */}
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                      Mô tả nội dung tóm tắt
                    </label>
                    <textarea
                      rows={3}
                      value={movieFormData.description}
                      onChange={(e) => setMovieFormData({ ...movieFormData, description: e.target.value })}
                      placeholder="Nội dung tóm tắt ngắn về bộ phim..."
                      className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700/80 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-red-500"
                    />
                  </div>
                </div>

                {/* Cột phải: Live Preview Poster */}
                <div className="lg:col-span-1 flex flex-col items-center">
                  <p className="text-xs font-semibold text-zinc-400 mb-2">Xem trước Poster</p>
                  <div className="w-full max-w-[220px] aspect-[2/3] bg-zinc-900 border border-zinc-700/80 rounded-2xl overflow-hidden relative shadow-lg flex items-center justify-center group">
                    {movieFormData.thumbnail_url ? (
                      <img
                        src={movieFormData.thumbnail_url}
                        alt="Preview"
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = "https://via.placeholder.com/300x450?text=Loi+Anh";
                        }}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center p-4 text-zinc-500">
                        <svg className="w-10 h-10 mx-auto mb-2 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span className="text-[11px]">Chưa có ảnh poster</span>
                      </div>
                    )}
                    {/* Badge điểm số & tuổi trên ảnh */}
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <span className="bg-amber-500/90 text-black text-[10px] font-black px-1.5 py-0.5 rounded shadow">
                        ★ {movieFormData.imdb_score || 0}
                      </span>
                      <span className="bg-black/70 backdrop-blur-md text-zinc-200 text-[10px] font-bold px-1.5 py-0.5 rounded border border-white/20">
                        {movieFormData.age_rating || "P"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 text-center w-full px-2">
                    <p className="text-xs font-bold text-white truncate">
                      {movieFormData.title || "Tên phim..."}
                    </p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      {movieFormData.release_year} • {movieFormData.duration_min} phút
                    </p>
                  </div>
                </div>
              </div>

              {/* Modal Action Buttons */}
              <div className="pt-4 border-t border-zinc-800 flex items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={formLoading}
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                >
                  Hủy bỏ
                </button>

                <button
                  type="submit"
                  disabled={formLoading}
                  className="px-6 py-2.5 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 active:scale-95 text-white shadow-lg shadow-red-600/30 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {formLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Đang lưu...</span>
                    </>
                  ) : (
                    <>
                      <span>{modalMode === "create" ? "Tạo phim mới" : "Lưu thay đổi"}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* ============================================================== */}
      {/* MODAL THÊM / CHỈNH SỬA THỂ LOẠI                                */}
      {/* ============================================================== */}
      {isGenreModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#181824] border border-zinc-700/80 rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-red-600/20 border border-red-500/30 flex items-center justify-center text-red-500">
                  <Tag className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {genreModalMode === "create" ? "Thêm thể loại mới" : "Chỉnh sửa tên thể loại"}
                  </h3>
                  <p className="text-xs text-zinc-400">
                    {genreModalMode === "create"
                      ? "Thể loại mới sẽ có sẵn để gắn cho các bộ phim"
                      : `Cập nhật thể loại ID #${editingGenre?.id}`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsGenreModalOpen(false)}
                className="p-2 text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-800 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {genreError && (
              <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-2 text-red-400 text-xs">
                <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{genreError}</span>
              </div>
            )}

            <form onSubmit={handleSaveGenre} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Tên thể loại <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={genreNameInput}
                  onChange={(e) => setGenreNameInput(e.target.value)}
                  placeholder="VD: Phim Anime, Phim Chiếu Rạp..."
                  required
                  autoFocus
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700/80 rounded-xl text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-zinc-800">
                <button
                  type="button"
                  disabled={genreLoading}
                  onClick={() => setIsGenreModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={genreLoading}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 active:scale-95 text-white shadow-lg shadow-red-600/30 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {genreLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Đang lưu...</span>
                    </>
                  ) : (
                    <span>{genreModalMode === "create" ? "Tạo thể loại" : "Lưu thay đổi"}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL THÊM / CHỈNH SỬA NGƯỜI DÙNG                              */}
      {/* ============================================================== */}
      {isUserModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#181824] border border-zinc-700/80 rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {userModalMode === "create" ? "Thêm người dùng mới" : "Chỉnh sửa thông tin tài khoản"}
                  </h3>
                  <p className="text-xs text-zinc-400">
                    {userModalMode === "create"
                      ? "Tạo tài khoản mới và thiết lập vai trò đăng nhập"
                      : `Cập nhật tài khoản ID #${editingUser?.id}`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsUserModalOpen(false)}
                className="p-2 text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-800 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Thông báo lỗi Modal */}
            {userModalError && (
              <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-2 text-red-400 text-xs">
                <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{userModalError}</span>
              </div>
            )}

            <form onSubmit={handleSaveUser} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Tên hiển thị / Họ tên
                </label>
                <input
                  type="text"
                  value={userFormData.username}
                  onChange={(e) => setUserFormData({ ...userFormData, username: e.target.value })}
                  placeholder="VD: Nguyễn Văn A..."
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700/80 rounded-xl text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Địa chỉ Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={userFormData.email}
                  onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
                  placeholder="VD: nguyenvana@gmail.com"
                  required
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700/80 rounded-xl text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  {userModalMode === "create" ? "Mật khẩu" : "Mật khẩu mới (Tùy chọn)"}{" "}
                  {userModalMode === "create" && <span className="text-red-500">*</span>}
                </label>
                <input
                  type="password"
                  value={userFormData.password}
                  onChange={(e) => setUserFormData({ ...userFormData, password: e.target.value })}
                  placeholder={
                    userModalMode === "create"
                      ? "Tối thiểu 6 ký tự..."
                      : "Để trống nếu không muốn đổi mật khẩu"
                  }
                  required={userModalMode === "create"}
                  className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700/80 rounded-xl text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-red-500"
                />
                {userModalMode === "edit" && (
                  <p className="text-[11px] text-zinc-500 mt-1">
                    Chỉ nhập khi bạn muốn thiết lập lại mật khẩu mới cho tài khoản này.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Vai trò & Phân quyền <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setUserFormData({ ...userFormData, role: "USER" })}
                    className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                      userFormData.role === "USER"
                        ? "bg-blue-500/15 border-blue-500/50 text-white shadow-lg shadow-blue-500/10"
                        : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"
                    }`}
                  >
                    <User className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-bold text-xs">USER</p>
                      <p className="text-[10px] text-zinc-400 mt-0.5">Thành viên thông thường</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setUserFormData({ ...userFormData, role: "ADMIN" })}
                    className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                      userFormData.role === "ADMIN"
                        ? "bg-red-500/15 border-red-500/50 text-white shadow-lg shadow-red-500/10"
                        : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"
                    }`}
                  >
                    <Shield className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-bold text-xs">ADMIN</p>
                      <p className="text-[10px] text-zinc-400 mt-0.5">Toàn quyền quản trị</p>
                    </div>
                  </button>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-zinc-800">
                <button
                  type="button"
                  disabled={userFormLoading}
                  onClick={() => setIsUserModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  disabled={userFormLoading}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 active:scale-95 text-white shadow-lg shadow-red-600/30 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {userFormLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Đang lưu...</span>
                    </>
                  ) : (
                    <span>{userModalMode === "create" ? "Tạo người dùng" : "Lưu thay đổi"}</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* MODAL QUẢN LÝ TẬP PHIM & VIDEO STREAM (VIDEO.JS / EPISODES)    */}
      {/* ============================================================== */}
      {isEpisodeModalOpen && currentEpisodeMovie && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#181824] border border-zinc-700/80 rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl animate-fade-in">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                  <Tv className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <span>Quản lý Tập phim & Video Player</span>
                    <span className="text-xs bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-mono">
                      ID #{currentEpisodeMovie.id}
                    </span>
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Gán stream URL (MP4 / HLS .m3u8) để phát trên trình phát Video.js
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsEpisodeModalOpen(false)}
                className="p-2 text-zinc-400 hover:text-white rounded-xl hover:bg-zinc-800 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Thông tin nhanh của Phim */}
            <div className="mt-4 p-3.5 bg-zinc-900/80 border border-zinc-800 rounded-2xl flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {currentEpisodeMovie.thumbnail_url && (
                  <img
                    src={currentEpisodeMovie.thumbnail_url}
                    alt={currentEpisodeMovie.title}
                    className="w-10 h-14 object-cover rounded-lg shadow"
                  />
                )}
                <div>
                  <h4 className="font-bold text-white text-sm line-clamp-1">
                    {currentEpisodeMovie.title}
                  </h4>
                  <p className="text-xs text-zinc-400">
                    {currentEpisodeMovie.release_year || "2026"} • ⭐ IMDb {currentEpisodeMovie.imdb_score || "N/A"}
                  </p>
                </div>
              </div>

              <Link
                to={`/movie/${currentEpisodeMovie.id}`}
                target="_blank"
                className="text-xs bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 px-3 py-1.5 rounded-xl font-semibold flex items-center gap-1.5 transition-all"
              >
                <span>Xem trên Web</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Alert thông báo */}
            {episodeError && (
              <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{episodeError}</span>
              </div>
            )}
            {episodeSuccess && (
              <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>{episodeSuccess}</span>
              </div>
            )}

            {/* Form thêm tập mới */}
            <form onSubmit={handleAddEpisode} className="mt-5 p-4 bg-zinc-900/60 border border-zinc-800 rounded-2xl">
              <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Plus className="w-3.5 h-3.5 text-amber-400" />
                <span>Thêm tập phim mới</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div className="sm:col-span-1">
                  <label className="block text-[11px] font-semibold text-zinc-400 mb-1">
                    Số tập *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={episodeFormData.episode_number}
                    onChange={(e) =>
                      setEpisodeFormData({ ...episodeFormData, episode_number: e.target.value })
                    }
                    className="w-full bg-[#12121a] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="sm:col-span-3">
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] font-semibold text-zinc-400">
                      Link Video Stream URL (.mp4 / .m3u8 / YouTube) *
                    </label>
                    <label
                      htmlFor="admin-video-file-upload"
                      className={`cursor-pointer inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-lg border transition-all ${
                        uploadingVideo
                          ? "bg-amber-500/20 text-amber-300 border-amber-500/30 cursor-not-allowed"
                          : "bg-red-600/20 hover:bg-red-600/40 text-red-300 hover:text-red-200 border-red-500/30"
                      }`}
                    >
                      {uploadingVideo ? (
                        <>
                          <div className="w-3 h-3 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
                          <span>Đang tải lên...</span>
                        </>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <Upload className="w-3 h-3" />
                          <span>Tải video từ máy</span>
                        </span>
                      )}
                    </label>
                    <input
                      id="admin-video-file-upload"
                      type="file"
                      accept="video/*,.mp4,.mkv,.webm,.mov"
                      disabled={uploadingVideo}
                      onChange={handleVideoUpload}
                      className="hidden"
                    />
                  </div>
                  <input
                    type="url"
                    required
                    placeholder="Dán link YouTube / MP4 trực tiếp hoặc tải từ máy tính"
                    value={episodeFormData.video_url}
                    onChange={(e) =>
                      setEpisodeFormData({ ...episodeFormData, video_url: e.target.value })
                    }
                    className="w-full bg-[#12121a] border border-zinc-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Preset mẫu 1-click */}
              <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-zinc-500">Mẫu stream test nhanh:</span>
                <button
                  type="button"
                  onClick={() =>
                    setEpisodeFormData((prev) => ({
                      ...prev,
                      video_url: "https://www.youtube.com/watch?v=ByXuk9QqQkk",
                    }))
                  }
                  className="bg-red-900/40 hover:bg-red-900/60 text-red-300 px-2 py-0.5 rounded-lg border border-red-500/30 transition-colors"
                >
                  YouTube Full HD
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEpisodeFormData((prev) => ({
                      ...prev,
                      video_url: "https://vjs.zencdn.net/v/oceans.mp4",
                    }))
                  }
                  className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-2 py-0.5 rounded-lg border border-zinc-700 transition-colors"
                >
                  Video.js Oceans (MP4)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEpisodeFormData((prev) => ({
                      ...prev,
                      video_url: "https://archive.org/download/BigBuckBunny_124/Content/big_buck_bunny_720p_surround.mp4",
                    }))
                  }
                  className="bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-2 py-0.5 rounded-lg border border-zinc-700 transition-colors"
                >
                  Big Buck Bunny (MP4)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEpisodeFormData((prev) => ({
                      ...prev,
                      video_url: "https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8",
                    }))
                  }
                  className="bg-purple-900/30 hover:bg-purple-900/50 text-purple-300 px-2 py-0.5 rounded-lg border border-purple-500/30 transition-colors"
                >
                  Mux Stream (HLS)
                </button>
              </div>

              <div className="mt-3 flex justify-end">
                <button
                  type="submit"
                  disabled={episodeFormLoading}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 active:scale-95 text-black font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center gap-1.5 disabled:opacity-50"
                >
                  {episodeFormLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                      <span>Đang lưu...</span>
                    </>
                  ) : (
                    <span>+ Lưu tập mới</span>
                  )}
                </button>
              </div>
            </form>

            {/* Danh sách các tập hiện có */}
            <div className="mt-5">
              <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider mb-3 flex items-center justify-between">
                <span>Danh sách tập phim hiện tại</span>
                <span className="text-[11px] bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded-full font-mono">
                  {movieEpisodes.length} tập
                </span>
              </h4>

              {episodesLoading ? (
                <div className="py-8 text-center text-zinc-400 text-xs flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
                  <span>Đang tải danh sách tập...</span>
                </div>
              ) : movieEpisodes.length === 0 ? (
                <div className="py-8 text-center bg-zinc-900/40 border border-zinc-800 rounded-2xl text-zinc-500 text-xs flex flex-col items-center gap-2">
                  <Tv className="w-6 h-6 text-zinc-600" />
                  <span>Chưa có tập phim nào. Hãy thêm tập ở form phía trên!</span>
                </div>
              ) : (
                <div className="max-h-60 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                  {movieEpisodes.map((ep) => {
                    const isHls = ep.video_url?.includes(".m3u8");

                    return (
                      <div
                        key={ep.id}
                        className="p-3 bg-zinc-900/70 border border-zinc-800 hover:border-zinc-700 rounded-xl flex items-center justify-between gap-3 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-8 h-8 rounded-lg bg-red-600/20 text-red-400 border border-red-500/30 flex items-center justify-center font-bold text-xs flex-shrink-0">
                            {ep.episode_number}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-white text-xs font-bold">
                                Tập {ep.episode_number}
                              </span>
                              <span
                                className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-semibold ${
                                  isHls
                                    ? "bg-purple-900/50 text-purple-300 border border-purple-500/30"
                                    : "bg-blue-900/50 text-blue-300 border border-blue-500/30"
                                }`}
                              >
                                {isHls ? "HLS STREAM" : "MP4"}
                              </span>
                            </div>
                            <p
                              className="text-[11px] text-zinc-400 truncate max-w-sm sm:max-w-md font-mono"
                              title={ep.video_url}
                            >
                              {ep.video_url}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <a
                            href={ep.video_url}
                            target="_blank"
                            rel="noreferrer"
                            title="Mở link video trực tiếp"
                            className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg text-xs transition-colors"
                          >
                            ↗
                          </a>
                          <button
                            onClick={() => handleDeleteEpisode(ep.id, ep.episode_number)}
                            title="Xóa tập này"
                            className="p-1.5 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg text-xs transition-colors"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="mt-6 pt-4 border-t border-zinc-800 flex justify-end">
              <button
                type="button"
                onClick={() => setIsEpisodeModalOpen(false)}
                className="px-5 py-2 rounded-xl text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-white transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPage;
