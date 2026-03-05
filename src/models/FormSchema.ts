import mongoose, { Document, Model, Types } from "mongoose";

export interface IFormField {
    id: number;
    label: string;
    type?:
        | "text"
        | "textarea"
        | "number"
        | "select"
        | "radio"
        | "checkbox"
        | "file"
        | "date";
    required?: boolean;
    placeholder?: string;
    options?: string[];
}

export interface IFormSchema extends Document {
    title: string;
    description?: string;
    fields?: IFormField[];
    drive?: Types.ObjectId;
    isActive?: boolean;
}

const FormSchemaSchema = new mongoose.Schema<IFormSchema>(
    {
        title: {
            type: String,
            required: [true, "Please provide a form title"],
            trim: true,
        },
        description: { type: String, trim: true },
        fields: [
            {
                id: { type: Number, required: true },
                label: { type: String, required: true },
                type: {
                    type: String,
                    enum: [
                        "text",
                        "textarea",
                        "number",
                        "select",
                        "radio",
                        "checkbox",
                        "file",
                        "date",
                    ],
                    default: "text",
                },
                required: { type: Boolean, default: false },
                placeholder: { type: String, default: "" },
                options: [{ type: String }],
            },
        ],
        drive: { type: mongoose.Schema.Types.ObjectId, ref: "Drive" },
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true },
);

const FormSchema: Model<IFormSchema> =
    (mongoose.models.FormSchema as Model<IFormSchema>) ||
    mongoose.model<IFormSchema>("FormSchema", FormSchemaSchema);

export default FormSchema;
