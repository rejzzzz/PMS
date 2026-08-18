import mongoose, { Document, Model } from "mongoose";
import bcrypt from "bcryptjs";

export interface IAdmin extends Document {
    username: string;
    email: string;
    password?: string;
    role?: "admin";
    comparePassword(candidate: string): Promise<boolean>;
}

const AdminSchema = new mongoose.Schema<IAdmin>(
    {
        username: {
            type: String,
            required: [true, "Username is required"],
            unique: true,
            lowercase: true,
            trim: true,
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
        },
        password: {
            type: String,
            required: [true, "Password is required"],
            select: false,
        },
        role: { type: String, default: "admin", enum: ["admin"], immutable: true },
    },
    { timestamps: true }
);

AdminSchema.pre("save", async function (next) {
    if (!this.password || !this.isModified("password")) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

AdminSchema.methods.comparePassword = async function (candidate: string) {
    if (!this.password) return false;
    return bcrypt.compare(candidate, this.password);
};

const Admin: Model<IAdmin> =
    (mongoose.models.Admin as Model<IAdmin>) ||
    mongoose.model<IAdmin>("Admin", AdminSchema);

export default Admin;
