import mongoose from "mongoose";

const FormResponseSchema = new mongoose.Schema(
    {
        formSchema: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "FormSchema",
            required: true,
        },
        student: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Student",
            required: true,
        },
        responses: [
            {
                fieldId: { type: Number, required: true },
                response: {
                    type: mongoose.Schema.Types.Mixed, // Can be String, Number, Array (for checkboxes), or File URL
                    required: true,
                },
            },
        ],
        submittedAt: {
            type: Date,
            default: Date.now,
        },
    },
    { timestamps: true }
);

// Prevent duplicate submissions by the same student for the same form
FormResponseSchema.index({ formSchema: 1, student: 1 }, { unique: true });

export default mongoose.models.FormResponse ||
    mongoose.model("FormResponse", FormResponseSchema);
