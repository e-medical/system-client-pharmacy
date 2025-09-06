// src/services/supplierService.ts

import api from "../../intetceptor/axios.ts";
import type { AxiosResponse } from "axios";

const baseUrl = import.meta.env.VITE_API_BASE_URL;

// --- Supplier Data Interface ---
export interface SupplierData {
    _id: string;
    propertyId: string;
    name?: string;
    companyName: string;
    email?: string;
    phone?: string;
    address?: string;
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

// --- Create Supplier Interface ---
export interface CreateSupplierRequest {
    name?: string;
    companyName: string;
    email?: string;
    phone?: string;
    address?: string;
    isActive?: boolean;
}

// --- Update Supplier Interface ---
export interface UpdateSupplierRequest {
    name?: string;
    companyName?: string;
    email?: string;
    phone?: string;
    address?: string;
    isActive?: boolean;
}

// --- Supplier Query Parameters ---
export interface SupplierQueryParams {
    page?: number;
    limit?: number;
    search?: string;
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
export interface SupplierResponse {
    success: boolean;
    message?: string;
    data: SupplierData;
}

export interface SupplierListResponse {
    message: string;
    success: boolean;
    data: SupplierData[];
    pagination?: Pagination;
}

export interface BulkDeleteSupplierResponse {
    success: boolean;
    message: string;
    data: {
        deletedCount: number;
        requestedCount: number;
        deletedSuppliers: {
            id: string;
            propertyId: string;
            companyName: string;
            name?: string;
            email?: string;
        }[];
    };
}

export interface SupplierStatsResponse {
    success: boolean;
    data: {
        total: number;
        active: number;
        inactive: number;
        recentlyCreated: number;
    };
}

// --- Service Functions ---

// ✅ Create new supplier
export const createSupplier = async (supplierData: CreateSupplierRequest): Promise<SupplierResponse> => {
    const response: AxiosResponse<SupplierResponse> = await api.post(`${baseUrl}suppliers/create`, supplierData);
    return response.data;
};

// ✅ Fetch all suppliers with query params
export const getAllSuppliers = async (params?: SupplierQueryParams): Promise<SupplierListResponse> => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                queryParams.append(key, value.toString());
            }
        });
    }

    const queryString = queryParams.toString();
    const url = queryString ? `${baseUrl}suppliers?${queryString}` : `${baseUrl}suppliers`;

    const response: AxiosResponse<SupplierListResponse> = await api.get(url);
    return response.data;
};

// ✅ Fetch supplier by ID
export const getSupplierById = async (id: string): Promise<SupplierResponse> => {
    const response: AxiosResponse<SupplierResponse> = await api.get(`${baseUrl}suppliers/${id}`);
    return response.data;
};

// ✅ Fetch supplier by property ID
export const getSupplierByPropertyId = async (propertyId: string): Promise<SupplierResponse> => {
    const response: AxiosResponse<SupplierResponse> = await api.get(`${baseUrl}suppliers/property/${propertyId}`);
    return response.data;
};

// ✅ Update supplier
export const updateSupplier = async (id: string, supplierData: UpdateSupplierRequest): Promise<SupplierResponse> => {
    const response: AxiosResponse<SupplierResponse> = await api.put(`${baseUrl}suppliers/${id}`, supplierData);
    return response.data;
};

// ✅ Delete single supplier
export const deleteSupplier = async (id: string): Promise<SupplierResponse> => {
    const response: AxiosResponse<SupplierResponse> = await api.delete(`${baseUrl}suppliers/${id}`);
    return response.data;
};

// ✅ Bulk delete suppliers
export const bulkDeleteSuppliers = async (supplierIds: string[]): Promise<BulkDeleteSupplierResponse> => {
    const response: AxiosResponse<BulkDeleteSupplierResponse> = await api.post(`${baseUrl}suppliers/bulk-delete`, {
        supplierIds
    });
    return response.data;
};

// ✅ Toggle supplier status (activate/deactivate)
export const toggleSupplierStatus = async (id: string): Promise<SupplierResponse> => {
    const response: AxiosResponse<SupplierResponse> = await api.patch(`${baseUrl}suppliers/${id}/status`);
    return response.data;
};

// ✅ Get supplier statistics
export const getSupplierStats = async (): Promise<SupplierStatsResponse> => {
    const response: AxiosResponse<SupplierStatsResponse> = await api.get(`${baseUrl}suppliers/stats`);
    return response.data;
};

// ✅ Advanced search for suppliers (if needed)
export const searchSuppliers = async (params?: SupplierQueryParams): Promise<SupplierListResponse> => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                queryParams.append(key, value.toString());
            }
        });
    }

    const queryString = queryParams.toString();
    const url = queryString ? `${baseUrl}suppliers/search?${queryString}` : `${baseUrl}suppliers/search`;

    const response: AxiosResponse<SupplierListResponse> = await api.get(url);
    return response.data;
};