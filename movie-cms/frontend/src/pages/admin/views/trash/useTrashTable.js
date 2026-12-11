
import { useState } from "react";

/**
 * Logic dùng chung cho 1 tab Thùng rác: tìm kiếm, phân trang (10 dòng / trang) và chọn nhiều dòng.
 * @param list     danh sách phần tử trong thùng rác
 * @param matches  (item, keywordLowerCase) => boolean — điều kiện khớp từ khóa tìm kiếm
 */
export function useTrashTable(list, matches, itemsPerPage = 10) {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selected, setSelected] = useState([]);

  const filtered = list.filter((item) => matches(item, searchTerm.toLowerCase()));
  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  const visible = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  // Chọn / bỏ chọn tất cả dòng đang hiển thị
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelected(visible.map((item) => item.id));
    } else {
      setSelected([]);
    }
  };

  const handleToggleSelect = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  return {
    searchTerm, setSearchTerm,
    currentPage, setCurrentPage,
    selected, setSelected,
    filtered, totalPages, visible,
    handleSelectAll, handleToggleSelect,
  };
}
