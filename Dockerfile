ARG BOCA_DEPLOYMENT_SCOPE=staging

# ---- build stage ----
FROM node:20-alpine AS build
WORKDIR /app
ARG BOCA_DEPLOYMENT_SCOPE
ENV BOCA_DEPLOYMENT_SCOPE=${BOCA_DEPLOYMENT_SCOPE}

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# runs the page/SEO generators then vite build (see package.json "build")
RUN npm run build

# ---- production dependencies ----
FROM node:20-alpine AS prod-deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# ---- same-origin static + lead API server ----
FROM node:20-alpine AS runtime
WORKDIR /app
ARG BOCA_DEPLOYMENT_SCOPE
ENV NODE_ENV=production \
    PORT=80 \
    BOCA_DEPLOYMENT_SCOPE=${BOCA_DEPLOYMENT_SCOPE} \
    BOCA_HEALTHCHECK_PATH=/api/ready
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY package.json server.mjs ./
# Keep Coolify's existing port-80 contract without running the application as
# root. Only the Node binary receives permission to bind a privileged port.
RUN apk add --no-cache libcap && setcap 'cap_net_bind_service=+ep' /usr/local/bin/node
USER node
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -qO- "http://127.0.0.1${BOCA_HEALTHCHECK_PATH:-/api/ready}" >/dev/null 2>&1 || exit 1
CMD ["node", "server.mjs"]
