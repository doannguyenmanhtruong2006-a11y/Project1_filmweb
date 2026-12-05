import { Link } from "react-router-dom";
import { Home, ArrowLeft } from "lucide-react";

/**
 * Trang hiển thị khi người dùng truy cập đường dẫn không tồn tại (404 Not Found)
 */
function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#141414] text-white flex flex-col items-center justify-center px-6 text-center relative overflow-hidden">
      {/* Ánh sáng nền điện ảnh */}
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-red-600/15 rounded-full blur-[120px] pointer-events-none" />

      <div className="relative z-10 max-w-lg">
        <Link
          to="/"
          className="inline-block text-2xl font-extrabold tracking-wider text-red-600 mb-6"
        >
          FILMWEB
        </Link>

        <div className="text-7xl sm:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white via-zinc-300 to-zinc-700 leading-none mb-4">
          404
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-3">
          Ối! Không tìm thấy trang này
        </h1>

        <p className="text-sm sm:text-base text-zinc-400 mb-8 leading-relaxed">
          Đường dẫn bạn truy cập không tồn tại, đã bị thay đổi hoặc bộ phim này đã được gỡ khỏi hệ thống.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-3 rounded-xl transition-all hover:scale-105 shadow-lg shadow-red-600/30 flex items-center gap-2 text-sm"
          >
            <Home className="w-4 h-4" />
            <span>Quay lại Trang chủ</span>
          </Link>
          <button
            type="button"
            onClick={() => window.history.back()}
            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold px-5 py-3 rounded-xl border border-zinc-700 transition-colors text-sm flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại trang trước</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default NotFoundPage;
