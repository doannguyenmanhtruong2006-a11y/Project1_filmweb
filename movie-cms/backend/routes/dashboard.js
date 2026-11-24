const express = require("express");
const router = express.Router();
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const { verifyToken, verifyAdmin } = require("../middleware/auth");

// GET /admin/dashboard-stats - Thống kê tổng quan cho Bảng điều khiển Admin
router.get("/admin/dashboard-stats", verifyToken, verifyAdmin, async (req, res) => {
  try {
    // 1. Thống kê tổng hợp (Summary)
    const [
      totalMovies,
      totalUsers,
      totalEpisodes,
      totalReviews,
      viewsAggregate,
      imdbAggregate,
      trashMoviesCount,
      trashGenresCount,
      trashUsersCount,
    ] = await Promise.all([
      prisma.movies.count({
        where: { OR: [{ is_deleted: false }, { is_deleted: null }] },
      }),
      prisma.users.count({
        where: { OR: [{ is_deleted: false }, { is_deleted: null }] },
      }),
      prisma.episodes.count(),
      prisma.reviews.count(),
      prisma.movies.aggregate({
        _sum: { view_count: true },
        where: { OR: [{ is_deleted: false }, { is_deleted: null }] },
      }),
      prisma.movies.aggregate({
        _avg: { imdb_score: true },
        where: { OR: [{ is_deleted: false }, { is_deleted: null }], imdb_score: { not: null } },
      }),
      prisma.movies.count({ where: { is_deleted: true } }),
      prisma.genres.count({ where: { is_deleted: true } }),
      prisma.users.count({ where: { is_deleted: true } }),
    ]);

    // 2. Top 5 phim có lượt xem nhiều nhất
    const topViewedMovies = await prisma.movies.findMany({
      where: { OR: [{ is_deleted: false }, { is_deleted: null }] },
      orderBy: { view_count: "desc" },
      take: 5,
      select: {
        id: true,
        title: true,
        thumbnail_url: true,
        release_year: true,
        view_count: true,
        imdb_score: true,
      },
    });

    // 3. Top 5 phim có điểm IMDb cao nhất
    const topRatedMovies = await prisma.movies.findMany({
      where: {
        OR: [{ is_deleted: false }, { is_deleted: null }],
        imdb_score: { not: null },
      },
      orderBy: { imdb_score: "desc" },
      take: 5,
      select: {
        id: true,
        title: true,
        thumbnail_url: true,
        release_year: true,
        imdb_score: true,
        view_count: true,
        director: true,
      },
    });

    // 4. Phân bổ theo thể loại (Genre distribution)
    const genreDistribution = await prisma.genres.findMany({
      where: { OR: [{ is_deleted: false }, { is_deleted: null }] },
      select: {
        id: true,
        name: true,
        _count: {
          select: { movie_genres: true },
        },
      },
      orderBy: {
        movie_genres: { _count: "desc" },
      },
      take: 8,
    });

    // 5. Đánh giá / Bình luận mới nhất
    const recentReviews = await prisma.reviews.findMany({
      orderBy: { created_at: "desc" },
      take: 5,
      include: {
        users: { select: { id: true, username: true, email: true } },
        movies: { select: { id: true, title: true, thumbnail_url: true } },
      },
    });

    res.json({
      summary: {
        total_movies: totalMovies,
        total_users: totalUsers,
        total_episodes: totalEpisodes,
        total_reviews: totalReviews,
        total_views: viewsAggregate._sum?.view_count || 0,
        avg_imdb: imdbAggregate._avg?.imdb_score ? Number(imdbAggregate._avg.imdb_score.toFixed(1)) : 0,
        trash_count: trashMoviesCount + trashGenresCount + trashUsersCount,
        trash_movies_count: trashMoviesCount,
        trash_genres_count: trashGenresCount,
        trash_users_count: trashUsersCount,
      },
      top_viewed_movies: topViewedMovies,
      top_rated_movies: topRatedMovies,
      genre_distribution: genreDistribution.map((g) => ({
        id: g.id,
        name: g.name,
        count: g._count?.movie_genres || 0,
      })),
      recent_reviews: recentReviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        comment: r.comment,
        created_at: r.created_at,
        user: r.users,
        movie: r.movies,
      })),
    });
  } catch (error) {
    console.error("Lỗi khi lấy thống kê dashboard:", error);
    res.status(500).json({ error: "Lỗi khi lấy thống kê bảng điều khiển" });
  }
});

module.exports = router;
