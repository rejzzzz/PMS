// src/models/Company.js
import mongoose from "mongoose";

const CompanySchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: true,
        unique: true 
    },
    website: String,
    linkedinUrl: String,
    address: String,
    description: String,
    industry: String,
    logo: String,
    contacts: [
        {
            name: String,
            designation: String,
            email: String,
            phone: String,
            isPrimary: Boolean,
        },
    ],
    createdAt: { 
        type: Date, 
        default: Date.now 
    },
    updatedAt: { 
        type: Date, 
        default: Date.now 
    },
});

// Use this approach when dealing with existing collections
let Company;
try {
    // Try to get the existing model
    Company = mongoose.model("Company");
} catch (e) {
    // Model doesn't exist, create it
    Company = mongoose.model("Company", CompanySchema);
}

export default Company;
