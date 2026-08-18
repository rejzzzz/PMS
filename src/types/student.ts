// src/types/student.ts
import { Branch, Gender, OnOffCampus, EligibilityStatus } from "@/constants/enums";

export interface IOfferType {
    company?: string;
    type?: string;
    stipend?: number;
    ctc?: number;
}

export interface IStudentData {
    _id?: string;
    rollNumber: string;
    name: string;
    passingOutYear?: number;
    branch?: Branch | string;
    gender?: Gender | string;
    cgpa?: number;
    backlogs?: number;
    mobile?: string;
    email: string;
    placementOpted?: boolean;
    petStatuses?: { t1?: boolean; t2?: boolean; t3?: boolean };
    petT1?: string;
    eligibility?: string;
    eligibilityStatus?: EligibilityStatus | string;
    attendance?: number;
    slpOnly?: boolean;
    onOff?: OnOffCampus | string;
    stipend?: number;
    slpFte?: boolean;
    fteOnly?: boolean;
    ctc?: number;
    placed?: boolean;
    offer2?: boolean;
    slpNoc?: boolean;
    ctc2?: number;
    lorApplied?: boolean;
    offers?: IOfferType[];
}

export interface IStudentQueryFilters {
    search?: string;
    batch?: string;
    branch?: string;
    onOff?: string;
    placed?: string;
    minCgpa?: string;
    maxCgpa?: string;
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
}
