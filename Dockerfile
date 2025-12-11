# Build stage: compile TypeScript and bundle app
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Production stage: minimal runtime image
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

# Copy compiled output and required runtime assets
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/src/fixtures ./dist/fixtures

EXPOSE 3000
ENV NODE_ENV=production

CMD ["node", "dist/main"]

