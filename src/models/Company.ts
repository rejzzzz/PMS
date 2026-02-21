import mongoose, { Document, Model, Types } from "mongoose";

export interface ICompanyContact {
    name?: string;
    designation?: string;
    email?: string;
    phone?: string;
    isPrimary?: boolean;
}

export interface ICompany extends Document {
    name: string;
    website?: string;
    linkedinUrl?: string;
    address?: string;
    description?: string;
    industry?: string;
    logo?: string;
    contacts?: ICompanyContact[];
    createdAt?: Date;
    updatedAt?: Date;
}

const CompanySchema = new mongoose.Schema<ICompany>({
    name: { type: String, required: true, unique: true },
    website: String,
    linkedinUrl: String,
    address: String,
    description: String,
    industry: String,
    logo: String,
    contacts: [{
        name: String,
        designation: String,
        email: String,
        phone: String,
        isPrimary: Boolean,
    }],
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

const Company: Model<ICompany> =
    (mongoose.models.Company as Model<ICompany>) ||
    mongoose.model<ICompany>("Company", CompanySchema);

export default Company;
