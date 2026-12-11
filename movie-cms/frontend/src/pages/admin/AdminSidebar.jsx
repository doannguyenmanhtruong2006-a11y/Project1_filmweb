import { Link, useNavigate } from "react-router-dom";

/**
 * Thanh menu bên trái của trang quản trị (logo, menu chức năng, thông tin Admin, đăng xuất)
 */
export default function AdminSidebar({ activeMenu, setActiveMenu, currentUser, moviesList, genresList, usersList, totalTrashCount }) {
  const navigate = useNavigate();

  return (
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
            onClick={() => setActiveMenu("trash")}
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
  );
}
