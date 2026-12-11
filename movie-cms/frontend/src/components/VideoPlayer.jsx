import { useEffect, useLayoutEffect, useRef, useState } from "react";
import videojs from "video.js";
import "video.js/dist/video-js.css";
import {
  Play,
  RotateCcw,
  RotateCw,
  Settings,
  SkipForward,
  Maximize2,
  Minimize2,
  Clock,
  AlertTriangle,
  Check,
} from "lucide-react";

import { getYouTubeId } from "../utils/video";

const QUALITY_OPTIONS = [
  { label: "1080p", desc: "Full HD (1920x1080)" },
  { label: "720p", desc: "HD (1280x720)" },
  { label: "480p", desc: "SD (854x480)" },
  { label: "Auto", desc: "Tự động theo mạng" },
];

/**
 * Modern VideoPlayer Component built on video.js & YouTube Embed
 * Supports YouTube official links, MP4, WebM, HLS (.m3u8), and local backend video streams.
 * Features Cinema Mode, 10s skip controls, playback speed selector, and dark cinema theme.
 */
export function VideoPlayer({
  src,
  poster,
  title,
  movieId,
  episodeId,
  episodeNumber,
  initialTime = 0,
  hasNextEpisode = false,
  onNextEpisode,
  isCinemaMode = false,
  onToggleCinemaMode,
  onViewCount,
  onProgressUpdate,
}) {
  const videoRef = useRef(null);
  const playerRef = useRef(null);
  const viewRecordedRef = useRef(false);
  const lastSaveTimeRef = useRef(0);
  const [loadError, setLoadError] = useState(null);
  const [resumePrompt, setResumePrompt] = useState(null);

  // Quản lý chất lượng Video (Quality Selector: 1080p, 720p, 480p, Auto)
  const [selectedQuality, setSelectedQuality] = useState("1080p");
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [qualityToast, setQualityToast] = useState(null);
  const qualityMenuRef = useRef(null);

  // Đóng menu khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (qualityMenuRef.current && !qualityMenuRef.current.contains(e.target)) {
        setShowQualityMenu(false);
      }
    };
    if (showQualityMenu) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [showQualityMenu]);

  // Xử lý chuyển đổi chất lượng
  const handleSelectQuality = (opt) => {
    setSelectedQuality(opt.label);
    setShowQualityMenu(false);

    // Hỗ trợ chuyển bitrate thích ứng cho HLS Stream nếu có
    const player = playerRef.current;
    if (player && !player.isDisposed()) {
      try {
        const qualityLevels = player.qualityLevels ? player.qualityLevels() : null;
        if (qualityLevels && qualityLevels.length > 0) {
          for (let i = 0; i < qualityLevels.length; i++) {
            const level = qualityLevels[i];
            if (opt.label === "Auto") {
              level.enabled = true;
            } else if (opt.label === "1080p") {
              level.enabled = level.height >= 1080;
            } else if (opt.label === "720p") {
              level.enabled = level.height <= 720 && level.height >= 700;
            } else if (opt.label === "480p") {
              level.enabled = level.height <= 480;
            }
          }
        }
      } catch (err) {
        console.warn("Quality level switch:", err);
      }
    }

    setQualityToast(`Chất lượng: ${opt.label} • ${opt.desc}`);
    setTimeout(() => setQualityToast(null), 3000);
  };

  const youtubeId = getYouTubeId(src);

  // Helper function to detect MIME type from URL
  const getVideoType = (url) => {
    if (!url) return "video/mp4";
    if (url.includes(".m3u8")) return "application/x-mpegURL";
    if (url.includes(".webm")) return "video/webm";
    if (url.includes(".ogg")) return "video/ogg";
    return "video/mp4";
  };

  // Helper to save watch progress to localStorage
  const saveProgress = (currentTime, duration) => {
    if (!movieId || !currentTime || currentTime < 3) return;
    try {
      const historyKey = "filmweb_watch_history";
      const raw = localStorage.getItem(historyKey);
      let list = raw ? JSON.parse(raw) : [];

      // Remove existing item for this movie if any
      list = list.filter((item) => item.movieId !== movieId);

      const percent = duration > 0 ? Math.min(100, Math.round((currentTime / duration) * 100)) : 0;

      list.unshift({
        movieId,
        title,
        poster,
        episodeId,
        episodeNumber: episodeNumber || 1,
        currentTime: Math.floor(currentTime),
        duration: Math.floor(duration || 0),
        percent,
        updatedAt: new Date().toISOString(),
      });

      // Keep max 20 recent items
      if (list.length > 20) list = list.slice(0, 20);
      localStorage.setItem(historyKey, JSON.stringify(list));

      if (onProgressUpdate) {
        onProgressUpdate({ currentTime, duration, percent });
      }
    } catch (e) {
      console.warn("Lỗi lưu tiến trình xem:", e);
    }
  };

  // Luôn giữ giá trị MỚI NHẤT của props/hàm để các sự kiện của Video.js dùng tới.
  // Player chỉ được tạo 1 lần, nên nếu đọc trực tiếp props trong các handler
  // ("ended", "timeupdate"...) sẽ bị dùng giá trị cũ từ lúc tạo player
  // (ví dụ: hasNextEpisode/onNextEpisode của tập trước).
  const latest = useRef({});
  useLayoutEffect(() => {
    latest.current = { src, poster, onViewCount, hasNextEpisode, onNextEpisode, initialTime, saveProgress };
  });

  // Auto trigger view count for YouTube video
  useEffect(() => {
    if (youtubeId && !viewRecordedRef.current) {
      const timer = setTimeout(() => {
        if (!viewRecordedRef.current && latest.current.onViewCount) {
          viewRecordedRef.current = true;
          latest.current.onViewCount();
        }
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [youtubeId, src]);

  // Reset viewRecorded when episodeId changes
  useEffect(() => {
    viewRecordedRef.current = false;
  }, [episodeId]);

  // Initialize Video.js Player on mount if NOT a YouTube stream
  useEffect(() => {
    if (youtubeId || !videoRef.current) return;

    // Create a video-js element inside the wrapper
    const videoElement = document.createElement("video-js");
    videoElement.classList.add(
      "vjs-default-skin",
      "vjs-big-play-centered",
      "vjs-theme-filmweb"
    );
    videoRef.current.appendChild(videoElement);

    // Lấy src/poster lúc tạo player (các lần đổi sau do effect bên dưới xử lý)
    const { src: initialSrc, poster: initialPoster } = latest.current;
    const initialType = getVideoType(initialSrc);

    const playerOptions = {
      autoplay: false,
      controls: true,
      responsive: true,
      fluid: true,
      preload: "auto",
      poster: initialPoster || "",
      playbackRates: [0.5, 0.75, 1, 1.25, 1.5, 2],
      sources: initialSrc
        ? [
            {
              src: initialSrc,
              type: initialType,
            },
          ]
        : [],
      controlBar: {
        playToggle: true,
        volumePanel: { inline: false },
        currentTimeDisplay: true,
        timeDivider: true,
        durationDisplay: true,
        progressControl: true,
        fullscreenToggle: true,
      },
    };

    let player = null;
    try {
      player = playerRef.current = videojs(videoElement, playerOptions, () => {
        setLoadError(null);
        const initialTime = latest.current.initialTime;
        if (initialTime && initialTime > 5) {
          player.currentTime(initialTime);
          const mins = Math.floor(initialTime / 60);
          const secs = Math.floor(initialTime % 60);
          setResumePrompt(`Đã tiếp tục xem từ ${mins}:${secs < 10 ? "0" : ""}${secs}`);
          setTimeout(() => setResumePrompt(null), 4000);
        }
      });

      // Xóa thông báo lỗi cũ mỗi khi bắt đầu tải một nguồn video mới
      player.on("loadstart", () => setLoadError(null));

      player.on("pause", () => {
        latest.current.saveProgress(player.currentTime(), player.duration());
      });

      player.on("timeupdate", () => {
        const curTime = player.currentTime() || 0;
        const dur = player.duration() || 0;

        if (!viewRecordedRef.current && curTime >= 5) {
          viewRecordedRef.current = true;
          latest.current.onViewCount?.();
        }

        if (Math.abs(curTime - lastSaveTimeRef.current) >= 5) {
          lastSaveTimeRef.current = curTime;
          latest.current.saveProgress(curTime, dur);
        }
      });

      player.on("ended", () => {
        const { hasNextEpisode: hasNext, onNextEpisode: goNext } = latest.current;
        if (hasNext && goNext) {
          goNext();
        }
      });

      player.on("error", () => {
        const err = player.error();
        console.error("Video.js Error:", err);
        setLoadError(
          "Không thể phát luồng video này. Vui lòng kiểm tra lại đường dẫn video hoặc đổi tập khác."
        );
      });
    } catch (e) {
      console.error("Lỗi khởi tạo Video.js:", e);
      // Lỗi đến từ thư viện bên ngoài (Video.js) ngay lúc khởi tạo, chỉ cần hiện ra 1 lần
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoadError("Lỗi khởi tạo trình phát video: " + e.message);
    }

    return () => {
      if (player && !player.isDisposed()) {
        try {
          latest.current.saveProgress(player.currentTime(), player.duration());
          player.dispose();
          playerRef.current = null;
        } catch (e) {
          console.warn("Lỗi dispose video player:", e);
        }
      }
    };
  }, [youtubeId]);

  // React to dynamic changes in src or poster for Video.js
  useEffect(() => {
    if (youtubeId) return;
    const player = playerRef.current;
    if (player && !player.isDisposed() && src) {
      lastSaveTimeRef.current = 0;
      const type = getVideoType(src);
      player.pause();
      player.src({ src, type });
      if (poster) {
        player.poster(poster);
      }
      player.load();

      const initialTime = latest.current.initialTime;
      if (initialTime && initialTime > 5) {
        player.one("loadedmetadata", () => {
          player.currentTime(initialTime);
          const mins = Math.floor(initialTime / 60);
          const secs = Math.floor(initialTime % 60);
          setResumePrompt(`Đã tiếp tục xem từ ${mins}:${secs < 10 ? "0" : ""}${secs}`);
          setTimeout(() => setResumePrompt(null), 4000);
        });
      }
    }
  }, [src, poster, episodeId, youtubeId]);

  // Fast forward / Rewind 10 seconds
  const handleSeek = (seconds) => {
    const player = playerRef.current;
    if (player && !player.isDisposed()) {
      const current = player.currentTime() || 0;
      player.currentTime(Math.max(0, current + seconds));
    }
  };

  // Keyboard shortcuts (Space = play/pause, Left/Right = skip 10s, F = fullscreen)
  useEffect(() => {
    if (youtubeId) return;
    const handleKeyDown = (e) => {
      if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
      if (e.code === "Space") {
        e.preventDefault();
        const player = playerRef.current;
        if (player && !player.isDisposed()) {
          if (player.paused()) player.play().catch(() => {});
          else player.pause();
        }
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        handleSeek(-10);
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        handleSeek(10);
      } else if (e.code === "KeyF") {
        e.preventDefault();
        const player = playerRef.current;
        if (player && !player.isDisposed()) {
          if (player.isFullscreen()) player.exitFullscreen();
          else player.requestFullscreen();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [youtubeId]);

  // RENDER YOUTUBE EMBED PLAYER
  if (youtubeId) {
    return (
      <div className="relative group bg-black rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/10 select-none aspect-video flex flex-col justify-center">
        {/* Top Header Overlay inside Player */}
        <div className="absolute top-0 left-0 right-0 z-20 p-4 bg-gradient-to-b from-black/85 via-black/50 to-transparent flex items-center justify-between pointer-events-auto">
          <div className="flex items-center gap-3">
            <span className="bg-red-600 text-white text-xs font-bold px-2.5 py-1 rounded shadow-md tracking-wider flex items-center gap-1.5">
              <Play className="w-3 h-3 fill-current" />
              <span>YOUTUBE STREAM</span>
            </span>
            <span className="text-sm font-semibold text-gray-200 drop-shadow">
              {title} {episodeNumber ? `• Tập ${episodeNumber}` : ""}
            </span>
          </div>

          {/* Quick Toolbar */}
          <div className="flex items-center gap-2">
            {hasNextEpisode && onNextEpisode && (
              <button
                onClick={onNextEpisode}
                title="Chuyển sang tập tiếp theo"
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-red-600/30 transition-all hover:scale-105"
              >
                <span>Tập kế</span>
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            )}

            {onToggleCinemaMode && (
              <button
                onClick={onToggleCinemaMode}
                title={isCinemaMode ? "Thu nhỏ chế độ rạp" : "Mở rộng chế độ rạp chiếu phim"}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition-all hover:scale-105 ${
                  isCinemaMode
                    ? "bg-amber-500 text-black border-amber-400 shadow-lg shadow-amber-500/20"
                    : "bg-black/60 hover:bg-black/80 text-white/90 border-white/10"
                }`}
              >
                {isCinemaMode ? (
                  <Minimize2 className="w-3.5 h-3.5" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" />
                )}
                <span>{isCinemaMode ? "Thu nhỏ" : "Chế độ Rạp"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Embedded Iframe */}
        <iframe
          className="w-full h-full pt-10 pb-0"
          src={`https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1`}
          title={`${title || "Phim"} - Tập ${episodeNumber || 1}`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    );
  }

  // RENDER VIDEO.JS PLAYER (Local / MP4 / HLS streams)
  return (
    <div className="relative group bg-black rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/10 select-none aspect-video flex flex-col justify-center">
      {/* Top Header Overlay inside Player */}
      <div className="absolute top-0 left-0 right-0 z-20 p-4 bg-gradient-to-b from-black/80 via-black/40 to-transparent flex items-center justify-between opacity-90 transition-opacity hover:opacity-100 pointer-events-auto">
        <div className="flex items-center gap-3">
          <span className="bg-red-600 text-white text-xs font-bold px-2.5 py-1 rounded shadow-md tracking-wider flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            <span>
              {src && src.includes(".m3u8")
                ? `HLS • ${selectedQuality}`
                : src && src.includes("/videos/")
                ? `LOCAL • ${selectedQuality}`
                : selectedQuality}
            </span>
          </span>
          <span className="text-sm font-semibold text-gray-200 drop-shadow">
            {title} {episodeNumber ? `• Tập ${episodeNumber}` : ""}
          </span>
        </div>

        {/* Quick Toolbar */}
        <div className="flex items-center gap-2">
          {/* Tua lại 10s */}
          <button
            onClick={() => handleSeek(-10)}
            title="Lùi lại 10 giây (Phím ←)"
            className="bg-black/60 hover:bg-black/80 text-white/90 hover:text-white px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 border border-white/10 transition-all hover:scale-105"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>10s</span>
          </button>

          {/* Tua đi 10s */}
          <button
            onClick={() => handleSeek(10)}
            title="Tua tới 10 giây (Phím →)"
            className="bg-black/60 hover:bg-black/80 text-white/90 hover:text-white px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 border border-white/10 transition-all hover:scale-105"
          >
            <span>10s</span>
            <RotateCw className="w-3.5 h-3.5" />
          </button>

          {/* Menu chọn chất lượng Video (Quality Selector) */}
          <div className="relative" ref={qualityMenuRef}>
            <button
              type="button"
              onClick={() => setShowQualityMenu((prev) => !prev)}
              title="Cài đặt chất lượng video"
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition-all hover:scale-105 ${
                showQualityMenu
                  ? "bg-red-600 text-white border-red-500 shadow-lg shadow-red-600/30"
                  : "bg-black/60 hover:bg-black/80 text-white/90 border-white/10"
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              <span>{selectedQuality}</span>
            </button>

            {showQualityMenu && (
              <div
                className="absolute right-0 top-full mt-2 w-48 bg-zinc-900/95 backdrop-blur-md border border-zinc-700/80 rounded-xl shadow-2xl p-1.5 z-50 animate-fade-in"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider px-2.5 py-1 border-b border-zinc-800 mb-1 flex items-center justify-between">
                  <span>Chất lượng video</span>
                  <span className="text-[9px] bg-red-600/20 text-red-400 px-1.5 py-0.5 rounded font-mono font-bold">HD</span>
                </div>
                {QUALITY_OPTIONS.map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => handleSelectQuality(opt)}
                    className={`w-full text-left px-2.5 py-2 rounded-lg text-xs flex items-center justify-between transition-colors ${
                      selectedQuality === opt.label
                        ? "bg-red-600/20 text-red-400 font-bold"
                        : "text-zinc-300 hover:bg-zinc-800 hover:text-white"
                    }`}
                  >
                    <div className="flex flex-col">
                      <span className="font-semibold">{opt.label}</span>
                      <span className="text-[10px] text-zinc-500">{opt.desc}</span>
                    </div>
                    {selectedQuality === opt.label && <Check className="w-3.5 h-3.5 text-red-400" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Nút Tập tiếp theo */}
          {hasNextEpisode && onNextEpisode && (
            <button
              onClick={onNextEpisode}
              title="Chuyển sang tập tiếp theo"
              className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-red-600/30 transition-all hover:scale-105"
            >
              <span>Tập kế</span>
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Nút Bật/Tắt Rạp chiếu phim (Cinema Mode) */}
          {onToggleCinemaMode && (
            <button
              onClick={onToggleCinemaMode}
              title={isCinemaMode ? "Thu nhỏ chế độ rạp" : "Mở rộng chế độ rạp chiếu phim"}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 border transition-all hover:scale-105 ${
                isCinemaMode
                  ? "bg-amber-500 text-black border-amber-400 shadow-lg shadow-amber-500/20"
                  : "bg-black/60 hover:bg-black/80 text-white/90 border-white/10"
              }`}
            >
              {isCinemaMode ? (
                <Minimize2 className="w-3.5 h-3.5" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" />
              )}
              <span>{isCinemaMode ? "Thu nhỏ" : "Chế độ Rạp"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Video.js Container Element */}
      <div data-vjs-player className="w-full">
        <div ref={videoRef} />
      </div>

      {/* Thông báo tiếp tục xem */}
      {resumePrompt && (
        <div className="absolute top-16 left-6 z-30 bg-black/80 backdrop-blur-md border border-amber-500/40 text-amber-300 px-4 py-2 rounded-xl text-xs font-semibold shadow-xl flex items-center gap-2 animate-fade-in pointer-events-none">
          <Clock className="w-3.5 h-3.5" />
          <span>{resumePrompt}</span>
        </div>
      )}

      {/* Toast thông báo chất lượng video */}
      {qualityToast && (
        <div className="absolute top-16 right-6 z-30 bg-black/85 backdrop-blur-md border border-red-500/40 text-red-300 px-4 py-2 rounded-xl text-xs font-semibold shadow-xl flex items-center gap-2 animate-fade-in pointer-events-none">
          <Settings className="w-3.5 h-3.5" />
          <span>{qualityToast}</span>
        </div>
      )}

      {/* Thông báo lỗi phát video nếu có */}
      {loadError && (
        <div className="absolute inset-0 z-30 bg-black/80 flex flex-col items-center justify-center p-6 text-center">
          <AlertTriangle className="w-10 h-10 text-amber-400 mb-3" />
          <h4 className="text-lg font-bold text-white mb-2">Lỗi tải luồng video</h4>
          <p className="text-sm text-gray-300 max-w-md mb-4">{loadError}</p>
          <button
            onClick={() => {
              setLoadError(null);
              if (playerRef.current) {
                playerRef.current.load();
                playerRef.current.play().catch(() => {});
              }
            }}
            className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors"
          >
            Thử lại ngay
          </button>
        </div>
      )}

      {/* Phím tắt tiện ích góc dưới */}
      <div className="hidden group-hover:flex absolute bottom-14 left-4 z-20 items-center gap-3 text-[11px] text-gray-400 bg-black/70 px-3 py-1 rounded-full border border-white/10 pointer-events-none">
        <span>Space: Phát/Tạm dừng</span>
        <span>•</span>
        <span>← / →: Tua 10s</span>
        <span>•</span>
        <span>F: Toàn màn hình</span>
      </div>
    </div>
  );
}

export default VideoPlayer;
