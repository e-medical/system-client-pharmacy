// src/services/drugService.ts

import api from "../../intetceptor/axios.ts";
import type { AxiosResponse } from "axios";


const baseUrl = import.meta.env.VITE_API_BASE_URL;

// --- Supplier within Drug Interface ---
export interface DrugSupplier {
    supplierId: {
        _id: string;
        companyName: string;
        name?: string;
        email?: string;
    };
    buyingPrice: number;
    salePrice: number;
}

// --- Drug Data Interface ---
export interface DrugData {
    stockQuantity: any;
    _id: string;
    propertyId: string;
    drugName: string;
    type: string;
    strength: string;
    buyingPrice: number;
    salePrice: number;
    supplierId: {
        _id: string;
        companyName: string;
        name?: string;
        email?: string;
    };
    brandId: {
        _id: string;
        brandName: string;
        genericName?: string;
        manufacturer?: string;
    };
    suppliers: DrugSupplier[];
    isActive: boolean;
    applicationUserId: {
        _id: string;
        firstName: string;
        lastName: string;
        userEmail: string;
    };
    createdAt: string;
    updatedAt: string;
    expirationDate?: string;
}

// --- Create Drug Interface ---
export interface CreateDrugRequest {
    drugName: string;
    type: string;
    strength: string;
    buyingPrice: number;
    salePrice: number;
    supplierId: string;
    brandId:string;
    // supplierSearch: string;
    // brandSearch: string;
    isActive?: boolean;
}

// --- Update Drug Interface ---
export interface UpdateDrugRequest {
    drugName?: string;
    type?: string;
    strength?: string;
    buyingPrice?: number;
    salePrice?: number;
    supplierId?: string;
    brandId?: string;
    isActive?: boolean;
}

// --- Drug Query Parameters ---
export interface DrugQueryParams {
    page?: number;
    limit?: number;
    search?: string;
    type?: string;
    supplierId?: string;
    brandId?: string;
    isActive?: boolean;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    lowStock?: boolean;
    category?: string;
    manufacturer?: string;
}

// --- Supplier Management Interfaces ---
export interface AddSupplierRequest {
    supplierId: string;
    buyingPrice: number;
    salePrice: number;
}

export interface UpdateSupplierRequest {
    buyingPrice?: number;
    salePrice?: number;
}

// --- Pagination Interface ---
export interface Pagination {
    current: number;
    pages: number;
    total: number;
    limit: number;
}

// --- API Response Interfaces ---
export interface DrugResponse {
    success: boolean;
    message?: string;
    data: DrugData;
}

export interface DrugListResponse {
    success: boolean;
    data: DrugData[];
    pagination?: Pagination;
}

export interface BulkDeleteDrugResponse {
    success: boolean;
    message: string;
    data: {
        deletedCount: number;
        requestedCount: number;
        deletedDrugs: {
            id: string;
            propertyId: string;
            drugName: string;
            supplier: {
                id: string;
                companyName: string;
            };
            brand: {
                id: string;
                brandName: string;
            };
        }[];
    };
}

export interface DrugStatsResponse {
    success: boolean;
    data: {
        total: number;
        active: number;
        inactive: number;
        recentlyCreated: number;
        typeDistribution: {
            type: string;
            count: number;
        }[];
        topSuppliers: {
            supplierId: string;
            companyName: string;
            count: number;
        }[];
        topBrands: {
            brandId: string;
            brandName: string;
            count: number;
        }[];
    };
}

export interface DrugTypesResponse {
    success: boolean;
    data: string[];
}

export interface UserDrugCountsResponse {
    success: boolean;
    data: {
        userId: string;
        userName: string;
        userEmail: string;
        totalDrugs: number;
        activeDrugs: number;
        inactiveDrugs: number;
    };
}

// --- Service Functions ---

// ✅ Create new drug
export const createDrug = async (drugData: CreateDrugRequest): Promise<DrugResponse> => {
    const response: AxiosResponse<DrugResponse> = await api.post(`${baseUrl}drugs`, drugData);
    return response.data;
};

// ✅ Fetch all drugs with query params
export const getAllDrugs = async (params?: DrugQueryParams): Promise<DrugListResponse> => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                queryParams.append(key, value.toString());
            }
        });
    }

    const queryString = queryParams.toString();
    const url = queryString ? `${baseUrl}drugs?${queryString}` : `${baseUrl}drugs`;

    const response: AxiosResponse<DrugListResponse> = await api.get(url);
    return response.data;
};

// ✅ Fetch drug by ID
export const getDrugById = async (id: string): Promise<DrugResponse> => {
    const response: AxiosResponse<DrugResponse> = await api.get(`${baseUrl}drugs/${id}`);
    return response.data;
};

// ✅ Update drug
export const updateDrug = async (id: string, drugData: UpdateDrugRequest): Promise<DrugResponse> => {
    const response: AxiosResponse<DrugResponse> = await api.put(`${baseUrl}drugs/${id}`, drugData);
    return response.data;
};

