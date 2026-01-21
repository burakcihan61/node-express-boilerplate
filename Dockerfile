# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY tsconfig.json ./
# Install all dependencies including devDependencies
RUN npm ci
COPY . .

RUN npx prisma generate
RUN npm run build
RUN ls -R dist

# Stage 2: Production
FROM node:20-alpine

WORKDIR /app

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/dist ./dist
# Only production dependencies
COPY --from=builder /app/node_modules ./node_modules
# Prune dev dependencies (optional but good practice, here we copy all so maybe prune first in builder or re-install prod only in another stage)
# For now, copying node_modules from builder is fine, but it includes dev deps.

COPY --from=builder /app/src/locales ./dist/locales
COPY --from=builder /app/prisma ./prisma

EXPOSE 3000

CMD ["npm", "start"]
