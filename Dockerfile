# Quantum Aegis - Full-Stack Production Docker Container
FROM node:20-alpine AS frontend-builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY --from=frontend-builder /app/dist ./dist
COPY --from=frontend-builder /app/server.ts ./server.ts
COPY --from=frontend-builder /app/src ./src

# Install tsx & esbuild globally to support production startup scripts
RUN npm install -g tsx esbuild

EXPOSE 3000
ENV NODE_ENV=production
CMD ["tsx", "server.ts"]
