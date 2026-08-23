"use client";

import { useState } from "react";
import Layout from "@/components/Layout";
import { toast } from "react-toastify";
import { FaTrash, FaPlus, FaSave } from "react-icons/fa";

export default function CreateFormPage() {
    const [formTitle, setFormTitle] = useState("Untitled Form");
    const [formDescription, setFormDescription] = useState("Form Description");
    const [fields, setFields] = useState([
        {
            id: Date.now(),
            label: "Full Name",
            type: "text",
            required: true,
            placeholder: "Enter your full name",
            options: [], // For select/radio/checkbox
        },
        {
            id: Date.now() + 1,
            label: "Roll Number",
            type: "text",
            required: true,
            placeholder: "Enter your roll number",
            options: [],
        }
    ]);

    const fieldTypes = [
        { value: "text", label: "Short Answer" },
        { value: "textarea", label: "Paragraph" },
        { value: "number", label: "Number" },
        { value: "select", label: "Dropdown" },
        { value: "radio", label: "Multiple Choice" },
        { value: "checkbox", label: "Checkboxes" },
        { value: "file", label: "File Upload" },
        { value: "date", label: "Date" },
    ];

    const addField = () => {
        setFields([
            ...fields,
            {
                id: Date.now(),
                label: "New Question",
                type: "text",
                required: false,
                placeholder: "",
                options: ["Option 1"],
            },
        ]);
    };

    const removeField = (id) => {
        setFields(fields.filter((field) => field.id !== id));
    };

    const updateField = (id, key, value) => {
        setFields(
            fields.map((field) =>
                field.id === id ? { ...field, [key]: value } : field
            )
        );
    };

    const addOption = (fieldId) => {
        setFields(
            fields.map((field) =>
                field.id === fieldId
                    ? { ...field, options: [...field.options, `Option ${field.options.length + 1}`] }
                    : field
            )
        );
    };

    const updateOption = (fieldId, index, value) => {
        setFields(
            fields.map((field) => {
                if (field.id === fieldId) {
                    const newOptions = [...field.options];
                    newOptions[index] = value;
                    return { ...field, options: newOptions };
                }
                return field;
            })
        );
    };

    const removeOption = (fieldId, index) => {
        setFields(
            fields.map((field) => {
                if (field.id === fieldId) {
                    const newOptions = field.options.filter((_, i) => i !== index);
                    return { ...field, options: newOptions };
                }
                return field;
            })
        );
    };

    const handleSaveForm = async () => {
        if (!formTitle.trim()) {
            toast.error("Please enter a form title");
            return;
        }

        const formData = {
            title: formTitle,
            description: formDescription,
            fields: fields,
        };

        try {
            const response = await fetch("/api/forms/save", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(formData),
            });

            const result = await response.json();

            if (result.success) {
                toast.success("Form saved successfully!");
                // Optionally redirect to the forms list
                // window.location.href = "/admin/forms"; 
            } else {
                toast.error(result.message || "Failed to save form");
            }
        } catch (error) {
            console.error("Error saving form:", error);
            toast.error("Failed to save form");
        }
    };

    return (
        <Layout>
            <div className="max-w-4xl mx-auto pb-20">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-800">Create New Form</h1>
                    <button
                        onClick={handleSaveForm}
                        className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition shadow-sm"
                    >
                        <FaSave /> Save Form
                    </button>
                </div>

                {/* Form Header Card */}
                <div className="bg-white shadow-md rounded-lg p-6 mb-6 border-t-8 border-blue-600">
                    <input
                        type="text"
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                        className="w-full text-3xl font-bold border-b border-gray-200 focus:border-blue-500 focus:outline-none py-2 mb-4 text-gray-800 placeholder-gray-400"
                        placeholder="Form Title"
                    />
                    <textarea
                        value={formDescription}
                        onChange={(e) => setFormDescription(e.target.value)}
                        className="w-full text-gray-600 border-b border-gray-200 focus:border-blue-500 focus:outline-none py-2 resize-none placeholder-gray-400"
                        placeholder="Form Description"
                        rows={2}
                    />
                </div>

                {/* Form Fields */}
                <div className="space-y-4">
                    {fields.map((field, _index) => (
                        <div key={field.id} className="bg-white shadow-sm rounded-lg p-6 border border-gray-200 hover:shadow-md transition-shadow relative group">
                            {/* Drag Handle (Visual Only for now) */}
                            <div className="absolute top-2 left-1/2 transform -translate-x-1/2 text-gray-300 cursor-move opacity-0 group-hover:opacity-100">
                                :::
                            </div>

                            <div className="flex flex-col md:flex-row gap-4 mb-4">
                                <div className="flex-grow">
                                    <input
                                        type="text"
                                        value={field.label}
                                        onChange={(e) => updateField(field.id, "label", e.target.value)}
                                        className="w-full bg-gray-50 border border-gray-300 rounded-md px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                        placeholder="Question"
                                    />
                                </div>
                                <div className="w-full md:w-1/3">
                                    <select
                                        value={field.type}
                                        onChange={(e) => updateField(field.id, "type", e.target.value)}
                                        className="w-full bg-white border border-gray-300 rounded-md px-4 py-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        {fieldTypes.map((type) => (
                                            <option key={type.value} value={type.value}>
                                                {type.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Options for Choice Types */}
                            {(field.type === "select" || field.type === "radio" || field.type === "checkbox") && (
                                <div className="ml-4 mb-4 space-y-2">
                                    {field.options.map((option, optIndex) => (
                                        <div key={optIndex} className="flex items-center gap-2">
                                            <div className="text-gray-400">
                                                {field.type === "radio" && <div className="w-4 h-4 rounded-full border-2 border-gray-300"></div>}
                                                {field.type === "checkbox" && <div className="w-4 h-4 rounded border-2 border-gray-300"></div>}
                                                {field.type === "select" && <span className="text-xs font-mono">{optIndex + 1}.</span>}
                                            </div>
                                            <input
                                                type="text"
                                                value={option}
                                                onChange={(e) => updateOption(field.id, optIndex, e.target.value)}
                                                className="flex-grow bg-transparent border-b border-gray-200 focus:border-blue-500 focus:outline-none py-1 text-sm text-gray-700"
                                                placeholder={`Option ${optIndex + 1}`}
                                            />
                                            <button
                                                onClick={() => removeOption(field.id, optIndex)}
                                                className="text-gray-400 hover:text-red-500"
                                            >
                                                &times;
                                            </button>
                                        </div>
                                    ))}
                                    <button
                                        onClick={() => addOption(field.id)}
                                        className="text-blue-600 text-sm hover:underline flex items-center gap-1 mt-2"
                                    >
                                        <FaPlus className="text-xs" /> Add Option
                                    </button>
                                </div>
                            )}

                            <div className="flex justify-end items-center gap-4 pt-4 border-t border-gray-100">
                                <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        checked={field.required}
                                        onChange={(e) => updateField(field.id, "required", e.target.checked)}
                                        className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4"
                                    />
                                    Required
                                </label>
                                <div className="h-6 w-px bg-gray-200"></div>
                                <button
                                    onClick={() => removeField(field.id)}
                                    className="text-gray-400 hover:text-red-600 transition-colors p-2 rounded-full hover:bg-red-50"
                                    title="Delete Question"
                                >
                                    <FaTrash />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Add Field Button */}
                <div className="mt-6 flex justify-center">
                    <button
                        onClick={addField}
                        className="flex items-center gap-2 bg-white border-2 border-dashed border-gray-300 text-gray-600 px-6 py-3 rounded-lg hover:border-blue-500 hover:text-blue-600 transition-all font-medium shadow-sm"
                    >
                        <FaPlus /> Add Question
                    </button>
                </div>
            </div>
        </Layout>
    );
}
