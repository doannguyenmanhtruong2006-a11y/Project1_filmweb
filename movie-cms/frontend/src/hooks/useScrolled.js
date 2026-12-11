import { useEffect, useState } from "react";

/**
 * Trả về true khi trang đã cuộn xuống quá `threshold` px.
 * Dùng để đổi thanh menu từ trong suốt sang nền đặc (kiểu Netflix),
 * tránh logo / nút bấm của menu đè lên nội dung khi cuộn.
 */
export function useScrolled(threshold = 50) {
  const [scrolled, setScrolled] = useState(() => window.scrollY > threshold);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);

  return scrolled;
}
