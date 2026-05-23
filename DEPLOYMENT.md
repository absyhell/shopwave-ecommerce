# 🚀 ShopWave — Deployment Guide

This guide covers deploying ShopWave to production on multiple platforms.

---

## Option A — VPS / DigitalOcean / AWS EC2

### Step 1 — Provision Server

Minimum specs: **2 vCPU, 4GB RAM, 40GB SSD** (Ubuntu 22.04 LTS)

```bash
# SSH into your server
ssh root@YOUR_SERVER_IP
```

### Step 2 — Install Docker & Docker Compose

```bash
# Update system
apt-get update && apt-get upgrade -y

# Install Docker
curl -fsSL https://get.docker.com | sh
systemctl enable docker && systemctl start docker

# Install Docker Compose plugin
apt-get install -y docker-compose-plugin

# Verify
docker --version
docker compose version
```

### Step 3 — Install Nginx & Certbot (SSL)

```bash
apt-get install -y nginx certbot python3-certbot-nginx

# Allow ports
ufw allow 22 && ufw allow 80 && ufw allow 443
ufw enable
```

### Step 4 — Clone & Configure

```bash
mkdir -p /opt/shopwave && cd /opt/shopwave
git clone https://github.com/yourusername/shopwave.git .

# Configure environment
cp .env.example .env
nano .env   # fill ALL values
```

### Step 5 — SSL Certificate

```bash
# Point your domain A record to server IP first, then:
certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal
echo "0 12 * * * root certbot renew --quiet" >> /etc/cron.d/certbot
```

### Step 6 — Configure Production Nginx

```bash
cat > /etc/nginx/sites-available/shopwave << 'EOF'
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;

    # Frontend
    location / {
        proxy_pass http://localhost:80;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
    }

    # Backend API
    location /api/ {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_read_timeout 60s;
    }
}
EOF

ln -s /etc/nginx/sites-available/shopwave /etc/nginx/sites-enabled/
nginx -t && systemctl reload nginx
```

### Step 7 — Start Application

```bash
cd /opt/shopwave
docker compose up -d --build

# Check health
docker compose ps
docker compose logs -f backend
```

### Step 8 — Setup Automatic Updates (optional)

```bash
cat > /opt/shopwave/deploy.sh << 'EOF'
#!/bin/bash
cd /opt/shopwave
git pull origin main
docker compose pull
docker compose up -d --remove-orphans
docker image prune -f
echo "Deployed at $(date)"
EOF
chmod +x /opt/shopwave/deploy.sh
```

---

## Option B — Railway.app (Free Tier — Quickest)

### Backend on Railway

