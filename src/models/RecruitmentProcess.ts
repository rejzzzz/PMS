import mongoose, { Document, Model, Types } from "mongoose";
import type { IEOI } from "./EOI";
import type { IStudent } from "./Student";

export interface IStudentRecord {
    student: Types.ObjectId | IStudent;
    status?: "pending" | "shortlisted" | "rejected" | "no-show" | "selected" | "waitlisted";
    notified?: boolean;
    score?: number;
    feedback?: string;
    finalStatus?: string;
    batch?: string;
}

export interface IRound {
    _id?: Types.ObjectId;
    id?: string;
    name: string;
    type?: "resume" | "oa" | "technical" | "hr" | "final" | "custom";
    status?: "pending" | "active" | "completed";
    scheduledAt?: Date;
    location?: string;
    description?: string;
    students?: Types.DocumentArray<IStudentRecord>;
    createdAt?: Date;
}

export interface IRecruitmentProcess extends Document {
    drive: Types.ObjectId;
    driveId?: string;
    eoi?: Types.ObjectId | IEOI;
    companyName: string;
    jobTitle?: string;
    status?: "active" | "completed";
    batch?: string;
    rounds?: Types.DocumentArray<IRound>;
    createdAt?: Date;
    updatedAt?: Date;
}

const StudentRecordSchema = new mongoose.Schema<IStudentRecord>({
    student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    status: {
        type: String,
        enum: ["pending", "shortlisted", "rejected", "no-show", "selected", "waitlisted"],
        default: "pending",
    },
    notified: { type: Boolean, default: false },
    score: Number,
    feedback: String,
    finalStatus: String,
    batch: String,
});

const RoundSchema = new mongoose.Schema<IRound>({
    name: { type: String, required: true },
    type: { type: String, enum: ["resume", "oa", "technical", "hr", "final", "custom"], default: "custom" },
    status: { type: String, enum: ["pending", "active", "completed"], default: "pending" },
    scheduledAt: Date,
    location: String,
    description: String,
    students: [StudentRecordSchema],
    createdAt: { type: Date, default: Date.now },
});

const RecruitmentProcessSchema = new mongoose.Schema<IRecruitmentProcess>({
    drive: { type: mongoose.Schema.Types.ObjectId, ref: "Drive", required: true },
    eoi: { type: mongoose.Schema.Types.ObjectId, ref: "EOI" },
    companyName: { type: String, required: true },
    jobTitle: String,
    status: { type: String, enum: ["active", "completed"], default: "active" },
    rounds: [RoundSchema],
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

const RecruitmentProcess: Model<IRecruitmentProcess> =
    (mongoose.models.RecruitmentProcess as Model<IRecruitmentProcess>) ||
    mongoose.model<IRecruitmentProcess>("RecruitmentProcess", RecruitmentProcessSchema);

export default RecruitmentProcess;
