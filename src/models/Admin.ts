import mongoose, { Document, Model } from "mongoose";
import bcrypt from "bcryptjs";

export interface IAdmin extends Document {
    username: string;
    password: string;
    role?: "admin";
    comparePassword(candidate: string): Promise<boolean>;
}

const AdminSchema = new mongoose.Schema<IAdmin>(
    {
        username: { type: String, required: true, unique: true, lowercase: true },
        password: { type: String, required: true },
        role: { type: String, default: "admin", enum: ["admin"] },
    },
    { timestamps: true }
);

AdminSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

AdminSchema.methods.comparePassword = async function (candidate: string) {
    return bcrypt.compare(candidate, this.password);
};

const Admin: Model<IAdmin> =
    (mongoose.models.Admin as Model<IAdmin>) ||
    mongoose.model<IAdmin>("Admin", AdminSchema);

export default Admin;
