import mongoose, { Document, Model, Types } from "mongoose";

export interface IEOI extends Document {
    // This model is deprecated - EOI is now embedded in Drive
    // Keeping for backward compatibility only
    companyName: string;
    jobTitle?: string;
    type?: string;
    employmentType?: string;
    stipend?: string;
    ctc?: string;
    jobDescription?: string;
    minimumCgpa?: number;
    website?: string;
    linkedinUrl?: string;
    companyAddress?: string;
    aboutCompany?: string;
    deadline?: Date;
    formLink?: string;
    formId?: string;
    formIdFormat?: "direct" | "prefixed";
    batches?: string[];
    minCgpa?: string;
    maxBacklogs?: string;
    status?: "active" | "completed";
    recruitmentProcess?: Types.ObjectId;
    drive?: Types.ObjectId;
    createdAt?: Date;
    updatedAt?: Date;
    completedAt?: Date;
}

const EOISchema = new mongoose.Schema<IEOI>({
    companyName: { type: String, required: true },
    jobTitle: String,
    type: String,
    employmentType: String,
    stipend: String,
    ctc: String,
    jobDescription: String,
    minimumCgpa: Number,
    website: String,
    linkedinUrl: String,
    companyAddress: String,
    aboutCompany: String,
    deadline: Date,
    formLink: String,
    formId: String,
    formIdFormat: {
        type: String,
        enum: ["direct", "prefixed"],
        default: "direct",
    },
    batches: [String],
    minCgpa: String,
    maxBacklogs: String,
    status: { type: String, enum: ["active", "completed"], default: "active" },
    recruitmentProcess: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "RecruitmentProcess",
    },
    drive: { type: mongoose.Schema.Types.ObjectId, ref: "Drive" },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
    completedAt: Date,
});

// Delete the model if it exists to ensure schema updates are applied in development
if (mongoose.models.EOI) {
    delete mongoose.models.EOI;
}

const EOI: Model<IEOI> = mongoose.model<IEOI>("EOI", EOISchema);

export default EOI;
