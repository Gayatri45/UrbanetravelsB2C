# Deployment and Operations Guide

This document provides comprehensive guidance for deploying, monitoring, and maintaining the Urbane Agent travel booking platform.

## Table of Contents
1. [Environment Setup](#environment-setup)
2. [Pre-Deployment Checklist](#pre-deployment-checklist)
3. [Deployment Process](#deployment-process)
4. [Configuration Management](#configuration-management)
5. [Database Management](#database-management)
6. [Monitoring and Logging](#monitoring-and-logging)
7. [Security Configuration](#security-configuration)
8. [Backup and Recovery](#backup-and-recovery)
9. [Performance Optimization](#performance-optimization)
10. [Troubleshooting Guide](#troubleshooting-guide)
11. [Maintenance Procedures](#maintenance-procedures)
12. [Scaling Considerations](#scaling-considerations)

---

## Environment Setup

### System Requirements

#### Production Environment
- **OS**: Linux (Ubuntu 20.04 LTS or newer recommended)
- **Node.js**: Version 16.x or newer
- **Database**: MySQL 8.0 or newer
- **Memory**: Minimum 4GB RAM (8GB recommended)
- **Storage**: Minimum 50GB SSD (100GB recommended)
- **CPU**: Minimum 2 cores (4 cores recommended)

#### Development Environment
- **OS**: Windows 10/11, macOS, or Linux
- **Node.js**: Version 16.x or newer
- **Database**: MySQL 8.0 or newer
- **Memory**: Minimum 8GB RAM
- **Storage**: Minimum 20GB available space

### Directory Structure
```
/opt/urbane-agent/
├── application/
│   ├── frontend/          # React application
│   ├── backend/           # Node.js API server
│   └── shared/            # Shared configurations
├── data/
│   ├── uploads/           # User uploaded files
│   ├── logs/              # Application logs
│   └── backups/           # Database backups
├── config/
│   ├── nginx/             # Nginx configurations
│   ├── ssl/               # SSL certificates
│   └── env/               # Environment files
└── scripts/
    ├── deploy.sh          # Deployment script
    ├── backup.sh          # Backup script
    └── health-check.sh    # Health monitoring script
```

### User and Permissions
```bash
# Create application user
sudo useradd -r -s /bin/false urbane-agent
sudo mkdir -p /opt/urbane-agent
sudo chown -R urbane-agent:urbane-agent /opt/urbane-agent
sudo chmod 755 /opt/urbane-agent
```

---

## Pre-Deployment Checklist

### Code Preparation
- [ ] All code reviewed and approved
- [ ] Unit tests passing (minimum 80% coverage)
- [ ] Integration tests passing
- [ ] Security audit completed
- [ ] Dependencies updated and vulnerabilities resolved
- [ ] Environment-specific configurations prepared
- [ ] Database migration scripts tested

### Infrastructure Preparation
- [ ] Server provisioned and configured
- [ ] Database server setup and accessible
- [ ] SSL certificates obtained and validated
- [ ] DNS records configured
- [ ] Firewall rules configured
- [ ] Load balancer configured (if applicable)
- [ ] CDN setup (if applicable)

### External Services
- [ ] Travelport API credentials verified
- [ ] Payment gateway credentials verified
- [ ] Email service configured
- [ ] SMS service configured (if applicable)
- [ ] Third-party hotel APIs verified
- [ ] Backup storage configured

---

## Deployment Process

### Automated Deployment Script

```bash
#!/bin/bash
# deploy.sh - Automated deployment script

set -e

# Configuration
APP_DIR="/opt/urbane-agent"
BACKUP_DIR="$APP_DIR/data/backups"
REPO_URL="https://github.com/your-org/urbane-agent.git"
BRANCH="main"
NODE_VERSION="18.x"

echo "Starting deployment process..."

# Create backup of current deployment
if [ -d "$APP_DIR/application" ]; then
    echo "Creating backup of current deployment..."
    tar -czf "$BACKUP_DIR/deployment-$(date +%Y%m%d_%H%M%S).tar.gz" -C "$APP_DIR" application
fi

# Stop services
echo "Stopping services..."
sudo systemctl stop urbane-agent-backend
sudo systemctl stop nginx

# Pull latest code
echo "Pulling latest code..."
cd "$APP_DIR/application"
git fetch origin
git reset --hard origin/$BRANCH

# Install dependencies
echo "Installing backend dependencies..."
cd backend
npm ci --production

echo "Installing frontend dependencies..."
cd ../frontend
npm ci

# Build frontend
echo "Building frontend..."
npm run build

# Database migrations
echo "Running database migrations..."
cd ../backend
npm run migrate:prod

# Update configurations
echo "Updating configurations..."
cp "$APP_DIR/config/env/.env.production" "$APP_DIR/application/backend/.env"

# Set permissions
echo "Setting permissions..."
sudo chown -R urbane-agent:urbane-agent "$APP_DIR/application"
sudo chmod -R 755 "$APP_DIR/application"

# Start services
echo "Starting services..."
sudo systemctl start urbane-agent-backend
sudo systemctl start nginx

# Health check
echo "Performing health check..."
sleep 10
if curl -f http://localhost:3000/api/health; then
    echo "Deployment successful!"
else
    echo "Health check failed! Rolling back..."
    # Rollback logic here
    exit 1
fi

echo "Deployment completed successfully!"
```

### Manual Deployment Steps

#### 1. Backend Deployment
```bash
# Navigate to backend directory
cd /opt/urbane-agent/application/backend

# Install dependencies
npm ci --production

# Run database migrations
npm run migrate:prod

# Start the application
pm2 start ecosystem.config.js --env production
```

#### 2. Frontend Deployment
```bash
# Navigate to frontend directory
cd /opt/urbane-agent/application/frontend

# Install dependencies
npm ci

# Build for production
npm run build

# Copy built files to web server directory
sudo cp -r dist/* /var/www/urbane-agent/
sudo chown -R www-data:www-data /var/www/urbane-agent/
```

#### 3. Nginx Configuration
```nginx
# /etc/nginx/sites-available/urbane-agent
server {
    listen 80;
    server_name urbane-agent.com www.urbane-agent.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name urbane-agent.com www.urbane-agent.com;

    ssl_certificate /opt/urbane-agent/config/ssl/urbane-agent.crt;
    ssl_certificate_key /opt/urbane-agent/config/ssl/urbane-agent.key;

    # Frontend
    location / {
        root /var/www/urbane-agent;
        index index.html;
        try_files $uri $uri/ /index.html;
        
        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # Backend API
    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
    }

    # File uploads
    location /uploads/ {
        root /opt/urbane-agent/data;
        expires 1M;
        add_header Cache-Control "public";
    }
}
```

---

## Configuration Management

### Environment Variables

#### Production Environment (.env.production)
```bash
# Database Configuration
DB1_NAME=adminurbane
DB2_NAME=agenturbane
DB_HOST=db.urbane-agent.internal
DB_USER=urbane_user
DB_PASSWORD=secure_password_here
DB_DIALECT=mysql
DB_POOL_MAX=20
DB_POOL_MIN=0
DB_POOL_ACQUIRE=30000
DB_POOL_IDLE=10000

# Server Configuration
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# Security
JWT_SECRET=your_jwt_secret_here
BCRYPT_ROUNDS=12
CORS_ORIGIN=https://urbane-agent.com

# Travelport API
TRAVELPORT_USERNAME=your_username
TRAVELPORT_PASSWORD=your_password
TRAVELPORT_APP_KEY=your_app_key
TRAVELPORT_APP_SECRET=your_app_secret
TRAVELPORT_ACCESS_GROUP=your_access_group
TRAVELPORT_PCC=your_pcc
TRAVELPORT_ENDPOINT=https://americas.universal-api.travelport.com

# Payment Gateway
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_SECRET=your_razorpay_secret

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=notifications@urbane-agent.com
SMTP_PASSWORD=email_password_here

# File Upload
UPLOAD_PATH=/opt/urbane-agent/data/uploads
MAX_FILE_SIZE=10485760  # 10MB
ALLOWED_IMAGE_TYPES=jpg,jpeg,png,gif
ALLOWED_DOC_TYPES=pdf,doc,docx

# Logging
LOG_LEVEL=info
LOG_FILE=/opt/urbane-agent/data/logs/app.log
ERROR_LOG_FILE=/opt/urbane-agent/data/logs/error.log
```

#### Staging Environment (.env.staging)
```bash
# Similar to production but with staging-specific values
NODE_ENV=staging
DB_HOST=staging-db.urbane-agent.internal
CORS_ORIGIN=https://staging.urbane-agent.com
LOG_LEVEL=debug
```

### PM2 Configuration (ecosystem.config.js)
```javascript
module.exports = {
  apps: [{
    name: 'urbane-agent-backend',
    script: 'server.js',
    cwd: '/opt/urbane-agent/application/backend',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'development'
    },
    env_production: {
      NODE_ENV: 'production'
    },
    error_file: '/opt/urbane-agent/data/logs/pm2-error.log',
    out_file: '/opt/urbane-agent/data/logs/pm2-out.log',
    log_file: '/opt/urbane-agent/data/logs/pm2-combined.log',
    time: true,
    max_memory_restart: '1G',
    node_args: '--max_old_space_size=4096'
  }]
};
```

---

## Database Management

### Database Setup Script
```sql
-- Create databases
CREATE DATABASE IF NOT EXISTS adminurbane CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS agenturbane CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create user with appropriate privileges
CREATE USER IF NOT EXISTS 'urbane_user'@'%' IDENTIFIED BY 'secure_password_here';
GRANT SELECT, INSERT, UPDATE, DELETE ON adminurbane.* TO 'urbane_user'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE ON agenturbane.* TO 'urbane_user'@'%';
FLUSH PRIVILEGES;

-- Set MySQL configurations for production
SET GLOBAL innodb_buffer_pool_size = 2147483648; -- 2GB
SET GLOBAL max_connections = 300;
SET GLOBAL wait_timeout = 28800;
SET GLOBAL interactive_timeout = 28800;
```

### Migration Management
```bash
# Run migrations
npm run migrate:prod

# Rollback migrations (if needed)
npm run migrate:rollback

# Seed database with initial data
npm run seed:prod
```

### Database Monitoring
```sql
-- Monitor database performance
SELECT 
    SCHEMA_NAME as 'Database',
    ROUND(SUM(DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024, 2) as 'Size (MB)'
FROM information_schema.SCHEMATA s
LEFT JOIN information_schema.TABLES t ON s.SCHEMA_NAME = t.TABLE_SCHEMA
WHERE s.SCHEMA_NAME IN ('adminurbane', 'agenturbane')
GROUP BY s.SCHEMA_NAME;

-- Check connection status
SHOW PROCESSLIST;

-- Monitor slow queries
SELECT * FROM mysql.slow_log ORDER BY start_time DESC LIMIT 10;
```

---

## Monitoring and Logging

### Application Monitoring with PM2
```bash
# Monitor application status
pm2 status

# View logs
pm2 logs urbane-agent-backend

# Monitor resource usage
pm2 monit

# Restart application if needed
pm2 restart urbane-agent-backend
```

### System Monitoring Setup

#### Install monitoring tools
```bash
# Install Node Exporter for system metrics
sudo apt-get install prometheus-node-exporter

# Install PM2 monitoring
pm2 install pm2-server-monit
```

#### Health Check Endpoint
```javascript
// Add to backend routes
app.get('/api/health', async (req, res) => {
  const health = {
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV,
    version: process.env.npm_package_version,
    checks: {
      database: 'OK',
      travelport: 'OK',
      fileSystem: 'OK'
    }
  };

  try {
    // Test database connection
    await sequelize.authenticate();
    
    // Test file system
    const fs = require('fs');
    fs.accessSync(process.env.UPLOAD_PATH, fs.constants.W_OK);
    
    res.status(200).json(health);
  } catch (error) {
    health.status = 'ERROR';
    health.error = error.message;
    res.status(500).json(health);
  }
});
```

### Log Management

#### Logrotate Configuration
```bash
# /etc/logrotate.d/urbane-agent
/opt/urbane-agent/data/logs/*.log {
    daily
    rotate 30
    compress
    delaycompress
    missingok
    notifempty
    create 644 urbane-agent urbane-agent
    postrotate
        pm2 reloadLogs
    endscript
}
```

#### Winston Logger Configuration
```javascript
// logger.js
const winston = require('winston');
const path = require('path');

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'urbane-agent' },
  transports: [
    new winston.transports.File({
      filename: path.join(process.env.LOG_PATH, 'error.log'),
      level: 'error'
    }),
    new winston.transports.File({
      filename: path.join(process.env.LOG_PATH, 'combined.log')
    })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple()
  }));
}

module.exports = logger;
```

---

## Security Configuration

### SSL/TLS Configuration
```bash
# Generate SSL certificate (using Let's Encrypt)
sudo certbot certonly --nginx -d urbane-agent.com -d www.urbane-agent.com

# Auto-renewal cron job
echo "0 12 * * * /usr/bin/certbot renew --quiet" | sudo crontab -
```

### Firewall Configuration (UFW)
```bash
# Enable UFW
sudo ufw enable

# Allow SSH
sudo ufw allow ssh

# Allow HTTP and HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Allow MySQL (from specific IPs only)
sudo ufw allow from 10.0.0.0/24 to any port 3306

# Deny all other incoming traffic
sudo ufw default deny incoming
sudo ufw default allow outgoing
```

### Security Headers (Nginx)
```nginx
# Add to server block
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "no-referrer-when-downgrade" always;
add_header Content-Security-Policy "default-src 'self' http: https: ws: wss: data: blob: 'unsafe-inline'; frame-ancestors 'self';" always;
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
```

### Rate Limiting
```javascript
// Add to Express app
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

app.use('/api/', limiter);
```

---

## Backup and Recovery

### Automated Backup Script
```bash
#!/bin/bash
# backup.sh - Database and file backup script

set -e

BACKUP_DIR="/opt/urbane-agent/data/backups"
DATE=$(date +%Y%m%d_%H%M%S)
DB_USER="urbane_user"
DB_PASS="secure_password_here"
DB_HOST="localhost"

# Create backup directory
mkdir -p "$BACKUP_DIR/$DATE"

# Database backups
echo "Backing up databases..."
mysqldump -h "$DB_HOST" -u "$DB_USER" -p"$DB_PASS" adminurbane > "$BACKUP_DIR/$DATE/adminurbane_$DATE.sql"
mysqldump -h "$DB_HOST" -u "$DB_USER" -p"$DB_PASS" agenturbane > "$BACKUP_DIR/$DATE/agenturbane_$DATE.sql"

# File uploads backup
echo "Backing up uploaded files..."
tar -czf "$BACKUP_DIR/$DATE/uploads_$DATE.tar.gz" -C /opt/urbane-agent/data uploads

# Application backup
echo "Backing up application..."
tar -czf "$BACKUP_DIR/$DATE/application_$DATE.tar.gz" -C /opt/urbane-agent application

# Compress entire backup
echo "Compressing backup..."
tar -czf "$BACKUP_DIR/backup_$DATE.tar.gz" -C "$BACKUP_DIR" "$DATE"
rm -rf "$BACKUP_DIR/$DATE"

# Clean old backups (keep 30 days)
find "$BACKUP_DIR" -name "backup_*.tar.gz" -mtime +30 -delete

echo "Backup completed: backup_$DATE.tar.gz"
```

### Backup Cron Job
```bash
# Add to crontab (daily at 2 AM)
0 2 * * * /opt/urbane-agent/scripts/backup.sh >> /opt/urbane-agent/data/logs/backup.log 2>&1
```

### Recovery Procedures

#### Database Recovery
```bash
# Stop application
pm2 stop urbane-agent-backend

# Restore database
mysql -h localhost -u urbane_user -p adminurbane < adminurbane_backup.sql
mysql -h localhost -u urbane_user -p agenturbane < agenturbane_backup.sql

# Start application
pm2 start urbane-agent-backend
```

#### Application Recovery
```bash
# Extract backup
tar -xzf backup_20240101_020000.tar.gz

# Restore application
cp -r backup_20240101_020000/application/* /opt/urbane-agent/application/
chown -R urbane-agent:urbane-agent /opt/urbane-agent/application

# Restore uploads
tar -xzf backup_20240101_020000/uploads_20240101_020000.tar.gz -C /opt/urbane-agent/data/
```

---

## Performance Optimization

### Node.js Performance Tuning
```javascript
// server.js optimizations
const cluster = require('cluster');
const numCPUs = require('os').cpus().length;

if (cluster.isMaster && process.env.NODE_ENV === 'production') {
  // Fork workers
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }

  cluster.on('exit', (worker) => {
    console.log(`Worker ${worker.process.pid} died`);
    cluster.fork();
  });
} else {
  // Worker process
  const app = require('./app');
  
  // Graceful shutdown
  process.on('SIGTERM', () => {
    console.log('SIGTERM received, shutting down gracefully');
    server.close(() => {
      process.exit(0);
    });
  });
}
```

### Database Performance Tuning
```sql
-- MySQL performance configuration
SET GLOBAL innodb_buffer_pool_size = 2147483648;  -- 2GB
SET GLOBAL innodb_log_file_size = 268435456;      -- 256MB
SET GLOBAL innodb_flush_log_at_trx_commit = 2;
SET GLOBAL query_cache_size = 134217728;          -- 128MB
SET GLOBAL tmp_table_size = 134217728;            -- 128MB
SET GLOBAL max_heap_table_size = 134217728;       -- 128MB

-- Add indexes for frequently queried columns
CREATE INDEX idx_flight_bookings_agent_id ON FlightBookings(agentId);
CREATE INDEX idx_flight_bookings_status ON FlightBookings(status);
CREATE INDEX idx_flight_bookings_created_at ON FlightBookings(createdAt);
CREATE INDEX idx_search_requests_agent_id ON SearchRequests(agentId);
```

### Nginx Performance Tuning
```nginx
# /etc/nginx/nginx.conf
worker_processes auto;
worker_connections 4096;

# Enable gzip compression
gzip on;
gzip_vary on;
gzip_min_length 1024;
gzip_types
    text/plain
    text/css
    text/xml
    text/javascript
    application/javascript
    application/xml+rss
    application/json;

# Enable caching
proxy_cache_path /var/cache/nginx levels=1:2 keys_zone=my_cache:10m max_size=10g 
                 inactive=60m use_temp_path=off;

# Rate limiting
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
```

### Caching Strategy
```javascript
// Redis caching for frequent queries
const Redis = require('redis');
const redis = Redis.createClient(process.env.REDIS_URL);

const cacheMiddleware = (duration = 300) => {
  return async (req, res, next) => {
    const key = `cache:${req.originalUrl}`;
    
    try {
      const cached = await redis.get(key);
      if (cached) {
        return res.json(JSON.parse(cached));
      }
    } catch (error) {
      console.error('Cache error:', error);
    }
    
    res.sendResponse = res.json;
    res.json = (body) => {
      redis.setex(key, duration, JSON.stringify(body));
      res.sendResponse(body);
    };
    
    next();
  };
};

// Use caching for expensive queries
app.get('/api/airports', cacheMiddleware(3600), getAirports);
app.get('/api/cities', cacheMiddleware(3600), getCities);
```

---

## Troubleshooting Guide

### Common Issues and Solutions

#### 1. Application Won't Start
**Symptoms:**
- PM2 shows application as stopped or errored
- Health check endpoint returns 500 error

**Diagnosis:**
```bash
# Check PM2 logs
pm2 logs urbane-agent-backend --lines 100

# Check system resources
htop
df -h

# Test database connection
mysql -h localhost -u urbane_user -p -e "SELECT 1;"
```

**Solutions:**
- Check environment variables are correctly set
- Verify database connectivity
- Ensure sufficient disk space and memory
- Check for port conflicts

#### 2. Database Connection Issues
**Symptoms:**
- "connect ECONNREFUSED" errors
- Authentication failures
- Timeout errors

**Diagnosis:**
```bash
# Check MySQL service status
sudo systemctl status mysql

# Test connection
mysql -h DB_HOST -u DB_USER -p

# Check MySQL error logs
sudo tail -f /var/log/mysql/error.log
```

**Solutions:**
- Restart MySQL service
- Check user privileges
- Verify firewall rules
- Increase connection timeout values

#### 3. High Memory Usage
**Symptoms:**
- Application restarts frequently
- PM2 shows memory limit exceeded
- System becomes unresponsive

**Diagnosis:**
```bash
# Monitor memory usage
pm2 monit
free -h
top -p $(pgrep node)

# Check for memory leaks
node --inspect server.js
```

**Solutions:**
- Increase PM2 memory limit
- Implement proper garbage collection
- Add memory profiling
- Optimize database queries

#### 4. File Upload Issues
**Symptoms:**
- Upload requests fail
- Files not saved correctly
- Permission denied errors

**Diagnosis:**
```bash
# Check upload directory permissions
ls -la /opt/urbane-agent/data/uploads

# Check disk space
df -h /opt/urbane-agent/data

# Test file write permissions
sudo -u urbane-agent touch /opt/urbane-agent/data/uploads/test.txt
```

**Solutions:**
- Fix directory permissions
- Ensure sufficient disk space
- Check upload size limits
- Verify multer configuration

#### 5. External API Integration Failures
**Symptoms:**
- Travelport API authentication failures
- Flight search returns empty results
- Booking failures

**Diagnosis:**
```bash
# Test API connectivity
curl -X POST https://americas.universal-api.travelport.com/test

# Check API credentials
grep TRAVELPORT /opt/urbane-agent/application/backend/.env

# Review API logs
grep "travelport" /opt/urbane-agent/data/logs/combined.log
```

**Solutions:**
- Verify API credentials
- Check API endpoint URLs
- Review rate limiting
- Update API integration code

### Performance Issues

#### Slow Database Queries
```sql
-- Enable slow query log
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 2;
SET GLOBAL slow_query_log_file = '/var/log/mysql/slow-query.log';

-- Analyze slow queries
SELECT * FROM mysql.slow_log ORDER BY start_time DESC LIMIT 10;

-- Check table statistics
SHOW TABLE STATUS FROM agenturbane;

-- Optimize tables
OPTIMIZE TABLE FlightBookings;
ANALYZE TABLE FlightBookings;
```

#### High CPU Usage
```bash
# Monitor CPU usage by process
htop
iostat -x 1

# Profile Node.js application
node --prof server.js
node --prof-process isolate-*.log > profile.txt

# Analyze query patterns
mysqladmin processlist
```

### Network Issues

#### SSL Certificate Problems
```bash
# Check certificate validity
openssl x509 -in /opt/urbane-agent/config/ssl/urbane-agent.crt -text -noout

# Test SSL configuration
curl -I https://urbane-agent.com

# Renew Let's Encrypt certificate
sudo certbot renew --dry-run
```

#### DNS Issues
```bash
# Test DNS resolution
nslookup urbane-agent.com
dig urbane-agent.com

# Check hosts file
cat /etc/hosts

# Test connectivity
ping urbane-agent.com
telnet urbane-agent.com 443
```

---

## Maintenance Procedures

### Daily Maintenance Tasks

#### Automated Daily Checks (Cron Job)
```bash
#!/bin/bash
# daily-maintenance.sh

LOG_FILE="/opt/urbane-agent/data/logs/maintenance.log"
DATE=$(date)

echo "[$DATE] Starting daily maintenance..." >> $LOG_FILE

# Check application health
if ! curl -f http://localhost:3000/api/health > /dev/null 2>&1; then
    echo "[$DATE] Health check failed!" >> $LOG_FILE
    # Send alert email
    echo "Application health check failed" | mail -s "Urbane Agent Alert" admin@urbane-agent.com
fi

# Check disk space
DISK_USAGE=$(df /opt/urbane-agent | tail -1 | awk '{print $5}' | sed 's/%//')
if [ $DISK_USAGE -gt 80 ]; then
    echo "[$DATE] Disk usage high: ${DISK_USAGE}%" >> $LOG_FILE
    echo "Disk usage is at ${DISK_USAGE}%" | mail -s "Disk Space Alert" admin@urbane-agent.com
fi

# Check memory usage
MEMORY_USAGE=$(free | grep Mem | awk '{printf("%.2f", $3/$2 * 100.0)}')
if (( $(echo "$MEMORY_USAGE > 85" | bc -l) )); then
    echo "[$DATE] Memory usage high: ${MEMORY_USAGE}%" >> $LOG_FILE
fi

# Clean temporary files
find /tmp -name "*urbane*" -mtime +1 -delete

# Rotate application logs
logrotate /etc/logrotate.d/urbane-agent

echo "[$DATE] Daily maintenance completed." >> $LOG_FILE
```

### Weekly Maintenance Tasks

#### Database Maintenance
```bash
#!/bin/bash
# weekly-db-maintenance.sh

# Optimize database tables
mysql -h localhost -u urbane_user -p << EOF
USE adminurbane;
OPTIMIZE TABLE agents;
ANALYZE TABLE agents;

USE agenturbane;
OPTIMIZE TABLE FlightBookings;
OPTIMIZE TABLE HotelsBookings;
OPTIMIZE TABLE VisaBookings;
ANALYZE TABLE FlightBookings;
ANALYZE TABLE HotelsBookings;
ANALYZE TABLE VisaBookings;
EOF

# Update database statistics
mysqladmin -u urbane_user -p flush-tables
```

#### Security Updates
```bash
# Update system packages
sudo apt update
sudo apt upgrade -y

# Update Node.js dependencies
cd /opt/urbane-agent/application/backend
npm audit fix

cd ../frontend
npm audit fix

# Restart services if needed
sudo systemctl restart urbane-agent-backend
sudo systemctl restart nginx
```

### Monthly Maintenance Tasks

#### Performance Review
```bash
# Generate performance report
node performance-report.js > /opt/urbane-agent/data/logs/performance-$(date +%Y%m).log

# Database size analysis
mysql -u urbane_user -p << EOF
SELECT 
    table_schema AS 'Database',
    table_name AS 'Table',
    ROUND(((data_length + index_length) / 1024 / 1024), 2) AS 'Size (MB)'
FROM information_schema.tables 
WHERE table_schema IN ('adminurbane', 'agenturbane')
ORDER BY (data_length + index_length) DESC;
EOF
```

#### Backup Verification
```bash
# Test backup integrity
LATEST_BACKUP=$(ls -t /opt/urbane-agent/data/backups/backup_*.tar.gz | head -1)
tar -tzf "$LATEST_BACKUP" > /dev/null && echo "Backup integrity OK" || echo "Backup corrupted"

# Test restore procedure (on staging environment)
./test-restore.sh "$LATEST_BACKUP"
```

### Quarterly Maintenance Tasks

#### Security Audit
- Review access logs for suspicious activity
- Update SSL certificates if needed
- Review user permissions and access controls
- Perform penetration testing
- Update security policies and procedures

#### Capacity Planning
- Analyze growth trends
- Review resource utilization
- Plan for scaling requirements
- Update disaster recovery procedures
- Review and update monitoring thresholds

---

## Scaling Considerations

### Horizontal Scaling

#### Load Balancer Configuration (HAProxy)
```
global
    maxconn 4096

defaults
    mode http
    timeout connect 5000ms
    timeout client 50000ms
    timeout server 50000ms

frontend urbane_frontend
    bind *:80
    bind *:443 ssl crt /opt/urbane-agent/config/ssl/urbane-agent.pem
    redirect scheme https if !{ ssl_fc }
    default_backend urbane_backend

backend urbane_backend
    balance roundrobin
    option httpchk GET /api/health
    server web1 10.0.1.10:3000 check
    server web2 10.0.1.11:3000 check
    server web3 10.0.1.12:3000 check
```

#### Database Scaling

**Read Replicas Setup:**
```sql
-- On master server
CREATE USER 'repl_user'@'%' IDENTIFIED BY 'replication_password';
GRANT REPLICATION SLAVE ON *.* TO 'repl_user'@'%';
FLUSH PRIVILEGES;

-- Configure my.cnf on master
[mysqld]
log-bin=mysql-bin
server-id=1
binlog-do-db=adminurbane,agenturbane

-- On slave server
CHANGE MASTER TO
    MASTER_HOST='10.0.1.20',
    MASTER_USER='repl_user',
    MASTER_PASSWORD='replication_password',
    MASTER_LOG_FILE='mysql-bin.000001',
    MASTER_LOG_POS=0;

START SLAVE;
```

**Database Connection Pooling:**
```javascript
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize({
  // ... connection details
  pool: {
    max: 20,
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  dialectOptions: {
    // Configure read replicas
    replication: {
      read: [
        { host: '10.0.1.21', username: 'read_user', password: 'read_password' },
        { host: '10.0.1.22', username: 'read_user', password: 'read_password' }
      ],
      write: { host: '10.0.1.20', username: 'write_user', password: 'write_password' }
    }
  }
});
```

### Vertical Scaling

#### Resource Monitoring and Alerts
```bash
# CPU threshold alert
if [ $(cat /proc/loadavg | cut -d' ' -f1 | cut -d'.' -f1) -gt 4 ]; then
    echo "High CPU load detected" | mail -s "CPU Alert" admin@urbane-agent.com
fi

# Memory threshold alert
MEMORY_PERCENT=$(free | grep Mem | awk '{printf("%.0f", $3/$2 * 100.0)}')
if [ $MEMORY_PERCENT -gt 80 ]; then
    echo "High memory usage: ${MEMORY_PERCENT}%" | mail -s "Memory Alert" admin@urbane-agent.com
fi
```

#### Auto-scaling Scripts
```bash
#!/bin/bash
# auto-scale.sh - Basic auto-scaling logic

CURRENT_LOAD=$(uptime | awk -F'load average:' '{ print $2 }' | cut -d, -f1 | sed 's/^[ \t]*//')
LOAD_THRESHOLD=2.0

if (( $(echo "$CURRENT_LOAD > $LOAD_THRESHOLD" | bc -l) )); then
    echo "High load detected: $CURRENT_LOAD"
    
    # Add more PM2 instances
    pm2 scale urbane-agent-backend +2
    
    # Log scaling action
    echo "$(date): Scaled up due to load: $CURRENT_LOAD" >> /opt/urbane-agent/data/logs/scaling.log
fi
```

### Content Delivery Network (CDN)

#### CDN Configuration for Static Assets
```nginx
# Serve static assets with appropriate cache headers
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
    root /var/www/urbane-agent;
    expires 1y;
    add_header Cache-Control "public, immutable";
    add_header Vary "Accept-Encoding";
    
    # CORS for CDN
    add_header Access-Control-Allow-Origin "*";
    add_header Access-Control-Allow-Methods "GET, OPTIONS";
    add_header Access-Control-Allow-Headers "Origin, X-Requested-With, Content-Type, Accept";
}
```

### Microservices Migration Plan

#### Phase 1: Extract Authentication Service
- Create separate authentication microservice
- Implement JWT token validation
- Update all services to use centralized auth

#### Phase 2: Extract Booking Services
- Separate flight booking service
- Separate hotel booking service  
- Separate visa application service
- Implement service-to-service communication

#### Phase 3: Extract Data Services
- Create dedicated database per service
- Implement event sourcing for data consistency
- Add message queues for async processing

---

## Conclusion

This deployment and operations guide provides comprehensive coverage for managing the Urbane Agent travel booking platform. Regular review and updates of these procedures ensure optimal performance, security, and reliability of the system.

Key points for successful operations:
- Maintain regular backups and test recovery procedures
- Monitor system health and performance continuously
- Keep security configurations up to date
- Plan for scaling based on usage patterns
- Document all changes and maintain operational runbooks

For additional support or questions, refer to the technical team or consult the other documentation files (ARCHITECTURE.md, WORKFLOWS.md, API_SPECIFICATIONS.md) for detailed system information.