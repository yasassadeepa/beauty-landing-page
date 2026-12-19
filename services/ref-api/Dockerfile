FROM golang:1.26-alpine AS builder
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o /ref-api ./cmd/api

FROM alpine:3.20
WORKDIR /app
COPY --from=builder /ref-api /app/ref-api
COPY --from=builder /app/migrations /app/migrations
ENV MIGRATIONS_DIR=/app/migrations
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=3s --start-period=30s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1:${PORT:-8080}/health || exit 1
CMD ["/app/ref-api"]

