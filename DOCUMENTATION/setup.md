# Quick Setup Guide

Get the Placement Cell Automation System running in under 10 minutes.

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Git

## Installation

1. Clone and install:

```bash
git clone <repository-url>
cd placement-cell-automation
npm install
```

2. Create `.env.local`:

```env
MONGODB_URI=mongodb://localhost:27017/placement-cell
JWT_SECRET=your_random_secret_here
NEXTAUTH_SECRET=your_nextauth_secret_here
NEXTAUTH_URL=http://localhost:3000
```

3. Start MongoDB (if local):

```bash
# macOS/Linux
sudo systemctl start mongod

# Windows
net start MongoDB
```

4. Run the app:

```bash
npm run dev
```

Visit `http://localhost:3000`

## Quick Test with Demo Data

```bash
npm run seed:demo
```

This creates sample students, companies, and drives for testing.

## Next Steps

- [Environment Configuration](./environment.md) - Detailed env setup
- [Database Setup](./database.md) - MongoDB configuration
- [Google Integration](./google-integration.md) - Sheets & OAuth setup
- [Email Setup](./email-setup.md) - Configure notifications
- [Deployment](./deployment.md) - Production deployment guide

## Common Issues

**MongoDB connection failed?**

- Check if MongoDB is running: `mongosh`
- Verify `MONGODB_URI` in `.env.local`

**Port 3000 already in use?**

```bash
# Change port
PORT=3001 npm run dev
```

**Module not found errors?**

```bash
rm -rf node_modules .next
npm install
```
