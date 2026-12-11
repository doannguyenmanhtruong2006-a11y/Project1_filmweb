import { Tag } from "lucide-react";
import { api } from "../../adminApi";
import { useTrashTable } from "./useTrashTable";
import TrashToolbar from "./TrashToolbar";
import TrashPagination from "./TrashPagination";

/**
 * Tab Thùng rác — Thể loại đã xóa: khôi phục hoặc xóa vĩnh viễn (từng thể loại hoặc hàng loạt).
 */
export default function TrashGenresTab({ data, setActiveMenu }) {
  const { setGenresList, trashGenresList, setTrashGenresList, fetchData } = data;

  const table = useTrashTable(trashGenresList, (g, kw) => g.name?.toLowerCase().includes(kw));
  const {
    searchTerm: trashGenreSearchTerm,
    setSearchTerm: setTrashGenreSearchTerm,
    currentPage: trashGenreCurrentPage,
    setCurrentPage: setTrashGenreCurrentPage,
    selected: selectedTrashGenres,
    setSelected: setSelectedTrashGenres,
    totalPages: trashGenreTotalPages,
    visible: currentVisibleTrashGenres,
    handleSelectAll: handleSelectAllTrashGenres,
    handleToggleSelect: handleToggleSelectTrashGenre,
  } = table;

  // Khôi phục 1 thể loại từ Thùng rác
  const handleRestoreGenre = async (id, name) => {
    try {
      const res = await api.put(
        `/genres/${id}/restore`,
        {});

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
      await api.delete(`/genres/${id}/force`);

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
      await Promise.all(
        selectedTrashGenres.map((id) =>
          api.put(`/genres/${id}/restore`, {})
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
      await Promise.all(
        selectedTrashGenres.map((id) =>
          api.delete(`/genres/${id}/force`)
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

  return (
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
      <TrashToolbar
        searchTerm={trashGenreSearchTerm}
        onSearchChange={(value) => {
          setTrashGenreSearchTerm(value);
          setTrashGenreCurrentPage(1);
        }}
        placeholder="Tìm thể loại trong thùng rác..."
        selectedCount={selectedTrashGenres.length}
        onRestoreSelected={handleRestoreSelectedTrashGenres}
        onForceDeleteSelected={handleForceDeleteSelectedTrashGenres}
      />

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
        <TrashPagination currentPage={trashGenreCurrentPage} totalPages={trashGenreTotalPages} setCurrentPage={setTrashGenreCurrentPage} />
      </div>
    </>
  );
}
