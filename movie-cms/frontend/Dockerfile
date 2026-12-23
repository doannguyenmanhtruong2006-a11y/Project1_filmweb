# ==============================================================================
# FILMWEB Frontend: build bằng Vite, phục vụ bằng Nginx
# ==============================================================================

# ---- Bước 1: build ----
FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Địa chỉ Backend được ghi cứng vào bản build (đổi thì phải build lại)
ARG VITE_API_URL=http://localhost:5000
ENV VITE_API_URL=$VITE_API_URL
# Hiện hộp "Demo Admin" ở trang đăng nhập (chỉ bật khi chạy trên máy, không bật khi deploy công khai)
ARG VITE_SHOW_ADMIN_DEMO=false
ENV VITE_SHOW_ADMIN_DEMO=$VITE_SHOW_ADMIN_DEMO
RUN npm run build

# ---- Bước 2: chạy ----
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
