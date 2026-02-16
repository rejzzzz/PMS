import mongoose from "mongoose";

const FormSchemaSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Please provide a form title"],
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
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
                options: [{ type: String }], // For select, radio, checkbox
            },
        ],
        eoi: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Eoi",
            default: null,
        },
        recruitmentProcess: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "RecruitmentProcess",
            default: null,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

export default mongoose.models.FormSchema ||
    mongoose.model("FormSchema", FormSchemaSchema);
