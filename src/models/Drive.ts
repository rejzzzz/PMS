import mongoose, { Document, Model, Types } from "mongoose";

export interface ICompanySnapshot {
    name: string;
    website?: string;
    linkedinUrl?: string;
    address?: string;
    description?: string;
    industry?: string;
    logo?: string;
}

export interface IEOI {
    _id?: Types.ObjectId;
    company: ICompanySnapshot;
    jobTitle: string;
    type?: string;
    employmentType?: string;
    stipend?: string;
    ctc?: string;
    jobDescription?: string;
    minimumCgpa?: number;
    maxBacklogs?: number;
    batches: number[];
    deadline: Date;
    formId: Types.ObjectId;
    headlineMessage?: string;
    visibilityWindow?: {
        start: Date;
        end: Date;
    };
    createdAt?: Date;
    updatedAt?: Date;
}

export interface IDrive extends Document {
    company: Types.ObjectId;
    jobTitle: string;
    type?: string;
    employmentType?: string;
    stipend?: string;
    ctc?: string;
    batches: number[];
    minCgpa?: number;
    maxBacklogs?: number;
    status?: "drive-created" | "eoi-released" | "data-shared" | "rounds-started" | "drive-completed";
    eoi?: IEOI;
    createdAt?: Date;
    updatedAt?: Date;
}

const CompanySnapshotSchema = new mongoose.Schema<ICompanySnapshot>(
    {
        name: { type: String, required: true },
        website: String,
        linkedinUrl: String,
        address: String,
        description: String,
        industry: String,
        logo: String,
    },
    { _id: false },
);

const EOISchema = new mongoose.Schema<IEOI>(
    {
        company: { type: CompanySnapshotSchema, required: true },
        jobTitle: { type: String, required: true },
        type: String,
        employmentType: String,
        stipend: String,
        ctc: String,
        jobDescription: String,
        minimumCgpa: Number,
        maxBacklogs: Number,
        batches: { type: [Number], required: true },
        deadline: { type: Date, required: true },
        formId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "FormSchema",
            required: true,
        },
        headlineMessage: String,
        visibilityWindow: {
            start: Date,
            end: Date,
        },
        createdAt: { type: Date, default: Date.now },
        updatedAt: { type: Date, default: Date.now },
    },
    { _id: false },
);

const DriveSchema = new mongoose.Schema<IDrive>({
    company: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Company",
        required: true,
    },
    jobTitle: { type: String, required: true },
    type: String,
    employmentType: String,
    stipend: String,
    ctc: String,
    batches: { type: [Number], required: true },
    minCgpa: Number,
    maxBacklogs: Number,
    status: { type: String, enum: ["drive-created", "eoi-released", "data-shared", "rounds-started", "drive-completed"], default: "drive-created" },
    eoi: EOISchema,
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

const Drive: Model<IDrive> =
    (mongoose.models.Drive as Model<IDrive>) ||
    mongoose.model<IDrive>("Drive", DriveSchema);

export default Drive;
