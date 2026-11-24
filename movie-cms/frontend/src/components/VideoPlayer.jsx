import React, { useEffect, useRef, useState } from "react";
import videojs from "video.js";
import "video.js/dist/video-js.css";

/**
 * Extract YouTube ID from URL if valid
 */
export function getYouTubeId(url) {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|watch\?.+&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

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
  const [isPlaying, setIsPlaying] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [resumePrompt, setResumePrompt] = useState(null);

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

  // Auto trigger view count for YouTube video
  useEffect(() => {
    if (youtubeId && !viewRecordedRef.current) {
      const timer = setTimeout(() => {
        if (!viewRecordedRef.current && onViewCount) {
          viewRecordedRef.current = true;
          onViewCount();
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

    const initialType = getVideoType(src);

    const playerOptions = {
      autoplay: false,
      controls: true,
      responsive: true,
      fluid: true,
      preload: "auto",
      poster: poster || "",
      playbackRates: [0.5, 0.75, 1, 1.25, 1.5, 2],
      sources: src
        ? [
            {
              src: src,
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
        if (initialTime && initialTime > 5) {
          player.currentTime(initialTime);
          const mins = Math.floor(initialTime / 60);
          const secs = Math.floor(initialTime % 60);
          setResumePrompt(`Đã tiếp tục xem từ ${mins}:${secs < 10 ? "0" : ""}${secs}`);
          setTimeout(() => setResumePrompt(null), 4000);
        }
      });

      player.on("play", () => setIsPlaying(true));
      player.on("pause", () => {
        setIsPlaying(false);
        saveProgress(player.currentTime(), player.duration());
      });

      player.on("timeupdate", () => {
        const curTime = player.currentTime() || 0;
        const dur = player.duration() || 0;

        if (!viewRecordedRef.current && curTime >= 5) {
          viewRecordedRef.current = true;
          if (onViewCount) {
            onViewCount();
          }
        }

        if (Math.abs(curTime - lastSaveTimeRef.current) >= 5) {
          lastSaveTimeRef.current = curTime;
          saveProgress(curTime, dur);
        }
      });

      player.on("ended", () => {
        setIsPlaying(false);
        if (hasNextEpisode && onNextEpisode) {
          onNextEpisode();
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
      setLoadError("Lỗi khởi tạo trình phát video: " + e.message);
    }

    return () => {
      if (player && !player.isDisposed()) {
        try {
          saveProgress(player.currentTime(), player.duration());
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
      setLoadError(null);
      const type = getVideoType(src);
      player.pause();
      player.src({ src, type });
      if (poster) {
        player.poster(poster);
      }
      player.load();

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
              <span>▶</span> YOUTUBE STREAM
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
                className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 shadow-lg shadow-red-600/30 transition-all hover:scale-105"
              >
                Tập kế ⏭️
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
                🎬 {isCinemaMode ? "Thu nhỏ" : "Chế độ Rạp"}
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
          <span className="bg-red-600 text-white text-xs font-bold px-2.5 py-1 rounded shadow-md tracking-wider">
            {src && src.includes(".m3u8")
              ? "HLS STREAM"
              : src && src.includes(":5000/videos")
              ? "LOCAL STREAM"
              : "FULL HD"}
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
            className="bg-black/60 hover:bg-black/80 text-white/90 hover:text-white px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 border border-white/10 transition-all hover:scale-105"
          >
            ↺ 10s
          </button>

          {/* Tua đi 10s */}
          <button
            onClick={() => handleSeek(10)}
            title="Tua tới 10 giây (Phím →)"
            className="bg-black/60 hover:bg-black/80 text-white/90 hover:text-white px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 border border-white/10 transition-all hover:scale-105"
          >
            10s ↻
          </button>

          {/* Nút Tập tiếp theo */}
          {hasNextEpisode && onNextEpisode && (
            <button
              onClick={onNextEpisode}
              title="Chuyển sang tập tiếp theo"
              className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 shadow-lg shadow-red-600/30 transition-all hover:scale-105"
            >
              Tập kế ⏭️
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
              🎬 {isCinemaMode ? "Thu nhỏ" : "Chế độ Rạp"}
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
          <span>⏱️</span>
          <span>{resumePrompt}</span>
        </div>
      )}

      {/* Thông báo lỗi phát video nếu có */}
      {loadError && (
        <div className="absolute inset-0 z-30 bg-black/80 flex flex-col items-center justify-center p-6 text-center">
          <div className="text-4xl mb-3">⚠️</div>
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
