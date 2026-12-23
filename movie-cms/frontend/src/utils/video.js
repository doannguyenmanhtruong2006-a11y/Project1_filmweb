/**
 * Lấy YouTube ID (11 ký tự) từ đường dẫn YouTube (watch, youtu.be, embed, shorts, live),
 * trả về null nếu không phải link YouTube
 */
export function getYouTubeId(url) {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|shorts\/|live\/|watch\?v=|watch\?.+&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}
