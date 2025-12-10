# Build stage
FROM node:20-slim AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install --only=production

COPY . .

# Runtime stage
FROM node:20-slim

# Install cron + tzdata
RUN apt-get update && \
    apt-get install -y cron tzdata && \
    ln -fs /usr/share/zoneinfo/UTC /etc/localtime && \
    dpkg-reconfigure -f noninteractive tzdata && \
    rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy built app
COPY --from=builder /app /app

# Create data + cron output dirs
RUN mkdir -p /data /cron && \
    chmod 755 /data /cron

# Install crontab
RUN chmod 644 /app/cron/2fa-cron && \
    crontab /app/cron/2fa-cron

ENV PORT=8080
ENV DATA_DIR=/data
ENV STUDENT_PRIVATE_KEY_PATH=/app/student_private.pem
ENV INSTRUCTOR_PUBLIC_KEY_PATH=/app/instructor_public.pem

EXPOSE 8080

# Start cron AND node server
CMD service cron start && node src/server.js
