// src/services/drugBrandService.ts

import api from "../../intetceptor/axios.ts";
import type { AxiosResponse } from "axios";

const baseUrl = import.meta.env.VITE_API_BASE_URL;

// --- Drug Brand Data Interface ---
export interface DrugBrandData {
    drugId: string;
    _id: string;
    propertyId: string;
    brandName: string;
    genericName?: string;
    manufacturer?: string;
    description?: string;
    dosageForm?: string;
    strength?: string;
    activeIngredients: string[];
    category?: string;
    prescriptionRequired: boolean;
    isActive: boolean;
    applicationUserId: {
        _id: string;
        firstName: string;
        lastName: string;
        userEmail: string;
    };
    createdAt: string;
    updatedAt: string;
}

// --- Create Drug Brand Interface ---
export interface CreateDrugBrandRequest {
    brandName: string;
    genericName?: string;
    manufacturer?: string;
    description?: string;
    dosageForm?: string;
    strength?: string;
    activeIngredients?: string[];
    category?: string;
    prescriptionRequired?: boolean;
    isActive?: boolean;
}

// --- Update Drug Brand Interface ---
export interface UpdateDrugBrandRequest {
    brandName?: string;
    genericName?: string;
    manufacturer?: string;
    description?: string;
    dosageForm?: string;
    strength?: string;
    activeIngredients?: string[];
    category?: string;
    prescriptionRequired?: boolean;
    isActive?: boolean;
}

// --- Drug Brand Query Parameters ---
export interface DrugBrandQueryParams {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    dosageForm?: string;
    manufacturer?: string;
    prescriptionRequired?: boolean;
    isActive?: boolean;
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
export interface DrugBrandResponse {
    success: boolean;
    message?: string;
    data: DrugBrandData;
}

export interface DrugBrandListResponse {
    message: string;
    success: boolean;
    data: DrugBrandData[];
    pagination?: Pagination;
}

export interface BulkDeleteResponse {
    success: boolean;
    message: string;
    data: {
        deletedCount: number;
        requestedCount: number;
        deletedDrugBrands: {
            id: string;
            propertyId: string;
            brandName: string;
            genericName?: string;
            manufacturer?: string;
        }[];
    };
}

export interface DrugBrandStatsResponse {
    success: boolean;
    data: {
        total: number;
        active: number;
        inactive: number;
        prescriptionRequired: number;
        overTheCounter: number;
        recentlyCreated: number;
        topManufacturers: {
            manufacturer: string;
            count: number;
        }[];
        categoriesDistribution: {
            category: string;
            count: number;
        }[];
        dosageFormsDistribution: {
            dosageForm: string;
            count: number;
        }[];
    };
}

export interface DosageFormsResponse {
    success: boolean;
    data: string[];
}

// --- Service Functions ---

// ✅ Create new drug brand
export const createDrugBrand = async (drugBrandData: CreateDrugBrandRequest): Promise<DrugBrandResponse> => {
    const response: AxiosResponse<DrugBrandResponse> = await api.post(`${baseUrl}drug-brands/create`, drugBrandData);
    return response.data;
};

// ✅ Fetch all drug brands with query params
export const getAllDrugBrands = async (params?: DrugBrandQueryParams): Promise<DrugBrandListResponse> => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                queryParams.append(key, value.toString());
            }
        });
    }

    const queryString = queryParams.toString();
    const url = queryString ? `${baseUrl}drug-brands?${queryString}` : `${baseUrl}drug-brands`;

    const response: AxiosResponse<DrugBrandListResponse> = await api.get(url);
    return response.data;
};

// ✅ Fetch drug brand by ID
export const getDrugBrandById = async (id: string): Promise<DrugBrandResponse> => {
    const response: AxiosResponse<DrugBrandResponse> = await api.get(`${baseUrl}drug-brands/${id}`);
    return response.data;
};

// ✅ Fetch drug brand by property ID
export const getDrugBrandByPropertyId = async (propertyId: string): Promise<DrugBrandResponse> => {
    const response: AxiosResponse<DrugBrandResponse> = await api.get(`${baseUrl}drug-brands/property/${propertyId}`);
    return response.data;
};

// ✅ Update drug brand
export const updateDrugBrand = async (id: string, drugBrandData: UpdateDrugBrandRequest): Promise<DrugBrandResponse> => {
    const response: AxiosResponse<DrugBrandResponse> = await api.put(`${baseUrl}drug-brands/${id}`, drugBrandData);
    return response.data;
};

// ✅ Delete single drug brand
export const deleteDrugBrand = async (id: string): Promise<DrugBrandResponse> => {
    const response: AxiosResponse<DrugBrandResponse> = await api.delete(`${baseUrl}drug-brands/${id}`);
    return response.data;
};

// ✅ Bulk delete drug brands
export const bulkDeleteDrugBrands = async (drugBrandIds: string[]): Promise<BulkDeleteResponse> => {
    const response: AxiosResponse<BulkDeleteResponse> = await api.post(`${baseUrl}drug-brands/bulk-delete`, {
        drugBrandIds
    });
    return response.data;
};

// ✅ Toggle drug brand status (activate/deactivate)
export const toggleDrugBrandStatus = async (id: string): Promise<DrugBrandResponse> => {
    const response: AxiosResponse<DrugBrandResponse> = await api.patch(`${baseUrl}drug-brands/${id}/toggle-status`);
    return response.data;
};

// ✅ Get drug brand statistics
export const getDrugBrandStats = async (): Promise<DrugBrandStatsResponse> => {
    const response: AxiosResponse<DrugBrandStatsResponse> = await api.get(`${baseUrl}drug-brands/stats/overview`);
    return response.data;
};

// ✅ Get available dosage forms
export const getDosageForms = async (): Promise<DosageFormsResponse> => {
    const response: AxiosResponse<DosageFormsResponse> = await api.get(`${baseUrl}drug-brands/utils/dosage-forms`);
    return response.data;
};

