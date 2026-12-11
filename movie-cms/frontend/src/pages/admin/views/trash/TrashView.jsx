import { useState } from "react";
import { Trash2, Film, Users, Tag } from "lucide-react";
import AdminViewShell from "../../AdminViewShell";
import TrashMoviesTab from "./TrashMoviesTab";
import TrashGenresTab from "./TrashGenresTab";
import TrashUsersTab from "./TrashUsersTab";

/**
 * Màn hình Thùng rác Hệ thống: 3 tab Phim / Thể loại / Người dùng đã xóa mềm.
 */
export default function TrashView({ data, setActiveMenu, currentUser }) {
  const { trashList, trashGenresList, trashUsersList, loading, error, fetchData } = data;
  const [trashTab, setTrashTab] = useState("movies"); // "movies" | "genres" | "users"

  return (
    <AdminViewShell
      title={
        <>
          <span className="text-amber-400 inline-flex items-center gap-2">
            <Trash2 className="w-5 h-5" />
            <span>Thùng rác Hệ thống</span>
          </span>
          <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30">
            {trashList.length} phim • {trashGenresList.length} thể loại • {trashUsersList.length} người dùng đã xóa
          </span>
        </>
      }
      subtitle={"Dữ liệu phim, thể loại và người dùng bị xóa tạm thời được lưu trữ tại đây. Bạn có thể khôi phục lại hoặc xóa vĩnh viễn khỏi Database."}
      actions={
        <button
          onClick={() =>
            setActiveMenu(
              trashTab === "users"
                ? "users"
                : trashTab === "genres"
                ? "genres"
                : "movies"
            )
          }
          className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 active:scale-95 text-white text-xs font-bold px-4 py-2.5 rounded-xl border border-zinc-700 transition-all duration-200"
        >
          <span>
            {trashTab === "users"
              ? "← Về Quản lý Người dùng"
              : trashTab === "genres"
              ? "← Về Quản lý Thể loại"
              : "← Về Quản lý Phim"}
          </span>
        </button>
      }
      loading={loading}
      error={error}
      onRefresh={fetchData}
    >
      <div className="space-y-6">
        {/* Sub-tabs Chuyển đổi giữa Phim, Thể loại & Người dùng đã xóa */}
        <div className="flex items-center gap-3 border-b border-zinc-800 pb-3 flex-wrap">
          <button
            onClick={() => setTrashTab("movies")}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl font-bold text-xs transition-all duration-200 ${
              trashTab === "movies"
                ? "bg-amber-500/15 text-amber-400 border border-amber-500/40 shadow-lg shadow-amber-500/10"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/60 border border-transparent"
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5" />
              <span>Phim đã xóa</span>
            </span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                trashTab === "movies"
                  ? "bg-amber-400 text-zinc-950"
                  : "bg-zinc-800 text-zinc-400"
              }`}
            >
              {trashList.length}
            </span>
          </button>

          <button
            onClick={() => setTrashTab("genres")}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl font-bold text-xs transition-all duration-200 ${
              trashTab === "genres"
                ? "bg-amber-500/15 text-amber-400 border border-amber-500/40 shadow-lg shadow-amber-500/10"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/60 border border-transparent"
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" />
              <span>Thể loại đã xóa</span>
            </span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                trashTab === "genres"
                  ? "bg-amber-400 text-zinc-950"
                  : "bg-zinc-800 text-zinc-400"
              }`}
            >
              {trashGenresList.length}
            </span>
          </button>

          <button
            onClick={() => setTrashTab("users")}
            className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl font-bold text-xs transition-all duration-200 ${
              trashTab === "users"
                ? "bg-amber-500/15 text-amber-400 border border-amber-500/40 shadow-lg shadow-amber-500/10"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/60 border border-transparent"
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              <span>Người dùng đã xóa</span>
            </span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                trashTab === "users"
                  ? "bg-amber-400 text-zinc-950"
                  : "bg-zinc-800 text-zinc-400"
              }`}
            >
              {trashUsersList.length}
            </span>
          </button>
        </div>

        {trashTab === "movies" && <TrashMoviesTab data={data} setActiveMenu={setActiveMenu} />}
        {trashTab === "genres" && <TrashGenresTab data={data} setActiveMenu={setActiveMenu} />}
        {trashTab === "users" && <TrashUsersTab data={data} currentUser={currentUser} setActiveMenu={setActiveMenu} />}
      </div>
    </AdminViewShell>
  );
}
