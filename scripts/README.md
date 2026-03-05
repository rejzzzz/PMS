# Database Seeding Scripts

This directory contains scripts to populate your database with realistic test data for development and testing purposes.

## Available Scripts

### 1. Seed Companies (`seedCompanies.ts`)

Seeds 75+ realistic companies across various industries.

```bash
npm run seed:companies
```

**Data Generated:**

- Tech giants (Google, Microsoft, Amazon, etc.)
- Product companies (Adobe, Salesforce, Oracle, etc.)
- Unicorns & startups (Flipkart, Paytm, Swiggy, etc.)
- Consulting firms (Deloitte, EY, PwC, etc.)
- Financial services (Goldman Sachs, Morgan Stanley, etc.)
- Service companies (TCS, Infosys, Wipro, etc.)

**Fields Populated:**

- Company name, website, LinkedIn URL
- Industry classification
- Office address (various Indian cities)
- Company description
- 1-3 HR contacts per company with realistic details

### 2. Seed Students (`seedStudents.ts`)

Seeds 720 students across 6 batches (2019-2024) with realistic placement data.

```bash
npm run seed:students
```

**Data Generated:**

- 120 students per batch (2019, 2020, 2021, 2022, 2023, 2024)
- Roll numbers: S{year}{0001-0120}
- Realistic Indian names
- Email format: rollnumber@iiits.in

**Fields Populated:**

- Personal: name, gender, caste, mobile, email
- Academic: branch (CSE/ECE/AI-DS), CGPA (5.5-10.0), backlogs, attendance
- Eligibility: placement opted, eligibility status, attendance
- Placement: placed status, CTC (3.5-45 LPA), stipend, offers
- Multiple offers for some students
- Realistic placement rates based on CGPA and batch year

**Placement Distribution:**

- Older batches (2019-2022): Higher placement rates
- CGPA >= 8.0: ~90% placement probability
- CGPA >= 7.0: ~70% placement probability
- CGPA < 7.0: ~50% placement probability

### 3. Seed All (`seedAll.ts`)

Runs both company and student seeding in the correct order.

```bash
npm run seed:all
```

This is the recommended way to seed your database as it:

1. Seeds companies first (required for student offer references)
2. Then seeds students with proper company references
3. Provides a complete summary at the end

### 4. Seed Demo Data (`seedDemoData.ts`)

Seeds data from `public/demoData.json` (existing script).

```bash
npm run seed:demo
```

## Prerequisites

1. Make sure your `.env.local` file has the `MONGODB_URI` set:

    ```
    MONGODB_URI=mongodb://localhost:27017/yourdb
    ```

2. Ensure your MongoDB server is running

3. Install dependencies if not already done:
    ```bash
    npm install
    ```

## Usage Examples

### Fresh Database Setup

```bash
# Seed everything from scratch
npm run seed:all
```

### Update Only Companies

```bash
npm run seed:companies
```

### Update Only Students

```bash
npm run seed:students
```

## Testing Filter Functionality

After seeding, you can test various filter scenarios:

### Student Filters

- **By Batch**: Filter students from batch 2019, 2020, etc.
- **By CTC Range**: Students placed above 10 LPA, 15 LPA, etc.
- **By Branch**: CSE, ECE, AI/DS students
- **By CGPA**: Students with CGPA > 8.0, 7.0, etc.
- **By Placement Status**: Placed vs not placed
- **By Gender**: Male, Female, Other
- **By Eligibility**: Eligible vs not eligible
- **By Offer Type**: Internship, Full-Time, PPO
- **Multiple Offers**: Students with 2+ offers

### Company Filters

- **By Industry**: IT, Fintech, E-commerce, Consulting, etc.
- **By Location**: Bangalore, Hyderabad, Pune, etc.
- **By Recruitment History**: Companies that hired in specific years
- **By Number of Hires**: Companies with most placements

### Complex Queries Examples

```
"How many students from batch 2019 got placed above 10 LPA?"
"Which companies hired more than 5 students?"
"CSE students with CGPA > 8.5 and placed in Fintech companies"
"Female students from batch 2020 with multiple offers"
"Students placed in dream companies (CTC > 20 LPA)"
```

## Data Statistics

After running `npm run seed:all`, you'll have:

- **720 students** across 6 batches
- **75+ companies** across 15+ industries
- **Realistic placement data** with varying CTCs
- **Multiple offers** for ~25% of placed students
- **Internship and full-time** placements
- **Diverse demographics** (gender, caste, branches)

## Notes

- Scripts use **upsert** operations, so running them multiple times won't create duplicates
- Existing data with matching identifiers (rollNumber for students, name for companies) will be updated
- All scripts show progress and summary statistics
- Default password for all students: `student123`
- Company contacts have realistic email formats based on company names

## Troubleshooting

### "MONGODB_URI is not set"

Make sure your `.env.local` file exists and contains the MongoDB connection string.

### "Cannot find module 'tsx'"

The scripts use `tsx` to run TypeScript directly. It's executed via `npx`, which will download it automatically.

### Slow Performance

Seeding 720 students may take 30-60 seconds depending on your system. This is normal.

### Connection Timeout

If MongoDB connection times out, ensure:

- MongoDB server is running
- Connection string in `.env.local` is correct
- No firewall blocking the connection
