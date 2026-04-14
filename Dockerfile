# ============================================================
# Dockerfile для React фронтенда
# Этап 1 — собираем статику через Node.js
# Этап 2 — Nginx отдаёт готовые файлы
# ============================================================

# ---- Этап 1: Сборка React ----
    FROM node:20-alpine AS builder

    WORKDIR /app
    
    # Копируем package.json и устанавливаем зависимости
    COPY package*.json ./
    RUN npm ci --silent
    
    # Копируем исходники и собираем
    COPY . .
    RUN npm run build || npx vite build
    # После этого в /app/dist лежат готовые HTML/CSS/JS файлы
    
    # ---- Этап 2: Nginx ----
    FROM nginx:alpine
    
    # Копируем собранный фронтенд в папку Nginx
    COPY --from=builder /app/dist /usr/share/nginx/html
    
    # Копируем нашу конфигурацию Nginx
    COPY nginx.conf /etc/nginx/conf.d/default.conf
    
    EXPOSE 80
    
    CMD ["nginx", "-g", "daemon off;"]