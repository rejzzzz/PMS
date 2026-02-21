"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Layout from "@/components/Layout";
import BatchSelector from "@/components/BatchSelector";
import EmailPreview from "@/components/EmailPreview";
import FormBuilder from "@/components/FormBuilder";

export default function CreateEOI() {
    const router = useRouter();

    // State for form data - added minCgpa and maxBacklogs
    const [formData, setFormData] = useState({
        companyName: "",
        website: "",
        linkedinUrl: "",
        address: "",
        workLocation: "",
        jobDesignation: "",
        employmentType: "", // SLP+FTE, SLP Only, FTE Only
        eligibilityCriteria: "",
        applicableBranches: {
            CSE: true,
            ECE: true,
            "AI/DS": false,
        },
        batches: {} as Record<string, boolean>,
        formType: "google",
        formSchema: null as any,
        formId: "",
        minCgpa: "7.0", // Default minimum CGPA
        maxBacklogs: "0", // Default maximum backlogs
        stipend: "",
        ctc: "",
        otherBenefits: "",
        bond: "",
        jobDescription: "",
        aboutCompany: "",
        selectionProcess: "",
        deadline: "",
        contactName: "",
        contactDesignation: "",
        contactEmail: "",
        contactMobile: "",
    });

    // Add this to your state variables at the top
    const [formMethod, setFormMethod] = useState("auto"); // "auto" or "manual"
    const [manualFormLink, setManualFormLink] = useState("");
    const [manualFormId, setManualFormId] = useState("");

    // State for selected batch years
    const [selectedBatchYears, setSelectedBatchYears] = useState([]);

    // State for generated EOI preview
    const [eoiPreview, setEoiPreview] = useState({
        subject: "",
        body: "",
    });
    const [showPreview, setShowPreview] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [formCreated, setFormCreated] = useState(false);
    const [formLink, setFormLink] = useState("");
    const [step, setStep] = useState(1);
    const [error, setError] = useState("");
    const [showFormBuilder, setShowFormBuilder] = useState(false);
    const [existingForms, setExistingForms] = useState([]);
    const [formSchemaId, setFormSchemaId] = useState(""); // ID of saved in-app form schema

    // Fetch existing forms for reuse
    useEffect(() => {
        const fetchForms = async () => {
            try {
                const res = await fetch("/api/forms/list");
                if (res.ok) {
                    const data = await res.json();
                    if (data.success) {
                        setExistingForms(data.data);
                    }
                }
            } catch (err) {
                console.error("Failed to fetch forms", err);
            }
        };
        fetchForms();
    }, []);

    // Handle form field changes
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;

        if (type === "checkbox") {
            if (name.startsWith("branch-")) {
                const branch = name.replace("branch-", "");
                setFormData({
                    ...formData,
                    applicableBranches: {
                        ...formData.applicableBranches,
                        [branch]: checked,
                    },
                });
            } else if (name.startsWith("batch-")) {
                const batch = name.replace("batch-", "");
                setFormData({
                    ...formData,
                    batches: {
                        ...formData.batches,
                        [batch]: checked,
                    },
                });
            }
        } else {
            setFormData({
                ...formData,
                [name]: value,
            });
        }
    };

    // Handle batch selection
    const handleBatchChange = (selectedOptions) => {
        setSelectedBatchYears(selectedOptions || []);
    };

    // Format date for display
    const formatDate = (dateString) => {
        const options: Intl.DateTimeFormatOptions = {
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        };
        return new Date(dateString).toLocaleDateString("en-US", options);
    };

    // Handle EOI generation
    const generateEOI = async () => {
        setIsGenerating(true);
        setError("");

        // Validate required fields
        if (
            !formData.companyName ||
            !formData.jobDesignation ||
            !formData.employmentType ||
            !formData.deadline ||
            selectedBatchYears.length === 0
        ) {
            setError(
                "Please fill in all required fields and select at least one batch",
            );
            setIsGenerating(false);
            return;
        }

        // Determine form link: in-app form or Google Form
        let currentFormLink = formLink;
        if (!currentFormLink) {
            if (formData.formType === "custom") {
                // Use the custom in-app form schema
                let schemaId = formSchemaId;
                if (!schemaId && formData.formSchema) {
                    // Schema hasn't been saved to DB yet - save it now
                    try {
                        const saveRes = await fetch("/api/forms/save", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify(formData.formSchema),
                        });
                        const saveData = await saveRes.json();
                        if (!saveRes.ok)
                            throw new Error(
                                saveData.message || "Failed to save form",
                            );
                        schemaId = saveData.data._id;
                        setFormSchemaId(schemaId);
                    } catch (err) {
                        console.error("Error saving in-app form schema:", err);
                        setError(
                            "Failed to save registration form: " + err.message,
                        );
                        setIsGenerating(false);
                        return;
                    }
                }
                if (!schemaId) {
                    setError("Please create or select a custom form first.");
                    setIsGenerating(false);
                    return;
                }
                currentFormLink = `${window.location.origin}/forms/${schemaId}`;
                setFormLink(currentFormLink);
            } else {
                // Default: create a Google Form
                try {
                    const formResponse = await fetch("/api/forms/create", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            companyName: formData.companyName,
                            jobDesignation: formData.jobDesignation,
                            employmentType: formData.employmentType,
                            deadline: formData.deadline,
                            minCgpa: formData.minCgpa,
                            maxBacklogs: formData.maxBacklogs,
                            applicableBranches: formData.applicableBranches,
                        }),
                    });
                    const formData_ = await formResponse.json();
                    if (!formResponse.ok)
                        throw new Error(
                            formData_.message || "Failed to create Google Form",
                        );
                    currentFormLink = formData_.formURL;
                    setFormLink(currentFormLink);
                    setFormData((prev) => ({
                        ...prev,
                        formId: formData_.formId,
                    }));
                } catch (err) {
                    console.error("Error auto-creating Google Form:", err);
                    setError(
                        "Failed to auto-create registration form: " +
                        err.message,
                    );
                    setIsGenerating(false);
                    return;
                }
            }
        }

        // Now continue with EOI generation

        // Selected branches
        const selectedBranches = Object.keys(formData.applicableBranches)
            .filter((branch) => formData.applicableBranches[branch])
            .join(" & ");

        // Format deadline
        const deadlineDate = new Date(formData.deadline);
        const formattedDeadline = formatDate(deadlineDate);

        // Format batch years for subject
        const batchYears = selectedBatchYears
            .map((option) => option.value)
            .join(" and ");

        // Generate EOI email template
        const emailSubject = `${formData.companyName} EOI for ${formData.employmentType
            } by ${new Date(formData.deadline).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
            })} for B.Tech Batch, ${batchYears}`;

        // Create custom CGPA and backlogs requirement text
        const cgpaRequirement = formData.minCgpa
            ? `**7. Minimum CGPA required: ${formData.minCgpa}. Less CGPA than the mentioned will NOT be accepted for the activity.**`
            : `**7. Less CGPA than the mentioned will NOT be accepted for the activity.**`;

        const backlogsRequirement =
            formData.maxBacklogs !== ""
                ? `**8. Students with more than ${formData.maxBacklogs} backlogs are not eligible and must not apply.**`
                : `**8. Students with less than 5.0 CGPA and/or having more than 2 backlogs are not eligible and must not apply.**`;

        const emailBody = `
Dear Student,

Greetings of the day!!

**${formData.companyName
            }** has shown interest to hire students (${batchYears} B.Tech) from IIIT Sri City.

Please use this [**link to fill your academic details**](${currentFormLink
            }) by **${formattedDeadline}.**

If eligible as per the criteria mentioned by the company.

**Kindly note clearly -:**

**1. Only Placement Opted students should apply for the position.**

**2. Already placed students** ( OnCampus / OffCampus ) MUST not apply, otherwise NOC for internship ( OnCampus / OffCampus ) will not be provided.

3. Students registering for the drive and backing off in the middle of the process will lose placement eligibility.

4. Students who are caught in malpractice (including intentionally underperforming) during tests and interviews will lose placement eligibility. Students in general are required to maintain etiquette during the interview.

5. LOR students should not register for the position.

6. Students already opted out of placement year 2024 -2025 will not be allowed to appear for any placement drive.

**6. NO registration request will be entertained after the deadline.**

${cgpaRequirement}

${backlogsRequirement}

**Job description:**

| Company Name | ${formData.companyName} |
| --- | --- |
| Website | ${formData.website} |
| LinkedIn Link | ${formData.linkedinUrl} |
| Address | ${formData.address} |
| Work Location | ${formData.workLocation} |
| Job Designation | ${formData.jobDesignation} |
| Type Of Employment | ${formData.employmentType} |
| Eligibility Criteria | ${formData.eligibilityCriteria || "N/A"} |
| Applicable Branch | ${selectedBranches} |
| Stipend | ${formData.stipend || "N/A"} |
| CTC | ${formData.ctc || "N/A"} |
| Other Benefits | ${formData.otherBenefits || "N/A"} |
| Bond if any | ${formData.bond || "N/A"} |
| Job Description | ${formData.jobDescription || "N/A"} |
| About Company | ${formData.aboutCompany || "N/A"} |
| Selection Process | ${formData.selectionProcess || "N/A"} |

**Thanks & Regards,**

**M.Michayelu**

Senior Training & Placement Officer

**Indian Institute of Information Technology Sri City (IIITS)**.

*(Institute of National Importance under an Act of Parliament)*

630 Gnan Marg, Sri City, Satyavedu MandalChittoor District - 517 646, Andhra Pradesh, India

**P: +91 83 74 84 4513(Off) , +91 62 83 579 050(Pers)**

[**michayelu.m@iiits.in](mailto:michayelu.m@iiits.in) , [placements.iiitsricity@iiits.in](mailto:placements.iiitsricity@iiits.in)**

[www.iiits.ac.in](http://www.iiits.ac.in/)
`;

        setEoiPreview({ subject: emailSubject, body: emailBody });
        setShowPreview(true);
        setIsGenerating(false);

        // Form is guaranteed to exist at this point (auto-created if needed)
        // Skip form creation step and go directly to batch selection & send
        setStep(3);
    };

    // Handle form creation
    // Handle form creation
    const createGoogleForm = async () => {
        if (
            !formData.companyName ||
            !formData.jobDesignation ||
            !formData.employmentType ||
            !formData.deadline
        ) {
            setError("Please fill in required company and job details first");
            return;
        }

        setIsGenerating(true);
        setError("");

        try {
            // Call the form creation API
            const response = await fetch("/api/forms/create", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    companyName: formData.companyName,
                    jobDesignation: formData.jobDesignation,
                    employmentType: formData.employmentType,
                    deadline: formData.deadline,
                    minCgpa: formData.minCgpa,
                    maxBacklogs: formData.maxBacklogs,
                    applicableBranches: formData.applicableBranches,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to create Google Form");
            }

            // Form created successfully
            setFormCreated(true);
            setFormLink(data.formURL);

            // IMPORTANT: Store the form ID - this was missing
            setFormData((prev) => ({
                ...prev,
                formId: data.formId, // Store the form ID
            }));

            // Update EOI preview with the form link
            if (eoiPreview) {
                const updatedEoiBody = eoiPreview.body.replace(
                    /\[.*?academic details.*?\]\(.*?\)/,
                    `[**link to fill your academic details**](${data.formURL})`,
                );
                setEoiPreview({ ...eoiPreview, body: updatedEoiBody });
            }

            // Move to next step
            setStep(3);
        } catch (err) {
            console.error("Error creating Google Form:", err);
            setError(err.message);
        } finally {
            setIsGenerating(false);
        }
    };

    // Function to validate manually entered form link
    const validateManualForm = () => {
        // Validate form link
        if (!manualFormLink) {
            setError("Please enter a Google Form link");
            return;
        }

        // Check if it's a valid Google Form URL
        if (!manualFormLink.includes("docs.google.com/forms")) {
            setError("This doesn't appear to be a valid Google Form link");
            return;
        }

        // Extract form ID if not provided
        let formId = manualFormId;

        if (!formId) {
            // Try to extract from URL
            // Try the prefixed format first (e/...)
            const prefixMatch = manualFormLink.match(
                /\/forms\/d\/e\/([a-zA-Z0-9_-]+)\//,
            );
            if (prefixMatch && prefixMatch[1]) {
                formId = prefixMatch[1];
            } else {
                // Try direct format
                const directMatch = manualFormLink.match(
                    /\/forms\/d\/([a-zA-Z0-9_-]+)/,
                );
                if (directMatch && directMatch[1]) {
                    formId = directMatch[1];
                }
            }
        }

        if (!formId) {
            setError(
                "Could not extract a valid Form ID from the link. Please enter the Form ID manually.",
            );
            return;
        }

        // Set the form as created
        setFormCreated(true);
        setFormLink(manualFormLink);

        // Store extracted form ID
        setFormData((prev) => ({
            ...prev,
            formId: formId,
        }));

        // Update EOI preview with the form link
        if (eoiPreview) {
            const updatedEoiBody = eoiPreview.body.replace(
                /\[.*?academic details.*?\]\(.*?\)/,
                `[**link to fill your academic details**](${manualFormLink})`,
            );
            setEoiPreview({ ...eoiPreview, body: updatedEoiBody });
        }

        // Move to next step
        setStep(3);
    };
    // Handle sending EOI emails
    const sendEOI = async () => {
        try {
            // Validate selection
            if (selectedBatchYears.length === 0) {
                setError("Please select at least one batch to send EOI");
                return;
            }

            // Prepare batch data
            const batchesData = {};
            selectedBatchYears.forEach((batch) => {
                batchesData[batch.label] = true;
            });

            // Prepare email data
            const emailData = {
                subject: eoiPreview.subject,
                body: eoiPreview.body,
                batches: batchesData,
                companyName: formData.companyName,
                formLink: formLink,
            };

            // Send emails
            const response = await fetch("/api/eoi/send", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(emailData),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to send EOI emails");
            }

            // Extract formId if not already set
            let formId = formData.formId;

            if (!formId && formLink) {
                // Extract from URL using same logic as validateManualForm
                const prefixMatch = formLink.match(
                    /\/forms\/d\/e\/([a-zA-Z0-9_-]+)\//,
                );
                if (prefixMatch && prefixMatch[1]) {
                    formId = prefixMatch[1];
                } else {
                    const directMatch = formLink.match(
                        /\/forms\/d\/([a-zA-Z0-9_-]+)/,
                    );
                    if (directMatch && directMatch[1]) {
                        formId = directMatch[1];
                    }
                }
            }

            // Determine the form format
            const isDirectFormat =
                formLink &&
                formLink.includes("/forms/d/") &&
                !formLink.includes("/forms/d/e/");
            const formIdFormat = isDirectFormat ? "direct" : "prefixed";

            // Create process entry in the database
            const processData = {
                companyName: formData.companyName,
                jobTitle: formData.jobDesignation,
                type: formData.employmentType,
                deadline: formData.deadline,
                formLink: formLink,
                formId: formId,
                formIdFormat: formIdFormat,
                batches: selectedBatchYears.map((batch) => batch.value),
                minCgpa: formData.minCgpa,
                maxBacklogs: formData.maxBacklogs,
                status: "active",
            };

            // Save the EOI process
            const processResponse = await fetch("/api/eoi", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(processData),
            });

            if (!processResponse.ok) {
                const processError = await processResponse.json();
                throw new Error(
                    processError.message || "Failed to save EOI process",
                );
            }

            // Show success message
            alert("EOI sent successfully! A new process has been created.");

            // Redirect to dashboard
            router.push("/");
        } catch (err) {
            console.error("Error sending EOI:", err);
            setError(err.message);
        }
    };

    // Handle back button
    const goBack = () => {
        if (step > 1) {
            setStep(step - 1);
        }
    };

    return (
        <Layout>
            <div className="flex flex-col space-y-6">
                {/* Header */}
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold text-black">
                        Create New EOI
                    </h1>
                </div>
                {/* Error message */}
                {error && (
                    <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 dark:bg-red-900 dark:text-red-100">
                        <p>{error}</p>
                    </div>
                )}
                {/* Step indicator */}
                <div className="flex items-center">
                    <div
                        className={`flex items-center justify-center w-10 h-10 rounded-full ${step >= 1
                            ? "bg-blue-600 text-white"
                            : "bg-gray-200 text-black dark:bg-(--color-background-light) dark:text-black"
                            }`}
                    >
                        1
                    </div>
                    <div
                        className={`flex-auto border-t-2 transition duration-500 ease-in-out ${step >= 2
                            ? "border-blue-600"
                            : "border-gray-200 dark:border-gray-700"
                            }`}
                    ></div>
                    <div
                        className={`flex items-center justify-center w-10 h-10 rounded-full ${step >= 2
                            ? "bg-blue-600 text-white"
                            : "bg-gray-200 text-black dark:bg-(--color-background-light) dark:text-black"
                            }`}
                    >
                        2
                    </div>
                    <div
                        className={`flex-auto border-t-2 transition duration-500 ease-in-out ${step >= 3
                            ? "border-blue-600"
                            : "border-gray-200 dark:border-gray-700"
                            }`}
                    ></div>
                    <div
                        className={`flex items-center justify-center w-10 h-10 rounded-full ${step >= 3
                            ? "bg-blue-600 text-white"
                            : "bg-gray-200 text-black dark:bg-(--color-background-light) dark:text-black"
                            }`}
                    >
                        3
                    </div>
                </div>
                {/* Step content */}
                {step === 1 && (
                    <div className="shadow-md rounded-lg p-6 bg-(--color-background-light)">
                        <h2 className="text-xl font-semibold mb-6 text-black">
                            Company & Job Details
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label
                                    className="block text-sm font-medium text-black mb-1"
                                    htmlFor="companyName"
                                >
                                    Company Name *
                                </label>
                                <input
                                    type="text"
                                    id="companyName"
                                    name="companyName"
                                    value={formData.companyName}
                                    onChange={handleChange}
                                    required
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-(--color-background-light) dark:text-black"
                                />
                            </div>
                            <div>
                                <label
                                    className="block text-sm font-medium text-black mb-1"
                                    htmlFor="website"
                                >
                                    Company Website
                                </label>
                                <input
                                    type="url"
                                    id="website"
                                    name="website"
                                    value={formData.website}
                                    onChange={handleChange}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-(--color-background-light) dark:text-black"
                                    placeholder="https://example.com"
                                />
                            </div>
                            <div>
                                <label
                                    className="block text-sm font-medium text-black mb-1"
                                    htmlFor="linkedinUrl"
                                >
                                    LinkedIn URL
                                </label>
                                <input
                                    type="url"
                                    id="linkedinUrl"
                                    name="linkedinUrl"
                                    value={formData.linkedinUrl}
                                    onChange={handleChange}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-(--color-background-light) dark:text-black"
                                    placeholder="https://www.linkedin.com/company/example"
                                />
                            </div>
                            <div>
                                <label
                                    className="block text-sm font-medium text-black mb-1"
                                    htmlFor="workLocation"
                                >
                                    Work Location *
                                </label>
                                <input
                                    type="text"
                                    id="workLocation"
                                    name="workLocation"
                                    value={formData.workLocation}
                                    onChange={handleChange}
                                    required
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-(--color-background-light) dark:text-black"
                                    placeholder="Bangalore, Hyderabad, etc."
                                />
                            </div>
                            <div>
                                <label
                                    className="block text-sm font-medium text-black mb-1"
                                    htmlFor="jobDesignation"
                                >
                                    Job Designation *
                                </label>
                                <input
                                    type="text"
                                    id="jobDesignation"
                                    name="jobDesignation"
                                    value={formData.jobDesignation}
                                    onChange={handleChange}
                                    required
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-(--color-background-light) dark:text-black"
                                />
                            </div>
                            <div>
                                <label
                                    className="block text-sm font-medium text-black mb-1"
                                    htmlFor="employmentType"
                                >
                                    Type of Employment *
                                </label>
                                <select
                                    id="employmentType"
                                    name="employmentType"
                                    value={formData.employmentType}
                                    onChange={handleChange}
                                    required
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-(--color-background-light) dark:text-black"
                                >
                                    <option value="">Select Type</option>
                                    <option value="SLP+FTE">
                                        SLP+FTE (Performance Based)
                                    </option>
                                    <option value="SLP Only">SLP Only</option>
                                    <option value="FTE Only">FTE Only</option>
                                </select>
                            </div>
                            {/* New field: Minimum CGPA */}
                            <div>
                                <label
                                    className="block text-sm font-medium text-black mb-1"
                                    htmlFor="minCgpa"
                                >
                                    Minimum CGPA Required
                                </label>
                                <input
                                    type="number"
                                    id="minCgpa"
                                    name="minCgpa"
                                    value={formData.minCgpa}
                                    onChange={handleChange}
                                    step="0.1"
                                    min="0"
                                    max="10"
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-(--color-background-light) dark:text-black"
                                    placeholder="e.g. 7.0"
                                />
                            </div>
                            {/* New field: Maximum Backlogs */}
                            <div>
                                <label
                                    className="block text-sm font-medium text-black mb-1"
                                    htmlFor="maxBacklogs"
                                >
                                    Maximum Backlogs Allowed
                                </label>
                                <input
                                    type="number"
                                    id="maxBacklogs"
                                    name="maxBacklogs"
                                    value={formData.maxBacklogs}
                                    onChange={handleChange}
                                    min="0"
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-(--color-background-light) dark:text-black"
                                    placeholder="e.g. 0"
                                />
                            </div>
                            <div>
                                <label
                                    className="block text-sm font-medium text-black mb-1"
                                    htmlFor="stipend"
                                >
                                    Stipend (₹)
                                </label>
                                <input
                                    type="number"
                                    id="stipend"
                                    name="stipend"
                                    value={formData.stipend}
                                    onChange={handleChange}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-(--color-background-light) dark:text-black"
                                />
                            </div>
                            <div>
                                <label
                                    className="block text-sm font-medium text-black mb-1"
                                    htmlFor="ctc"
                                >
                                    CTC (LPA)
                                </label>
                                <input
                                    type="text"
                                    id="ctc"
                                    name="ctc"
                                    value={formData.ctc}
                                    onChange={handleChange}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-(--color-background-light) dark:text-black"
                                    placeholder="e.g. 12-15 LPA"
                                />
                            </div>
                            <div>
                                <label
                                    className="block text-sm font-medium text-black mb-1"
                                    htmlFor="otherBenefits"
                                >
                                    Other Benefits
                                </label>
                                <input
                                    type="text"
                                    id="otherBenefits"
                                    name="otherBenefits"
                                    value={formData.otherBenefits}
                                    onChange={handleChange}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-(--color-background-light) dark:text-black"
                                />
                            </div>
                            <div>
                                <label
                                    className="block text-sm font-medium text-black mb-1"
                                    htmlFor="bond"
                                >
                                    Bond if any
                                </label>
                                <input
                                    type="text"
                                    id="bond"
                                    name="bond"
                                    value={formData.bond}
                                    onChange={handleChange}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-(--color-background-light) dark:text-black"
                                />
                            </div>
                            <div>
                                <label
                                    className="block text-sm font-medium text-black mb-1"
                                    htmlFor="eligibilityCriteria"
                                >
                                    Eligibility Criteria
                                </label>
                                <input
                                    type="text"
                                    id="eligibilityCriteria"
                                    name="eligibilityCriteria"
                                    value={formData.eligibilityCriteria}
                                    onChange={handleChange}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-(--color-background-light) dark:text-black"
                                    placeholder="Any additional eligibility requirements"
                                />
                            </div>
                            <div>
                                <label
                                    className="block text-sm font-medium text-black mb-1"
                                    htmlFor="deadline"
                                >
                                    Application Deadline *
                                </label>
                                <input
                                    type="datetime-local"
                                    id="deadline"
                                    name="deadline"
                                    value={formData.deadline}
                                    onChange={handleChange}
                                    required
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-(--color-background-light) dark:text-black"
                                />
                            </div>

                            {/* Form Configuration Section */}
                            <div className="md:col-span-2 mt-4 pt-4 border-t border-gray-200">
                                <h3 className="text-lg font-medium text-gray-900 mb-4">
                                    Application Form Configuration
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Form Type
                                        </label>
                                        <div className="flex items-center space-x-6">
                                            <label className="inline-flex items-center cursor-pointer">
                                                <input
                                                    type="radio"
                                                    name="formType"
                                                    value="default"
                                                    checked={
                                                        !formData.formType ||
                                                        formData.formType ===
                                                        "default"
                                                    }
                                                    onChange={() =>
                                                        setFormData({
                                                            ...formData,
                                                            formType: "default",
                                                        })
                                                    }
                                                    className="form-radio h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                                                />
                                                <span className="ml-2 text-gray-700">
                                                    Default (Basic Details)
                                                </span>
                                            </label>
                                            <label className="inline-flex items-center cursor-pointer">
                                                <input
                                                    type="radio"
                                                    name="formType"
                                                    value="custom"
                                                    checked={
                                                        formData.formType ===
                                                        "custom"
                                                    }
                                                    onChange={() =>
                                                        setFormData({
                                                            ...formData,
                                                            formType: "custom",
                                                        })
                                                    }
                                                    className="form-radio h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                                                />
                                                <span className="ml-2 text-gray-700">
                                                    Custom Form
                                                </span>
                                            </label>
                                        </div>
                                    </div>

                                    {formData.formType === "custom" && (
                                        <div className="flex flex-col items-start gap-4 w-full">
                                            <div className="flex flex-col sm:flex-row gap-3 w-full">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowFormBuilder(true)
                                                    }
                                                    className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                                                >
                                                    {formData.formSchema
                                                        ? "Edit Custom Form"
                                                        : "Create New Form"}
                                                </button>

                                                <div className="relative flex-grow max-w-xs">
                                                    <select
                                                        onChange={(e) => {
                                                            const selectedFormId =
                                                                e.target.value;
                                                            if (!selectedFormId)
                                                                return;

                                                            const selectedForm =
                                                                existingForms.find(
                                                                    (f) =>
                                                                        f._id ===
                                                                        selectedFormId,
                                                                );
                                                            if (selectedForm) {
                                                                setFormData(
                                                                    (prev) => ({
                                                                        ...prev,
                                                                        formSchema:
                                                                            selectedForm,
                                                                    }),
                                                                );
                                                                setFormSchemaId(
                                                                    selectedForm._id,
                                                                );
                                                                setFormLink(""); // Clear old link so it gets regenerated
                                                                e.target.value =
                                                                    ""; // Reset dropdown
                                                            }
                                                        }}
                                                        className="block w-full pl-3 pr-10 py-2 text-sm border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md shadow-sm bg-white"
                                                        defaultValue=""
                                                    >
                                                        <option
                                                            value=""
                                                            disabled
                                                        >
                                                            Use existing form...
                                                        </option>
                                                        {existingForms.map(
                                                            (form) => (
                                                                <option
                                                                    key={
                                                                        form._id
                                                                    }
                                                                    value={
                                                                        form._id
                                                                    }
                                                                >
                                                                    {form.title}
                                                                </option>
                                                            ),
                                                        )}
                                                    </select>
                                                </div>
                                            </div>

                                            {/* Form Preview Summary */}
                                            {formData.formSchema && (
                                                <div className="w-full bg-blue-50 border border-blue-200 rounded-md p-3 flex items-center justify-between text-sm">
                                                    <div>
                                                        <span className="font-semibold text-blue-800 block">
                                                            {
                                                                formData
                                                                    .formSchema
                                                                    .title
                                                            }
                                                        </span>
                                                        <span className="text-gray-600">
                                                            {formData.formSchema
                                                                .fields
                                                                ?.length ||
                                                                0}{" "}
                                                            Questions
                                                        </span>
                                                    </div>
                                                    <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-medium">
                                                        Attached
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Form Builder Modal */}
                            {showFormBuilder && (
                                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                                    <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                                        <FormBuilder
                                            initialTitle={
                                                formData.formSchema?.title ||
                                                `Application Form for ${formData.companyName}`
                                            }
                                            // Pass initial fields if you had them stored
                                            // initialFields={formData.formSchema?.fields}
                                            onClose={() =>
                                                setShowFormBuilder(false)
                                            }
                                            onSave={async (schema) => {
                                                try {
                                                    const saveRes = await fetch(
                                                        "/api/forms/save",
                                                        {
                                                            method: "POST",
                                                            headers: {
                                                                "Content-Type":
                                                                    "application/json",
                                                            },
                                                            body: JSON.stringify(
                                                                schema,
                                                            ),
                                                        },
                                                    );
                                                    const saveData =
                                                        await saveRes.json();
                                                    if (!saveRes.ok)
                                                        throw new Error(
                                                            saveData.message ||
                                                            "Failed to save form",
                                                        );
                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        formSchema:
                                                            saveData.data,
                                                    }));
                                                    setFormSchemaId(
                                                        saveData.data._id,
                                                    );
                                                    setFormLink(""); // Clear old link so it gets regenerated with this form
                                                    setShowFormBuilder(false);
                                                    alert(
                                                        "Form saved! It will be linked in the EOI email.",
                                                    );
                                                } catch (err) {
                                                    alert(
                                                        "Failed to save form: " +
                                                        err.message,
                                                    );
                                                }
                                            }}
                                        />
                                    </div>
                                </div>
                            )}
                            {/* Batch Selector Dropdown */}
                            <div>
                                <label className="block text-sm font-medium text-black mb-1">
                                    Target Batches *
                                </label>
                                <BatchSelector
                                    selectedBatches={selectedBatchYears}
                                    onChange={handleBatchChange}
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-black mb-1">
                                    Applicable Branches
                                </label>
                                <div className="mt-2 space-y-2">
                                    <div className="flex items-center">
                                        <input
                                            id="branch-CSE"
                                            name="branch-CSE"
                                            type="checkbox"
                                            checked={
                                                formData.applicableBranches.CSE
                                            }
                                            onChange={handleChange}
                                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                        />
                                        <label
                                            htmlFor="branch-CSE"
                                            className="ml-2 block text-sm text-black"
                                        >
                                            CSE
                                        </label>
                                    </div>
                                    <div className="flex items-center">
                                        <input
                                            id="branch-ECE"
                                            name="branch-ECE"
                                            type="checkbox"
                                            checked={
                                                formData.applicableBranches.ECE
                                            }
                                            onChange={handleChange}
                                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                        />
                                        <label
                                            htmlFor="branch-ECE"
                                            className="ml-2 block text-sm text-black"
                                        >
                                            ECE
                                        </label>
                                    </div>
                                    <div className="flex items-center">
                                        <input
                                            id="branch-AI/DS"
                                            name="branch-AI/DS"
                                            type="checkbox"
                                            checked={
                                                formData.applicableBranches[
                                                "AI/DS"
                                                ]
                                            }
                                            onChange={handleChange}
                                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                        />
                                        <label
                                            htmlFor="branch-AI/DS"
                                            className="ml-2 block text-sm text-black"
                                        >
                                            AI/DS
                                        </label>
                                    </div>
                                </div>
                            </div>
                            <div className="md:col-span-2">
                                <label
                                    className="block text-sm font-medium text-black mb-1"
                                    htmlFor="jobDescription"
                                >
                                    Job Description
                                </label>
                                <textarea
                                    id="jobDescription"
                                    name="jobDescription"
                                    rows={4}
                                    value={formData.jobDescription}
                                    onChange={handleChange}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-(--color-background-light) dark:text-black"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label
                                    className="block text-sm font-medium text-black mb-1"
                                    htmlFor="aboutCompany"
                                >
                                    About Company
                                </label>
                                <textarea
                                    id="aboutCompany"
                                    name="aboutCompany"
                                    rows={4}
                                    value={formData.aboutCompany}
                                    onChange={handleChange}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-(--color-background-light) dark:text-black"
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label
                                    className="block text-sm font-medium text-black mb-1"
                                    htmlFor="selectionProcess"
                                >
                                    Selection Process
                                </label>
                                <textarea
                                    id="selectionProcess"
                                    name="selectionProcess"
                                    rows={3}
                                    value={formData.selectionProcess}
                                    onChange={handleChange}
                                    className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-(--color-background-light) dark:text-black"
                                    placeholder="e.g. 1) Resume Shortlisting 2) Online Test 3) Technical Interview 4) HR Interview"
                                />
                            </div>
                            <div className="md:col-span-2 mt-6">
                                <button
                                    type="button"
                                    onClick={generateEOI}
                                    disabled={isGenerating}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isGenerating
                                        ? "Generating..."
                                        : "Generate EOI Preview"}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
                {step === 2 && (
                    <div className="bg-(--color-background-light) shadow-md rounded-lg p-6">
                        <h2 className="text-xl font-semibold mb-4 text-black">
                            Create Registration Form
                        </h2>
                        {/* Preview the email */}
                        <div className="mb-6 border border-(--color-gray-200) rounded-lg p-4 max-h-96 overflow-y-auto">
                            <h3 className="text-lg font-medium text-black mb-2">
                                EOI Preview
                            </h3>
                            <EmailPreview
                                subject={eoiPreview.subject}
                                htmlContent={eoiPreview.body}
                            />
                        </div>
                        <div className="mb-6">
                            <p className="text-sm text-black mb-4">
                                Next, create or link a Google Form for students
                                to register for this opportunity.
                            </p>

                            <div className="flex space-x-4 mb-4">
                                <label className="flex items-center">
                                    <input
                                        type="radio"
                                        name="formMethod"
                                        value="auto"
                                        checked={formMethod === "auto"}
                                        onChange={() => setFormMethod("auto")}
                                        className="h-4 w-4 text-blue-600"
                                    />
                                    <span className="ml-2 text-black">
                                        Create form automatically
                                    </span>
                                </label>

                                <label className="flex items-center">
                                    <input
                                        type="radio"
                                        name="formMethod"
                                        value="manual"
                                        checked={formMethod === "manual"}
                                        onChange={() => setFormMethod("manual")}
                                        className="h-4 w-4 text-blue-600"
                                    />
                                    <span className="ml-2 text-black">
                                        Use existing form
                                    </span>
                                </label>
                            </div>

                            {formMethod === "auto" ? (
                                <div className="bg-(--color-background-light) dark:bg-(--color-background-light) p-4 rounded-md mb-4">
                                    <h3 className="font-medium text-black mb-2">
                                        Automatic Form Creation
                                    </h3>
                                    <ul className="list-disc pl-5 space-y-1 text-sm text-black">
                                        <li>
                                            Student basic information (Name,
                                            Roll Number, etc.)
                                        </li>
                                        <li>
                                            Academic details (CGPA, Backlogs)
                                        </li>
                                        <li>Resume upload</li>
                                        <li>
                                            Consent to share information with
                                            the company
                                        </li>
                                    </ul>

                                    <button
                                        type="button"
                                        onClick={createGoogleForm}
                                        className={`mt-4 px-4 py-2 ${formCreated
                                            ? "bg-green-500"
                                            : "bg-blue-600"
                                            } text-white rounded-md hover:${formCreated
                                                ? "bg-green-600"
                                                : "bg-blue-700"
                                            } focus:outline-none focus:ring-2 focus:ring-${formCreated ? "green" : "blue"
                                            }-500 focus:ring-opacity-50`}
                                        disabled={isGenerating || formCreated}
                                    >
                                        {formCreated
                                            ? "Form Created"
                                            : isGenerating
                                                ? "Creating Form..."
                                                : "Create Google Form"}
                                    </button>
                                </div>
                            ) : (
                                <div className="bg-(--color-background-light) dark:bg-(--color-background-light) p-4 rounded-md mb-4">
                                    <h3 className="font-medium text-black mb-2">
                                        Manual Form Details
                                    </h3>

                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-black mb-1">
                                                Google Form Link *
                                            </label>
                                            <input
                                                type="url"
                                                value={manualFormLink}
                                                onChange={(e) =>
                                                    setManualFormLink(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="https://docs.google.com/forms/d/e/..."
                                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-(--color-background-light) dark:text-black"
                                                required={
                                                    formMethod === "manual"
                                                }
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-black mb-1">
                                                Form ID (optional)
                                            </label>
                                            <input
                                                type="text"
                                                value={manualFormId}
                                                onChange={(e) =>
                                                    setManualFormId(
                                                        e.target.value,
                                                    )
                                                }
                                                placeholder="Extract from URL or leave blank to auto-extract"
                                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-(--color-background-light) dark:text-black"
                                            />
                                            <p className="text-xs text-black mt-1">
                                                If you leave this blank,
                                                we&apos;ll try to extract the ID
                                                from the form link
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={validateManualForm}
                                            className={`px-4 py-2 ${formCreated
                                                ? "bg-green-500"
                                                : "bg-blue-600"
                                                } text-white rounded-md hover:${formCreated
                                                    ? "bg-green-600"
                                                    : "bg-blue-700"
                                                } focus:outline-none focus:ring-2 focus:ring-${formCreated ? "green" : "blue"
                                                }-500 focus:ring-opacity-50`}
                                            disabled={formCreated}
                                        >
                                            {formCreated
                                                ? "Form Validated"
                                                : "Validate Form"}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {formCreated && (
                                <div className="mt-4">
                                    <label className="block text-sm font-medium text-black mb-1">
                                        Form Link
                                    </label>
                                    <div className="flex">
                                        <input
                                            type="text"
                                            value={formLink}
                                            readOnly
                                            className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-l-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm dark:bg-(--color-background-light) dark:text-black"
                                        />
                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigator.clipboard.writeText(
                                                    formLink,
                                                )
                                            }
                                            className="inline-flex items-center px-3 py-2 border border-l-0 border-gray-300 dark:border-gray-600 text-sm font-medium rounded-r-md text-black dark:text-black bg-(--color-background-light) dark:bg-(--color-background-light) hover:bg-gray-100 dark:hover:bg-gray-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                                        >
                                            Copy
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="mt-6 flex justify-between">
                            <button
                                type="button"
                                onClick={goBack}
                                className="px-4 py-2 bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-white rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50"
                            >
                                Back
                            </button>

                            <button
                                type="button"
                                onClick={() => setStep(3)}
                                disabled={!formCreated}
                                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Next: Preview & Send EOI
                            </button>
                        </div>
                    </div>
                )}
                {step === 3 && (
                    <div className="bg-(--color-background-light) shadow-md rounded-lg p-6">
                        <h2 className="text-xl font-semibold mb-4 text-black">
                            Preview & Send EOI
                        </h2>

                        <div className="mb-6">
                            <div className="mb-6">
                                <h3 className="text-md font-medium text-black mb-2">
                                    Selected batches:
                                </h3>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {selectedBatchYears.map((batch) => (
                                        <span
                                            key={batch.value}
                                            className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-600 text-white"
                                        >
                                            {batch.label}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="border border-(--color-gray-200) rounded-lg p-4 max-h-96 overflow-y-auto my-6">
                                <h3 className="text-lg font-medium text-black mb-2">
                                    EOI Preview
                                </h3>
                                <EmailPreview
                                    subject={eoiPreview.subject}
                                    htmlContent={eoiPreview.body}
                                />
                            </div>

                            <div className="mt-6 flex justify-between">
                                <button
                                    type="button"
                                    onClick={goBack}
                                    className="px-4 py-2 bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-white rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50"
                                >
                                    Back
                                </button>

                                <button
                                    type="button"
                                    onClick={sendEOI}
                                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Send EOI Emails
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
}
