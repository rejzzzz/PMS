# Deployment Guide

Deploy the Placement Cell Automation System to production.

## Pre-Deployment Checklist

- [ ] Environment variables configured
- [ ] MongoDB production instance ready
- [ ] Email service configured
- [ ] Domain name (if applicable)
- [ ] SSL certificate (for HTTPS)
- [ ] Backup strategy in place

## Option 1: Vercel (Recommended for Next.js)

### Setup

1. Install Vercel CLI:

```bash
npm i -g vercel
```

2. Login:

```bash
vercel login
```

3. Deploy:

```bash
vercel
```

### Configure Environment Variables

1. Go to Vercel Dashboard → Your Project → Settings → Environment Variables
2. Add all variables from `.env.local`
3. Redeploy

### Custom Domain

1. Go to Settings → Domains
2. Add your domain
3. Configure DNS records as shown

### Automatic Deployments

- Push to `main` branch → auto-deploy to production
- Push to other branches → preview deployments

## Option 2: Docker + VPS

### 1. Prepare Server

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo apt install docker-compose -y
```

### 2. Clone Repository

```bash
git clone <repository-url>
cd placement-cell-automation
```

### 3. Configure Environment

```bash
cp .env.example .env.local
nano .env.local
```

Update production values:

```env
MONGODB_URI=mongodb://mongo:27017/placement-cell
NEXTAUTH_URL=https://yourdomain.com
NODE_ENV=production
```

### 4. Deploy with Docker Compose

```bash
docker-compose up -d
```

### 5. Setup Nginx Reverse Proxy

```bash
sudo apt install nginx -y
```

Create config:

```bash
sudo nano /etc/nginx/sites-available/placement-cell
```

```nginx
server {
    listen 80;
    server_name yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable site:

```bash
sudo ln -s /etc/nginx/sites-available/placement-cell /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 6. Setup SSL with Let's Encrypt

```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d yourdomain.com
```

## Option 3: Railway

### Setup

1. Go to [railway.app](https://railway.app)
2. Create new project
3. Connect GitHub repository
4. Add MongoDB service
5. Configure environment variables
6. Deploy

### Environment Variables

Add in Railway dashboard:

```env
MONGODB_URI=${{MongoDB.MONGO_URL}}
NEXTAUTH_URL=${{RAILWAY_PUBLIC_DOMAIN}}
# ... other variables
```

## Option 4: AWS EC2

### 1. Launch EC2 Instance

- AMI: Ubuntu 22.04 LTS
- Instance type: t2.small or larger
- Security group: Allow ports 22, 80, 443

### 2. Connect and Setup

```bash
ssh -i your-key.pem ubuntu@your-ec2-ip

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2
sudo npm install -g pm2

# Clone and setup
git clone <repository-url>
cd placement-cell-automation
npm install
```

### 3. Configure and Build

```bash
cp .env.example .env.local
nano .env.local
npm run build
```

### 4. Start with PM2

```bash
pm2 start npm --name "placement-cell" -- start
pm2 save
pm2 startup
```

### 5. Setup Nginx (same as Docker option)

## Post-Deployment

### 1. Verify Deployment

- [ ] Application loads correctly
- [ ] Database connection works
- [ ] Authentication works
- [ ] Email sending works
- [ ] Google integrations work (if configured)

### 2. Setup Monitoring

**PM2 Monitoring:**

```bash
pm2 monitor
```

**Uptime Monitoring:**

- Use [UptimeRobot](https://uptimerobot.com) (free)
- Or [Pingdom](https://www.pingdom.com)

### 3. Setup Backups

**MongoDB Atlas:** Automatic backups included

**Self-hosted MongoDB:**

```bash
# Create backup script
nano backup.sh
```

```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mongodump --uri="mongodb://localhost:27017/placement-cell" --out="/backups/$DATE"
# Keep only last 7 days
find /backups -type d -mtime +7 -exec rm -rf {} +
```

```bash
chmod +x backup.sh
# Add to crontab (daily at 2 AM)
crontab -e
0 2 * * * /path/to/backup.sh
```

### 4. Setup Logging

**PM2 Logs:**

```bash
pm2 logs placement-cell
```

**Docker Logs:**

```bash
docker-compose logs -f
```

## Maintenance

### Update Application

**Vercel:**

```bash
git push origin main
```

**Docker:**

```bash
git pull
docker-compose down
docker-compose up -d --build
```

**PM2:**

```bash
git pull
npm install
npm run build
pm2 restart placement-cell
```

### Database Migrations

If schema changes:

```bash
# Backup first
mongodump --uri="$MONGODB_URI" --out=./backup

# Run migration script
npx tsx scripts/migrate.ts
```

## Troubleshooting

**Application won't start:**

- Check logs: `pm2 logs` or `docker-compose logs`
- Verify environment variables
- Check port availability

**Database connection issues:**

- Verify MongoDB is running
- Check connection string
- Verify network access (Atlas)

**502 Bad Gateway (Nginx):**

- Check application is running: `pm2 status`
- Verify proxy_pass URL in Nginx config
- Check application logs

**SSL certificate issues:**

- Renew certificate: `sudo certbot renew`
- Check certificate status: `sudo certbot certificates`

## Security Checklist

- [ ] Use HTTPS (SSL certificate)
- [ ] Strong secrets in environment variables
- [ ] MongoDB authentication enabled
- [ ] Firewall configured (only necessary ports open)
- [ ] Regular security updates
- [ ] Rate limiting configured
- [ ] CORS properly configured
- [ ] Regular backups

## Performance Optimization

1. **Enable caching:**
    - Use Redis for session storage
    - Enable Next.js caching

2. **CDN for static assets:**
    - Use Vercel's CDN
    - Or CloudFlare

3. **Database optimization:**
    - Ensure indexes are created
    - Use connection pooling
    - Monitor slow queries

4. **Monitoring:**
    - Setup error tracking (Sentry)
    - Monitor performance (New Relic, DataDog)
    - Track uptime