// ✅ Delete single drug
export const deleteDrug = async (id: string): Promise<DrugResponse> => {
    const response: AxiosResponse<DrugResponse> = await api.delete(`${baseUrl}drugs/${id}`);
    return response.data;
};

// ✅ Bulk delete drugs
export const bulkDeleteDrugs = async (drugIds: string[]): Promise<BulkDeleteDrugResponse> => {
    const response: AxiosResponse<BulkDeleteDrugResponse> = await api.post(`${baseUrl}drugs/bulk-delete`, {
        drugIds
    });
    return response.data;
};

// ✅ Toggle drug status (activate/deactivate)
export const toggleDrugStatus = async (id: string): Promise<DrugResponse> => {
    const response: AxiosResponse<DrugResponse> = await api.patch(`${baseUrl}drugs/${id}/activate`, {
        isActive: true // This will be toggled by the backend
    });
    return response.data;
};

// ✅ Get drug statistics
export const getDrugStats = async (): Promise<DrugStatsResponse> => {
    const response: AxiosResponse<DrugStatsResponse> = await api.get(`${baseUrl}drugs/stats`);
    return response.data;
};

// ✅ Get available drug types
export const getDrugTypes = async (): Promise<DrugTypesResponse> => {
    try {
        const response: AxiosResponse<DrugTypesResponse> = await api.get(`${baseUrl}drugs/types`);
        return response.data;
    } catch (error: any) {
        console.error('Get drug types error:', error);
        // Return fallback data if API fails
        return {
            success: false,
            data: ['Tablet', 'Capsule', 'Cream', 'Syrup', 'Others']
        };
    }
};

// ✅ Get drugs expiring soon
export const getDrugsExpiringSoon = async (params?: DrugQueryParams): Promise<DrugListResponse> => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                queryParams.append(key, value.toString());
            }
        });
    }

    const queryString = queryParams.toString();
    const url = queryString ? `${baseUrl}drugs/expiring?${queryString}` : `${baseUrl}drugs/expiring`;

    const response: AxiosResponse<DrugListResponse> = await api.get(url);
    return response.data;
};

// ✅ Get low stock drugs alert
export const getLowStockDrugs = async (params?: DrugQueryParams): Promise<DrugListResponse> => {
    const queryParams = new URLSearchParams();

    // Add low stock filter
    queryParams.append('lowStock', 'true');

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '' && key !== 'lowStock') {
                queryParams.append(key, value.toString());
            }
        });
    }

    const queryString = queryParams.toString();
    const url = `${baseUrl}drugs/low-stock/alert?${queryString}`;

    const response: AxiosResponse<DrugListResponse> = await api.get(url);
    return response.data;
};

// ✅ Get drugs by category
export const getDrugsByCategory = async (category: string, params?: DrugQueryParams): Promise<DrugListResponse> => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                queryParams.append(key, value.toString());
            }
        });
    }

    const queryString = queryParams.toString();
    const url = queryString ? `${baseUrl}drugs/category/${category}?${queryString}` : `${baseUrl}drugs/category/${category}`;

    const response: AxiosResponse<DrugListResponse> = await api.get(url);
    return response.data;
};

// ✅ Get drugs by manufacturer
export const getDrugsByManufacturer = async (manufacturer: string, params?: DrugQueryParams): Promise<DrugListResponse> => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                queryParams.append(key, value.toString());
            }
        });
    }

    const queryString = queryParams.toString();
    const url = queryString ? `${baseUrl}drugs/manufacturer/${manufacturer}?${queryString}` : `${baseUrl}drugs/manufacturer/${manufacturer}`;

    const response: AxiosResponse<DrugListResponse> = await api.get(url);
    return response.data;
};

// ✅ Get user drug counts
export const getUserDrugCounts = async (userId: string): Promise<UserDrugCountsResponse> => {
    const response: AxiosResponse<UserDrugCountsResponse> = await api.post(`${baseUrl}drugs/user-counts`, {
        userId
    });
    return response.data;
};

// ============= SUPPLIER MANAGEMENT FUNCTIONS =============

// ✅ Add supplier to drug
export const addSupplierToDrug = async (drugId: string, supplierData: AddSupplierRequest): Promise<DrugResponse> => {
    const response: AxiosResponse<DrugResponse> = await api.post(`${baseUrl}drugs/${drugId}/suppliers`, supplierData);
    return response.data;
};

// ✅ Update supplier in drug
export const updateSupplierInDrug = async (
    drugId: string,
    supplierId: string,
    supplierData: UpdateSupplierRequest
): Promise<DrugResponse> => {
    const response: AxiosResponse<DrugResponse> = await api.put(`${baseUrl}drugs/${drugId}/suppliers/${supplierId}`, supplierData);
    return response.data;
};

// ✅ Remove supplier from drug
export const removeSupplierFromDrug = async (drugId: string, supplierId: string): Promise<DrugResponse> => {
    const response: AxiosResponse<DrugResponse> = await api.delete(`${baseUrl}drugs/${drugId}/suppliers/${supplierId}`);
    return response.data;
};