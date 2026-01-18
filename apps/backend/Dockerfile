# ---- base image ----
FROM node:20-slim

# Yarn 4 comes through Corepack; lock to the version in package.json
RUN corepack enable \
 && corepack prepare "yarn@$(node -p 'require("./package.json").packageManager.split("@")[1]')" --activate

# Workdir at repo root so workspaces resolve
WORKDIR /app

# Copy manifest files only (fast, cache-friendly)
COPY package.json yarn.lock .yarnrc.yml ./
COPY apps/backend/package.json ./apps/backend/package.json
COPY packages/shared/package.json ./packages/shared/package.json

# Install just the backend + its deps (includes devDependencies by default)
RUN yarn workspaces focus backend --all

# Copy sources and build shared package first, then backend
COPY . .
RUN yarn workspace @resogen/shared build
RUN yarn workspace backend build


EXPOSE 3001

ENV PORT=3001
ENV HOSTNAME="0.0.0.0"

CMD ["yarn", "workspace", "backend", "start"] 