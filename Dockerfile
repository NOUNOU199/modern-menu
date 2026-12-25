# Public demo of Le Comptoir. A restaurant in service uses `npm start` with its own manager account.
FROM node:24-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY frontend frontend
COPY public public
COPY scripts scripts
COPY server server
COPY shared shared
ENV NODE_ENV=production MODERN_MENU_PUBLIC_DEMO=1 MODERN_MENU_HOST=0.0.0.0 MODERN_MENU_DEMO_DIR=/data/spaces
RUN mkdir /data && chown node:node /data
USER node
CMD ["node", "server/index.js"]
