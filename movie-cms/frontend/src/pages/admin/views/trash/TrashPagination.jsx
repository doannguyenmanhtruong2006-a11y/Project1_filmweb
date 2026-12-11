
/**
 * Phân trang "◀ Trước / Sau ▶" dùng chung cho cả 3 tab Thùng rác (ẩn khi chỉ có 1 trang)
 */
export default function TrashPagination({ currentPage, totalPages, setCurrentPage }) {
  if (totalPages <= 1) return null;
  return (
    <div className="p-4 border-t border-zinc-800/80 bg-[#16161c] flex items-center justify-between text-xs text-zinc-400">
      <span>Trang {currentPage} / {totalPages}</span>
      <div className="flex items-center gap-1.5">
        <button
          disabled={currentPage === 1}
          onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          className="px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 disabled:opacity-40"
        >
          ◀ Trước
        </button>
        <button
          disabled={currentPage === totalPages}
          onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          className="px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 disabled:opacity-40"
        >
          Sau ▶
        </button>
      </div>
    </div>
  );
}
