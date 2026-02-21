"use client";

import { useState, useEffect } from "react";
import Select from "react-select";

export default function BatchSelector({ selectedBatches, onChange }) {
    // Create options for years 2025-2028
    const batchOptions = [
        { value: "2025", label: "B.Tech 2025" },
        { value: "2026", label: "B.Tech 2026" },
        { value: "2027", label: "B.Tech 2027" },
        { value: "2028", label: "B.Tech 2028" },
    ];

    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return null;
    }

    return (
        <Select
            isMulti
            name="batches"
            options={batchOptions}
            className="basic-multi-select"
            classNamePrefix="select"
            value={selectedBatches}
            onChange={onChange}
            placeholder="Select batch years..."
            styles={{
                control: (provided, state) => ({
                    ...provided,
                    backgroundColor: "var(--color-background-light)",
                    borderColor: state.isFocused ? "#4f46e5" : "#d1d5db",
                    boxShadow: state.isFocused
                        ? "0 0 0 1px #4f46e5"
                        : undefined,
                    "&:hover": {
                        borderColor: "#4f46e5",
                    },
                    color: "black",
                }),
                menu: (provided) => ({
                    ...provided,
                    backgroundColor: "var(--color-background-light)",
                    zIndex: 999,
                }),
                option: (provided, state) => ({
                    ...provided,
                    backgroundColor: state.isSelected
                        ? "#4f46e5"
                        : state.isFocused
                            ? "#e5e7eb"
                            : "var(--color-background-light)",
                    color: state.isSelected ? "white" : "black",
                    "&:active": {
                        backgroundColor: "#4f46e5",
                    },
                }),
                multiValue: (provided) => ({
                    ...provided,
                    backgroundColor: "#dbeafe",
                }),
                multiValueLabel: (provided) => ({
                    ...provided,
                    color: "black",
                }),
                multiValueRemove: (provided) => ({
                    ...provided,
                    color: "black",
                    "&:hover": {
                        backgroundColor: "#bfdbfe",
                        color: "black",
                    },
                }),
                input: (provided) => ({
                    ...provided,
                    color: "black",
                }),
                placeholder: (provided) => ({
                    ...provided,
                    color: "#6b7280",
                }),
                singleValue: (provided) => ({
                    ...provided,
                    color: "black",
                }),
            }}
            theme={(theme) => ({
                ...theme,
                colors: {
                    ...theme.colors,
                    primary: "#4f46e5",
                    primary75: "#4f46e5",
                    primary50: "#4f46e5",
                    primary25: "#4f46e5",
                },
            })}
        />
    );
}
