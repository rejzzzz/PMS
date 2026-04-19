# Troubleshooting Guide

Common issues and solutions.

## Installation Issues

### npm install fails

**Error:** `ERESOLVE unable to resolve dependency tree`

**Solution:**

```bash
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

### Port 3000 already in use

**Error:** `Port 3000 is already in use`

**Solution:**

```bash
# Find and kill process
lsof -ti:3000 | xargs kill -9

# Or use different port
PORT=3001 npm run dev
```

## Database Issues

### MongoDB connection failed

**Error:** `MongooseServerSelectionError: connect ECONNREFUSED`

**Check if MongoDB is running:**

```bash
# macOS/Linux
sudo systemctl status mongod

# Windows
sc query MongoDB
```

**Start MongoDB:**

```bash
# macOS/Linux
sudo systemctl start mongod

# Windows
net start MongoDB
```

**Verify connection string:**

```env
# Local
MONGODB_URI=mongodb://localhost:27017/placement-cell

# Atlas - check username, password, cluster name
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/dbname
```

### Authentication failed

**Error:** `MongoServerError: Authentication failed`

**Solutions:**

- Verify username and password in connection string
- Check user has correct permissions in MongoDB
- For Atlas: verify IP whitelist includes your IP

### Database not found

**Solution:**
MongoDB creates databases automatically. Just ensure:

```bash
mongosh
use placement-cell
db.stats()  # Should show database info
```

## Authentication Issues

### NextAuth error: NO_SECRET

**Error:** `[next-auth][error][NO_SECRET]`

**Solution:**
Add to `.env.local`:

```env
NEXTAUTH_SECRET=your_random_secret_here
```

Generate secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Login not working

**Check:**

1. Verify credentials are correct
2. Check user exists in database:
    ```bash
    mongosh
    use placement-cell
    db.students.findOne({ email: "user@iiits.in" })
    ```
3. Check password is hashed (should start with `$2a$` or `$2b$`)

### Session not persisting

**Solution:**
Ensure `NEXTAUTH_URL` matches your application URL:

```env
# Development
NEXTAUTH_URL=http://localhost:3000

# Production
NEXTAUTH_URL=https://yourdomain.com
```

## Google Integration Issues

### Google Sheets sync fails

**Error:** `Error: No key or keyFile set`

**Solution:**

1. Verify `GOOGLE_PRIVATE_KEY` is set correctly
2. Ensure it includes `\n` characters:
    ```env
    GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour_Key\n-----END PRIVATE KEY-----\n"
    ```
3. Wrap in quotes

**Error:** `Insufficient permissions`

**Solution:**

- Share sheet with service account email
- Grant "Editor" access
- Verify Sheets API is enabled in Google Cloud Console

### OAuth redirect error

**Error:** `redirect_uri_mismatch`

**Solution:**

1. Go to Google Cloud Console → Credentials
2. Edit OAuth Client
3. Add exact redirect URI:
    ```
    http://localhost:3000/api/auth/callback/google
    ```
4. Match protocol (http vs https) exactly

## Email Issues

### Email not sending

**Error:** `Invalid login: 535-5.7.8`

**Solution for Gmail:**

1. Enable 2-Factor Authentication
2. Generate App Password (not regular password)
3. Use app password in `.env.local`:
    ```env
    EMAIL_PASS=your_16_char_app_password
    ```

**Error:** `Connection timeout`

**Solution:**

- Check firewall settings
- Try different port:
    ```env
    EMAIL_PORT=465
    EMAIL_SECURE=true
    ```

### Emails going to spam

**Solutions:**

- Use verified domain email
- Add SPF/DKIM records to domain
- Use dedicated email service (SendGrid, Mailgun)
- Avoid spam trigger words in subject/body

## Build Issues

### Build fails with type errors

**Solution:**

```bash
# Clear cache
rm -rf .next

# Reinstall dependencies
rm -rf node_modules
npm install

# Try build again
npm run build
```

### Module not found

**Error:** `Module not found: Can't resolve 'xyz'`

**Solution:**

```bash
npm install xyz
# or if it's a dev dependency
npm install -D xyz
```

## Runtime Issues

### Page not loading / 404 error

**Check:**

1. Verify route exists in `src/app/`
2. Check file naming (page.tsx, not Page.tsx)
3. Restart dev server

### API route not working

**Check:**

1. Route file is named `route.ts` (not `api.ts`)
2. Exports correct HTTP methods (GET, POST, etc.)
3. Check console for errors

### Infinite redirect loop

**Solution:**
Check middleware in `middleware.ts`:

- Ensure auth checks don't redirect authenticated users
- Verify redirect paths are correct

## Performance Issues

### Slow page loads

**Solutions:**

1. Check database queries (add indexes)
2. Enable caching
3. Optimize images
4. Use pagination for large lists

### High memory usage

**Solutions:**

1. Limit query results
2. Use pagination
3. Close database connections properly
4. Check for memory leaks in components

## Docker Issues

### Container won't start

**Check logs:**

```bash
docker-compose logs app
```

**Common issues:**

- Environment variables not set
- Port already in use
- MongoDB not ready (add `depends_on`)

### Can't connect to MongoDB

**Solution:**
Use service name in connection string:

```env
MONGODB_URI=mongodb://mongo:27017/placement-cell
```

## Production Issues

### 502 Bad Gateway

**Check:**

1. Application is running: `pm2 status`
2. Nginx config is correct
3. Application logs: `pm2 logs`

### SSL certificate error

**Renew certificate:**

```bash
sudo certbot renew
sudo systemctl reload nginx
```

### Application crashes

**Check logs:**

```bash
# PM2
pm2 logs placement-cell

# Docker
docker-compose logs -f

# System logs
journalctl -u placement-cell
```

## Getting Help

If you can't resolve an issue:

1. **Check logs** - Most errors are logged
2. **Search GitHub Issues** - Someone may have had the same problem
3. **Check documentation** - Review relevant docs
4. **Ask for help** - Create a GitHub issue with:
    - Error message
    - Steps to reproduce
    - Environment details (OS, Node version, etc.)
    - Relevant logs

## Debug Mode

Enable verbose logging:

```env
NODE_ENV=development
DEBUG=*
```

Check specific modules:

```env
DEBUG=mongoose:*  # MongoDB queries
DEBUG=next-auth:* # Authentication
```

## Useful Commands

```bash
# Check Node version
node --version

# Check npm version
npm --version

# Check MongoDB connection
mongosh --eval "db.version()"

# Check port usage
lsof -i :3000

# Check environment variables
printenv | grep MONGODB

# Test API endpoint
curl -v http://localhost:3000/api/students

# Check disk space
df -h

# Check memory usage
free -h
```
