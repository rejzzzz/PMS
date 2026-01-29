import mongoose from "mongoose";

// Define the schema
const EOISchema = new mongoose.Schema({
    companyName: { type: String, required: true },
    jobTitle: { type: String },
    type: String,
    deadline: { type: Date },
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
    status: {
        type: String,
        enum: ["active", "completed"],
        default: "active",
    },
    recruitmentProcess: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "RecruitmentProcess",
    },
    createdAt: { type: Date, default: Date.now },
    completedAt: { type: Date },
});

// Export the model
const EOI = mongoose.models.EOI || mongoose.model("EOI", EOISchema);

export default EOI;
