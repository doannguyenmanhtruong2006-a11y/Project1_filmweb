import { Link } from "react-router-dom";
import { BarChart3, Trash2, Film, Eye, Star, Users, Tv, MessageSquare, Zap, Tag, Server, Flame, Check, Plus } from "lucide-react";
import AdminViewShell, { AddButton } from "../AdminViewShell";

/**
 * Màn hình Bảng điều khiển & Thống kê: thẻ KPI, phân bổ thể loại, trạng thái hệ thống,
 * top phim xem nhiều / điểm cao và các đánh giá mới nhất.
 */
export default function DashboardView({ data, setActiveMenu, openMovieModal }) {
  const { moviesList, usersList, dashboardStats, loading, error, fetchData } = data;
  const handleOpenCreateModal = () => openMovieModal();

  return (
    <AdminViewShell
      title={
        <>
          <span className="inline-flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-red-500" />
            <span>Bảng điều khiển &amp; Thống kê Hệ thống</span>
          </span>
          <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-red-600/20 text-red-400 border border-red-500/30">
            Real-time Database
          </span>
        </>
      }
      subtitle={"Tổng quan các chỉ số KPI, hiệu suất lượt xem, phân bổ thể loại và đánh giá mới nhất từ khán giả"}
      actions={<AddButton onClick={handleOpenCreateModal} label="Thêm phim mới" />}
      loading={loading}
      error={error}
      onRefresh={fetchData}
    >
      <div className="space-y-8 animate-fadeIn">
        {/* 6 Thẻ KPI Thống kê Tổng quan */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {/* 1. Tổng số phim */}
          <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden hover:border-zinc-700 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Tổng số phim
              </span>
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center">
                <Film className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-white mt-2">
              {dashboardStats?.summary?.total_movies ?? moviesList.length}
            </p>
            <span className="text-[11px] text-emerald-400 font-semibold mt-1 inline-flex items-center gap-1">
              <Check className="w-3 h-3" />
              <span>Đang phát hành</span>
            </span>
          </div>

          {/* 2. Tổng lượt xem */}
          <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden hover:border-zinc-700 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Tổng lượt xem
              </span>
              <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center">
                <Eye className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-white mt-2">
              {dashboardStats?.summary?.total_views?.toLocaleString() ?? 0}
            </p>
            <span className="text-[11px] text-purple-400 font-semibold mt-1 inline-block">
              Tích lũy toàn hệ thống
            </span>
          </div>

          {/* 3. Điểm IMDb TB */}
          <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden hover:border-zinc-700 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Điểm IMDb TB
              </span>
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-400 flex items-center justify-center">
                <Star className="w-4 h-4 fill-amber-400" />
              </div>
            </div>
            <p className="text-2xl font-black text-white mt-2">
              {dashboardStats?.summary?.avg_imdb ?? "7.3"}
            </p>
            <span className="text-[11px] text-amber-400 font-semibold mt-1 inline-block">
              Chất lượng tuyển chọn
            </span>
          </div>

          {/* 4. Tổng người dùng */}
          <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden hover:border-zinc-700 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Người dùng
              </span>
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-white mt-2">
              {dashboardStats?.summary?.total_users ?? usersList.length}
            </p>
            <span className="text-[11px] text-emerald-400 font-semibold mt-1 inline-block">
              Tài khoản đã tạo
            </span>
          </div>

          {/* 5. Tổng tập phim */}
          <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden hover:border-zinc-700 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Tập phim video
              </span>
              <div className="w-8 h-8 rounded-lg bg-red-500/10 text-red-400 flex items-center justify-center">
                <Tv className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-white mt-2">
              {dashboardStats?.summary?.total_episodes ?? 240}
            </p>
            <span className="text-[11px] text-red-400 font-semibold mt-1 inline-block">
              Luồng stream MP4 / HLS
            </span>
          </div>

          {/* 6. Bình luận & Đánh giá */}
          <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden hover:border-zinc-700 transition-colors">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Đánh giá khán giả
              </span>
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                <MessageSquare className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-black text-white mt-2">
              {dashboardStats?.summary?.total_reviews ?? 0}
            </p>
            <span className="text-[11px] text-cyan-400 font-semibold mt-1 inline-block">
              Nhận xét cộng đồng
            </span>
          </div>
        </div>

        {/* Lối tắt tác vụ Quản trị (Quick Actions Bar) */}
        <div className="bg-[#16161c] border border-zinc-800/80 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            <span>Tác vụ nhanh:</span>
          </span>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleOpenCreateModal}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all hover:scale-105 active:scale-95 shadow-md shadow-red-600/20 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm phim mới</span>
            </button>
            <button
              onClick={() => setActiveMenu("movies")}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl text-xs font-bold transition-all hover:scale-105 cursor-pointer"
            >
              <Tv className="w-3.5 h-3.5 text-zinc-400" />
              <span>Quản lý tập phim</span>
            </button>
            <button
              onClick={() => setActiveMenu("genres")}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl text-xs font-bold transition-all hover:scale-105 cursor-pointer"
            >
              <Tag className="w-3.5 h-3.5 text-zinc-400" />
              <span>Quản lý thể loại</span>
            </button>
            <button
              onClick={() => setActiveMenu("users")}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-xl text-xs font-bold transition-all hover:scale-105 cursor-pointer"
            >
              <Users className="w-3.5 h-3.5 text-zinc-400" />
              <span>Phân quyền user</span>
            </button>
            <button
              onClick={() => setActiveMenu("trash")}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-xl text-xs font-bold transition-all hover:scale-105 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Thùng rác ({dashboardStats?.summary?.trash_count ?? 0})</span>
            </button>
          </div>
        </div>

        {/* Hàng 2 cột: Phân bổ Thể loại + Tình trạng Hệ thống */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cột 1 & 2: Phân bổ thể loại phim */}
          <div className="lg:col-span-2 bg-[#16161c] border border-zinc-800/80 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Tag className="w-4 h-4 text-red-500" />
                  <span>Phân bổ Thể loại Phim phổ biến</span>
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Thống kê số lượng phim thực tế theo từng danh mục thể loại
                </p>
              </div>
              <button
                onClick={() => setActiveMenu("genres")}
                className="text-xs text-red-400 hover:text-red-300 font-semibold"
              >
                Chi tiết thể loại →
              </button>
            </div>

            <div className="space-y-3.5">
              {(dashboardStats?.genre_distribution || []).map((genre) => {
                const maxCount = Math.max(
                  ...(dashboardStats?.genre_distribution || []).map((g) => g.count),
                  1
                );
                const percent = Math.min(100, Math.round((genre.count / maxCount) * 100));

                return (
                  <div key={genre.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-zinc-300">{genre.name}</span>
                      <span className="text-zinc-400 font-mono font-bold">
                        {genre.count} phim
                      </span>
                    </div>
                    <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-red-600 to-amber-500 rounded-full transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Cột 3: Trạng thái máy chủ & Công nghệ */}
          <div className="bg-[#16161c] border border-zinc-800/80 rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
                <Server className="w-4 h-4 text-emerald-400" />
                <span>Hạ tầng &amp; Trạng thái</span>
              </h3>
              <p className="text-xs text-zinc-400 mb-5">
                Kiểm tra trạng thái kết nối các module hệ thống
              </p>

              <div className="space-y-3">
                <div className="p-3 bg-zinc-900/80 border border-zinc-800 rounded-xl flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="font-semibold text-zinc-200">Backend API</span>
                  </div>
                  <span className="text-emerald-400 font-mono text-[11px] font-bold">
                    Online :5000
                  </span>
                </div>

                <div className="p-3 bg-zinc-900/80 border border-zinc-800 rounded-xl flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="font-semibold text-zinc-200">PostgreSQL DB</span>
                  </div>
                  <span className="text-emerald-400 font-mono text-[11px] font-bold">
                    Connected :5432
                  </span>
                </div>

                <div className="p-3 bg-zinc-900/80 border border-zinc-800 rounded-xl flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                    <span className="font-semibold text-zinc-200">Prisma ORM</span>
                  </div>
                  <span className="text-blue-400 font-mono text-[11px] font-bold">v6.19 Active</span>
                </div>

                <div className="p-3 bg-zinc-900/80 border border-zinc-800 rounded-xl flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    <span className="font-semibold text-zinc-200">Video.js Engine</span>
                  </div>
                  <span className="text-amber-400 font-mono text-[11px] font-bold">v8.24 Ready</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-zinc-800/80 text-[11px] text-zinc-500 flex items-center justify-between">
              <span>Phiên bản FILMWEB: v1.3.0</span>
              <span className="text-zinc-400">IT3150 HUST</span>
            </div>
          </div>
        </div>

        {/* 2 Bảng Top 5 Phim: Lượt xem cao nhất & Điểm IMDb cao nhất */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Bảng A: Top 5 xem nhiều nhất */}
          <div className="bg-[#16161c] border border-zinc-800/80 rounded-2xl p-6">
            <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
              <Flame className="w-4 h-4 text-red-500" />
              <span>Top 5 Phim có lượt xem cao nhất</span>
            </h3>
            <p className="text-xs text-zinc-400 mb-4">
              Xếp hạng theo tổng số lượt xem thực tế từ người dùng
            </p>

            <div className="space-y-3">
              {(dashboardStats?.top_viewed_movies || []).map((m, idx) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between p-3 bg-zinc-900/60 hover:bg-zinc-800/60 border border-zinc-800 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center font-black text-xs ${
                        idx === 0
                          ? "bg-amber-500 text-black shadow-md shadow-amber-500/30"
                          : idx === 1
                          ? "bg-zinc-300 text-black"
                          : idx === 2
                          ? "bg-amber-700 text-white"
                          : "bg-zinc-800 text-zinc-400"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <img
                      src={m.thumbnail_url || "https://via.placeholder.com/60x90"}
                      alt={m.title}
                      className="w-10 h-14 rounded object-cover bg-zinc-800"
                    />
                    <div>
                      <Link
                        to={`/movie/${m.id}`}
                        target="_blank"
                        className="font-bold text-xs text-white hover:text-red-400 line-clamp-1 transition-colors"
                      >
                        {m.title}
                      </Link>
                      <span className="text-[11px] text-zinc-400 mt-0.5 block">
                        Năm {m.release_year || "—"} • IMDb ★ {m.imdb_score || "—"}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-extrabold text-purple-400 font-mono inline-flex items-center justify-end gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      <span>{m.view_count || 0}</span>
                    </span>
                    <span className="text-[10px] text-zinc-500 block">lượt xem</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bảng B: Top 5 IMDb cao nhất */}
          <div className="bg-[#16161c] border border-zinc-800/80 rounded-2xl p-6">
            <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span>Top 5 Phim có điểm IMDb cao nhất</span>
            </h3>
            <p className="text-xs text-zinc-400 mb-4">
              Những bộ phim được giới phê bình và khán giả đánh giá cao nhất
            </p>

            <div className="space-y-3">
              {(dashboardStats?.top_rated_movies || []).map((m, idx) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between p-3 bg-zinc-900/60 hover:bg-zinc-800/60 border border-zinc-800 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center font-black text-xs ${
                        idx === 0
                          ? "bg-amber-500 text-black shadow-md shadow-amber-500/30"
                          : idx === 1
                          ? "bg-zinc-300 text-black"
                          : idx === 2
                          ? "bg-amber-700 text-white"
                          : "bg-zinc-800 text-zinc-400"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <img
                      src={m.thumbnail_url || "https://via.placeholder.com/60x90"}
                      alt={m.title}
                      className="w-10 h-14 rounded object-cover bg-zinc-800"
                    />
                    <div>
                      <Link
                        to={`/movie/${m.id}`}
                        target="_blank"
                        className="font-bold text-xs text-white hover:text-red-400 line-clamp-1 transition-colors"
                      >
                        {m.title}
                      </Link>
                      <span className="text-[11px] text-zinc-400 mt-0.5 block">
                        ĐD: {m.director || "Chưa rõ"} • {m.release_year || "—"}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-extrabold text-amber-400 font-mono">
                      ★ {m.imdb_score}
                    </span>
                    <span className="text-[10px] text-zinc-500 block">IMDb</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Khối Đánh giá & Bình luận mới nhất từ cộng đồng */}
        <div className="bg-[#16161c] border border-zinc-800/80 rounded-2xl p-6">
          <h3 className="text-base font-bold text-white mb-1 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-cyan-400" />
            <span>Đánh giá &amp; Bình luận mới nhất từ khán giả</span>
          </h3>
          <p className="text-xs text-zinc-400 mb-4">
            Cập nhật các nhận xét mới nhất từ thành viên trên toàn hệ thống
          </p>

          {(dashboardStats?.recent_reviews || []).length === 0 ? (
            <div className="py-8 text-center text-zinc-500 text-xs">
              Chưa có đánh giá nào từ khán giả.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {dashboardStats.recent_reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-zinc-900/60 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-xs text-white truncate max-w-[150px]">
                        {rev.user?.username || rev.user?.email || "Khách"}
                      </span>
                      <span className="text-amber-400 text-xs font-bold">
                        {"★".repeat(rev.rating)}
                      </span>
                    </div>
                    <p className="text-zinc-300 text-xs line-clamp-2 italic">
                      "{rev.comment || "Không có bình luận"}"
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-zinc-800/60 flex items-center justify-between text-[11px] text-zinc-500">
                    <span className="text-zinc-400 font-medium truncate max-w-[140px] inline-flex items-center gap-1.5">
                      <Film className="w-3 h-3 text-zinc-500 flex-shrink-0" />
                      <span className="truncate">{rev.movie?.title || "Phim"}</span>
                    </span>
                    <span>{new Date(rev.created_at).toLocaleDateString("vi-VN")}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminViewShell>
  );
}
