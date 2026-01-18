# ---- base image ----
FROM node:20-slim

# Build arguments for environment variables needed at build time
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_SYNC_URL

# Yarn 4 comes through Corepack; lock to the version in package.json
RUN corepack enable \
 && corepack prepare "yarn@$(node -p 'require("./package.json").packageManager.split("@")[1]')" --activate

# Workdir at repo root so workspaces resolve
WORKDIR /app

# Copy manifest files only (fast, cache-friendly)
COPY package.json yarn.lock .yarnrc.yml ./
COPY apps/frontend/package.json ./apps/frontend/package.json
COPY packages/shared/package.json ./packages/shared/package.json

# Install just the frontend + its deps (includes devDependencies by default)
RUN yarn workspaces focus frontend --all

# Copy sources and build shared package first, then frontend
COPY . .
RUN yarn workspace @resogen/shared build

# Set environment variables for the build
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_SYNC_URL=$NEXT_PUBLIC_SYNC_URL

RUN yarn workspace frontend build

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["yarn", "workspace", "frontend", "start"] 