# Build
FROM golang:1.23-alpine AS build
WORKDIR /src
COPY go.mod ./
COPY main.go ./
COPY public ./public
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /mysite .

# Run: binaire statique seul, public/ est embarqué dedans
FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /mysite /mysite
ENV PORT=8000
EXPOSE 8000
USER nonroot:nonroot
ENTRYPOINT ["/mysite"]
