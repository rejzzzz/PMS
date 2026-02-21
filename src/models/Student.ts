import mongoose, { Document, Model, Types } from "mongoose";
import bcrypt from "bcryptjs";

export interface IOffer {
    company?: Types.ObjectId;
    type?: string;
    stipend?: number;
    ctc?: number;
}

export interface IStudent extends Document {
    rollNumber: string;
    name: string;
    passingOutYear: number;
    branch: "CSE" | "ECE" | "AI/DS";
    gender?: "Male" | "Female" | "Other" | "";
    caste?: string;
    cgpa: number;
    backlogs?: number;
    mobile: string;
    email: string;
    placementOpted?: boolean;
    petStatuses?: { t1?: boolean; t2?: boolean; t3?: boolean };
    petT1?: string;
    eligibility?: string;
    eligibilityStatus?: "Yes" | "No" | "";
    attendance?: number;
    slpOnly?: boolean;
    onOff?: "On Campus" | "Off Campus" | "";
    stipend?: number;
    slpFte?: boolean;
    fteOnly?: boolean;
    ctc?: number;
    placed?: boolean;
    offer2?: boolean;
    slpNoc?: boolean;
    ctc2?: number;
    lorApplied?: boolean;
    offers?: IOffer[];
    password?: string;
    role?: "student";
    comparePassword(candidate: string): Promise<boolean>;
}

const OfferSchema = new mongoose.Schema<IOffer>({
    company: { type: mongoose.Schema.Types.ObjectId, ref: "Company" },
    type: String,
    stipend: Number,
    ctc: Number,
});

const StudentSchema = new mongoose.Schema<IStudent>(
    {
        rollNumber: {
            type: String,
            required: [true, "Roll Number is required"],
            unique: true,
            index: true,
            validate: {
                validator: (v: string) => /^S\d+$/.test(v),
                message: (props: { value: string }) =>
                    `${props.value} is not a valid roll number! Must start with S followed by digits.`,
            },
        },
        name: { type: String, required: [true, "Name is required"], trim: true },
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
            enum: { values: ["CSE", "ECE", "AI/DS"], message: "{VALUE} is not a supported branch" },
        },
        gender: { type: String, enum: { values: ["Male", "Female", "Other", ""], message: "{VALUE} is not a valid gender" } },
        caste: String,
        cgpa: { type: Number, required: [true, "CGPA is required"], min: [0, "CGPA cannot be negative"], max: [10, "CGPA cannot be more than 10"] },
        backlogs: { type: Number, default: 0, min: [0, "Backlogs cannot be negative"] },
        mobile: {
            type: String,
            required: [true, "Mobile Number is required"],
            validate: {
                validator: (v: string) => v === "" || /^[6-9]\d{9}$/.test(v),
                message: (props: { value: string }) => `${props.value} is not a valid Indian mobile number!`,
            },
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            validate: {
                validator: (v: string) => v.endsWith("@iiits.in"),
                message: (props: { value: string }) => `${props.value} is not a valid email! Must end with @iiits.in`,
            },
        },
        placementOpted: { type: Boolean, default: true },
        petStatuses: { t1: Boolean, t2: Boolean, t3: Boolean },
        petT1: String,
        eligibility: String,
        eligibilityStatus: { type: String, enum: { values: ["Yes", "No", ""], message: "{VALUE} is not valid. Use Yes or No" } },
        attendance: { type: Number, min: [0, "Attendance cannot be negative"], max: [100, "Attendance cannot be more than 100%"] },
        slpOnly: { type: Boolean, default: false },
        onOff: { type: String, enum: { values: ["On Campus", "Off Campus", ""], message: "{VALUE} is not valid. Use On Campus or Off Campus" } },
        stipend: { type: Number, min: [0, "Stipend cannot be negative"] },
        slpFte: { type: Boolean, default: false },
        fteOnly: { type: Boolean, default: false },
        ctc: { type: Number, min: [0, "CTC cannot be negative"] },
        placed: { type: Boolean, default: false },
        offer2: { type: Boolean, default: false },
        slpNoc: { type: Boolean, default: false },
        ctc2: { type: Number, min: [0, "CTC cannot be negative"] },
        lorApplied: Boolean,
        offers: [OfferSchema],
        password: { type: String, select: false },
        role: { type: String, default: "student", enum: ["student"], immutable: true },
    },
    { timestamps: true }
);

StudentSchema.pre("save", async function (next) {
    if (!this.isModified("password") || !this.password) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

StudentSchema.methods.comparePassword = async function (candidate: string) {
    return bcrypt.compare(candidate, this.password as string);
};

const StudentModel: Model<IStudent> =
    (mongoose.models.Student as Model<IStudent>) ||
    mongoose.model<IStudent>("Student", StudentSchema);

export default StudentModel;
