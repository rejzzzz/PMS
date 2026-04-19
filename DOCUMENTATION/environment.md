# Environment Configuration

Complete reference for all environment variables.

## Required Variables

### Database

```env
MONGODB_URI=mongodb://localhost:27017/placement-cell
```

- Local: `mongodb://localhost:27017/placement-cell`
- Atlas: `mongodb+srv://user:pass@cluster.mongodb.net/dbname`

### Authentication

```env
JWT_SECRET=your_secure_random_string
NEXTAUTH_SECRET=another_secure_random_string
NEXTAUTH_URL=http://localhost:3000
```

Generate secure keys:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Optional Variables

### Google OAuth

```env
GOOGLE_CLIENT_ID=your_client_id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_client_secret
```

### Google Sheets Sync

```env
GOOGLE_SHEET_ID=your_sheet_id
GOOGLE_SERVICE_ACCOUNT_EMAIL=service-account@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

### Email Notifications

```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

### Development Settings

```env
NODE_ENV=development
NEXT_PUBLIC_DEV_MODE=false
NEXTAUTH_DEV_BYPASS=false
NEXT_PUBLIC_DATA_MODE=live
```

## Environment Files

- `.env.local` - Local development (gitignored)
- `.env.production` - Production settings (gitignored)
- `.env.example` - Template for team members

## Example .env.local

```env
# Database
MONGODB_URI=mongodb://localhost:27017/placement-cell

# Auth
JWT_SECRET=abc123xyz789
NEXTAUTH_SECRET=def456uvw012
NEXTAUTH_URL=http://localhost:3000

# Development
NODE_ENV=development
NEXT_PUBLIC_DEV_MODE=false
```

## Security Notes

- Never commit `.env.local` or `.env.production`
- Use strong random strings for secrets
- Rotate secrets periodically
- Use different secrets for dev/staging/prod
