import { useState } from "react";
import { Upload } from "lucide-react";
import { api } from "../adminApi";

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

/**
 * Modal Thêm mới / Chỉnh sửa phim (kèm tải poster và trailer từ máy tính).
 * movie = null → thêm mới; movie = {...} → chỉnh sửa phim đó.
 */
export default function MovieFormModal({ movie, genresList, onClose, onSaved }) {
  const modalMode = movie ? "edit" : "create"; // "create" | "edit"
  const editingMovieId = movie ? movie.id : null;
  const [formLoading, setFormLoading] = useState(false);
  const [modalError, setModalError] = useState("");
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Dữ liệu form: phim mới dùng giá trị mặc định, sửa phim thì lấy từ phim đang chọn
  const [movieFormData, setMovieFormData] = useState(() =>
    movie
    ? {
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
    }
      : initialFormState
  );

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

      if (modalMode === "create") {
        const res = await api.post(`/movies`, movieFormData);
        onSaved(res.data, true);
        onClose();
        alert(`🎉 Thêm phim mới "${res.data.title}" thành công!`);
      } else {
        const res = await api.put(
          `/movies/${editingMovieId}`,
          movieFormData);
        onSaved(res.data, false);
        onClose();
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
          "⚠️ Phiên đăng nhập Admin đã hết hạn. Vui lòng đăng nhập lại để tiếp tục!";
      }
      setModalError(errMsg);
    }
  };

  return (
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
            onClick={() => onClose()}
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
                      const fd = new FormData();
                      fd.append("image", file);
                      try {
                        setUploadingImage(true);
                        const res = await api.post(`/upload/image`, fd, {
                          headers: { "Content-Type": "multipart/form-data" },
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
                      const fd = new FormData();
                      fd.append("video", file);
                      try {
                        setUploadingVideo(true);
                        const res = await api.post(`/upload/video`, fd, {
                          headers: { "Content-Type": "multipart/form-data" },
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
              onClick={() => onClose()}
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
  );
}
