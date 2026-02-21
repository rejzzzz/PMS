import mongoose, { Document, Model, Types } from "mongoose";

export interface IFieldResponse {
    fieldId: number;
    response: string | number | string[];
}

export interface IFormResponse extends Document {
    formSchema: Types.ObjectId;
    student: Types.ObjectId;
    responses: IFieldResponse[];
    submittedAt?: Date;
}

const FormResponseSchema = new mongoose.Schema<IFormResponse>(
    {
        formSchema: { type: mongoose.Schema.Types.ObjectId, ref: "FormSchema", required: true },
        student: { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
        responses: [{
            fieldId: { type: Number, required: true },
            response: { type: mongoose.Schema.Types.Mixed, required: true },
        }],
        submittedAt: { type: Date, default: Date.now },
    },
    { timestamps: true }
);

FormResponseSchema.index({ formSchema: 1, student: 1 }, { unique: true });

const FormResponse: Model<IFormResponse> =
    (mongoose.models.FormResponse as Model<IFormResponse>) ||
    mongoose.model<IFormResponse>("FormResponse", FormResponseSchema);

export default FormResponse;
