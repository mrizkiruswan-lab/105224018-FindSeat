FROM node:24-alpine AS dependencies
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM dependencies AS build
COPY . .
ENV DATABASE_URL=postgresql://build:build@localhost:5432/build \
    BETTER_AUTH_SECRET=build-only-secret-not-for-runtime-0123456789abcdef \
    BETTER_AUTH_URL=https://localhost
RUN npx prisma generate
RUN npm run build

FROM dependencies AS migration
COPY prisma ./prisma
COPY prisma.config.ts ./
ENV DATABASE_URL=postgresql://findseat:build@db:5432/findseat
CMD ["npx", "prisma", "migrate", "deploy"]

FROM node:24-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
EXPOSE 3000
CMD ["node","server.js"]
