import { useState } from "react";
import { Tag } from "lucide-react";
import { api } from "../adminApi";

/**
 * Modal Thêm mới / Chỉnh sửa thể loại. genre = null → thêm mới.
 */
export default function GenreFormModal({ genre, onClose, onSaved }) {
  const genreModalMode = genre ? "edit" : "create"; // "create" | "edit"
  const editingGenre = genre;
  const [genreNameInput, setGenreNameInput] = useState(genre ? genre.name : "");
  const [genreLoading, setGenreLoading] = useState(false);
  const [genreError, setGenreError] = useState("");

  const handleSaveGenre = async (e) => {
    e.preventDefault();
    if (!genreNameInput.trim()) {
      setGenreError("Vui lòng nhập tên thể loại!");
      return;
    }

    try {
      setGenreLoading(true);
      setGenreError("");

      if (genreModalMode === "create") {
        const res = await api.post(
          `/genres`,
          { name: genreNameInput.trim() });
        onSaved(res.data, true);
        onClose();
        alert(`🎉 Đã thêm thành công thể loại: "${res.data.name}"!`);
      } else {
        const res = await api.put(
          `/genres/${editingGenre.id}`,
          { name: genreNameInput.trim() });
        onSaved(res.data, false);
        onClose();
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

  return (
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
            onClick={() => onClose()}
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
              onClick={() => onClose()}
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
  );
}
