import { api } from "../../adminApi";
import { useTrashTable } from "./useTrashTable";
import TrashToolbar from "./TrashToolbar";
import TrashPagination from "./TrashPagination";

/**
 * Tab Thùng rác — Phim đã xóa: khôi phục hoặc xóa vĩnh viễn (từng phim hoặc hàng loạt).
 */
export default function TrashMoviesTab({ data, setActiveMenu }) {
  const { setMoviesList, trashList, setTrashList, fetchData } = data;

  const table = useTrashTable(trashList, (m, kw) =>
      m.title?.toLowerCase().includes(kw) ||
      m.director?.toLowerCase().includes(kw) ||
      m.country?.toLowerCase().includes(kw));
  const {
    searchTerm: trashSearchTerm,
    setSearchTerm: setTrashSearchTerm,
    currentPage: trashCurrentPage,
    setCurrentPage: setTrashCurrentPage,
    selected: selectedTrash,
    setSelected: setSelectedTrash,
    totalPages: trashTotalPages,
    visible: currentVisibleTrash,
    handleSelectAll: handleSelectAllTrash,
    handleToggleSelect: handleToggleSelectTrash,
  } = table;

  // Khôi phục 1 phim từ Thùng rác
  const handleRestoreMovie = async (id, title) => {
    try {
      const res = await api.put(
        `/movies/${id}/restore`,
        {});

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
      await api.delete(`/movies/${id}/force`);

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
      await Promise.all(
        selectedTrash.map((id) =>
          api.put(`/movies/${id}/restore`, {})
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
      await Promise.all(
        selectedTrash.map((id) =>
          api.delete(`/movies/${id}/force`)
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

  return (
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
      <TrashToolbar
        searchTerm={trashSearchTerm}
        onSearchChange={(value) => {
          setTrashSearchTerm(value);
          setTrashCurrentPage(1);
        }}
        placeholder="Tìm phim trong thùng rác..."
        selectedCount={selectedTrash.length}
        onRestoreSelected={handleRestoreSelectedTrash}
        onForceDeleteSelected={handleForceDeleteSelectedTrash}
      />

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
        <TrashPagination currentPage={trashCurrentPage} totalPages={trashTotalPages} setCurrentPage={setTrashCurrentPage} />
      </div>
    </>
  );
}
