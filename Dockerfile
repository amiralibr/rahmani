FROM node:22-bookworm-slim AS web-build
WORKDIR /app
COPY apps/web/package*.json ./
RUN npm ci
COPY apps/web/ ./
ARG NEXT_PUBLIC_SITE_URL=https://saba-aramesh.ir
ARG CMS_API_ORIGIN=
ENV NEXT_TELEMETRY_DISABLED=1 NEXT_PUBLIC_SITE_URL=${NEXT_PUBLIC_SITE_URL} CMS_API_ORIGIN=${CMS_API_ORIGIN}
RUN npm run build

FROM node:22-bookworm-slim AS api-build
WORKDIR /app
COPY apps/api/package*.json ./
RUN npm ci
COPY apps/api/ ./
RUN npm run build && npm prune --omit=dev

FROM node:22-bookworm-slim
ENV NODE_ENV=production WEB_ROOT=/app/public PORT=8080 PRIVATE_UPLOAD_DIR=/var/lib/rahmani/private-uploads
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates fontconfig libasound2 libatk1.0-0 libatk-bridge2.0-0 libcups2 libdrm2 libgbm1 libnspr4 libnss3 libx11-xcb1 libxcomposite1 libxdamage1 libxfixes3 libxkbcommon0 libxrandr2 fonts-liberation tesseract-ocr tesseract-ocr-fas tesseract-ocr-eng poppler-utils && rm -rf /var/lib/apt/lists/* && mkdir -p /var/lib/rahmani/private-uploads && chown -R node:node /var/lib/rahmani
COPY --from=api-build /app/node_modules ./node_modules
COPY --from=api-build /app/dist ./dist
COPY --from=web-build /app/out ./public
USER node
EXPOSE 8080
CMD ["node","dist/main.js"]
