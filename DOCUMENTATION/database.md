# Database Setup

MongoDB configuration for local and cloud deployments.

## Option 1: Local MongoDB

### Install MongoDB

**macOS:**

```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Ubuntu/Debian:**

```bash
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
```

**Windows:**

- Download from [MongoDB Download Center](https://www.mongodb.com/try/download/community)
- Run installer
- Start service: `net start MongoDB`

### Configure

```env
MONGODB_URI=mongodb://localhost:27017/placement-cell
```

### Verify Connection

```bash
mongosh
use placement-cell
db.stats()
```

## Option 2: MongoDB Atlas (Cloud)

### Setup

1. Create account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create free cluster (M0)
3. Add database user (Database Access)
4. Whitelist IP (Network Access) - use `0.0.0.0/0` for testing
5. Get connection string (Connect → Connect your application)

### Configure

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/placement-cell?retryWrites=true&w=majority
```

Replace:

- `username` - your database username
- `password` - your database password
- `cluster` - your cluster name

## Seeding Data

### Seed Everything

```bash
npm run seed:all
```

### Individual Seeds

```bash
npm run seed:companies  # 75+ companies
npm run seed:students   # 720 students
npm run seed:demo       # Quick demo data
```

### Custom Seeding

Create your own seed script in `scripts/`:

```typescript
// scripts/seedCustom.ts
import mongoose from "mongoose";
import Student from "../src/models/Student";

async function seed() {
    await mongoose.connect(process.env.MONGODB_URI!);

    await Student.create({
        rollNumber: "S20210001",
        name: "John Doe",
        email: "s20210001@iiits.in",
        // ... other fields
    });

    console.log("Seeded!");
    process.exit(0);
}

seed();
```

Run it:

```bash
npx tsx scripts/seedCustom.ts
```

## Database Management

### View Data

```bash
mongosh
use placement-cell

# List collections
show collections

# Query examples
db.students.find().limit(5)
db.companies.countDocuments()
db.drives.find({ status: 'active' })
```

### Backup

```bash
# Backup
mongodump --uri="mongodb://localhost:27017/placement-cell" --out=./backup

# Restore
mongorestore --uri="mongodb://localhost:27017/placement-cell" ./backup/placement-cell
```

### Clear Data

```bash
mongosh
use placement-cell
db.dropDatabase()
```

## Indexes

The application automatically creates indexes on:

- `students.rollNumber` (unique)
- `students.email` (unique)
- `students.passingOutYear`
- `students.branch`
- `companies.name`

## Performance Tips

- Use Atlas for production (automatic backups, scaling)
- Enable indexes for frequently queried fields
- Use connection pooling (handled by Mongoose)
- Monitor slow queries in Atlas dashboard

## Troubleshooting

**Connection timeout:**

- Check MongoDB is running
- Verify network access (Atlas)
- Check firewall settings

**Authentication failed:**

- Verify username/password
- Check user has correct permissions
- Ensure database name is correct

**Slow queries:**

- Check indexes: `db.collection.getIndexes()`
- Use explain: `db.collection.find().explain()`
