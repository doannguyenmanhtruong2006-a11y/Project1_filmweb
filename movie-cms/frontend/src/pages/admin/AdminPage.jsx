
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAdminData } from "./useAdminData";
import AdminSidebar from "./AdminSidebar";
import DashboardView from "./views/DashboardView";
import MoviesView from "./views/MoviesView";
import MovieFormModal from "./views/MovieFormModal";
import GenresView from "./views/GenresView";
import UsersView from "./views/UsersView";
import TrashView from "./views/trash/TrashView";

/**
 * Trang Quản trị (Admin CMS)
 *
 * Cấu trúc:
 *  - useAdminData   : dữ liệu dùng chung (phim, thể loại, người dùng, thùng rác, thống kê)
 *  - AdminSidebar   : menu bên trái
 *  - views/*        : mỗi chức năng quản trị là một màn hình riêng, tự quản lý state của mình
 *  - MovieFormModal : modal Thêm / Sửa phim (mở được từ cả Bảng điều khiển và Quản lý Phim)
 */
function AdminPage() {
  const navigate = useNavigate();
  const [activeMenu, setActiveMenu] = useState("movies");
  const data = useAdminData();
  const { fetchData } = data;

  // Thông tin Admin đăng nhập
  const [currentUser] = useState(() => {
    try {
      const saved = localStorage.getItem("user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Modal Thêm / Sửa phim: null = đang đóng, { movie: null } = thêm mới, { movie } = chỉnh sửa
  const [movieModal, setMovieModal] = useState(null);
  const openMovieModal = (movie = null) => setMovieModal({ movie });
  const handleMovieSaved = (saved, isCreate) =>
    data.setMoviesList((prev) =>
      isCreate ? [saved, ...prev] : prev.map((m) => (m.id === saved.id ? saved : m))
    );

  useEffect(() => {
    // Lớp bảo vệ bổ sung trực tiếp trong AdminPage
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (!token || !savedUser) {
      navigate("/login");
      return;
    }

    try {
      const user = JSON.parse(savedUser);
      if (user.role !== "ADMIN") {
        navigate("/");
        return;
      }
    } catch {
      navigate("/login");
      return;
    }

    fetchData();
  }, [navigate, fetchData]);

  const totalTrashCount =
    data.trashList.length + data.trashGenresList.length + data.trashUsersList.length;

  return (
    <div className="flex h-screen bg-[#0f0f12] text-zinc-100 font-sans overflow-hidden antialiased">
      <AdminSidebar
        activeMenu={activeMenu}
        setActiveMenu={setActiveMenu}
        currentUser={currentUser}
        moviesList={data.moviesList}
        genresList={data.genresList}
        usersList={data.usersList}
        totalTrashCount={totalTrashCount}
      />

      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {activeMenu === "dashboard" && (
          <DashboardView data={data} setActiveMenu={setActiveMenu} openMovieModal={openMovieModal} />
        )}
        {activeMenu === "movies" && <MoviesView data={data} openMovieModal={openMovieModal} />}
        {activeMenu === "genres" && <GenresView data={data} />}
        {activeMenu === "users" && <UsersView data={data} currentUser={currentUser} />}
        {activeMenu === "trash" && (
          <TrashView data={data} setActiveMenu={setActiveMenu} currentUser={currentUser} />
        )}
      </main>

      {movieModal && (
        <MovieFormModal
          movie={movieModal.movie}
          genresList={data.genresList}
          onClose={() => setMovieModal(null)}
          onSaved={handleMovieSaved}
        />
      )}
    </div>
  );
}

export default AdminPage;
