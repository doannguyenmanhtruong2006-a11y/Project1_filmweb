const { PrismaClient } = require("@prisma/client");

// Dùng chung MỘT PrismaClient cho toàn bộ server
// (tránh mở quá nhiều kết nối tới PostgreSQL, nhất là khi deploy lên Neon/Supabase)
const prisma = new PrismaClient();

module.exports = prisma;
