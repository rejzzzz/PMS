// src/lib/models.js
import mongoose from "mongoose";
import RecruitmentProcess from "@/models/RecruitmentProcess";
import Student from "@/models/Student";
import EOI from "@/models/EOI";
import Company from "@/models/Company";

export function verifyModels() {
    const models = {
        RecruitmentProcess: !!RecruitmentProcess,
        Student: !!Student,
        EOI: !!EOI,
        Company: !!Company,
    };

    console.log("Model verification:", models);
    return models;
}

export { RecruitmentProcess, Student, EOI, Company };
