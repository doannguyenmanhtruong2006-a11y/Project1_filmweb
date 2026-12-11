import { User, Shield } from "lucide-react";
import { api } from "../../adminApi";
import { useTrashTable } from "./useTrashTable";
import TrashToolbar from "./TrashToolbar";
import TrashPagination from "./TrashPagination";

/**
 * Tab Thùng rác — Người dùng đã xóa: khôi phục hoặc xóa vĩnh viễn tài khoản (từng tài khoản hoặc hàng loạt).
 */
export default function TrashUsersTab({ data, currentUser, setActiveMenu }) {
  const { setUsersList, trashUsersList, setTrashUsersList, fetchData } = data;

  const table = useTrashTable(trashUsersList, (u, kw) =>
      u.username?.toLowerCase().includes(kw) ||
      u.email?.toLowerCase().includes(kw));
  const {
    searchTerm: trashUserSearchTerm,
    setSearchTerm: setTrashUserSearchTerm,
    currentPage: trashUserCurrentPage,
    setCurrentPage: setTrashUserCurrentPage,
    selected: selectedTrashUsers,
    setSelected: setSelectedTrashUsers,
    totalPages: trashUserTotalPages,
    visible: currentVisibleTrashUsers,
    handleSelectAll: handleSelectAllTrashUsers,
    handleToggleSelect: handleToggleSelectTrashUser,
  } = table;

  // Khôi phục 1 người dùng từ Thùng rác
  const handleRestoreUser = async (id, email) => {
    try {
      const res = await api.put(`/users/${id}/restore`, {});

      const restored = res.data.user;
      setTrashUsersList((prev) => prev.filter((u) => u.id !== id));
      setSelectedTrashUsers((prev) => prev.filter((item) => item !== id));
      if (restored) {
        setUsersList((prev) => [...prev, restored].sort((a, b) => a.id - b.id));
      }
      alert(`♻️ Đã khôi phục thành công tài khoản "${email}"!`);
    } catch (err) {
      alert("Lỗi khi khôi phục người dùng: " + (err.response?.data?.error || err.message));
    }
  };

  // Xóa vĩnh viễn 1 người dùng khỏi Database
  const handleForceDeleteUser = async (id, email) => {
    if (currentUser?.id === id) {
      alert("⚠️ Bạn không thể xóa vĩnh viễn tài khoản của chính mình!");
      return;
    }

    if (
      !window.confirm(
        `⚠️ CẢNH BÁO NGUY HIỂM: Tài khoản "${email}" sẽ bị XÓA VĨNH VIỄN khỏi PostgreSQL và KHÔNG THỂ khôi phục lại!\n\nToàn bộ danh sách phim đã lưu (bookmarks) của người dùng này cũng sẽ bị xóa vĩnh viễn.\n\nBạn có chắc chắn muốn tiếp tục?`
      )
    ) {
      return;
    }

    try {
      await api.delete(`/users/${id}/force`);

      setTrashUsersList((prev) => prev.filter((u) => u.id !== id));
      setSelectedTrashUsers((prev) => prev.filter((item) => item !== id));
      alert(`❌ Đã xóa vĩnh viễn tài khoản "${email}" khỏi cơ sở dữ liệu!`);
    } catch (err) {
      alert("Lỗi khi xóa vĩnh viễn người dùng: " + (err.response?.data?.error || err.message));
    }
  };

  // Khôi phục nhiều người dùng đã chọn
  const handleRestoreSelectedTrashUsers = async () => {
    if (selectedTrashUsers.length === 0) return;
    try {
      await Promise.all(
        selectedTrashUsers.map((id) =>
          api.put(`/users/${id}/restore`, {})
        )
      );
      const count = selectedTrashUsers.length;
      setSelectedTrashUsers([]);
      alert(`♻️ Đã khôi phục thành công ${count} tài khoản người dùng!`);
      fetchData();
    } catch (err) {
      alert("Lỗi khi khôi phục: " + (err.response?.data?.error || err.message));
    }
  };

  // Xóa vĩnh viễn nhiều người dùng đã chọn
  const handleForceDeleteSelectedTrashUsers = async () => {
    if (selectedTrashUsers.length === 0) return;
    if (
      !window.confirm(
        `⚠️ CẢNH BÁO NGUY HIỂM: Bạn có chắc chắn muốn XÓA VĨNH VIỄN ${selectedTrashUsers.length} tài khoản người dùng khỏi Database? Hành động này KHÔNG THỂ hoàn tác!`
      )
    ) {
      return;
    }

    try {
      await Promise.all(
        selectedTrashUsers.map((id) =>
          api.delete(`/users/${id}/force`)
        )
      );
      const count = selectedTrashUsers.length;
      setTrashUsersList((prev) => prev.filter((u) => !selectedTrashUsers.includes(u.id)));
      setSelectedTrashUsers([]);
      alert(`❌ Đã xóa vĩnh viễn ${count} tài khoản khỏi cơ sở dữ liệu!`);
    } catch (err) {
      alert("Lỗi khi xóa vĩnh viễn: " + (err.response?.data?.error || err.message));
    }
  };

  return (
    <>
      {/* Thống kê thùng rác người dùng */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#16161c] border border-amber-500/20 p-5 rounded-2xl relative overflow-hidden">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Tài khoản trong thùng rác
          </span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-2xl font-black text-amber-400">{trashUsersList.length}</span>
            <span className="text-xs text-zinc-400">tài khoản</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">Được lưu trữ an toàn trong Database</p>
        </div>

        <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Kiểm soát bảo mật
          </span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-lg font-bold text-red-400">Khóa truy cập</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">Tài khoản bị xóa không thể đăng nhập</p>
        </div>

        <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Bảo toàn dữ liệu
          </span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="text-lg font-bold text-emerald-400">100% Bookmarks</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">Khôi phục đầy đủ danh sách phim đã lưu</p>
        </div>
      </div>

      {/* Thanh tìm kiếm & Hành động hàng loạt trong Thùng rác Người dùng */}
      <TrashToolbar
        searchTerm={trashUserSearchTerm}
        onSearchChange={(value) => {
          setTrashUserSearchTerm(value);
          setTrashUserCurrentPage(1);
        }}
        placeholder="Tìm tài khoản trong thùng rác..."
        selectedCount={selectedTrashUsers.length}
        onRestoreSelected={handleRestoreSelectedTrashUsers}
        onForceDeleteSelected={handleForceDeleteSelectedTrashUsers}
      />

      {/* Bảng danh sách Người dùng trong thùng rác */}
      <div className="bg-[#16161c] border border-zinc-800/80 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400 uppercase tracking-wider font-semibold bg-zinc-900/60">
                <th className="py-4 px-4 w-12 text-center">
                  <input
                    type="checkbox"
                    checked={
                      currentVisibleTrashUsers.length > 0 &&
                      currentVisibleTrashUsers.every((u) => selectedTrashUsers.includes(u.id))
                    }
                    onChange={handleSelectAllTrashUsers}
                    className="rounded border-zinc-700 bg-zinc-800 text-red-600 focus:ring-0 w-3.5 h-3.5 cursor-pointer"
                  />
                </th>
                <th className="py-4 px-6 w-20 text-center">ID</th>
                <th className="py-4 px-6">Tài khoản</th>
                <th className="py-4 px-6 text-center">Vai trò</th>
                <th className="py-4 px-6 text-center">Bookmarks</th>
                <th className="py-4 px-6">Thời gian xóa</th>
                <th className="py-4 px-6 text-center w-48">Hành động</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {currentVisibleTrashUsers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-zinc-400">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <div className="w-16 h-16 rounded-full bg-zinc-800/80 flex items-center justify-center text-zinc-500">
                        <svg className="w-8 h-8 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                        </svg>
                      </div>
                      <p className="text-sm font-bold text-white">Thùng rác người dùng trống!</p>
                      <p className="text-xs text-zinc-500 max-w-sm">
                        Hiện không có tài khoản nào trong thùng rác. Khi bạn xóa người dùng ở Quản lý Người dùng, tài khoản sẽ được lưu trữ an toàn tại đây.
                      </p>
                      <button
                        onClick={() => setActiveMenu("users")}
                        className="mt-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs transition-colors"
                      >
                        Về Quản lý Người dùng
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                currentVisibleTrashUsers.map((user) => {
                  const isSelected = selectedTrashUsers.includes(user.id);
                  const initials = user.username
                    ? user.username.slice(0, 2).toUpperCase()
                    : user.email.slice(0, 2).toUpperCase();

                  return (
                    <tr
                      key={user.id}
                      className={`hover:bg-zinc-800/30 transition-colors ${
                        isSelected ? "bg-red-500/5" : ""
                      }`}
                    >
                      <td className="py-3.5 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelectTrashUser(user.id)}
                          className="rounded border-zinc-700 bg-zinc-800 text-red-600 focus:ring-0 w-3.5 h-3.5 cursor-pointer"
                        />
                      </td>
                      <td className="py-3.5 px-6 text-center font-mono text-zinc-500">
                        #{user.id}
                      </td>
                      <td className="py-3.5 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 text-zinc-400 flex items-center justify-center font-black text-xs">
                            {initials}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-white text-xs">
                                {user.username || "Chưa đặt tên"}
                              </span>
                              <span className="text-[10px] bg-red-500/10 text-red-400 border border-red-500/20 px-1.5 py-0.5 rounded font-semibold">
                                Đã tạm khóa
                              </span>
                            </div>
                            <p className="text-[11px] text-zinc-400">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-6 text-center">
                        {user.role === "ADMIN" ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-red-500/10 text-red-400 border border-red-500/30">
                            <Shield className="w-3 h-3" />
                            <span>ADMIN</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-zinc-800 text-zinc-400 border border-zinc-700">
                            <User className="w-3 h-3" />
                            <span>USER</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-6 text-center text-zinc-300 font-medium">
                        {user.bookmarks_count || 0} phim
                      </td>
                      <td className="py-3.5 px-6 text-zinc-400 text-[11px]">
                        {user.deleted_at
                          ? new Date(user.deleted_at).toLocaleString("vi-VN")
                          : "Vừa xong"}
                      </td>
                      <td className="py-3.5 px-6 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {/* Nút Khôi phục */}
                          <button
                            onClick={() => handleRestoreUser(user.id, user.email)}
                            title="Khôi phục tài khoản này"
                            className="px-2.5 py-1 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 rounded-lg transition-colors flex items-center gap-1 font-semibold text-[11px] border border-emerald-500/20"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                            <span>Khôi phục</span>
                          </button>

                          {/* Nút Xóa vĩnh viễn */}
                          <button
                            onClick={() => handleForceDeleteUser(user.id, user.email)}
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

        {/* Phân trang thùng rác người dùng */}
        <TrashPagination currentPage={trashUserCurrentPage} totalPages={trashUserTotalPages} setCurrentPage={setTrashUserCurrentPage} />
      </div>
    </>
  );
}
