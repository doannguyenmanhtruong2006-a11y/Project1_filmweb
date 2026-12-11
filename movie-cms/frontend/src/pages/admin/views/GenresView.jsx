import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Tag } from "lucide-react";
import AdminViewShell, { AddButton } from "../AdminViewShell";
import { api } from "../adminApi";
import GenreFormModal from "./GenreFormModal";

/**
 * Màn hình Quản lý Thể loại: thống kê, tìm kiếm, bảng thể loại, thêm / sửa / chuyển vào thùng rác.
 */
export default function GenresView({ data }) {
  const { genresList, setGenresList, setTrashGenresList, loading, error, fetchData } = data;
  const navigate = useNavigate();
  const [genreSearchTerm, setGenreSearchTerm] = useState("");

  // Modal Thêm / Sửa thể loại (null = đang đóng)
  const [genreModal, setGenreModal] = useState(null);
  const handleOpenCreateGenreModal = () => setGenreModal({ genre: null });
  const handleOpenEditGenreModal = (genre) => setGenreModal({ genre });
  const handleGenreSaved = (saved, isCreate) =>
    setGenresList((prev) =>
      isCreate ? [...prev, saved] : prev.map((g) => (g.id === saved.id ? saved : g))
    );

  const handleDeleteGenre = async (id, name, movieCount) => {
    const confirmMsg =
      movieCount > 0
        ? `⚠️ Thể loại "${name}" đang được gắn cho ${movieCount} bộ phim.\n\nKhi chuyển vào Thùng rác, các bộ phim vẫn giữ nguyên liên kết và sẽ tự động hiển thị lại thể loại này khi bạn khôi phục.\n\nBạn có muốn chuyển thể loại "${name}" vào Thùng rác?`
        : `Bạn có chắc muốn chuyển thể loại "${name}" vào Thùng rác?`;

    if (!window.confirm(confirmMsg)) {
      return;
    }

    try {
      await api.delete(`/genres/${id}`);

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

  return (
    <AdminViewShell
      title={
        <>
          <span>Quản lý Thể loại</span>
          <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700">
            {genresList.length} thể loại
          </span>
        </>
      }
      subtitle={"Dữ liệu trực tiếp từ PostgreSQL Database & TMDB API"}
      actions={<AddButton onClick={handleOpenCreateGenreModal} label="Thêm thể loại mới" />}
      loading={loading}
      error={error}
      onRefresh={fetchData}
      modals={
        genreModal && (
          <GenreFormModal
            genre={genreModal.genre}
            onClose={() => setGenreModal(null)}
            onSaved={handleGenreSaved}
          />
        )
      }
    >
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
    </AdminViewShell>
  );
}
