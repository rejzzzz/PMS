// Seed realistic company data for testing filters
// Usage: npx tsx scripts/seedCompanies.ts

const fs = require("fs/promises");
const path = require("path");

async function loadEnv() {
    if (process.env.MONGODB_URI) return;

    try {
        const envPath = path.join(__dirname, "../.env.local");
        const content = await fs.readFile(envPath, "utf8");
        content.split("\n").forEach((line) => {
            const trimmedLine = line.trim();
            if (!trimmedLine || trimmedLine.startsWith("#")) return;
            const [key, ...valueParts] = trimmedLine.split("=");
            const value = valueParts.join("=").trim();
            if (key && value) {
                process.env[key.trim()] = value.replace(/^['"]|['"]$/g, "");
            }
        });
        console.log("Loaded environment from .env.local");
    } catch (err) {
        console.warn(
            "Could not load .env.local, relying on system environment.",
        );
    }
}

async function loadModules() {
    await loadEnv();
    const { default: dbConnect } = await import("../src/lib/dbConnect.js");
    const { default: Company } = await import("../src/models/Company.js");
    return { dbConnect, Company };
}

function randomElement<T>(arr: T[]): T {
    return arr[Math.floor(Math.random() * arr.length)];
}

function randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

const industries = [
    "Information Technology",
    "Software Development",
    "Financial Services",
    "E-commerce",
    "Consulting",
    "Telecommunications",
    "Healthcare Technology",
    "Automotive",
    "Manufacturing",
    "Education Technology",
    "Gaming",
    "Cybersecurity",
    "Cloud Computing",
    "Artificial Intelligence",
    "Data Analytics",
    "Fintech",
    "Logistics",
    "Media & Entertainment",
    "Retail",
    "Energy",
];

const cities = [
    "Bangalore",
    "Hyderabad",
    "Pune",
    "Mumbai",
    "Delhi",
    "Gurgaon",
    "Noida",
    "Chennai",
    "Kolkata",
    "Ahmedabad",
    "Jaipur",
    "Kochi",
    "Chandigarh",
    "Indore",
];

const designations = [
    "HR Manager",
    "Talent Acquisition Lead",
    "Recruitment Head",
    "Campus Relations Manager",
    "Senior HR Executive",
    "Placement Coordinator",
    "Hiring Manager",
];

// Realistic company data
const companies = [
    // Tech Giants
    { name: "Google India", industry: "Information Technology", tier: "dream" },
    {
        name: "Microsoft India",
        industry: "Software Development",
        tier: "dream",
    },
    {
        name: "Amazon Development Centre",
        industry: "E-commerce",
        tier: "dream",
    },
    {
        name: "Meta Platforms",
        industry: "Information Technology",
        tier: "dream",
    },
    { name: "Apple India", industry: "Information Technology", tier: "dream" },

    // Product Companies
    {
        name: "Adobe Systems",
        industry: "Software Development",
        tier: "super-dream",
    },
    { name: "Salesforce", industry: "Cloud Computing", tier: "super-dream" },
    {
        name: "Oracle India",
        industry: "Software Development",
        tier: "super-dream",
    },
    { name: "SAP Labs", industry: "Software Development", tier: "super-dream" },
    {
        name: "VMware Software",
        industry: "Cloud Computing",
        tier: "super-dream",
    },
    {
        name: "Intuit Technology",
        industry: "Financial Services",
        tier: "super-dream",
    },
    {
        name: "Atlassian",
        industry: "Software Development",
        tier: "super-dream",
    },
    { name: "ServiceNow", industry: "Cloud Computing", tier: "super-dream" },

    // Unicorns & Startups
    { name: "Flipkart", industry: "E-commerce", tier: "tier1" },
    { name: "Paytm", industry: "Fintech", tier: "tier1" },
    { name: "Ola Cabs", industry: "Logistics", tier: "tier1" },
    { name: "Swiggy", industry: "E-commerce", tier: "tier1" },
    { name: "Zomato", industry: "E-commerce", tier: "tier1" },
    { name: "PhonePe", industry: "Fintech", tier: "tier1" },
    { name: "CRED", industry: "Fintech", tier: "tier1" },
    { name: "Razorpay", industry: "Fintech", tier: "tier1" },
    { name: "Zerodha", industry: "Fintech", tier: "tier1" },
    { name: "Meesho", industry: "E-commerce", tier: "tier1" },
    { name: "Udaan", industry: "E-commerce", tier: "tier1" },
    { name: "Dream11", industry: "Gaming", tier: "tier1" },
    { name: "Byju's", industry: "Education Technology", tier: "tier1" },
    { name: "Unacademy", industry: "Education Technology", tier: "tier1" },

    // Consulting & Services
    { name: "Deloitte USI", industry: "Consulting", tier: "tier1" },
    { name: "EY GDS", industry: "Consulting", tier: "tier1" },
    { name: "PwC India", industry: "Consulting", tier: "tier1" },
    { name: "KPMG India", industry: "Consulting", tier: "tier1" },
    { name: "Accenture", industry: "Consulting", tier: "tier2" },
    { name: "Capgemini", industry: "Consulting", tier: "tier2" },
    { name: "Cognizant", industry: "Information Technology", tier: "tier2" },

    // Financial Services
    {
        name: "Goldman Sachs",
        industry: "Financial Services",
        tier: "super-dream",
    },
    {
        name: "Morgan Stanley",
        industry: "Financial Services",
        tier: "super-dream",
    },
    {
        name: "JP Morgan Chase",
        industry: "Financial Services",
        tier: "super-dream",
    },
    { name: "Deutsche Bank", industry: "Financial Services", tier: "tier1" },
    { name: "Barclays", industry: "Financial Services", tier: "tier1" },
    { name: "American Express", industry: "Financial Services", tier: "tier1" },

    // Semiconductor & Hardware
    { name: "Intel Technology", industry: "Manufacturing", tier: "tier1" },
    { name: "Qualcomm India", industry: "Telecommunications", tier: "tier1" },
    { name: "Texas Instruments", industry: "Manufacturing", tier: "tier1" },
    {
        name: "Nvidia Graphics",
        industry: "Artificial Intelligence",
        tier: "super-dream",
    },
    { name: "AMD India", industry: "Manufacturing", tier: "tier1" },

    // Service Companies
    { name: "Infosys", industry: "Information Technology", tier: "tier2" },
    { name: "TCS", industry: "Information Technology", tier: "tier2" },
    { name: "Wipro", industry: "Information Technology", tier: "tier2" },
    {
        name: "HCL Technologies",
        industry: "Information Technology",
        tier: "tier2",
    },
    {
        name: "Tech Mahindra",
        industry: "Information Technology",
        tier: "tier2",
    },
    { name: "LTI Mindtree", industry: "Information Technology", tier: "tier2" },
    { name: "Mphasis", industry: "Information Technology", tier: "tier2" },

    // Emerging Tech
    { name: "Databricks", industry: "Data Analytics", tier: "super-dream" },
    {
        name: "Snowflake Computing",
        industry: "Cloud Computing",
        tier: "super-dream",
    },
    { name: "Confluent", industry: "Data Analytics", tier: "tier1" },
    { name: "HashiCorp", industry: "Cloud Computing", tier: "tier1" },
    { name: "Elastic", industry: "Data Analytics", tier: "tier1" },

    // Cybersecurity
    { name: "Palo Alto Networks", industry: "Cybersecurity", tier: "tier1" },
    { name: "CrowdStrike", industry: "Cybersecurity", tier: "tier1" },
    { name: "Fortinet", industry: "Cybersecurity", tier: "tier1" },

    // Others
    { name: "Walmart Global Tech", industry: "E-commerce", tier: "tier1" },
    { name: "Target Corporation", industry: "Retail", tier: "tier1" },
    { name: "Uber Technologies", industry: "Logistics", tier: "tier1" },
    { name: "Airbnb", industry: "E-commerce", tier: "tier1" },
    {
        name: "Netflix India",
        industry: "Media & Entertainment",
        tier: "super-dream",
    },
    { name: "Spotify", industry: "Media & Entertainment", tier: "tier1" },
    {
        name: "LinkedIn",
        industry: "Information Technology",
        tier: "super-dream",
    },
    {
        name: "Twitter India",
        industry: "Information Technology",
        tier: "tier1",
    },
    { name: "Snapchat", industry: "Information Technology", tier: "tier1" },
    {
        name: "Slack Technologies",
        industry: "Software Development",
        tier: "tier1",
    },
    { name: "Zoom Video", industry: "Software Development", tier: "tier1" },
    { name: "Freshworks", industry: "Software Development", tier: "tier1" },
    {
        name: "Zoho Corporation",
        industry: "Software Development",
        tier: "tier1",
    },
    { name: "Chargebee", industry: "Fintech", tier: "tier2" },
    { name: "Postman", industry: "Software Development", tier: "tier1" },
];

function generateCompanyData(companyInfo: any) {
    const city = randomElement(cities);
    const hasWebsite = Math.random() > 0.1;
    const hasLinkedIn = Math.random() > 0.2;
    const numContacts = randomInt(1, 3);

    const contacts = [];
    for (let i = 0; i < numContacts; i++) {
        const firstName = randomElement([
            "Priya",
            "Rahul",
            "Anjali",
            "Vikram",
            "Sneha",
            "Arjun",
            "Kavya",
            "Rohan",
        ]);
        const lastName = randomElement([
            "Sharma",
            "Patel",
            "Kumar",
            "Singh",
            "Reddy",
            "Gupta",
        ]);
        const designation = randomElement(designations);

        contacts.push({
            name: `${firstName} ${lastName}`,
            designation,
            email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${companyInfo.name.toLowerCase().replace(/\s+/g, "")}.com`,
            phone: `+91-${randomInt(70000, 99999)}-${randomInt(10000, 99999)}`,
            isPrimary: i === 0,
        });
    }

    const descriptions = {
        dream: "A global technology leader known for innovation and cutting-edge products. Offers exceptional career growth opportunities and competitive compensation.",
        "super-dream":
            "A premier technology company with world-class engineering culture. Known for solving complex problems at scale and offering industry-leading packages.",
        tier1: "A fast-growing company with strong market presence. Offers exciting opportunities to work on impactful projects with modern technology stack.",
        tier2: "An established organization providing diverse opportunities across multiple domains. Known for employee development and stable career paths.",
    };

    return {
        name: companyInfo.name,
        website: hasWebsite
            ? `https://www.${companyInfo.name.toLowerCase().replace(/\s+/g, "")}.com`
            : undefined,
        linkedinUrl: hasLinkedIn
            ? `https://www.linkedin.com/company/${companyInfo.name.toLowerCase().replace(/\s+/g, "-")}`
            : undefined,
        address: `${randomInt(1, 999)}, Tech Park, ${city}, India`,
        description:
            descriptions[companyInfo.tier as keyof typeof descriptions],
        industry: companyInfo.industry,
        logo: `https://logo.clearbit.com/${companyInfo.name.toLowerCase().replace(/\s+/g, "")}.com`,
        contacts,
    };
}

async function main() {
    const startTime = Date.now();
    console.log("Starting company seeding...\n");

    const { dbConnect, Company } = await loadModules();

    if (!process.env.MONGODB_URI) {
        console.error(
            "MONGODB_URI is not set. Please set it in your environment.",
        );
        process.exit(1);
    }

    await dbConnect();

    let totalInserted = 0;
    let totalUpdated = 0;

    console.log(`Processing ${companies.length} companies...\n`);

    for (const companyInfo of companies) {
        const companyData = generateCompanyData(companyInfo);

        const result = await Company.updateOne(
            { name: companyData.name },
            { $set: companyData },
            { upsert: true },
        );

        if (result.upsertedCount) {
            totalInserted++;
            console.log(`  ✓ Inserted: ${companyData.name}`);
        }
        if (result.modifiedCount) {
            totalUpdated++;
            console.log(`  ↻ Updated: ${companyData.name}`);
        }
    }

    const elapsed = Date.now() - startTime;

    console.log("\n" + "=".repeat(50));
    console.log("Seeding Summary:");
    console.log("=".repeat(50));
    console.log(`Total Companies Inserted: ${totalInserted}`);
    console.log(`Total Companies Updated: ${totalUpdated}`);
    console.log(`Time Elapsed: ${(elapsed / 1000).toFixed(2)}s`);
    console.log("=".repeat(50));

    // Generate statistics by industry
    const industryStats = await Company.aggregate([
        {
            $group: {
                _id: "$industry",
                count: { $sum: 1 },
            },
        },
        { $sort: { count: -1 } },
    ]);

    console.log("\nCompanies by Industry:");
    industryStats.forEach((stat: any) => {
        console.log(`  ${stat._id}: ${stat.count}`);
    });

    process.exit(0);
}

(async () => {
    try {
        await main();
    } catch (err) {
        console.error("Seeding failed:", err);
        process.exit(1);
    }
})();
