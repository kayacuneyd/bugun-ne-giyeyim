# Deployment

## Docker

```bash
docker build -t bugun-ne-giyeyim .
docker run --rm -p 8080:80 bugun-ne-giyeyim
```

The image uses Node 22 for the build and Nginx for the production files. Open `http://localhost:8080`.

## Docker Compose

```bash
docker-compose up -d --build
```

## GitHub Pages

The repository workflow builds and publishes `dist/` when `master` changes. The production base path is `/bugun-ne-giyeyim/`.

No API key or environment variable is required because the application uses Open-Meteo.

## Nginx

The included `nginx.conf` provides SPA routing, gzip compression, security headers and static asset caching. Mount or copy it to `/etc/nginx/conf.d/default.conf`.
