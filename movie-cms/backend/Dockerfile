# ==============================================================================
# FILMWEB Backend (Node.js + Express + Prisma)
# ==============================================================================
FROM node:22-alpine

# Prisma cần OpenSSL trên Alpine Linux
RUN apk add --no-cache openssl

WORKDIR /app

# Cài thư viện trước (tận dụng cache của Docker khi chỉ sửa code)
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci && npx prisma generate

# Chép mã nguồn (node_modules, .env, video... đã bị loại trừ trong .dockerignore)
COPY . .

EXPOSE 5000

# Đồng bộ bảng theo schema.prisma (nếu database mới hoàn toàn) rồi khởi động server
CMD ["sh", "-c", "npx prisma db push --skip-generate && node server.js"]
