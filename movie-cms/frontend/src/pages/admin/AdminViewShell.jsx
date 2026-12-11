
/**
 * Khung chung cho mọi màn hình quản trị:
 * thanh tiêu đề (tiêu đề, mô tả, nút tải lại, nút hành động) + thông báo lỗi + nội dung.
 * `modals` được đặt NGOÀI khối nội dung (khối có class space-y-6 tự thêm margin cho phần tử con,
 * sẽ làm lệch modal nếu đặt bên trong).
 */
export default function AdminViewShell({ title, subtitle, actions, loading, error, onRefresh, children, modals }) {
  return (
    <>
      <header className="h-18 px-8 border-b border-zinc-800/80 bg-[#16161c]/60 backdrop-blur-md flex items-center justify-between sticky top-0 z-20 py-4">
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-3">
            {title}
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            {subtitle}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onRefresh}
            title="Tải lại dữ liệu"
            className="p-2.5 bg-zinc-800 hover:bg-zinc-700 active:scale-95 text-zinc-300 hover:text-white rounded-xl transition-all"
          >
            <svg className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>

          {actions}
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
              onClick={onRefresh}
              className="px-3 py-1 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors"
            >
              Thử lại
            </button>
          </div>
        )}

        {children}
      </div>
      {modals}
    </>
  );
}

/** Nút đỏ "+ Thêm ..." ở góc phải thanh tiêu đề */
export function AddButton({ onClick, label }) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-red-600/30 transition-all duration-200"
    >
      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
      </svg>
      <span>{label}</span>
    </button>
  );
}
