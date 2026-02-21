// src/lib/emailConfig.js
export const emailConfig = {
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    user: "varunrmantri23@gmail.com",
    password: process.env.EMAIL_PASS || "",
    testMode: true, // Set to true during development
};

// Helper function to check if email config is valid
export function validateEmailConfig() {
    if (!emailConfig.password) {
        console.error("EMAIL_PASS is not configured in environment variables");
        return false;
    }
    return true;
}
