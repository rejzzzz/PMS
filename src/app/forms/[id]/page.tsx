"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { toast } from "react-toastify";
import Layout from "@/components/Layout";

export default function FormViewPage() {
    const { id } = useParams();
    const [form, setForm] = useState(null);
    const [loading, setLoading] = useState(true);
    const [answers, setAnswers] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
        if (id) {
            fetchForm();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const fetchForm = async () => {
        try {
            const response = await fetch(`/api/forms/${id}`);
            const result = await response.json();

            if (result.success) {
                setForm(result.data);
            } else {
                toast.error(result.message || "Failed to load form");
            }
        } catch (error) {
            console.error("Error fetching form:", error);
            toast.error("An error occurred while loading the form");
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (fieldId, value) => {
        setAnswers((prev) => ({
            ...prev,
            [fieldId]: value,
        }));
    };

    const handleCheckboxChange = (fieldId, option, checked) => {
        setAnswers((prev) => {
            const currentValues = prev[fieldId] || [];
            if (checked) {
                return { ...prev, [fieldId]: [...currentValues, option] };
            } else {
                return {
                    ...prev,
                    [fieldId]: currentValues.filter((v) => v !== option),
                };
            }
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Basic validation
        if (form?.fields) {
            for (const field of form.fields) {
                if (field.required) {
                    const value = answers[field.id];
                    if (!value || (Array.isArray(value) && value.length === 0)) {
                        toast.error(`Please answer "${field.label}"`);
                        return;
                    }
                }
            }
        }

        setSubmitting(true);

        try {
            const response = await fetch(`/api/forms/${id}/respond`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ answers }),
            });

            const result = await response.json();

            if (result.success) {
                setSubmitted(true);
                toast.success("Form submitted successfully!");
            } else {
                toast.error(result.message || "Failed to submit form");
            }
        } catch (error) {
            console.error("Error submitting form:", error);
            toast.error("An error occurred while submitting the form");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (!form) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-800 mb-2">Form Not Found</h1>
                    <p className="text-gray-600">The form you are looking for does not exist or has been removed.</p>
                </div>
            </div>
        );
    }

    if (submitted) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
                <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center border-t-4 border-green-500">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Thank You!</h2>
                    <p className="text-gray-600 mb-6">Your response for &quot;{form.title}&quot; has been recorded.</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                        Submit another response
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
                {/* Form Header */}
                <div className="bg-white rounded-t-xl shadow-sm border-t-8 border-blue-600 p-8 mb-6">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{form.title}</h1>
                    <p className="text-gray-600 whitespace-pre-wrap">{form.description}</p>
                    {form.isActive === false && (
                        <div className="mt-4 rounded-md border border-red-200 bg-red-50 text-red-700 px-3 py-2 text-sm">
                            This form is currently closed for responses.
                        </div>
                    )}
                    <div className="mt-4 text-xs text-red-500">* Indicates required question</div>
                </div>

                {/* Form Questions */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    {form.fields && form.fields.map((field) => (
                        <div key={field.id} className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                            <label className="block text-base font-medium text-gray-900 mb-2">
                                {field.label} {field.required && <span className="text-red-500">*</span>}
                            </label>

                            {/* Text Input */}
                            {field.type === "text" && (
                                <input
                                    type="text"
                                    className="w-full border-b border-gray-300 focus:border-blue-500 focus:outline-none py-2 transition-colors bg-transparent placeholder-gray-400"
                                    placeholder={field.placeholder || "Your answer"}
                                    value={answers[field.id] || ""}
                                    onChange={(e) => handleInputChange(field.id, e.target.value)}
                                    required={field.required}
                                />
                            )}

                            {/* Textarea */}
                            {field.type === "textarea" && (
                                <textarea
                                    className="w-full border-b border-gray-300 focus:border-blue-500 focus:outline-none py-2 transition-colors bg-transparent placeholder-gray-400 resize-none"
                                    placeholder={field.placeholder || "Your answer"}
                                    rows={3}
                                    value={answers[field.id] || ""}
                                    onChange={(e) => handleInputChange(field.id, e.target.value)}
                                    required={field.required}
                                />
                            )}

                            {/* Number Input */}
                            {field.type === "number" && (
                                <input
                                    type="number"
                                    className="w-full border-b border-gray-300 focus:border-blue-500 focus:outline-none py-2 transition-colors bg-transparent placeholder-gray-400"
                                    placeholder={field.placeholder || "Your answer"}
                                    value={answers[field.id] || ""}
                                    onChange={(e) => handleInputChange(field.id, e.target.value)}
                                    required={field.required}
                                />
                            )}

                            {/* Dropdown Select */}
                            {field.type === "select" && (
                                <select
                                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                                    value={answers[field.id] || ""}
                                    onChange={(e) => handleInputChange(field.id, e.target.value)}
                                    required={field.required}
                                >
                                    <option value="">Choose</option>
                                    {field.options?.map((opt, idx) => (
                                        <option key={idx} value={opt}>{opt}</option>
                                    ))}
                                </select>
                            )}

                            {/* Radio Buttons */}
                            {field.type === "radio" && (
                                <div className="space-y-2 mt-2">
                                    {field.options?.map((opt, idx) => (
                                        <label key={idx} className="flex items-center gap-3 cursor-pointer">
                                            <input
                                                type="radio"
                                                name={`field-${field.id}`}
                                                value={opt}
                                                checked={answers[field.id] === opt}
                                                onChange={(e) => handleInputChange(field.id, e.target.value)}
                                                className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                                                required={field.required}
                                            />
                                            <span className="text-gray-700">{opt}</span>
                                        </label>
                                    ))}
                                </div>
                            )}

                            {/* Checkboxes */}
                            {field.type === "checkbox" && (
                                <div className="space-y-2 mt-2">
                                    {field.options?.map((opt, idx) => (
                                        <label key={idx} className="flex items-center gap-3 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                value={opt}
                                                checked={answers[field.id]?.includes(opt) || false}
                                                onChange={(e) => handleCheckboxChange(field.id, opt, e.target.checked)}
                                                className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                            />
                                            <span className="text-gray-700">{opt}</span>
                                        </label>
                                    ))}
                                </div>
                            )}

                            {/* Date Input */}
                            {field.type === "date" && (
                                <input
                                    type="date"
                                    className="w-full border-b border-gray-300 focus:border-blue-500 focus:outline-none py-2 transition-colors bg-transparent placeholder-gray-400"
                                    value={answers[field.id] || ""}
                                    onChange={(e) => handleInputChange(field.id, e.target.value)}
                                    required={field.required}
                                />
                            )}
                        </div>
                    ))}

                    <div className="flex justify-between items-center py-4">
                        <button
                            type="submit"
                            disabled={submitting || form.isActive === false}
                            className={`px-8 py-3 bg-blue-600 text-white font-medium rounded-lg shadow-md hover:bg-blue-700 transition transform hover:-translate-y-0.5 focus:ring-4 focus:ring-blue-200 ${submitting ? "opacity-75 cursor-not-allowed" : ""
                                }`}
                        >
                            {form.isActive === false
                                ? "Form Closed"
                                : submitting
                                    ? "Submitting..."
                                    : "Submit Response"}
                        </button>
                        <button
                            type="button"
                            className="text-gray-500 hover:text-gray-700 font-medium text-sm"
                            onClick={() => setAnswers({})}
                        >
                            Clear Form
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
