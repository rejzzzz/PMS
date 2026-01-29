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
                    backgroundColor: "var(--tw-bg-opacity-input, #1f2937)",
                    borderColor: state.isFocused ? "#4f46e5" : "#4B5563",
                    boxShadow: state.isFocused
                        ? "0 0 0 1px #4f46e5"
                        : undefined,
                    "&:hover": {
                        borderColor: "#4f46e5",
                    },
                    color: "white",
                }),
                menu: (provided) => ({
                    ...provided,
                    backgroundColor: "#1f2937",
                    zIndex: 999,
                }),
                option: (provided, state) => ({
                    ...provided,
                    backgroundColor: state.isSelected
                        ? "#4f46e5"
                        : state.isFocused
                        ? "#374151"
                        : "#1f2937",
                    color: "white",
                    "&:active": {
                        backgroundColor: "#4f46e5",
                    },
                }),
                multiValue: (provided) => ({
                    ...provided,
                    backgroundColor: "#3b82f6",
                }),
                multiValueLabel: (provided) => ({
                    ...provided,
                    color: "white",
                }),
                multiValueRemove: (provided) => ({
                    ...provided,
                    color: "white",
                    "&:hover": {
                        backgroundColor: "#2563eb",
                        color: "white",
                    },
                }),
                input: (provided) => ({
                    ...provided,
                    color: "white",
                }),
                placeholder: (provided) => ({
                    ...provided,
                    color: "#9CA3AF",
                }),
                singleValue: (provided) => ({
                    ...provided,
                    color: "white",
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
