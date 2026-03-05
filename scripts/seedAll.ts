// Seed all data: companies first, then students
// Usage: npx tsx scripts/seedAll.ts

const { execSync } = require("child_process");
const path = require("path");

async function runScript(scriptName: string) {
    console.log(`\n${"=".repeat(60)}`);
    console.log(`Running: ${scriptName}`);
    console.log("=".repeat(60));

    try {
        execSync(`npx tsx ${path.join(__dirname, scriptName)}`, {
            stdio: "inherit",
            cwd: path.join(__dirname, ".."),
        });
    } catch (error) {
        console.error(`Failed to run ${scriptName}`);
        throw error;
    }
}

async function main() {
    const startTime = Date.now();

    console.log("\n🚀 Starting complete database seeding...\n");

    // Seed companies first (students reference companies in offers)
    await runScript("seedCompanies.ts");

    // Then seed students
    await runScript("seedStudents.ts");

    const elapsed = Date.now() - startTime;

    console.log("\n" + "=".repeat(60));
    console.log("✅ ALL SEEDING COMPLETED SUCCESSFULLY!");
    console.log("=".repeat(60));
    console.log(`Total Time: ${(elapsed / 1000).toFixed(2)}s`);
    console.log("\nYou can now test your filtering functionality with:");
    console.log("  - 720 students across 6 batches (2019-2024)");
    console.log("  - 75+ companies across various industries");
    console.log(
        "  - Realistic placement data with CTCs ranging from 3.5 to 45 LPA",
    );
    console.log("=".repeat(60));
}

(async () => {
    try {
        await main();
        process.exit(0);
    } catch (err) {
        console.error("\n❌ Seeding failed:", err);
        process.exit(1);
    }
})();
