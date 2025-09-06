// src/services/drugIssueService.ts

import api from "../../intetceptor/axios.ts";
import type { AxiosResponse } from "axios";

const baseUrl = import.meta.env.VITE_API_BASE_URL;

// --- Drug Issue Data Interface ---
export interface DrugIssueData {
    _id: string;
    propertyId: string;
    drugs:{
        drugId: {
            _id: string;
            drugName: string;
            type: string;
            strength: string;
        };
        quantityIssued: number;

    }[]
    patientId: {
        _id: string;
        patientName: string;
        patientNIC: string;
    } | string;
    prescriptionId?: string;
    issuedDate: string;
    applicationUserId: {
        _id: string;
        firstName: string;
        lastName: string;
        userEmail: string;
    };
    hospital: string;
    createdAt: string;
    updatedAt: string;
}

// --- Create Drug Issue Interface ---
export interface CreateDrugIssueRequest {
    drugs:{
        drugId: string;
        quantityIssued: number;
    }[]
    patientId: string;
    prescriptionId?: string;
}

// --- Update Drug Issue Interface ---
export interface UpdateDrugIssueRequest {
    quantityIssued?: number;
}

// --- Drug Issue Query Parameters ---
export interface DrugIssueQueryParams {
    page?: number;
    limit?: number;
    drugId?: string;
    patientId?: string;
    prescriptionId?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

// --- Pagination Interface ---
export interface Pagination {
    current: number;
    pages: number;
    total: number;
    limit: number;
}

// --- API Response Interfaces ---
export interface DrugIssueResponse {
    success: boolean;
    message?: string;
    data: DrugIssueData;
}

export interface DrugIssueListResponse {
    message?: string;
    success: boolean;
    data: DrugIssueData[];
    pagination?: Pagination;
}

export interface DrugIssueDeleteResponse {
    success: boolean;
    message: string;
    data: {
        id: string;
    };
}

export interface DrugIssueStatsResponse {
    success: boolean;
    data: {
        totalIssues: number;
        issuesThisMonth: number;
        topDrugs: {
            drugId: string;
            drugName: string;
            count: number;
            totalQuantity: number;
        }[];
        topPatients: {
            patientId: string;
            patientName: string;
            count: number;
            totalQuantity: number;
        }[];
    };
}

// --- Service Functions ---

// ✅ Create new drug issue
export const createDrugIssue = async (drugIssueData: CreateDrugIssueRequest): Promise<DrugIssueResponse> => {
    const response: AxiosResponse<DrugIssueResponse> = await api.post(`${baseUrl}drug-issues`, drugIssueData);
    return response.data;
};

// ✅ Fetch all drug issues with query params
export const getAllDrugIssues = async (params?: DrugIssueQueryParams): Promise<DrugIssueListResponse> => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                queryParams.append(key, value.toString());
            }
        });
    }

    const queryString = queryParams.toString();
    const url = queryString ? `${baseUrl}drug-issues?${queryString}` : `${baseUrl}drug-issues`;

    const response: AxiosResponse<DrugIssueListResponse> = await api.get(url);
    return response.data;
};

// ✅ Fetch drug issue by ID
export const getDrugIssueById = async (id: string): Promise<DrugIssueResponse> => {
    const response: AxiosResponse<DrugIssueResponse> = await api.get(`${baseUrl}drug-issues/${id}`);
    return response.data;
};

// ✅ Update drug issue
export const updateDrugIssue = async (id: string, drugIssueData: UpdateDrugIssueRequest): Promise<DrugIssueResponse> => {
    const response: AxiosResponse<DrugIssueResponse> = await api.put(`${baseUrl}drug-issues/${id}`, drugIssueData);
    return response.data;
};

// ✅ Delete single drug issue
export const deleteDrugIssue = async (id: string): Promise<DrugIssueDeleteResponse> => {
    const response: AxiosResponse<DrugIssueDeleteResponse> = await api.delete(`${baseUrl}drug-issues/${id}`);
    return response.data;
};

// ✅ Get drug issue statistics
export const getDrugIssueStats = async (): Promise<DrugIssueStatsResponse> => {
    const response: AxiosResponse<DrugIssueStatsResponse> = await api.get(`${baseUrl}drug-issues/stats`);
    return response.data;
};

// ✅ Get drug issues by patient ID
export const getDrugIssuesByPatient = async (patientId: string, params?: Omit<DrugIssueQueryParams, 'patientId'>): Promise<DrugIssueListResponse> => {
    const queryParams = new URLSearchParams();
    queryParams.append('patientId', patientId);

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                queryParams.append(key, value.toString());
            }
        });
    }

    const response: AxiosResponse<DrugIssueListResponse> = await api.get(`${baseUrl}drug-issues?${queryParams.toString()}`);
    return response.data;
};

// ✅ Get drug issues by drug ID
export const getDrugIssuesByDrug = async (drugId: string, params?: Omit<DrugIssueQueryParams, 'drugId'>): Promise<DrugIssueListResponse> => {
    const queryParams = new URLSearchParams();
    queryParams.append('drugId', drugId);

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                queryParams.append(key, value.toString());
            }
        });
    }

    const response: AxiosResponse<DrugIssueListResponse> = await api.get(`${baseUrl}drug-issues?${queryParams.toString()}`);
    return response.data;
};

// ✅ Get drug issues by prescription ID
export const getDrugIssuesByPrescription = async (prescriptionId: string, params?: Omit<DrugIssueQueryParams, 'prescriptionId'>): Promise<DrugIssueListResponse> => {
    const queryParams = new URLSearchParams();
    queryParams.append('prescriptionId', prescriptionId);

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                queryParams.append(key, value.toString());
            }
        });
    }

    const response: AxiosResponse<DrugIssueListResponse> = await api.get(`${baseUrl}drug-issues?${queryParams.toString()}`);
    return response.data;
};

// ✅ Get recent drug issues (sorted by issued date)
export const getRecentDrugIssues = async (params?: DrugIssueQueryParams): Promise<DrugIssueListResponse> => {
    const queryParams = new URLSearchParams();
    queryParams.append('sortBy', 'issuedDate');
    queryParams.append('sortOrder', 'desc');

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '' && key !== 'sortBy' && key !== 'sortOrder') {
                queryParams.append(key, value.toString());
            }
        });
    }

    const response: AxiosResponse<DrugIssueListResponse> = await api.get(`${baseUrl}drug-issues?${queryParams.toString()}`);
    return response.data;
};