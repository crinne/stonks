
FROM oven/bun:1 AS dependencies
WORKDIR /usr/src/app

# Copy package files and install dependencies
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile


FROM oven/bun:1
WORKDIR /usr/src/app

# Copy dependencies from the 'dependencies' stage
COPY --from=dependencies /usr/src/app/node_modules ./node_modules

COPY . .

EXPOSE 3000