1. Go to [railway.app](https://railway.app) → New Project
2. Deploy from GitHub → select your repo → `/backend` directory
3. Add services: **MySQL** plugin, **Redis** plugin
4. Set environment variables in Railway dashboard:
   ```
   SPRING_PROFILES_ACTIVE=prod
   DB_URL=${{MySQL.MYSQL_URL}}
   DB_USERNAME=${{MySQL.MYSQL_USER}}
   DB_PASSWORD=${{MySQL.MYSQL_PASSWORD}}
   REDIS_HOST=${{Redis.REDIS_HOST}}
   REDIS_PORT=${{Redis.REDIS_PORT}}
   JWT_SECRET=your_secret
   CLOUDINARY_CLOUD_NAME=...
   CLOUDINARY_API_KEY=...
   CLOUDINARY_API_SECRET=...
   STRIPE_SECRET_KEY=...
   ```
5. Railway auto-detects `Dockerfile` and builds it.
6. Copy the Railway-generated URL (e.g., `https://shopwave-backend.railway.app`)

### Frontend on Railway

1. New Service → select `/frontend` directory
2. Add build arg: `VITE_API_URL=https://shopwave-backend.railway.app/api/v1`
3. Railway serves the static build via Nginx.

---

## Option C — Render.com

### Backend

1. New → Web Service → Connect GitHub repo
2. Root Directory: `backend`
3. Runtime: Docker
4. Add environment variables from `.env.example`
5. Add PostgreSQL and Redis add-ons (or use external MySQL)

### Frontend

1. New → Static Site → Connect GitHub repo
2. Root Directory: `frontend`
3. Build Command: `npm install && npm run build`
4. Publish Directory: `dist`
5. Add env var: `VITE_API_URL=https://your-backend.onrender.com/api/v1`

---

## Option D — AWS (Production-Grade)

### Architecture

```
Route53 → CloudFront (CDN)
              ↓
          S3 (React static files)
              ↓
    ALB (Application Load Balancer)
              ↓
    ECS (Backend containers)
              ↓
    RDS MySQL + ElastiCache Redis
```

### Steps

```bash
# 1. Push Docker images to ECR
aws ecr get-login-password --region ap-south-1 | docker login --username AWS --password-stdin ACCOUNT.dkr.ecr.ap-south-1.amazonaws.com

docker build -t shopwave-backend ./backend
docker tag shopwave-backend:latest ACCOUNT.dkr.ecr.ap-south-1.amazonaws.com/shopwave-backend:latest
docker push ACCOUNT.dkr.ecr.ap-south-1.amazonaws.com/shopwave-backend:latest

# 2. Create ECS cluster, task definition, service
# (use AWS Console or Terraform)

# 3. Create RDS MySQL instance (db.t3.micro for free tier)
# 4. Create ElastiCache Redis cluster
# 5. Deploy React build to S3 + CloudFront
npm run build
aws s3 sync dist/ s3://shopwave-frontend-bucket --delete
aws cloudfront create-invalidation --distribution-id XXXXX --paths "/*"
```

---

## 🔑 GitHub Actions Secrets Required

Go to your repo → Settings → Secrets → Actions, add:

| Secret | Description |
|--------|-------------|
| `VPS_HOST` | Server IP or hostname |
| `VPS_USER` | SSH username (usually `root` or `ubuntu`) |
| `VPS_SSH_KEY` | Your private SSH key content |
| `GHCR_TOKEN` | GitHub token for container registry |
| `VITE_API_URL` | Production backend URL |
| `JWT_SECRET` | 64-char hex JWT secret |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `STRIPE_SECRET_KEY` | Stripe secret key |

---

## 🗄️ Database Backup (Production)

```bash
# Automated daily backup script
cat > /opt/backup.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
docker exec shopwave-mysql mysqldump -u root -p$DB_ROOT_PASSWORD shopwave > /backups/shopwave_$DATE.sql
gzip /backups/shopwave_$DATE.sql
# Optional: upload to S3
# aws s3 cp /backups/shopwave_$DATE.sql.gz s3://your-backup-bucket/
find /backups -mtime +7 -delete   # keep 7 days
echo "Backup done: shopwave_$DATE.sql.gz"
EOF

chmod +x /opt/backup.sh
echo "0 2 * * * root /opt/backup.sh >> /var/log/backup.log 2>&1" >> /etc/cron.d/shopwave-backup
```

---

## 📊 Monitoring

```bash
# Check application health
curl https://yourdomain.com/api/v1/actuator/health

# View logs
docker compose logs -f --tail=100 backend
docker compose logs -f --tail=100 frontend

# Resource usage
docker stats

# Disk space
df -h
```

---

## ⚡ Performance Tuning

```yaml
# backend/src/main/resources/application-prod.yml
spring:
  jpa:
    show-sql: false
  datasource:
    hikari:
      maximum-pool-size: 30
      minimum-idle: 10

logging:
  level:
    com.ecommerce: WARN
    org.springframework: ERROR
```

```bash
# JVM flags for production (in Dockerfile)
ENV JAVA_OPTS="-Xmx1g -Xms512m -XX:+UseG1GC -XX:MaxRAMPercentage=75.0"
```

---

## 🆘 Troubleshooting

| Problem | Solution |
|---------|----------|
| Backend can't connect to MySQL | Check `DB_URL` host, ensure MySQL is running, check firewall |
| Redis connection refused | Verify `REDIS_HOST` and `REDIS_PASSWORD`, check if Redis started |
| JWT token invalid | Ensure `JWT_SECRET` is same across restarts, minimum 32 chars |
| CORS error in browser | Add frontend origin to `SecurityConfig.corsConfigurationSource()` |
| Images not uploading | Check Cloudinary credentials, file size limit (10MB) |
| Payment failing | Verify Stripe test key starts with `sk_test_` |
| Out of memory | Increase Docker memory limit or JVM heap (`-Xmx`) |

---

*Need help? Open an issue on GitHub or email support@shopwave.com*
