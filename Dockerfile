# ---------- Stage 1: build the React app ----------
FROM node:20-alpine AS build

WORKDIR /app

# Install dependencies first (better layer caching)
COPY package.json package-lock.json ./
RUN npm ci

# Copy source and build
COPY . .
RUN npm run build

# ---------- Stage 2: serve with nginx ----------
FROM nginx:alpine

# Custom nginx config that supports React Router (SPA fallback to index.html)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy the built app into the nginx web root
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
