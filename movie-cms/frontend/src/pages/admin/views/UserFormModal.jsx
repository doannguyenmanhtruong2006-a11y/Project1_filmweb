import { useState } from "react";
import { User, Shield } from "lucide-react";
import { api } from "../adminApi";

/**
 * Modal Thêm mới / Chỉnh sửa tài khoản người dùng. user = null → thêm mới.
 */
export default function UserFormModal({ user, onClose, onSaved }) {
  const userModalMode = user ? "edit" : "create"; // "create" | "edit"
  const editingUser = user;
  const [userFormData, setUserFormData] = useState(() =>
    user
    ? {
      username: user.username || "",
      email: user.email || "",
      password: "", // Để trống nếu không muốn đổi mật khẩu
      role: user.role || "USER",
    }
    : {
      username: "",
      email: "",
      password: "",
      role: "USER",
    }
  );
  const [userFormLoading, setUserFormLoading] = useState(false);
  const [userModalError, setUserModalError] = useState("");

  // Lưu Người dùng (Thêm mới hoặc Cập nhật)
  const handleSaveUser = async (e) => {
    e.preventDefault();
    setUserModalError("");

    if (!userFormData.email || !userFormData.email.trim()) {
      setUserModalError("Email không được để trống!");
      return;
    }

    if (userModalMode === "create" && (!userFormData.password || userFormData.password.length < 6)) {
      setUserModalError("Mật khẩu phải có ít nhất 6 ký tự!");
      return;
    }

    try {
      setUserFormLoading(true);

      if (userModalMode === "create") {
        const res = await api.post(`/users`, userFormData);
        onSaved(res.data, true);
        onClose();
        alert(`🎉 Thêm tài khoản "${res.data.email}" thành công!`);
      } else {
        const payload = {
          username: userFormData.username,
          email: userFormData.email,
          role: userFormData.role,
        };
        if (userFormData.password && userFormData.password.trim()) {
          payload.password = userFormData.password.trim();
        }
        const res = await api.put(`/users/${editingUser.id}`, payload);
        onSaved(res.data, false);
        onClose();
        alert(`✅ Cập nhật tài khoản "${res.data.email}" thành công!`);
      }
      setUserFormLoading(false);
    } catch (err) {
      setUserFormLoading(false);
      setUserModalError(err.response?.data?.error || "Có lỗi xảy ra khi lưu người dùng!");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#181824] border border-zinc-700/80 rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {userModalMode === "create" ? "Thêm người dùng mới" : "Chỉnh sửa thông tin tài khoản"}
              </h3>
              <p className="text-xs text-zinc-400">
                {userModalMode === "create"
                  ? "Tạo tài khoản mới và thiết lập vai trò đăng nhập"
                  : `Cập nhật tài khoản ID #${editingUser?.id}`}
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

        {/* Thông báo lỗi Modal */}
        {userModalError && (
          <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-2 text-red-400 text-xs">
            <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{userModalError}</span>
          </div>
        )}

        <form onSubmit={handleSaveUser} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              Tên hiển thị / Họ tên
            </label>
            <input
              type="text"
              value={userFormData.username}
              onChange={(e) => setUserFormData({ ...userFormData, username: e.target.value })}
              placeholder="VD: Nguyễn Văn A..."
              className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700/80 rounded-xl text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-red-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              Địa chỉ Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={userFormData.email}
              onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
              placeholder="VD: nguyenvana@gmail.com"
              required
              className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700/80 rounded-xl text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-red-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              {userModalMode === "create" ? "Mật khẩu" : "Mật khẩu mới (Tùy chọn)"}{" "}
              {userModalMode === "create" && <span className="text-red-500">*</span>}
            </label>
            <input
              type="password"
              value={userFormData.password}
              onChange={(e) => setUserFormData({ ...userFormData, password: e.target.value })}
              placeholder={
                userModalMode === "create"
                  ? "Tối thiểu 6 ký tự..."
                  : "Để trống nếu không muốn đổi mật khẩu"
              }
              required={userModalMode === "create"}
              className="w-full px-3.5 py-2.5 bg-zinc-900 border border-zinc-700/80 rounded-xl text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-red-500"
            />
            {userModalMode === "edit" && (
              <p className="text-[11px] text-zinc-500 mt-1">
                Chỉ nhập khi bạn muốn thiết lập lại mật khẩu mới cho tài khoản này.
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              Vai trò & Phân quyền <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setUserFormData({ ...userFormData, role: "USER" })}
                className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                  userFormData.role === "USER"
                    ? "bg-blue-500/15 border-blue-500/50 text-white shadow-lg shadow-blue-500/10"
                    : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"
                }`}
              >
                <User className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-bold text-xs">USER</p>
                  <p className="text-[10px] text-zinc-400 mt-0.5">Thành viên thông thường</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setUserFormData({ ...userFormData, role: "ADMIN" })}
                className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                  userFormData.role === "ADMIN"
                    ? "bg-red-500/15 border-red-500/50 text-white shadow-lg shadow-red-500/10"
                    : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"
                }`}
              >
                <Shield className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-bold text-xs">ADMIN</p>
                  <p className="text-[10px] text-zinc-400 mt-0.5">Toàn quyền quản trị</p>
                </div>
              </button>
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-zinc-800">
            <button
              type="button"
              disabled={userFormLoading}
              onClick={() => onClose()}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              disabled={userFormLoading}
              className="px-5 py-2 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 active:scale-95 text-white shadow-lg shadow-red-600/30 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {userFormLoading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Đang lưu...</span>
                </>
              ) : (
                <span>{userModalMode === "create" ? "Tạo người dùng" : "Lưu thay đổi"}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
