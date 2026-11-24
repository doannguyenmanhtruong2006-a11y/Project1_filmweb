const express = require("express");
const router = express.Router();
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();
const { verifyToken } = require("../middleware/auth");

// 1. Lấy danh sách bình luận & đánh giá của 1 bộ phim (Public)
router.get("/movies/:id/reviews", async (req, res) => {
  try {
    const movieId = parseInt(req.params.id);
    const reviews = await prisma.reviews.findMany({
      where: { movie_id: movieId },
      orderBy: { created_at: "desc" },
      include: {
        users: {
          select: {
            id: true,
            username: true,
            email: true,
            role: true,
          },
        },
      },
    });

    // Tính điểm trung bình người dùng đánh giá
    const totalReviews = reviews.length;
    const avgRating =
      totalReviews > 0
        ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1))
        : 0;

    res.json({
      reviews: reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        comment: r.comment,
        created_at: r.created_at,
        user: r.users,
      })),
      average_rating: avgRating,
      total_reviews: totalReviews,
    });
  } catch (error) {
    console.error("Lỗi khi lấy danh sách đánh giá:", error);
    res.status(500).json({ error: "Lỗi khi lấy danh sách đánh giá" });
  }
});

// 2. Thêm hoặc cập nhật đánh giá / bình luận cho phim (Yêu cầu đăng nhập)
router.post("/movies/:id/reviews", verifyToken, async (req, res) => {
  try {
    const movieId = parseInt(req.params.id);
    const userId = req.user.userId || req.user.id;
    const { rating, comment } = req.body;

    const parsedRating = parseInt(rating);
    if (!parsedRating || parsedRating < 1 || parsedRating > 5) {
      return res.status(400).json({ error: "Điểm đánh giá phải từ 1 đến 5 sao!" });
    }

    // Kiểm tra xem phim có tồn tại không
    const movie = await prisma.movies.findUnique({ where: { id: movieId } });
    if (!movie) {
      return res.status(404).json({ error: "Không tìm thấy phim!" });
    }

    // Kiểm tra xem user này đã từng đánh giá phim này chưa
    const existingReview = await prisma.reviews.findFirst({
      where: { user_id: userId, movie_id: movieId },
    });

    let savedReview;
    if (existingReview) {
      // Cập nhật đánh giá cũ
      savedReview = await prisma.reviews.update({
        where: { id: existingReview.id },
        data: {
          rating: parsedRating,
          comment: comment ? comment.trim() : null,
          created_at: new Date(),
        },
        include: {
          users: { select: { id: true, username: true, email: true, role: true } },
        },
      });
    } else {
      // Tạo đánh giá mới
      savedReview = await prisma.reviews.create({
        data: {
          rating: parsedRating,
          comment: comment ? comment.trim() : null,
          users: { connect: { id: userId } },
          movies: { connect: { id: movieId } },
        },
        include: {
          users: { select: { id: true, username: true, email: true, role: true } },
        },
      });
    }

    res.status(201).json({
      message: existingReview ? "Đã cập nhật đánh giá của bạn!" : "Đã gửi đánh giá thành công!",
      review: {
        id: savedReview.id,
        rating: savedReview.rating,
        comment: savedReview.comment,
        created_at: savedReview.created_at,
        user: savedReview.users,
      },
    });
  } catch (error) {
    console.error("Lỗi khi gửi đánh giá:", error);
    res.status(500).json({ error: "Lỗi khi gửi đánh giá" });
  }
});

// 3. Xóa bình luận / đánh giá (Tác giả hoặc Admin)
router.delete("/reviews/:id", verifyToken, async (req, res) => {
  try {
    const reviewId = parseInt(req.params.id);
    const userId = req.user.userId || req.user.id;
    const userRole = req.user.role;

    const review = await prisma.reviews.findUnique({ where: { id: reviewId } });
    if (!review) {
      return res.status(404).json({ error: "Không tìm thấy đánh giá cần xóa!" });
    }

    // Chỉ chủ sở hữu bài viết hoặc ADMIN mới được xóa
    if (review.user_id !== userId && userRole !== "ADMIN") {
      return res.status(403).json({ error: "Bạn không có quyền xóa đánh giá này!" });
    }

    await prisma.reviews.delete({ where: { id: reviewId } });

    res.json({ message: "Đã xóa đánh giá thành công!" });
  } catch (error) {
    console.error("Lỗi khi xóa đánh giá:", error);
    res.status(500).json({ error: "Lỗi khi xóa đánh giá" });
  }
});

module.exports = router;
