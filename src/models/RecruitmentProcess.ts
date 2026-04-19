import mongoose, { Document, Model, Types } from "mongoose";
import type { IStudent } from "./Student";

export interface IRoundWiseStatus {
    round: string;
    status: "pending" | "shortlisted" | "rejected";
}

export interface IStudentRecord {
    student: Types.ObjectId | IStudent;
    status?: "pending" | "shortlisted" | "rejected" | "selected" | "no-show";
    notified?: boolean;
    roundWiseStatus?: IRoundWiseStatus[];
    finalStatus?: "pending" | "selected" | "rejected" | "no-show";
    score?: number;
    feedback?: string;
    batch?: number;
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
    status?: "active" | "completed";
    currentRound?: string;
    notes?: string;
    rounds?: Types.DocumentArray<IRound>;
    createdAt?: Date;
    updatedAt?: Date;
}

const RoundWiseStatusSchema = new mongoose.Schema<IRoundWiseStatus>({
    round: { type: String, required: true },
    status: {
        type: String,
        enum: ["pending", "shortlisted", "rejected"],
        default: "pending",
    },
});

const StudentRecordSchema = new mongoose.Schema<IStudentRecord>({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true,
    },
    status: {
        type: String,
        enum: ["pending", "shortlisted", "rejected", "selected", "no-show"],
        default: "pending",
    },
    notified: {
        type: Boolean,
        default: false,
    },
    roundWiseStatus: [RoundWiseStatusSchema],
    finalStatus: {
        type: String,
        enum: ["pending", "selected", "rejected", "no-show"],
        default: "pending",
    },
    score: Number,
    feedback: String,
    batch: Number,
});

const RoundSchema = new mongoose.Schema<IRound>({
    name: { type: String, required: true },
    type: {
        type: String,
        enum: ["resume", "oa", "technical", "hr", "final", "custom"],
        default: "custom",
    },
    status: {
        type: String,
        enum: ["pending", "active", "completed"],
        default: "pending",
    },
    scheduledAt: Date,
    location: String,
    description: String,
    students: [StudentRecordSchema],
    createdAt: { type: Date, default: Date.now },
});

const RecruitmentProcessSchema = new mongoose.Schema<IRecruitmentProcess>({
    drive: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Drive",
        required: true,
    },
    status: {
        type: String,
        enum: ["active", "completed"],
        default: "active",
    },
    currentRound: {
        type: String,
        default: "",
    },
    notes: {
        type: String,
        default: "",
    },
    rounds: [RoundSchema],
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

const RecruitmentProcess: Model<IRecruitmentProcess> =
    (mongoose.models.RecruitmentProcess as Model<IRecruitmentProcess>) ||
    mongoose.model<IRecruitmentProcess>(
        "RecruitmentProcess",
        RecruitmentProcessSchema,
    );

export default RecruitmentProcess;
