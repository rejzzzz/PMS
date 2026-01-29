// src/models/Student.js
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const OfferSchema = new mongoose.Schema({
    company: { type: mongoose.Schema.Types.ObjectId, ref: "Company" },
    type: String,
    stipend: Number,
    ctc: Number,
});

const StudentSchema = new mongoose.Schema(
    {
        rollNumber: {
            type: String,
            required: [true, "Roll Number is required"],
            unique: true,
            index: true,
            validate: {
                validator: function (v) {
                    return /^S\d+$/.test(v);
                },
                message: (props) =>
                    `${props.value} is not a valid roll number! Must start with S followed by digits.`,
            },
        },
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
        },
        passingOutYear: {
            type: Number,
            required: [true, "Passing Out Year is required"],
            index: true,
            min: [2000, "Year should be after 2000"],
            max: [2100, "Year should be before 2100"],
        },
        branch: {
            type: String,
            required: [true, "Branch is required"],
            index: true,
            enum: {
                values: ["CSE", "ECE", "AI/DS"],
                message: "{VALUE} is not a supported branch",
            },
        },
        gender: {
            type: String,
            enum: {
                values: ["Male", "Female", "Other", ""],
                message: "{VALUE} is not a valid gender",
            },
        },
        caste: String,
        cgpa: {
            type: Number,
            required: [true, "CGPA is required"],
            min: [0, "CGPA cannot be negative"],
            max: [10, "CGPA cannot be more than 10"],
        },
        backlogs: {
            type: Number,
            default: 0,
            min: [0, "Backlogs cannot be negative"],
        },
        mobile: {
            type: String,
            required: [true, "Mobile Number is required"],
            validate: {
                validator: function (v) {
                    return v === "" || /^[6-9]\d{9}$/.test(v); // Valid Indian mobile number format
                },
                message: (props) =>
                    `${props.value} is not a valid Indian mobile number!`,
            },
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            validate: {
                validator: function (v) {
                    return v.endsWith("@iiits.in");
                },
                message: (props) =>
                    `${props.value} is not a valid email! Must end with @iiits.in`,
            },
        },
        placementOpted: { type: Boolean, default: true },
        petStatuses: {
            t1: Boolean,
            t2: Boolean,
            t3: Boolean,
        },
        petT1: { type: String }, // Score can be any number/text
        eligibility: { type: String }, // May be score to pass
        eligibilityStatus: {
            type: String,
            enum: {
                values: ["Yes", "No", ""],
                message: "{VALUE} is not valid. Use Yes or No",
            },
        },
        attendance: {
            type: Number,
            min: [0, "Attendance cannot be negative"],
            max: [100, "Attendance cannot be more than 100%"],
        },
        slpOnly: { type: Boolean, default: false },
        onOff: {
            type: String,
            enum: {
                values: ["On Campus", "Off Campus", ""],
                message: "{VALUE} is not valid. Use On Campus or Off Campus",
            },
        },
        stipend: {
            type: Number,
            min: [0, "Stipend cannot be negative"],
        },
        slpFte: { type: Boolean, default: false },
        fteOnly: { type: Boolean, default: false },
        ctc: {
            type: Number,
            min: [0, "CTC cannot be negative"],
        },
        placed: { type: Boolean, default: false },
        offer2: { type: Boolean, default: false },
        slpNoc: { type: Boolean, default: false },
        ctc2: {
            type: Number,
            min: [0, "CTC cannot be negative"],
        },
        lorApplied: { type: Boolean },
        onOff: String,
        offers: [OfferSchema],
        password: {
            type: String,
            // required: true, // Make it optional for now to not break existing data, or handle it carefully
            select: false, // Do not select password by default
        },
        role: {
            type: String,
            default: "student",
            enum: ["student"],
            immutable: true,
        },
    },
    { timestamps: true }
);

// Hash password before saving
StudentSchema.pre("save", async function (next) {
    if (!this.isModified("password") || !this.password) {
        return next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Method to compare password
StudentSchema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.models.Student ||
    mongoose.model("Student", StudentSchema);
