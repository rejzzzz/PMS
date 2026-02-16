// src/models/RecruitmentProcess.js
import mongoose from "mongoose";

// Define schemas
const StudentRecordSchema = new mongoose.Schema({
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
        required: true,
    },
    status: {
        type: String,
        enum: [
            "pending",
            "shortlisted",
            "rejected",
            "no-show",
            "selected",
            "waitlisted",
        ],
        default: "pending",
    },
    notified: {
        type: Boolean,
        default: false,
    },
    score: Number,
    feedback: String,
});

const RoundSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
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
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const RecruitmentProcessSchema = new mongoose.Schema({
    drive: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Drive",
        required: true,
    },
    companyName: {
        type: String,
        required: true,
    },
    jobTitle: {
        type: String,
    },
    status: {
        type: String,
        enum: ["active", "completed"],
        default: "active",
    },
    rounds: [RoundSchema],
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
});

// Use this approach to avoid model registration issues
let RecruitmentProcess;

// Check if the model is already defined
if (mongoose.models && mongoose.models.RecruitmentProcess) {
    RecruitmentProcess = mongoose.models.RecruitmentProcess;
} else if (mongoose.modelNames().includes("RecruitmentProcess")) {
    RecruitmentProcess = mongoose.model("RecruitmentProcess");
} else {
    // Define the model if it doesn't exist
    RecruitmentProcess = mongoose.model(
        "RecruitmentProcess",
        RecruitmentProcessSchema
    );
}

export default RecruitmentProcess;
