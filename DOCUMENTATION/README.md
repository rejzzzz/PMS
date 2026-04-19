# Documentation

Complete documentation for the Placement Cell Automation System.

## Quick Links

- **[Setup Guide](./setup.md)** - Get started in 10 minutes
- **[Environment Configuration](./environment.md)** - All environment variables explained
- **[Database Setup](./database.md)** - MongoDB configuration
- **[Google Integration](./google-integration.md)** - Sheets sync & OAuth
- **[Email Setup](./email-setup.md)** - Configure notifications
- **[Deployment](./deployment.md)** - Production deployment
- **[API Reference](./api-reference.md)** - REST API documentation
- **[Troubleshooting](./troubleshooting.md)** - Common issues & solutions

## Getting Started

New to the project? Follow this path:

1. **[Setup Guide](./setup.md)** - Install and run locally
2. **[Environment Configuration](./environment.md)** - Configure your environment
3. **[Database Setup](./database.md)** - Setup MongoDB
4. Start building!

## For Administrators

Setting up for your institution:

1. Complete basic setup (above)
2. **[Google Integration](./google-integration.md)** - Sync student data
3. **[Email Setup](./email-setup.md)** - Enable notifications
4. **[Deployment](./deployment.md)** - Deploy to production

## For Developers

Building features or fixing bugs:

1. **[API Reference](./api-reference.md)** - Understand the API
2. **[Troubleshooting](./troubleshooting.md)** - Debug issues
3. Check the main [README](../README.md) for project structure

## Common Tasks

### First Time Setup

```bash
git clone <repo>
cd placement-cell-automation
npm install
cp .env.example .env.local
# Edit .env.local with your values
npm run dev
```

### Add Demo Data

```bash
npm run seed:demo
```

### Deploy to Production

See [Deployment Guide](./deployment.md)

### Fix Common Issues

See [Troubleshooting Guide](./troubleshooting.md)

## Project Structure

```
placement-cell-automation/
├── src/
│   ├── app/              # Next.js pages & API routes
│   ├── components/       # React components
│   ├── models/          # Database models
│   └── lib/             # Utilities
├── scripts/             # Database seeding
├── public/              # Static files
└── DOCUMENTATION/       # You are here
```

## Tech Stack

- **Framework:** Next.js 15
- **Database:** MongoDB
- **Auth:** NextAuth.js
- **Styling:** Tailwind CSS
- **Language:** TypeScript

## Support

- **Issues:** Check [Troubleshooting](./troubleshooting.md)
- **Questions:** Open a GitHub issue
- **Updates:** Check the main [README](../README.md)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is private and proprietary.
