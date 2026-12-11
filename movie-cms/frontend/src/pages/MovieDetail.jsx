import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  Settings,
  Play,
  Film,
  Bookmark,
  Check,
  Maximize2,
  Minimize2,
  Star,
  Send,
  MessageSquare,
  Trash2,
  X,
  ExternalLink,
  Tv,
} from "lucide-react";
import VideoPlayer from "../components/VideoPlayer";
import { getYouTubeId } from "../utils/video";
import ProfileModal from "../components/ProfileModal";
import { useScrolled } from "../hooks/useScrolled";
import { API_BASE_URL } from "../config/api";

const KNOWN_TRAILERS = {
  129: "ByXuk9QqQkk", // Spirited Away (Vùng Đất Linh Hồn)
  11: "YoHD9XEInc0",  // Inception
  12: "EXeTwQWrcwY",  // The Dark Knight (Kỵ Sĩ Bóng Đêm)
  16: "JfVOs4VSpmA",  // Spider-Man (Người Nhện)
  19: "xLnmnGNnQIo",  // Coco (Hội Ngộ Diệu Kỳ)
  150: "yBw-2rU6i7s", // Madoka Magica
  149: "fT2gHknA2Gk", // Drummer Boy
  148: "Bq4Cq1m5o7Y", // Ma Tù
  13: "P9-FCC6I7u0",  // Wildwood
};

