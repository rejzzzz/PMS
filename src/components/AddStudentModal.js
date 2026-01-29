import { useState, useEffect } from "react";

export default function AddStudentModal({
    isOpen,
    onClose,
    onSubmit,
    isSubmitting,
    submitError: initialSubmitError,
    studentData = null, // Add this prop with default null
}) {
    const initialFormData = {
        name: "",
        rollNumber: "",
        branch: "",
        passingOutYear: new Date().getFullYear() + 4, // Default guess
        gender: "",
        cgpa: "",
        backlogs: 0,
        mobile: "",
        email: "",
        placementOpted: true,
        // Additional fields from Running Master Data
        petT1: "", // PET T-1 score
        eligibility: "",
        eligibilityStatus: "",
        attendance: "",
        slpOnly: false,
        onOff: "",
        stipend: "",
        slpFte: false, // SLP+FTE
        fteOnly: false, // FTE Only
        ctc: "",
        placed: false,
        offer2: false,
        slpNoc: false,
        ctc2: "", // Second CTC field
    };

    const [formData, setFormData] = useState(initialFormData);
    const [formErrors, setFormErrors] = useState({}); // Track field-specific errors
    const [apiError, setApiError] = useState(""); // For errors coming back from the API

    useEffect(() => {
        // Update API error state when the prop changes
        setApiError(initialSubmitError || "");
    }, [initialSubmitError]);

    useEffect(() => {
        // Reset form and errors when modal opens or closes
        if (isOpen) {
            // If editing an existing student, populate the form with their data
            if (studentData) {
                setFormData({
                    ...initialFormData,
                    ...studentData,
                    // Convert booleans to "Yes"/"No" for dropdowns
                    placementOpted:
                        studentData.placementOpted === true
                            ? "Yes"
                            : studentData.placementOpted === false
                            ? "No"
                            : "",
                    slpOnly:
                        studentData.slpOnly === true
                            ? "Yes"
                            : studentData.slpOnly === false
                            ? "No"
                            : "",
                    slpFte:
                        studentData.slpFte === true
                            ? "Yes"
                            : studentData.slpFte === false
                            ? "No"
                            : "",
                    fteOnly:
                        studentData.fteOnly === true
                            ? "Yes"
                            : studentData.fteOnly === false
                            ? "No"
                            : "",
                    placed:
                        studentData.placed === true
                            ? "Yes"
                            : studentData.placed === false
                            ? "No"
                            : "",
                    offer2:
                        studentData.offer2 === true
                            ? "Yes"
                            : studentData.offer2 === false
                            ? "No"
                            : "",
                    slpNoc:
                        studentData.slpNoc === true
                            ? "Yes"
                            : studentData.slpNoc === false
                            ? "No"
                            : "",
                });
            } else {
                // If adding a new student, use the initial form data
                setFormData(initialFormData);
            }
            setFormErrors({}); // Clear client validation errors
            setApiError(""); // Clear API errors
        }
    }, [isOpen, studentData]); // Add studentData as dependency

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
        // Clear error for this field when user starts typing again
        setFormErrors((prev) => ({ ...prev, [name]: undefined }));
        setApiError("");
    };

    const validateField = (name, value) => {
        switch (name) {
            case "rollNumber":
                const rollNumberPattern = /^S\d+$/;
                if (!rollNumberPattern.test(value)) {
                    return "Roll Number must start with 'S' followed by digits (e.g., S20220020294)";
                }
                break;
            case "email":
                if (!value.endsWith("@iiits.in")) {
                    return "Email must end with @iiits.in";
                }
                if (!/\S+@\S+\.\S+/.test(value)) {
                    return "Please enter a valid email address";
                }
                break;
            case "cgpa":
                const cgpaNum = parseFloat(value);
                if (isNaN(cgpaNum) || cgpaNum < 0 || cgpaNum > 10) {
                    return "CGPA must be between 0 and 10";
                }
                break;
            case "mobile":
                const mobilePattern = /^[6-9]\d{9}$/;
                if (value && !mobilePattern.test(value)) {
                    return "Please enter a valid Indian mobile number (10 digits)";
                }
                break;
            case "branch":
                if (value && !["CSE", "ECE", "AI/DS"].includes(value)) {
                    return "Branch must be CSE, ECE, or AI/DS";
                }
                break;
            case "attendance":
                const attendanceNum = parseFloat(value);
                if (
                    value &&
                    (isNaN(attendanceNum) ||
                        attendanceNum < 0 ||
                        attendanceNum > 100)
                ) {
                    return "Attendance must be between 0 and 100";
                }
                break;
            case "stipend":
            case "ctc":
            case "ctc2":
                const numValue = parseFloat(value); // Fixed from val000000ue
                if (value && isNaN(numValue)) {
                    return "Please enter a valid number";
                }
                break;
        }
        return null;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const errors = {};

        // Validate all required fields and formats
        const requiredFields = [
            "name",
            "rollNumber",
            "branch",
            "email",
            "passingOutYear",
            "cgpa",
        ];
        requiredFields.forEach((field) => {
            if (!formData[field]) {
                errors[field] = "This field is required";
            }
        });

        // Validate formats for all fields that have values
        Object.keys(formData).forEach((field) => {
            if (
                formData[field] !== "" &&
                formData[field] !== null &&
                formData[field] !== undefined
            ) {
                const fieldError = validateField(field, formData[field]);
                if (fieldError) {
                    errors[field] = fieldError;
                }
            }
        });

        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }

        // Format data for submission
        const dataToSubmit = {
            ...formData,
            cgpa: parseFloat(formData.cgpa),
            backlogs: parseInt(formData.backlogs),
            passingOutYear: parseInt(formData.passingOutYear),
            // Convert string values to appropriate types
            placementOpted:
                formData.placementOpted === "Yes"
                    ? true
                    : formData.placementOpted === "No"
                    ? false
                    : formData.placementOpted,
            petT1: formData.petT1 ? formData.petT1 : "",
            slpOnly:
                formData.slpOnly === "Yes"
                    ? true
                    : formData.slpOnly === "No"
                    ? false
                    : formData.slpOnly,
            slpFte:
                formData.slpFte === "Yes"
                    ? true
                    : formData.slpFte === "No"
                    ? false
                    : formData.slpFte,
            fteOnly:
                formData.fteOnly === "Yes"
                    ? true
                    : formData.fteOnly === "No"
                    ? false
                    : formData.fteOnly,
            placed:
                formData.placed === "Yes"
                    ? true
                    : formData.placed === "No"
                    ? false
                    : formData.placed,
            offer2:
                formData.offer2 === "Yes"
                    ? true
                    : formData.offer2 === "No"
                    ? false
                    : formData.offer2,
            slpNoc:
                formData.slpNoc === "Yes"
                    ? true
                    : formData.slpNoc === "No"
                    ? false
                    : formData.slpNoc,
            // Convert numeric strings to numbers where appropriate
            attendance: formData.attendance
                ? parseFloat(formData.attendance)
                : "",
            stipend: formData.stipend ? parseFloat(formData.stipend) : "",
            ctc: formData.ctc ? parseFloat(formData.ctc) : "",
            ctc2: formData.ctc2 ? parseFloat(formData.ctc2) : "",
        };

        onSubmit(dataToSubmit);
    };

    // Helper function to determine if a field has an error
    const hasError = (fieldName) => formErrors[fieldName] !== undefined;

    // Input field CSS classes base on error state
    const getInputClasses = (fieldName) => {
        const baseClasses =
            "mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-gray-700 dark:text-white disabled:bg-gray-200 dark:disabled:bg-gray-600";
        return hasError(fieldName)
            ? `${baseClasses} border-red-300 text-red-900 placeholder-red-300 focus:outline-none focus:ring-red-500 focus:border-red-500`
            : `${baseClasses} border-gray-300 dark:border-gray-600`;
    };

    if (!isOpen) return null;

    return (
        // Modal backdrop and container
        <div className="fixed inset-0 bg-black bg-opacity-60 z-40 flex justify-center items-center p-4 transition-opacity duration-300 ease-in-out">
            {/* Modal content */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto transform transition-all duration-300 ease-in-out scale-95 opacity-0 animate-fade-in-scale">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-semibold text-gray-900 dark:text-white">
                        Add/Update Student
                    </h2>
                    <button
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 disabled:opacity-50"
                    >
                        &times;
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit}>
                    {/* Display API Error */}
                    {apiError && (
                        <p className="text-red-600 text-sm mb-4 bg-red-100 dark:bg-red-900 dark:text-red-200 p-2 rounded border border-red-300 dark:border-red-700">
                            {apiError}
                        </p>
                    )}

                    {/* Form Fields Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 mb-4">
                        {/* Basic Student Information */}
                        <div className="md:col-span-2 border-b border-gray-200 dark:border-gray-700 pb-2 mb-2">
                            <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300">
                                Basic Information
                            </h3>
                        </div>

                        {/* Required Fields - First Section */}
                        <div>
                            <label
                                htmlFor="name"
                                className={`block text-sm font-medium ${
                                    hasError("name")
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-700 dark:text-gray-300"
                                }`}
                            >
                                Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="name"
                                id="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                className={getInputClasses("name")}
                                disabled={isSubmitting}
                            />
                            {hasError("name") && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {formErrors.name}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="rollNumber"
                                className={`block text-sm font-medium ${
                                    hasError("rollNumber")
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-700 dark:text-gray-300"
                                }`}
                            >
                                Roll Number{" "}
                                <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="rollNumber"
                                id="rollNumber"
                                value={formData.rollNumber}
                                onChange={handleChange}
                                required
                                className={getInputClasses("rollNumber")}
                                disabled={isSubmitting}
                                placeholder="e.g. S20220020294"
                            />
                            {hasError("rollNumber") && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {formErrors.rollNumber}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="branch"
                                className={`block text-sm font-medium ${
                                    hasError("branch")
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-700 dark:text-gray-300"
                                }`}
                            >
                                Branch <span className="text-red-500">*</span>
                            </label>
                            <select
                                name="branch"
                                id="branch"
                                value={formData.branch}
                                onChange={handleChange}
                                required
                                className={getInputClasses("branch")}
                                disabled={isSubmitting}
                            >
                                <option value="">Select Branch</option>
                                <option value="CSE">CSE</option>
                                <option value="ECE">ECE</option>
                                <option value="AI/DS">AI/DS</option>
                            </select>
                            {hasError("branch") && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {formErrors.branch}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="gender"
                                className={`block text-sm font-medium ${
                                    hasError("gender")
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-700 dark:text-gray-300"
                                }`}
                            >
                                Gender
                            </label>
                            <select
                                name="gender"
                                id="gender"
                                value={formData.gender}
                                onChange={handleChange}
                                className={getInputClasses("gender")}
                                disabled={isSubmitting}
                            >
                                <option value="">Select Gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                            {hasError("gender") && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {formErrors.gender}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="passingOutYear"
                                className={`block text-sm font-medium ${
                                    hasError("passingOutYear")
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-700 dark:text-gray-300"
                                }`}
                            >
                                Passing Out Year{" "}
                                <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                name="passingOutYear"
                                id="passingOutYear"
                                value={formData.passingOutYear}
                                onChange={handleChange}
                                required
                                min="2000"
                                max="2100"
                                className={getInputClasses("passingOutYear")}
                                disabled={isSubmitting}
                            />
                            {hasError("passingOutYear") && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {formErrors.passingOutYear}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="cgpa"
                                className={`block text-sm font-medium ${
                                    hasError("cgpa")
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-700 dark:text-gray-300"
                                }`}
                            >
                                CGPA <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                max="10"
                                name="cgpa"
                                id="cgpa"
                                value={formData.cgpa}
                                onChange={handleChange}
                                required
                                className={getInputClasses("cgpa")}
                                disabled={isSubmitting}
                            />
                            {hasError("cgpa") && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {formErrors.cgpa}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="backlogs"
                                className={`block text-sm font-medium ${
                                    hasError("backlogs")
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-700 dark:text-gray-300"
                                }`}
                            >
                                Backlogs
                            </label>
                            <input
                                type="number"
                                min="0"
                                name="backlogs"
                                id="backlogs"
                                value={formData.backlogs}
                                onChange={handleChange}
                                className={getInputClasses("backlogs")}
                                disabled={isSubmitting}
                            />
                            {hasError("backlogs") && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {formErrors.backlogs}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="mobile"
                                className={`block text-sm font-medium ${
                                    hasError("mobile")
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-700 dark:text-gray-300"
                                }`}
                            >
                                Mobile Number{" "}
                                <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="tel"
                                name="mobile"
                                id="mobile"
                                value={formData.mobile}
                                onChange={handleChange}
                                required
                                pattern="[6-9]\d{9}"
                                title="Please enter a valid 10-digit Indian mobile number"
                                placeholder="e.g. 9876543210"
                                className={getInputClasses("mobile")}
                                disabled={isSubmitting}
                            />
                            {hasError("mobile") && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {formErrors.mobile}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="email"
                                className={`block text-sm font-medium ${
                                    hasError("email")
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-700 dark:text-gray-300"
                                }`}
                            >
                                Email <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="email"
                                name="email"
                                id="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                placeholder="yourname.year@iiits.in"
                                className={getInputClasses("email")}
                                disabled={isSubmitting}
                            />
                            {hasError("email") && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {formErrors.email}
                                </p>
                            )}
                        </div>

                        {/* Academic & Placement Information Section */}
                        <div className="md:col-span-2 border-b border-gray-200 dark:border-gray-700 pb-2 mb-2 mt-4">
                            <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300">
                                Academic & Placement Information
                            </h3>
                        </div>

                        <div>
                            <label
                                htmlFor="placementOpted"
                                className={`block text-sm font-medium ${
                                    hasError("placementOpted")
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-700 dark:text-gray-300"
                                }`}
                            >
                                Placement Opted
                            </label>
                            <select
                                name="placementOpted"
                                id="placementOpted"
                                value={
                                    formData.placementOpted === true
                                        ? "Yes"
                                        : formData.placementOpted === false
                                        ? "No"
                                        : formData.placementOpted
                                }
                                onChange={handleChange}
                                className={getInputClasses("placementOpted")}
                                disabled={isSubmitting}
                            >
                                <option value="Yes">Yes</option>
                                <option value="No">No</option>
                            </select>
                            {hasError("placementOpted") && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {formErrors.placementOpted}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="petT1"
                                className={`block text-sm font-medium ${
                                    hasError("petT1")
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-700 dark:text-white"
                                }`}
                            >
                                PET T-1 Score
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                name="petT1"
                                id="petT1"
                                value={formData.petT1}
                                onChange={handleChange}
                                className={getInputClasses("petT1")}
                                disabled={isSubmitting}
                                placeholder="Enter score"
                            />
                            {hasError("petT1") && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {formErrors.petT1}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="eligibility"
                                className={`block text-sm font-medium ${
                                    hasError("eligibility")
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-700 dark:text-gray-300"
                                }`}
                            >
                                Eligibility Score
                            </label>
                            <input
                                type="text"
                                name="eligibility"
                                id="eligibility"
                                value={formData.eligibility}
                                onChange={handleChange}
                                className={getInputClasses("eligibility")}
                                disabled={isSubmitting}
                            />
                            {hasError("eligibility") && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {formErrors.eligibility}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="eligibilityStatus"
                                className={`block text-sm font-medium ${
                                    hasError("eligibilityStatus")
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-700 dark:text-gray-300"
                                }`}
                            >
                                Eligibility Status
                            </label>
                            <select
                                name="eligibilityStatus"
                                id="eligibilityStatus"
                                value={formData.eligibilityStatus}
                                onChange={handleChange}
                                className={getInputClasses("eligibilityStatus")}
                                disabled={isSubmitting}
                            >
                                <option value="">Select Status</option>
                                <option value="Yes">Yes</option>
                                <option value="No">No</option>
                            </select>
                            {hasError("eligibilityStatus") && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {formErrors.eligibilityStatus}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="attendance"
                                className={`block text-sm font-medium ${
                                    hasError("attendance")
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-700 dark:text-gray-300"
                                }`}
                            >
                                Attendance (0-100)
                            </label>
                            <input
                                type="number"
                                min="0"
                                max="100"
                                step="0.01"
                                name="attendance"
                                id="attendance"
                                value={formData.attendance}
                                onChange={handleChange}
                                className={getInputClasses("attendance")}
                                disabled={isSubmitting}
                            />
                            {hasError("attendance") && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {formErrors.attendance}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="slpOnly"
                                className={`block text-sm font-medium ${
                                    hasError("slpOnly")
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-700 dark:text-gray-300"
                                }`}
                            >
                                SLP Only
                            </label>
                            <select
                                name="slpOnly"
                                id="slpOnly"
                                value={
                                    formData.slpOnly === true
                                        ? "Yes"
                                        : formData.slpOnly === false
                                        ? "No"
                                        : formData.slpOnly
                                }
                                onChange={handleChange}
                                className={getInputClasses("slpOnly")}
                                disabled={isSubmitting}
                            >
                                <option value="">Select Option</option>
                                <option value="Yes">Yes</option>
                                <option value="No">No</option>
                            </select>
                            {hasError("slpOnly") && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {formErrors.slpOnly}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="onOff"
                                className={`block text-sm font-medium ${
                                    hasError("onOff")
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-700 dark:text-gray-300"
                                }`}
                            >
                                ON / OFF Campus
                            </label>
                            <select
                                name="onOff"
                                id="onOff"
                                value={formData.onOff}
                                onChange={handleChange}
                                className={getInputClasses("onOff")}
                                disabled={isSubmitting}
                            >
                                <option value="">Select Option</option>
                                <option value="On Campus">On Campus</option>
                                <option value="Off Campus">Off Campus</option>
                            </select>
                            {hasError("onOff") && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {formErrors.onOff}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="stipend"
                                className={`block text-sm font-medium ${
                                    hasError("stipend")
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-700 dark:text-gray-300"
                                }`}
                            >
                                Stipend (₹)
                            </label>
                            <input
                                type="number"
                                name="stipend"
                                id="stipend"
                                value={formData.stipend}
                                onChange={handleChange}
                                className={getInputClasses("stipend")}
                                disabled={isSubmitting}
                            />
                            {hasError("stipend") && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {formErrors.stipend}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="slpFte"
                                className={`block text-sm font-medium ${
                                    hasError("slpFte")
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-700 dark:text-gray-300"
                                }`}
                            >
                                SLP+FTE
                            </label>
                            <select
                                name="slpFte"
                                id="slpFte"
                                value={
                                    formData.slpFte === true
                                        ? "Yes"
                                        : formData.slpFte === false
                                        ? "No"
                                        : formData.slpFte
                                }
                                onChange={handleChange}
                                className={getInputClasses("slpFte")}
                                disabled={isSubmitting}
                            >
                                <option value="">Select Option</option>
                                <option value="Yes">Yes</option>
                                <option value="No">No</option>
                            </select>
                            {hasError("slpFte") && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {formErrors.slpFte}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="fteOnly"
                                className={`block text-sm font-medium ${
                                    hasError("fteOnly")
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-700 dark:text-gray-300"
                                }`}
                            >
                                FTE Only
                            </label>
                            <select
                                name="fteOnly"
                                id="fteOnly"
                                value={
                                    formData.fteOnly === true
                                        ? "Yes"
                                        : formData.fteOnly === false
                                        ? "No"
                                        : formData.fteOnly
                                }
                                onChange={handleChange}
                                className={getInputClasses("fteOnly")}
                                disabled={isSubmitting}
                            >
                                <option value="">Select Option</option>
                                <option value="Yes">Yes</option>
                                <option value="No">No</option>
                            </select>
                            {hasError("fteOnly") && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {formErrors.fteOnly}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="ctc"
                                className={`block text-sm font-medium ${
                                    hasError("ctc")
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-700 dark:text-gray-300"
                                }`}
                            >
                                CTC (Lakhs ₹)
                            </label>
                            <input
                                type="number"
                                step="0.1"
                                name="ctc"
                                id="ctc"
                                value={formData.ctc}
                                onChange={handleChange}
                                className={getInputClasses("ctc")}
                                disabled={isSubmitting}
                            />
                            {hasError("ctc") && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {formErrors.ctc}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="placed"
                                className={`block text-sm font-medium ${
                                    hasError("placed")
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-700 dark:text-gray-300"
                                }`}
                            >
                                Placed
                            </label>
                            <select
                                name="placed"
                                id="placed"
                                value={
                                    formData.placed === true
                                        ? "Yes"
                                        : formData.placed === false
                                        ? "No"
                                        : formData.placed
                                }
                                onChange={handleChange}
                                className={getInputClasses("placed")}
                                disabled={isSubmitting}
                            >
                                <option value="">Select Option</option>
                                <option value="Yes">Yes</option>
                                <option value="No">No</option>
                            </select>
                            {hasError("placed") && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {formErrors.placed}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="offer2"
                                className={`block text-sm font-medium ${
                                    hasError("offer2")
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-700 dark:text-gray-300"
                                }`}
                            >
                                Offer - 2
                            </label>
                            <select
                                name="offer2"
                                id="offer2"
                                value={
                                    formData.offer2 === true
                                        ? "Yes"
                                        : formData.offer2 === false
                                        ? "No"
                                        : formData.offer2
                                }
                                onChange={handleChange}
                                className={getInputClasses("offer2")}
                                disabled={isSubmitting}
                            >
                                <option value="">Select Option</option>
                                <option value="Yes">Yes</option>
                                <option value="No">No</option>
                            </select>
                            {hasError("offer2") && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {formErrors.offer2}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="slpNoc"
                                className={`block text-sm font-medium ${
                                    hasError("slpNoc")
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-700 dark:text-gray-300"
                                }`}
                            >
                                SLP NOC
                            </label>
                            <select
                                name="slpNoc"
                                id="slpNoc"
                                value={
                                    formData.slpNoc === true
                                        ? "Yes"
                                        : formData.slpNoc === false
                                        ? "No"
                                        : formData.slpNoc
                                }
                                onChange={handleChange}
                                className={getInputClasses("slpNoc")}
                                disabled={isSubmitting}
                            >
                                <option value="">Select Option</option>
                                <option value="Yes">Yes</option>
                                <option value="No">No</option>
                            </select>
                            {hasError("slpNoc") && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {formErrors.slpNoc}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="ctc2"
                                className={`block text-sm font-medium ${
                                    hasError("ctc2")
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-700 dark:text-gray-300"
                                }`}
                            >
                                CTC Second Offer (Lakhs ₹)
                            </label>
                            <input
                                type="number"
                                step="0.1"
                                name="ctc2"
                                id="ctc2"
                                value={formData.ctc2}
                                onChange={handleChange}
                                className={getInputClasses("ctc2")}
                                disabled={isSubmitting}
                            />
                            {hasError("ctc2") && (
                                <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                    {formErrors.ctc2}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex justify-end space-x-3 mt-6 border-t border-gray-200 dark:border-gray-700 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-opacity-50 disabled:opacity-50 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? "Saving..." : "Save Student"}
                        </button>
                    </div>
                </form>
            </div>
            <style jsx>{`
                @keyframes fadeInScale {
                    from {
                        opacity: 0;
                        transform: scale(0.95);
                    }
                    to {
                        opacity: 1;
                        transform: scale(1);
                    }
                }
                .animate-fade-in-scale {
                    animation: fadeInScale 0.2s ease-out forwards;
                }
            `}</style>
        </div>
    );
}
