# Docker Setup - Trading Annotation Tool

This document provides instructions for running the Trading Annotation Tool using Docker.

## Prerequisites

- Docker Engine 20.10+
- Docker Compose 2.0+

## Quick Start

### Using Docker Compose (Recommended)

1. **Build and start the application:**
   ```bash
   docker-compose up -d
   ```

2. **Access the application:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

3. **View logs:**
   ```bash
   docker-compose logs -f
   ```

4. **Stop the application:**
   ```bash
   docker-compose down
   ```

### Using Docker CLI

1. **Build the image:**
   ```bash
   docker build -t trading-annotation-tool .
   ```

2. **Run the container:**
   ```bash
   docker run -d \
     --name trading-annotation-tool \
     -p 3000:3000 \
     -p 5000:5000 \
     -v $(pwd)/server/trading-annotations.db:/app/server/trading-annotations.db \
     trading-annotation-tool
   ```

3. **Stop the container:**
   ```bash
   docker stop trading-annotation-tool
   docker rm trading-annotation-tool
   ```

## Configuration

### Environment Variables

You can customize the application by setting environment variables in `docker-compose.yml`:

```yaml
environment:
  - NODE_ENV=production
  - PORT=5000
  # Add your custom variables here
```

### Ports

- **3000**: Frontend (React application)
- **5000**: Backend API (Express server)

To change ports, modify the `docker-compose.yml` file:

```yaml
ports:
  - "8080:3000"  # Map host port 8080 to container port 3000
  - "8081:5000"  # Map host port 8081 to container port 5000
```

### Data Persistence

The SQLite database is persisted using Docker volumes:

- **Named volume**: `trading-data` for general data storage
- **Bind mount**: `./server/trading-annotations.db` for direct database access

To reset all data:
```bash
docker-compose down -v  # This removes volumes
```

## Advanced Usage

### Building for Production

The Dockerfile uses multi-stage builds for optimized image size:

```bash
docker build --target builder -t trading-annotation-tool:builder .
docker build -t trading-annotation-tool:production .
```

### Health Checks

The container includes health checks that verify the backend API is responsive:

```bash
docker inspect --format='{{.State.Health.Status}}' trading-annotation-tool
```

### Resource Limits

Add resource limits in `docker-compose.yml`:

```yaml
services:
  trading-annotation-tool:
    deploy:
      resources:
        limits:
          cpus: '1.0'
          memory: 1G
        reservations:
          cpus: '0.5'
          memory: 512M
```

### Networking

The application uses a custom bridge network (`trading-network`) for container communication. To connect other containers:

```yaml
services:
  another-service:
    networks:
      - trading-network
```

## Troubleshooting

### Container won't start

1. Check logs:
   ```bash
   docker-compose logs
   ```

2. Verify ports are not in use:
   ```bash
   netstat -an | findstr "3000 5000"  # Windows
   lsof -i :3000,5000                 # Linux/Mac
   ```

### Database issues

1. Check database file permissions:
   ```bash
   ls -la server/trading-annotations.db
   ```

2. Reset database:
   ```bash
   docker-compose down
   rm server/trading-annotations.db
   docker-compose up -d
   ```

### Build failures

1. Clear Docker cache:
   ```bash
   docker-compose build --no-cache
   ```

2. Verify Dockerfile syntax:
   ```bash
   docker build --check .
   ```

## Development vs Production

### Development Mode

For development with hot-reload:

```bash
# Use the regular npm start outside Docker
npm start
```

### Production Mode

Docker is configured for production deployment:
- Multi-stage build for smaller image size
- Production dependencies only
- Health checks enabled
- Auto-restart on failure

## Deployment

### Deploy to Cloud Platforms

**AWS ECS:**
```bash
# Build and push to ECR
docker build -t trading-annotation-tool .
docker tag trading-annotation-tool:latest <account-id>.dkr.ecr.<region>.amazonaws.com/trading-annotation-tool:latest
docker push <account-id>.dkr.ecr.<region>.amazonaws.com/trading-annotation-tool:latest
```

**Docker Hub:**
```bash
docker build -t yourusername/trading-annotation-tool .
docker push yourusername/trading-annotation-tool
```

**Kubernetes:**
Create a deployment using the provided image:
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: trading-annotation-tool
spec:
  replicas: 2
  template:
    spec:
      containers:
      - name: app
        image: trading-annotation-tool:latest
        ports:
        - containerPort: 3000
        - containerPort: 5000
```

## Maintenance

### Updating the Application

1. **Pull latest changes:**
   ```bash
   git pull
   ```

2. **Rebuild and restart:**
   ```bash
   docker-compose down
   docker-compose up -d --build
   ```

### Backup Database

```bash
docker cp trading-annotation-tool:/app/server/trading-annotations.db ./backup-$(date +%Y%m%d).db
```

### Restore Database

```bash
docker cp ./backup.db trading-annotation-tool:/app/server/trading-annotations.db
docker-compose restart
```

## Security Considerations

1. **Don't expose ports publicly** without proper authentication
2. **Use environment variables** for sensitive data (never commit to Git)
3. **Regularly update** the base Node.js image for security patches
4. **Run as non-root user** (add to Dockerfile if needed):
   ```dockerfile
   RUN addgroup -g 1001 -S nodejs && adduser -S nodejs -u 1001
   USER nodejs
   ```

## Performance Optimization

1. **Use .dockerignore** to exclude unnecessary files (already configured)
2. **Layer caching**: Dependencies are installed before copying source code
3. **Multi-stage build**: Only production artifacts are in the final image
4. **Alpine Linux**: Smaller base image reduces attack surface and size

## Support

For issues related to:
- **Application bugs**: Check application logs
- **Docker issues**: Check Docker daemon logs
- **Performance**: Monitor container resources with `docker stats`

---

**Image Size:** ~200-300MB (optimized with Alpine Linux and multi-stage build)
**Startup Time:** ~10-15 seconds
**Memory Usage:** ~150-200MB (typical usage)
