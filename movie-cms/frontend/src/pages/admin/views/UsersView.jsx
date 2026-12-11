import { useState } from "react";
import { User, Shield, Bookmark } from "lucide-react";
import AdminViewShell, { AddButton } from "../AdminViewShell";
import { api } from "../adminApi";
import UserFormModal from "./UserFormModal";

/**
 * Màn hình Quản lý Người dùng & Phân quyền: thống kê, tìm kiếm / lọc vai trò, bảng tài khoản,
 * đổi quyền ADMIN ⇄ USER, thêm / sửa / chuyển vào thùng rác.
 */
export default function UsersView({ data, currentUser }) {
  const { usersList, setUsersList, setTrashUsersList, loading, error, fetchData } = data;
  const [userSearchTerm, setUserSearchTerm] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("all"); // "all" | "ADMIN" | "USER"
  const [userCurrentPage, setUserCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modal Thêm / Sửa người dùng (null = đang đóng)
  const [userModal, setUserModal] = useState(null);
  const handleOpenCreateUserModal = () => setUserModal({ user: null });
  const handleOpenEditUserModal = (user) => setUserModal({ user });
  const handleUserSaved = (saved, isCreate) =>
    setUsersList((prev) =>
      isCreate ? [...prev, saved] : prev.map((u) => (u.id === saved.id ? saved : u))
    );

  // Đổi vai trò nhanh (Toggle ADMIN <-> USER)
  const handleToggleUserRole = async (user) => {
    const newRole = user.role === "ADMIN" ? "USER" : "ADMIN";
    if (currentUser?.id === user.id && newRole === "USER") {
      alert("⚠️ Bạn không thể tự hạ quyền Admin của chính mình khi đang đăng nhập!");
      return;
    }

    if (!window.confirm(`Bạn có chắc chắn muốn đổi quyền của "${user.email}" thành ${newRole}?`)) {
      return;
    }

    try {
      const res = await api.put(`/users/${user.id}/role`, { role: newRole });
      setUsersList((prev) => prev.map((u) => (u.id === user.id ? res.data.user : u)));
      alert(`👑 ${res.data.message}`);
    } catch (err) {
      alert("Lỗi khi đổi quyền: " + (err.response?.data?.error || err.message));
    }
  };

  // Xóa mềm người dùng (Đưa vào Thùng rác)
  const handleDeleteUser = async (user) => {
    if (currentUser?.id === user.id) {
      alert("⚠️ Bạn không thể tự xóa tài khoản của chính mình khi đang đăng nhập!");
      return;
    }

    if (
      !window.confirm(
        `Bạn có chắc muốn chuyển tài khoản "${user.email}" vào Thùng rác?\n\nTài khoản này sẽ bị khóa và không thể đăng nhập vào hệ thống!`
      )
    ) {
      return;
    }

    try {
      await api.delete(`/users/${user.id}`);

      setUsersList((prev) => prev.filter((u) => u.id !== user.id));
      setTrashUsersList((prev) => [
        { ...user, is_deleted: true, deleted_at: new Date().toISOString() },
        ...prev,
      ]);
      alert(`🗑️ Đã chuyển tài khoản "${user.email}" vào Thùng rác!`);
    } catch (err) {
      alert("Lỗi khi xóa người dùng: " + (err.response?.data?.error || err.message));
    }
  };

  // Lọc và phân trang cho Người dùng (Users Management)
  const filteredUsers = usersList.filter((u) => {
    const matchSearch =
      u.username?.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(userSearchTerm.toLowerCase());
    const matchRole = userRoleFilter === "all" || u.role === userRoleFilter;
    return matchSearch && matchRole;
  });

  const userTotalPages = Math.ceil(filteredUsers.length / itemsPerPage) || 1;
  const currentVisibleUsers = filteredUsers.slice(
    (userCurrentPage - 1) * itemsPerPage,
    userCurrentPage * itemsPerPage
  );

  const adminUsersCount = usersList.filter((u) => u.role === "ADMIN").length;
  const standardUsersCount = usersList.filter((u) => u.role === "USER").length;

  return (
    <AdminViewShell
      title={
        <>
          <span>Quản lý Người dùng & Phân quyền</span>
          <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-zinc-800 text-zinc-400 border border-zinc-700">
            {usersList.length} tài khoản đang hoạt động
          </span>
        </>
      }
      subtitle={"Quản lý danh sách tài khoản thành viên, phân quyền ADMIN / USER và kiểm soát truy cập"}
      actions={<AddButton onClick={handleOpenCreateUserModal} label="+ Thêm người dùng mới" />}
      loading={loading}
      error={error}
      onRefresh={fetchData}
      modals={
        userModal && (
          <UserFormModal
            user={userModal.user}
            onClose={() => setUserModal(null)}
            onSaved={handleUserSaved}
          />
        )
      }
    >
      <div className="space-y-6">
        {/* Thống kê Người dùng */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden group hover:border-zinc-700 transition-colors">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Tổng số người dùng
            </span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-black text-white">{usersList.length}</span>
              <span className="text-xs text-zinc-400">tài khoản</span>
            </div>
            <p className="text-[11px] text-zinc-500 mt-1">Đang hoạt động trên hệ thống</p>
          </div>

          <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden group hover:border-zinc-700 transition-colors">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Quản trị viên (ADMIN)
            </span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-black text-red-500">{adminUsersCount}</span>
              <span className="text-xs text-zinc-400">tài khoản</span>
            </div>
            <p className="text-[11px] text-zinc-500 mt-1">Có toàn quyền quản trị CMS & Database</p>
          </div>

          <div className="bg-[#16161c] border border-zinc-800/80 p-5 rounded-2xl relative overflow-hidden group hover:border-zinc-700 transition-colors">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Thành viên (USER)
            </span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-2xl font-black text-blue-400">{standardUsersCount}</span>
              <span className="text-xs text-zinc-400">thành viên</span>
            </div>
            <p className="text-[11px] text-zinc-500 mt-1">Người xem phim & lưu danh sách yêu thích</p>
          </div>
        </div>

        {/* Thanh tìm kiếm, Bộ lọc vai trò & Nút thêm tài khoản */}
        <div className="bg-[#16161c] border border-zinc-800/80 p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 w-full sm:w-auto flex-1 max-w-lg">
            <div className="relative flex-1">
              <svg className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={userSearchTerm}
                onChange={(e) => {
                  setUserSearchTerm(e.target.value);
                  setUserCurrentPage(1);
                }}
                placeholder="Tìm theo tên hiển thị hoặc email..."
                className="w-full pl-10 pr-4 py-2 bg-zinc-900 border border-zinc-800 focus:border-red-500 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none transition-colors"
              />
            </div>

            {/* Lọc theo Vai trò */}
            <select
              value={userRoleFilter}
              onChange={(e) => {
                setUserRoleFilter(e.target.value);
                setUserCurrentPage(1);
              }}
              className="py-2 px-3 bg-zinc-900 border border-zinc-800 focus:border-red-500 rounded-xl text-xs text-white focus:outline-none transition-colors cursor-pointer"
            >
              <option value="all">Tất cả vai trò</option>
              <option value="ADMIN">Chỉ Admin (Quản trị)</option>
              <option value="USER">Chỉ User (Thành viên)</option>
            </select>
          </div>

          <button
            onClick={handleOpenCreateUserModal}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-red-600/30 transition-all duration-200"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            <span>+ Thêm người dùng mới</span>
          </button>
        </div>

        {/* Bảng danh sách Người dùng */}
        <div className="bg-[#16161c] border border-zinc-800/80 rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-400 uppercase tracking-wider font-semibold bg-zinc-900/60">
                  <th className="py-4 px-6 w-20 text-center">ID</th>
                  <th className="py-4 px-6">Người dùng</th>
                  <th className="py-4 px-6 text-center">Vai trò</th>
                  <th className="py-4 px-6 text-center">Phim đã lưu</th>
                  <th className="py-4 px-6">Ngày tham gia</th>
                  <th className="py-4 px-6 text-center">Trạng thái</th>
                  <th className="py-4 px-6 text-center w-40">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {currentVisibleUsers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-zinc-400">
                      Không tìm thấy người dùng nào phù hợp với bộ lọc hiện tại.
                    </td>
                  </tr>
                ) : (
                  currentVisibleUsers.map((user) => {
                    const isSelf = currentUser?.id === user.id;
                    const initials = user.username
                      ? user.username.slice(0, 2).toUpperCase()
                      : user.email.slice(0, 2).toUpperCase();

                    return (
                      <tr key={user.id} className={`hover:bg-zinc-800/30 transition-colors ${isSelf ? "bg-red-600/5" : ""}`}>
                        <td className="py-4 px-6 text-center font-mono text-zinc-500">
                          #{user.id}
                        </td>
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-3">
                            <div className={`w-9 h-9 rounded-full flex items-center justify-center font-extrabold text-xs shadow-md ${
                              user.role === "ADMIN"
                                ? "bg-gradient-to-tr from-red-600 to-amber-500 text-white"
                                : "bg-zinc-800 border border-zinc-700 text-zinc-300"
                            }`}>
                              {initials}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-white text-sm">
                                  {user.username || "Chưa đặt tên"}
                                </span>
                                {isSelf && (
                                  <span className="text-[10px] font-extrabold bg-red-500/10 text-red-400 border border-red-500/30 px-1.5 py-0.5 rounded">
                                    Bạn
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-zinc-400">{user.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-center">
                          {user.role === "ADMIN" ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold bg-gradient-to-r from-red-500/10 to-amber-500/10 text-red-400 border border-red-500/30">
                              <Shield className="w-3 h-3" />
                              <span>ADMIN</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/30">
                              <User className="w-3 h-3" />
                              <span>USER</span>
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span className="font-semibold text-zinc-300 bg-zinc-900 border border-zinc-800 px-2.5 py-1 rounded-lg inline-flex items-center gap-1.5">
                            <Bookmark className="w-3 h-3 text-red-500" />
                            <span>{user.bookmarks_count || 0} phim</span>
                          </span>
                        </td>
                        <td className="py-4 px-6 text-zinc-400 text-xs">
                          {user.created_at
                            ? new Date(user.created_at).toLocaleDateString("vi-VN")
                            : "Ban đầu"}
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                            Hoạt động
                          </span>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {/* Nút Đổi quyền nhanh */}
                            <button
                              onClick={() => handleToggleUserRole(user)}
                              disabled={isSelf}
                              title={isSelf ? "Không thể tự hạ quyền của chính mình" : `Chuyển sang ${user.role === "ADMIN" ? "USER" : "ADMIN"}`}
                              className={`p-1.5 rounded-lg transition-colors border ${
                                isSelf
                                  ? "opacity-30 cursor-not-allowed border-zinc-800 text-zinc-600"
                                  : "text-amber-400 hover:text-amber-300 hover:bg-amber-500/10 border-amber-500/20"
                              }`}
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                              </svg>
                            </button>

                            {/* Nút Sửa thông tin */}
                            <button
                              onClick={() => handleOpenEditUserModal(user)}
                              title="Chỉnh sửa thông tin tài khoản"
                              className="p-1.5 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 rounded-lg transition-colors border border-blue-500/20"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>

                            {/* Nút Xóa (Mềm) */}
                            <button
                              onClick={() => handleDeleteUser(user)}
                              disabled={isSelf}
                              title={isSelf ? "Không thể tự xóa tài khoản đang đăng nhập" : "Chuyển vào thùng rác"}
                              className={`p-1.5 rounded-lg transition-colors border ${
                                isSelf
                                  ? "opacity-30 cursor-not-allowed border-zinc-800 text-zinc-600"
                                  : "text-red-400 hover:text-red-300 hover:bg-red-500/10 border-red-500/20"
                              }`}
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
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

          {/* Phân trang Người dùng */}
          {userTotalPages > 1 && (
            <div className="p-4 border-t border-zinc-800/80 bg-[#16161c] flex items-center justify-between text-xs text-zinc-400">
              <span>Trang {userCurrentPage} / {userTotalPages}</span>
              <div className="flex items-center gap-1.5">
                <button
                  disabled={userCurrentPage === 1}
                  onClick={() => setUserCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 disabled:opacity-40"
                >
                  ◀ Trước
                </button>
                <button
                  disabled={userCurrentPage === userTotalPages}
                  onClick={() => setUserCurrentPage((p) => Math.min(userTotalPages, p + 1))}
                  className="px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 disabled:opacity-40"
                >
                  Sau ▶
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminViewShell>
  );
}