function MovieDetail() {
  const { id } = useParams(); // Lấy ID phim từ URL: /movie/5 → id = "5"
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [episodes, setEpisodes] = useState([]);
  const [relatedMovies, setRelatedMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showTrailer, setShowTrailer] = useState(false);
  const [selectedEpisode, setSelectedEpisode] = useState(null);
  const [initialSeekTime, setInitialSeekTime] = useState(0);
  const [isCinemaMode, setIsCinemaMode] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);

  // Thanh menu chuyển sang nền đặc khi cuộn trang
  const isScrolled = useScrolled();

  // Quản lý Bookmark (Phim yêu thích)
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [bookmarkLoading, setBookmarkLoading] = useState(false);
  const [bookmarkToast, setBookmarkToast] = useState("");

  // Quản lý Bình luận & Đánh giá (Reviews & Ratings)
  const [reviewsList, setReviewsList] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [userRating, setUserRating] = useState(5);
  const [userComment, setUserComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewToast, setReviewToast] = useState("");

  // Trạng thái người dùng đã đăng nhập (lấy từ localStorage)
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem("user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Lấy nguồn phát Trailer (từ cột movie.trailer_url, tập phim, hoặc từ điển trailer)
  const getTrailerSource = () => {
    // 1. Ưu tiên cột trailer_url của phim từ Database
    if (movie?.trailer_url) {
      const ytid = getYouTubeId(movie.trailer_url);
      if (ytid) return { type: "youtube", id: ytid, url: movie.trailer_url };
      return { type: "video", url: movie.trailer_url };
    }

    // 2. Kiểm tra nếu có tập phim mang link YouTube
    if (episodes && episodes.length > 0) {
      for (const ep of episodes) {
        const ytid = getYouTubeId(ep.video_url);
        if (ytid) return { type: "youtube", id: ytid, url: ep.video_url };
      }
    }

    // 3. Kiểm tra từ điển trailer phim mẫu
    if (movie?.id && KNOWN_TRAILERS[movie.id]) {
      const ytid = KNOWN_TRAILERS[movie.id];
      return { type: "youtube", id: ytid, url: `https://www.youtube.com/watch?v=${ytid}` };
    }

    // 4. Nguồn trailer dự phòng chất lượng cao (Không bao giờ lỗi hay bắt ra ngoài web)
    return { type: "video", url: "https://media.w3.org/2010/05/sintel/trailer.mp4" };
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setCurrentUser(null);
    setIsBookmarked(false);
  };

  // Lấy danh sách bình luận & đánh giá từ API
  const fetchReviews = useCallback(() => {
    axios
      .get(`${API_BASE_URL}/movies/${id}/reviews`)
      .then((res) => {
        setReviewsList(res.data.reviews || []);
        setAvgRating(res.data.average_rating || 0);
        setTotalReviews(res.data.total_reviews || 0);
      })
      .catch((err) => console.warn("Lỗi tải đánh giá:", err));
  }, [id]);

  // Khi chuyển sang phim khác (id đổi), bật lại trạng thái đang tải ngay trong lúc render
  // (theo khuyến nghị của React, thay vì gọi setState trong useEffect)
  const [loadingId, setLoadingId] = useState(id);
  if (loadingId !== id) {
    setLoadingId(id);
    setLoading(true);
    setError(null);
  }

  // Gọi API: chi tiết phim + danh sách tập + kiểm tra bookmark
  useEffect(() => {
    let cancelled = false; // Bỏ qua kết quả cũ nếu người dùng đã chuyển sang phim khác
    window.scrollTo(0, 0); // Cuộn về đầu trang
    fetchReviews();

    // Kiểm tra lịch sử xem trong localStorage cho phim này
    let savedProgress = null;
    try {
      const historyRaw = localStorage.getItem("filmweb_watch_history");
      if (historyRaw) {
        const historyList = JSON.parse(historyRaw);
        savedProgress = historyList.find((h) => String(h.movieId) === String(id));
      }
    } catch (e) {
      console.warn("Lỗi đọc lịch sử xem:", e);
    }

    const token = localStorage.getItem("token");
    const checkBookmarkPromise = token
      ? axios
          .get(`${API_BASE_URL}/bookmarks/check/${id}`, {
            headers: { Authorization: token },
          })
          .catch(() => ({ data: { is_bookmarked: false } }))
      : Promise.resolve({ data: { is_bookmarked: false } });

    Promise.all([
      axios.get(`${API_BASE_URL}/movies/${id}`),
      axios.get(`${API_BASE_URL}/movies/${id}/episodes`),
      checkBookmarkPromise,
      axios.get(`${API_BASE_URL}/movies`).catch(() => ({ data: [] })),
    ])
      .then(([movieRes, episodesRes, bookmarkRes, allMoviesRes]) => {
        if (cancelled) return;
        const currentMovie = movieRes.data;
        setMovie(currentMovie);
        const epData = episodesRes.data || [];
        setEpisodes(epData);

        // Tính danh sách phim cùng thể loại (Phim liên quan)
        const allMovies = allMoviesRes.data || [];
        const currentGenreIds = new Set((currentMovie.genres || []).map((g) => g.id));
        const related = allMovies
          .filter((m) => m.id !== currentMovie.id)
          .map((m) => {
            const overlap = (m.genres || []).filter((g) => currentGenreIds.has(g.id)).length;
            return { ...m, _overlap: overlap };
          })
          .sort((a, b) => {
            if (b._overlap !== a._overlap) return b._overlap - a._overlap;
            return (b.imdb_score || 0) - (a.imdb_score || 0);
          })
          .slice(0, 5);
        setRelatedMovies(related);
        window.scrollTo({ top: 0, behavior: "smooth" });

        // Khôi phục tập phim & thời gian đã xem trước đó
        if (savedProgress && epData.length > 0) {
          const matchedEp = epData.find(
            (ep) => ep.id === savedProgress.episodeId || ep.episode_number === savedProgress.episodeNumber
          );
          if (matchedEp) {
            setSelectedEpisode(matchedEp);
            setInitialSeekTime(savedProgress.currentTime || 0);
          } else {
            setSelectedEpisode(epData[0]);
          }
        } else if (epData.length > 0) {
          setSelectedEpisode(epData[0]);
        }

        setIsBookmarked(bookmarkRes.data?.is_bookmarked || false);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Lỗi khi lấy dữ liệu:", err);
        setError("Không tìm thấy phim hoặc lỗi kết nối server.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, fetchReviews]); // Chạy lại khi id thay đổi

  // Xử lý Lưu / Bỏ lưu Bookmark
  const handleToggleBookmark = async () => {
    const token = localStorage.getItem("token");
    if (!token || !currentUser) {
      if (
        window.confirm(
          "Bạn cần đăng nhập để lưu phim vào danh sách yêu thích.\n\nBạn có muốn chuyển đến trang Đăng nhập ngay bây giờ không?"
        )
      ) {
        navigate("/login");
      }
      return;
    }

    try {
      setBookmarkLoading(true);
      const res = await axios.post(
        `${API_BASE_URL}/bookmarks/toggle/${id}`,
        {},
        { headers: { Authorization: token } }
      );

      const newStatus = res.data.is_bookmarked;
      setIsBookmarked(newStatus);
      setBookmarkToast(res.data.message);
      setTimeout(() => setBookmarkToast(""), 3500);
      setBookmarkLoading(false);
    } catch (err) {
      console.error("Lỗi khi toggle bookmark:", err);
      alert("Lỗi khi cập nhật bookmark: " + (err.response?.data?.error || err.message));
      setBookmarkLoading(false);
    }
  };

  // Xử lý Tăng lượt xem khi xem video
  const handleViewCount = async () => {
    try {
      const res = await axios.post(`${API_BASE_URL}/movies/${id}/view`);
      if (res.data?.view_count !== undefined) {
        setMovie((prev) => (prev ? { ...prev, view_count: res.data.view_count } : prev));
      }
    } catch (err) {
      console.warn("Lỗi khi cập nhật lượt xem:", err);
    }
  };

  // Xử lý Gửi bình luận & đánh giá sao
  const handleSubmitReview = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    if (!token || !currentUser) {
      if (
        window.confirm(
          "Bạn cần đăng nhập để gửi bình luận & đánh giá.\n\nBạn có muốn chuyển đến trang Đăng nhập ngay bây giờ không?"
        )
      ) {
        navigate("/login");
      }
      return;
    }

    if (!userComment.trim()) {
      alert("Vui lòng nhập nội dung bình luận của bạn!");
      return;
    }

    try {
      setReviewSubmitting(true);
      const res = await axios.post(
        `${API_BASE_URL}/movies/${id}/reviews`,
        {
          rating: userRating,
          comment: userComment.trim(),
        },
        { headers: { Authorization: token } }
      );

      setUserComment("");
      setReviewToast(res.data.message || "Đã gửi đánh giá thành công!");
      setTimeout(() => setReviewToast(""), 3500);
      fetchReviews();
      setReviewSubmitting(false);
    } catch (err) {
      alert("Lỗi: " + (err.response?.data?.error || err.message));
      setReviewSubmitting(false);
    }
  };

  // Xử lý Xóa bình luận
  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm("Bạn có chắc muốn xóa bình luận này không?")) return;
    const token = localStorage.getItem("token");
    try {
      await axios.delete(`${API_BASE_URL}/reviews/${reviewId}`, {
        headers: { Authorization: token },
      });
      setReviewToast("Đã xóa đánh giá thành công!");
      setTimeout(() => setReviewToast(""), 3500);
      fetchReviews();
    } catch (err) {
      alert("Lỗi khi xóa đánh giá: " + (err.response?.data?.error || err.message));
    }
  };

  // ===== LOADING SKELETON =====
  if (loading) {
    return (
      <div className="min-h-screen bg-[#141414] text-white">
        <div className="animate-pulse">
          <div className="h-[55vh] bg-zinc-800" />
          <div className="max-w-6xl mx-auto px-6 py-10 flex gap-8">
            <div className="w-56 h-80 bg-zinc-800 rounded-xl flex-shrink-0" />
            <div className="flex-1 space-y-4 pt-4">
              <div className="h-10 bg-zinc-800 rounded w-3/4" />
              <div className="h-5 bg-zinc-800 rounded w-1/4" />
              <div className="h-4 bg-zinc-800 rounded w-full" />
              <div className="h-4 bg-zinc-800 rounded w-full" />
              <div className="h-4 bg-zinc-800 rounded w-5/6" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ===== TRANG LỖI =====
  if (error || !movie) {
    return (
      <div className="min-h-screen bg-[#141414] text-white flex flex-col items-center justify-center gap-6 px-6 text-center">
        <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400">
          <Film className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-gray-300">
          {error || "Không tìm thấy phim"}
        </h2>
        <button
          onClick={() => navigate("/")}
          className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-3 rounded-xl transition-colors flex items-center gap-2 text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay về trang chủ</span>
        </button>
      </div>
    );
  }

  const posterUrl =
    movie.poster_url ||
    movie.thumbnail_url ||
    "https://via.placeholder.com/400x600?text=No+Image";

  // Ảnh độ phân giải cao cho background
  const backdropUrl = posterUrl.replace("/w500/", "/original/");

  return (
    <div className="min-h-screen bg-[#141414] text-white">
      {/* ===== NAVBAR ===== */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 px-6 py-4 flex items-center justify-between transition-all duration-300 ${
          isScrolled
            ? "bg-[#141414]/95 backdrop-blur-md shadow-lg shadow-black/40"
            : "bg-gradient-to-b from-black/90 to-transparent"
        }`}
      >
        <div className="flex items-center gap-4">
          <Link
            to="/"
            className="text-3xl font-extrabold tracking-wider text-red-600 hover:text-red-500 transition-colors"
          >
            FILMWEB
          </Link>
          <button
            onClick={() => navigate("/")}
            className="hidden sm:flex items-center gap-1.5 text-gray-300 hover:text-white text-xs font-semibold bg-white/10 hover:bg-white/20 px-3.5 py-1.5 rounded-full transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Trang chủ</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          {currentUser ? (
            <div className="flex items-center gap-3">
              {currentUser.role === "ADMIN" && (
                <Link
                  to="/admin"
                  className="bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Quản trị</span>
                </Link>
              )}

              <button
                type="button"
                onClick={() => setShowProfileModal(true)}
                title="Xem hồ sơ & Đổi mật khẩu"
                className="flex items-center gap-2 bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-700/60 hover:border-zinc-500 px-3 py-1 rounded-full transition-all group cursor-pointer"
              >
                <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-amber-500 to-red-500 flex items-center justify-center font-bold text-white text-[11px] group-hover:scale-105 transition-transform">
                  {currentUser.username ? currentUser.username.slice(0, 2).toUpperCase() : "U"}
                </div>
                <span className="text-xs font-semibold text-zinc-200 group-hover:text-white max-w-[110px] truncate">
                  {currentUser.username || currentUser.email}
                </span>
                <Settings className="w-3 h-3 text-zinc-400 group-hover:text-zinc-200 transition-colors" />
              </button>

              <button
                onClick={handleLogout}
                title="Đăng xuất"
                className="text-xs text-zinc-400 hover:text-red-400 font-semibold px-2 py-1.5 transition-colors"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate("/")}
                className="sm:hidden flex items-center gap-1 text-gray-300 hover:text-white text-xs font-semibold bg-white/10 px-3 py-1.5 rounded-full"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Về chủ</span>
              </button>
              <Link
                to="/login"
                className="bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold px-4 py-1.5 rounded transition-colors"
              >
                Đăng nhập
              </Link>
            </div>
          )}
        </div>
      </nav>

      {/* ===== HERO BANNER ===== */}
      <section className="relative h-[55vh] overflow-hidden">
        {/* Ảnh nền sắc nét kết hợp làm mờ và tối để tôn phần thông tin */}
        <img
          src={backdropUrl}
          alt={movie.title}
          className="absolute inset-0 w-full h-full object-cover scale-105 blur-sm opacity-30"
        />
        {/* Gradient phủ lên ảnh nền */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/60 to-black/40" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#141414]/80 to-transparent" />
      </section>

      {/* ===== KHU VỰC THÔNG TIN CHÍNH ===== */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 -mt-48">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          {/* ---- POSTER NHỎ BÊN TRÁI ---- */}
          <div className="flex-shrink-0 w-48 md:w-56">
            <img
              src={posterUrl}
              alt={movie.title}
              className="w-full rounded-xl shadow-2xl shadow-black/80 ring-2 ring-white/10 aspect-[2/3] object-cover"
            />
          </div>

          {/* ---- THÔNG TIN BÊN PHẢI ---- */}
          <div className="flex-1 pt-4">
            {/* Tên phim */}
            <h1 className="text-4xl md:text-5xl font-extrabold leading-tight mb-4 drop-shadow-lg">
              {movie.title}
            </h1>

            {/* ===== HÀNG 1: Thông số phim gọn gàng theo chuẩn điện ảnh ===== */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mb-3 text-sm text-zinc-300">
              {movie.imdb_score && (
                <span className="inline-flex items-center gap-1.5 bg-amber-500/15 border border-amber-400/40 text-amber-300 font-bold px-2.5 py-0.5 rounded-md">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>{movie.imdb_score} IMDb</span>
                </span>
              )}

              {movie.age_rating && (
                <span className="border border-zinc-500/80 text-zinc-200 text-xs font-bold px-2 py-0.5 rounded tracking-wider">
                  {movie.age_rating}
                </span>
              )}

              {movie.release_year && <span className="font-medium text-zinc-200">{movie.release_year}</span>}

              {movie.duration_min && (
                <>
                  <span className="text-zinc-600">•</span>
                  <span>{movie.duration_min} phút</span>
                </>
              )}

              {movie.country && (
                <>
                  <span className="text-zinc-600">•</span>
                  <span>{movie.country}</span>
                </>
              )}

              {episodes.length > 0 && (
                <>
                  <span className="text-zinc-600">•</span>
                  <span className="text-red-400 font-semibold">{episodes.length} tập</span>
                </>
              )}

              {movie.view_count !== undefined && (
                <>
                  <span className="text-zinc-600">•</span>
                  <span className="text-zinc-400">{movie.view_count.toLocaleString()} lượt xem</span>
                </>
              )}
            </div>

            {/* Đạo diễn */}
            {movie.director && (
              <p className="text-sm text-zinc-400 mb-4">
                Đạo diễn: <span className="text-zinc-200 font-medium">{movie.director}</span>
              </p>
            )}

            {/* ===== HÀNG 2: Thể loại thật từ Database ===== */}
            {movie.genres && movie.genres.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 mb-6">
                {movie.genres.map((genre) => (
                  <span
                    key={genre.id}
                    className="bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 text-xs font-medium px-3 py-1 rounded-full transition-colors cursor-default"
                  >
                    {genre.name}
                  </span>
                ))}
              </div>
            )}

            {/* Nút hành động */}
            <div className="flex flex-wrap gap-3">
              {/* Nút Xem phim (Primary CTA) */}
              <button
                onClick={() => {
                  if (!selectedEpisode && episodes.length > 0) {
                    setSelectedEpisode(episodes[0]);
                  }
                  document
                    .getElementById("episodes-section")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className="flex items-center gap-2 bg-white hover:bg-zinc-200 text-black font-bold px-7 py-3 rounded-lg transition-all hover:scale-[1.02] text-sm sm:text-base shadow-lg"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Xem phim</span>
              </button>

              {/* Nút Xem Trailer (Secondary Crimson CTA) */}
              <button
                onClick={() => setShowTrailer(true)}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-3 rounded-lg transition-all hover:scale-[1.02] shadow-lg shadow-red-600/25 text-sm sm:text-base"
              >
                <Film className="w-4 h-4" />
                <span>Xem Trailer</span>
              </button>

              {/* Nút Lưu Bookmark */}
              <button
                onClick={handleToggleBookmark}
                disabled={bookmarkLoading}
                className={`flex items-center gap-2 font-semibold px-5 py-3 rounded-lg transition-all active:scale-95 text-sm sm:text-base border ${
                  isBookmarked
                    ? "bg-red-600/15 hover:bg-red-600/25 text-red-400 border-red-500/40"
                    : "bg-zinc-800/80 hover:bg-zinc-700/80 text-white border-zinc-700"
                }`}
              >
                {bookmarkLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : isBookmarked ? (
                  <>
                    <Check className="w-4 h-4 text-red-400" />
                    <span>Đã lưu</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="w-4 h-4 text-zinc-300" />
                    <span>Lưu phim</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ===== KHU VỰC PHÁT VIDEO PLAYER (VIDEO.JS) & DANH SÁCH TẬP ===== */}
      <section
        id="episodes-section"
        className={`mx-auto px-6 mt-14 scroll-mt-20 transition-all duration-300 ${
          isCinemaMode ? "max-w-full px-2 sm:px-8" : "max-w-6xl"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5 border-l-4 border-red-600 pl-4">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <span>Trình phát Video</span>
              {selectedEpisode && (
                <span className="text-sm font-semibold bg-red-600/20 text-red-400 border border-red-500/30 px-3 py-1 rounded-full">
                  Đang phát: Tập {selectedEpisode.episode_number}
                </span>
              )}
            </h2>
            <p className="text-gray-400 text-xs sm:text-sm mt-1">
              Phát trực tiếp với Video.js Engine • Hỗ trợ Full HD 1080p, HLS Streaming (.m3u8), tua 10s & chế độ rạp
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsCinemaMode((prev) => !prev)}
              className={`text-xs sm:text-sm font-semibold px-4 py-2 rounded-lg border transition-all flex items-center gap-2 ${
                isCinemaMode
                  ? "bg-amber-500 text-black border-amber-400 font-bold shadow-lg shadow-amber-500/20"
                  : "bg-zinc-800 hover:bg-zinc-700 text-gray-200 border-zinc-700"
              }`}
            >
              {isCinemaMode ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
              <span>{isCinemaMode ? "Thu nhỏ chế độ rạp" : "Mở rộng chế độ Rạp phim"}</span>
            </button>
          </div>
        </div>

        {/* Video Player Component */}
        {selectedEpisode ? (
          <div className="mb-8">
            <VideoPlayer
              key={`${selectedEpisode.id}-${initialSeekTime}`}
              src={selectedEpisode.video_url}
              poster={backdropUrl || posterUrl}
              title={movie.title}
              movieId={Number(id)}
              episodeId={selectedEpisode.id}
              episodeNumber={selectedEpisode.episode_number}
              initialTime={initialSeekTime}
              hasNextEpisode={Boolean(
                episodes.find(
                  (ep) => ep.episode_number === selectedEpisode.episode_number + 1
                )
              )}
              onNextEpisode={() => {
                const next = episodes.find(
                  (ep) => ep.episode_number === selectedEpisode.episode_number + 1
                );
                if (next) {
                  setSelectedEpisode(next);
                  setInitialSeekTime(0);
                }
              }}
              isCinemaMode={isCinemaMode}
              onToggleCinemaMode={() => setIsCinemaMode((prev) => !prev)}
              onViewCount={handleViewCount}
            />
          </div>
        ) : (
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-10 text-center mb-8">
            <p className="text-gray-400 mb-4">Chưa có tập phim chính thức cho phim này.</p>
              <button
                onClick={() =>
                  setSelectedEpisode({
                    id: "demo",
                    episode_number: 1,
                    video_url: "https://vjs.zencdn.net/v/oceans.mp4",
                  })
                }
                className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-2.5 rounded-lg transition-colors inline-flex items-center gap-2 text-sm"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Trải nghiệm Video.js Player (Bản Demo)</span>
              </button>
            </div>
          )}

          {/* Danh sách các tập phim */}
          {episodes.length > 0 && (
            <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-6 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-200 flex items-center gap-2">
                  <Tv className="w-5 h-5 text-red-500" />
                  <span>Chọn tập phim ({episodes.length} tập)</span>
                </h3>
                <span className="text-xs text-gray-400">
                  Click vào tập để chuyển video ngay lập tức
                </span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
                {[...episodes]
                  .sort((a, b) => a.episode_number - b.episode_number)
                  .map((ep) => {
                    const isActive = selectedEpisode?.id === ep.id;
                    const isHls = ep.video_url && ep.video_url.includes(".m3u8");

                    return (
                      <button
                        key={ep.id}
                        onClick={() => {
                          setSelectedEpisode(ep);
                          setInitialSeekTime(0);
                        }}
                        className={`relative p-3.5 rounded-xl font-bold text-sm transition-all flex flex-col items-center justify-center gap-1 hover:scale-105 active:scale-95 ${
                          isActive
                            ? "bg-red-600 text-white shadow-xl shadow-red-600/40 ring-2 ring-red-400"
                            : "bg-zinc-800/90 hover:bg-zinc-700 text-gray-200 border border-zinc-700/80"
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          {isActive && <Play className="w-3 h-3 fill-current animate-pulse" />}
                          <span>Tập {ep.episode_number}</span>
                        </div>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded uppercase tracking-wider font-semibold ${
                          isActive
                            ? "bg-black/30 text-white"
                            : isHls
                            ? "bg-purple-900/50 text-purple-300 border border-purple-500/30"
                            : "bg-blue-900/50 text-blue-300 border border-blue-500/30"
                        }`}
                      >
                        {isHls ? "HLS" : "1080P"}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>
        )}
      </section>

      {/* ===== NỘI DUNG ĐẦY ĐỦ ===== */}
      {movie.description && (
        <section className="max-w-6xl mx-auto px-6 mt-14">
          <h2 className="text-2xl font-bold mb-4 border-l-4 border-red-600 pl-4">
            Nội dung phim
          </h2>
          <p className="text-gray-300 text-base leading-relaxed bg-zinc-900/50 rounded-xl p-6 border border-zinc-800">
            {movie.description}
          </p>
        </section>
      )}

      {/* ===== KHU VỰC BÌNH LUẬN & ĐÁNH GIÁ (REVIEWS & RATINGS) ===== */}
      <section className="max-w-6xl mx-auto px-6 mt-14">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 border-l-4 border-red-600 pl-4">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-3">
              <span>Đánh giá & Bình luận</span>
              <span className="text-sm font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/30 px-3 py-1 rounded-full">
                ★ {avgRating > 0 ? avgRating : "Chưa có"} / 5 ({totalReviews} lượt đánh giá)
              </span>
            </h2>
            <p className="text-gray-400 text-xs sm:text-sm mt-1">
              Chia sẻ cảm nhận và nhận xét của bạn về bộ phim này cùng cộng đồng khán giả FILMWEB
            </p>
          </div>
        </div>

        {/* Khung Viết Đánh Giá Mới */}
        <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-6 mb-8 backdrop-blur-sm">
          <h3 className="text-base font-bold text-white mb-3 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-red-500" />
            <span>Viết nhận xét của bạn</span>
          </h3>

          <form onSubmit={handleSubmitReview} className="space-y-4">
            {/* Chọn số sao */}
            <div className="flex items-center gap-3">
              <span className="text-xs text-zinc-400 font-medium">Đánh giá của bạn:</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setUserRating(star)}
                    className="text-2xl transition-transform hover:scale-125 focus:outline-none"
                    title={`${star} sao`}
                  >
                    <span className={star <= userRating ? "text-amber-400" : "text-zinc-600"}>
                      ★
                    </span>
                  </button>
                ))}
              </div>
              <span className="text-xs font-bold text-amber-400 ml-1">
                {userRating === 5
                  ? "Xuất sắc (5/5)"
                  : userRating === 4
                  ? "Rất hay (4/5)"
                  : userRating === 3
                  ? "Bình thường (3/5)"
                  : userRating === 2
                  ? "Tạm được (2/5)"
                  : "Dưới trung bình (1/5)"}
              </span>
            </div>

            {/* Ô nhập bình luận */}
            <div>
              <textarea
                rows={3}
                value={userComment}
                onChange={(e) => setUserComment(e.target.value)}
                placeholder={
                  currentUser
                    ? `Bình luận dưới tên "${currentUser.username || currentUser.email}"... Bạn thấy phim này thế nào?`
                    : "Đăng nhập để chia sẻ cảm nghĩ của bạn về bộ phim..."
                }
                className="w-full bg-zinc-800/80 border border-zinc-700 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-red-500 transition-colors"
              />
            </div>

            {/* Nút gửi */}
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={reviewSubmitting}
                className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-xl transition-all hover:scale-105 active:scale-95 shadow-lg shadow-red-600/30 flex items-center gap-2 cursor-pointer"
              >
                {reviewSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Đang gửi...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Gửi nhận xét</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Danh sách các bình luận hiện có */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-zinc-200">
            Khán giả bình luận ({reviewsList.length})
          </h3>

          {reviewsList.length === 0 ? (
            <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl p-8 text-center text-zinc-400 text-sm">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 text-zinc-600" />
              <p className="font-semibold text-white">Chưa có bình luận nào cho bộ phim này</p>
              <p className="text-xs text-zinc-500 mt-1">Hãy là người đầu tiên để lại đánh giá nhé!</p>
            </div>
          ) : (
            reviewsList.map((rev) => {
              const isAuthor = currentUser && rev.user && (currentUser.id === rev.user.id || currentUser.email === rev.user.email);
              const isAdmin = currentUser && currentUser.role === "ADMIN";
              const canDelete = isAuthor || isAdmin;

              return (
                <div
                  key={rev.id}
                  className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-5 hover:border-zinc-700 transition-colors"
                >
                  <div className="flex items-start justify-between gap-4">
                    {/* Thông tin người dùng & Sao */}
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-red-600 to-amber-500 flex items-center justify-center font-bold text-white text-xs">
                        {rev.user?.username
                          ? rev.user.username.slice(0, 2).toUpperCase()
                          : "U"}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white">
                            {rev.user?.username || rev.user?.email || "Người dùng ẩn danh"}
                          </span>
                          {rev.user?.role === "ADMIN" && (
                            <span className="text-[10px] bg-red-600/20 text-red-400 border border-red-500/30 px-1.5 py-0.2 rounded font-bold">
                              ADMIN
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-amber-400 text-xs">
                            {"★".repeat(rev.rating)}
                            {"☆".repeat(5 - rev.rating)}
                          </span>
                          <span className="text-zinc-500 text-[11px]">
                            • {new Date(rev.created_at).toLocaleDateString("vi-VN", {
                              hour: "2-digit",
                              minute: "2-digit",
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Nút xóa nếu là tác giả hoặc admin */}
                    {canDelete && (
                      <button
                        onClick={() => handleDeleteReview(rev.id)}
                        title="Xóa bình luận này"
                        className="text-zinc-500 hover:text-red-400 text-xs p-1.5 rounded-lg hover:bg-zinc-800 transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    )}
                  </div>

                  {/* Nội dung nhận xét */}
                  {rev.comment && (
                    <p className="text-zinc-300 text-sm mt-3 pl-12 leading-relaxed">
                      {rev.comment}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* ===== PHIM CÙNG THỂ LOẠI / CÓ THỂ BẠN THÍCH ===== */}
      {relatedMovies.length > 0 && (
        <section className="max-w-6xl mx-auto px-6 mt-14">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2.5 border-l-4 border-red-600 pl-4">
                <span>Phim cùng thể loại</span>
              </h3>
              <p className="text-xs text-zinc-400 mt-1 pl-5">
                Gợi ý các bộ phim tương tự có thể bạn sẽ thích
              </p>
            </div>
            <Link
              to="/"
              className="text-xs font-semibold text-red-400 hover:text-red-300 transition-colors"
            >
              Xem tất cả →
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {relatedMovies.map((rel) => (
              <Link
                key={rel.id}
                to={`/movie/${rel.id}`}
                className="group relative bg-zinc-900 rounded-xl overflow-hidden shadow-lg border border-zinc-800/80 hover:border-red-500/60 transition-all hover:-translate-y-1"
              >
                <div className="aspect-[2/3] overflow-hidden bg-zinc-800 relative">
                  <img
                    src={rel.thumbnail_url || rel.poster_url || "https://via.placeholder.com/300x450?text=FILMWEB"}
                    alt={rel.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                  {rel.imdb_score && (
                    <span className="absolute top-2 right-2 bg-black/80 backdrop-blur-sm text-yellow-400 text-[11px] font-bold px-2 py-0.5 rounded-md border border-yellow-500/30">
                      ★ {rel.imdb_score}
                    </span>
                  )}
                </div>
                <div className="p-3">
                  <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-red-400 truncate transition-colors">
                    {rel.title}
                  </h4>
                  <div className="flex items-center justify-between text-[11px] text-zinc-400 mt-1">
                    <span>{rel.release_year || "N/A"}</span>
                    {rel.genres && rel.genres[0] && (
                      <span className="truncate max-w-[90px] text-zinc-500">
                        {rel.genres[0].name}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ===== FOOTER ===== */}
      <footer className="border-t border-zinc-800 px-6 py-10 mt-16 text-gray-500 text-sm">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <p>© 2026 FILMWEB. Dự án học tập.</p>
          <Link to="/" className="hover:text-gray-300 transition-colors">
            ← Về trang chủ
          </Link>
        </div>
      </footer>

      {/* ===== MODAL TRAILER ===== */}
      {showTrailer && (() => {
        const trailer = getTrailerSource();
        return (
          <div
            className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4 animate-fade-in"
            onClick={() => setShowTrailer(false)}
          >
            <div
              className="relative w-full max-w-4xl bg-zinc-900 rounded-2xl overflow-hidden shadow-2xl border border-zinc-700/60"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Nút đóng modal */}
              <button
                onClick={() => setShowTrailer(false)}
                className="absolute top-4 right-4 z-20 bg-black/70 hover:bg-black text-white w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110 shadow-lg"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Khung chiếu Video Trailer tại chỗ */}
              <div className="aspect-video w-full bg-black relative flex items-center justify-center">
                {trailer.type === "youtube" ? (
                  <iframe
                    className="w-full h-full"
                    src={`https://www.youtube-nocookie.com/embed/${trailer.id}?autoplay=1&rel=0&modestbranding=1`}
                    title={`${movie?.title || "Phim"} Trailer`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                ) : (
                  <video
                    controls
                    autoPlay
                    playsInline
                    poster={movie?.thumbnail_url || ""}
                    className="w-full h-full object-contain"
                    src={trailer.url}
                  >
                    Trình duyệt của bạn không hỗ trợ thẻ video HTML5.
                  </video>
                )}
              </div>

              {/* Footer thanh thông tin Trailer */}
              <div className="p-4 bg-zinc-900 border-t border-zinc-800 flex items-center justify-between">
                <div>
                  <p className="text-white font-semibold flex items-center gap-2">
                    <span className="bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded tracking-wider">
                      {trailer.url?.includes("/videos/") ? "LOCAL SERVER • TRAILER" : "OFFICIAL TRAILER"}
                    </span>
                    <span>{movie?.title}</span>
                  </p>
                  <p className="text-gray-400 text-xs mt-0.5">
                    Phát trực tiếp trên web • Bấm ra ngoài hoặc ✕ để đóng
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      setShowTrailer(false);
                      document.getElementById("episodes-section")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white px-3 py-1.5 rounded-lg border border-zinc-700 transition-colors"
                  >
                    Xem phim chính ↓
                  </button>
                  {trailer.type === "youtube" && (
                    <a
                      href={trailer.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-red-400 hover:text-red-300 transition-colors flex items-center gap-1"
                    >
                      <span>Mở YouTube</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Toast thông báo Bookmark */}
      {bookmarkToast && (
        <div className="fixed bottom-8 right-8 z-50 bg-zinc-900 border border-zinc-700 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-fade-in border-amber-500/30">
          {isBookmarked ? (
            <Bookmark className="w-5 h-5 text-red-500 fill-current" />
          ) : (
            <Trash2 className="w-5 h-5 text-zinc-400" />
          )}
          <span className="text-sm font-semibold">{bookmarkToast}</span>
        </div>
      )}

      {/* Toast thông báo Đánh giá */}
      {reviewToast && (
        <div className="fixed bottom-8 right-8 z-50 bg-zinc-900 border border-zinc-700 text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-fade-in border-amber-500/30">
          <Star className="w-5 h-5 text-amber-400 fill-current" />
          <span className="text-sm font-semibold">{reviewToast}</span>
        </div>
      )}

      {/* Modal Hồ sơ Cá nhân & Đổi mật khẩu */}
      <ProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        currentUser={currentUser}
        onUserUpdated={(updated) => setCurrentUser(updated)}
      />
    </div>
  );
}

export default MovieDetail;

