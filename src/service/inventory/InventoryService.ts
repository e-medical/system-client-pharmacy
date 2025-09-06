// src/services/inventoryService.ts

import api from "../../intetceptor/axios.ts";
import type { AxiosResponse } from "axios";

const baseUrl = import.meta.env.VITE_API_BASE_URL;

// --- Inventory Data Interface ---
export interface InventoryData {
    active: boolean;
    _id: string;
    drugId: {
        _id: string;
        drugName: string;
        type: string;
        strength: string;
    };
    supplierId: {
        _id: string;
        companyName: string;
        name?: string;
        email?: string;
    };
    stockQuantity: number;
    expirationDate: string;
    unitPrice: number;
    totalPrice: number;
    orderDate: string;
    hospital: string;
    applicationUserId: string;
    createdAt: string;
    updatedAt: string;
}

// --- Formatted Inventory Data for UI ---
export interface FormattedInventoryData {
    isActive: boolean; // ✅ Changed from undefined to boolean
    id: string;
    drugName: string;
    supplier: string;
    brand?: string;
    stockQuantity: number;
    expirationDate: string;
    unitPrice: number | string;
    totalPrice: string | number;
    orderDate: string;
    state: string;
    stateColor?: string;
}

// --- Detailed Inventory Data ---
export interface DetailedInventoryData {
    brand: string;
    supplier: string;
    drugName: string;
    expireDate: string;
    unit: string;
    type: string;
    qty: string;
    qtyPrice: string;
    totalPrice: string;
    date: string;
    state: string;
}

// --- Create Inventory Interface ---
export interface CreateInventoryRequest {
    drugId: string;
    supplierId: string;
    stockQuantity: number;
    expirationDate: string; // ISO string format
    unitPrice: number;
}

// --- Update Inventory Interface ---
export interface UpdateInventoryRequest {
    stockQuantity?: number;
    expirationDate?: string; // ISO string format
    unitPrice?: number;
}

// --- Inventory Query Parameters ---
export interface InventoryQueryParams {
    page?: number;
    limit?: number;
    search?: string;
    drugId?: string;
    supplierId?: string;
    state?: 'Active' | 'Expired' | 'No Stock';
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
export interface InventoryResponse {
    success: boolean;
    message?: string;
    data: InventoryData;
}

export interface InventoryListResponse {
    success: boolean;
    data: FormattedInventoryData[];
    pagination?: Pagination;
}

export interface InventoryDetailsResponse {
    message: string;
    success: boolean;
    data: DetailedInventoryData;
}

export interface BulkDeleteInventoryResponse {
    success: boolean;
    message: string;
    data: {
        deletedCount: number;
        requestedCount: number;
        deletedInventories: {
            id: string;
            drugName: string;
            supplier: string;
        }[];
    };
}

export interface InventoryStatsResponse {
    message: string;
    success: boolean;
    data: {
        activeBrands: number;
        totalItems: number;
        activeItems: number;
        expiredItems: number;
        noStockItems: number;
        totalValue: number;
        lowStockItems: number;
        expiringItems: number;
        topDrugs: {
            drugName: string;
            quantity: number;
            value: number;
        }[];
        topSuppliers: {
            supplierName: string;
            itemCount: number;
            totalValue: number;
        }[];
    };
}
export interface ToggleInventoryResponse {
    success: boolean;
    message: string;
    data: InventoryData;
}

// --- Service Functions ---

// ✅ Create new inventory record
export const createInventory = async (inventoryData: CreateInventoryRequest): Promise<InventoryResponse> => {
    const response: AxiosResponse<InventoryResponse> = await api.post(`${baseUrl}inventories/create`, inventoryData);
    return response.data;
};

// ✅ Fetch all inventories with query params
export const getAllInventories = async (params?: InventoryQueryParams): Promise<InventoryListResponse> => {
    const queryParams = new URLSearchParams();

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
                queryParams.append(key, value.toString());
            }
        });
    }

    const queryString = queryParams.toString();
    const url = queryString ? `${baseUrl}inventories?${queryString}` : `${baseUrl}inventories`;

    const response: AxiosResponse<InventoryListResponse> = await api.get(url);
    return response.data;
};

// ✅ Fetch inventory by ID (detailed view)
export const getInventoryById = async (inventoryId: string): Promise<InventoryDetailsResponse> => {
    const response: AxiosResponse<InventoryDetailsResponse> = await api.get(`${baseUrl}inventories/${inventoryId}`);
    return response.data;
};

// ✅ Update inventory record
export const updateInventory = async (inventoryId: string, inventoryData: UpdateInventoryRequest): Promise<InventoryResponse> => {
    const response: AxiosResponse<InventoryResponse> = await api.put(`${baseUrl}inventories/${inventoryId}`, inventoryData);
    return response.data;
};

// ✅ Delete single inventory record
export const deleteInventory = async (inventoryId: string): Promise<InventoryResponse> => {
    const response: AxiosResponse<InventoryResponse> = await api.delete(`${baseUrl}inventories/${inventoryId}`);
    return response.data;
};

export const toggleInventoryActiveStatus = async (inventoryId: string): Promise<ToggleInventoryResponse> => {
    const response: AxiosResponse<ToggleInventoryResponse> = await api.post(`${baseUrl}inventories/${inventoryId}/toggle-active`);
    return response.data;
};

// ✅ Bulk delete inventory records
export const bulkDeleteInventories = async (inventoryIds: string[]): Promise<BulkDeleteInventoryResponse> => {
    const response: AxiosResponse<BulkDeleteInventoryResponse> = await api.post(`${baseUrl}inventories/bulk-delete`, {
        inventoryIds
    });
    return response.data;
};

// ✅ Get expired inventory items
export const getExpiredInventories = async (params?: InventoryQueryParams): Promise<InventoryListResponse> => {
    const queryParams = new URLSearchParams();

    // Add expired filter
    queryParams.append('state', 'Expired');

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '' && key !== 'state') {
                queryParams.append(key, value.toString());
            }
        });
    }

    const queryString = queryParams.toString();
    const url = `${baseUrl}inventories?${queryString}`;

    const response: AxiosResponse<InventoryListResponse> = await api.get(url);
    return response.data;
};

// ✅ Get low stock inventory items
export const getLowStockInventories = async (params?: InventoryQueryParams): Promise<InventoryListResponse> => {
    const queryParams = new URLSearchParams();

    // Add no stock filter
    queryParams.append('state', 'No Stock');

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '' && key !== 'state') {
                queryParams.append(key, value.toString());
            }
        });
    }

    const queryString = queryParams.toString();
    const url = `${baseUrl}inventories?${queryString}`;

    const response: AxiosResponse<InventoryListResponse> = await api.get(url);
    return response.data;
};

// ✅ Get inventories expiring soon (within 30 days)
export const getInventoriesExpiringSoon = async (params?: InventoryQueryParams): Promise<InventoryListResponse> => {
    const queryParams = new URLSearchParams();

    // Add expiring soon filter
    queryParams.append('expiring', 'true');

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '' && key !== 'expiring') {
                queryParams.append(key, value.toString());
            }
        });
    }

    const queryString = queryParams.toString();
    const url = `${baseUrl}inventories?${queryString}`;

    const response: AxiosResponse<InventoryListResponse> = await api.get(url);
    return response.data;
};

// ✅ Get inventories by drug
export const getInventoriesByDrug = async (drugId: string, params?: InventoryQueryParams): Promise<InventoryListResponse> => {
    const queryParams = new URLSearchParams();

    queryParams.append('drugId', drugId);

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '' && key !== 'drugId') {
                queryParams.append(key, value.toString());
            }
        });
    }

    const queryString = queryParams.toString();
    const url = `${baseUrl}inventories?${queryString}`;

    const response: AxiosResponse<InventoryListResponse> = await api.get(url);
    return response.data;
};

// ✅ Get inventories by supplier
export const getInventoriesBySupplier = async (supplierId: string, params?: InventoryQueryParams): Promise<InventoryListResponse> => {
    const queryParams = new URLSearchParams();

    queryParams.append('supplierId', supplierId);

    if (params) {
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '' && key !== 'supplierId') {
                queryParams.append(key, value.toString());
            }
        });
    }

    const queryString = queryParams.toString();
    const url = `${baseUrl}inventories?${queryString}`;

    const response: AxiosResponse<InventoryListResponse> = await api.get(url);
    return response.data;
};

// ✅ Get inventory statistics
// export const getInventoryStats = async (): Promise<InventoryStatsResponse> => {
//     const response: AxiosResponse<InventoryStatsResponse> = await api.get(`${baseUrl}inventories/stats`);
//     return response.data;
// };

export const getInventoryStats = async (): Promise<{
    message: string;
    success: boolean;
    data: {
        totalItems: number;
        activeItems: number;
        expiredItems: number;
        noStockItems: number;
        totalValue: number;
        lowStockItems: number;
        expiringItems: number;
        topDrugs: { drugName: string; quantity: number; value: number }[];
        topSuppliers: { supplierName: string; itemCount: number; totalValue: number }[]
    }
}> => {
    try {
        // Since there's no stats endpoint in your backend, we'll calculate stats from all inventory data
        const inventoriesResponse = await getAllInventories({ limit: 1000 }); // Get more data for stats

        if (!inventoriesResponse.success || !inventoriesResponse.data) {
            throw new Error('Failed to fetch inventory data');
        }

        const inventories = inventoriesResponse.data;

        // Calculate stats from the inventory data
        const totalItems = inventories.length;
        const activeItems = inventories.filter(item => item.state === 'Active').length;
        const expiredItems = inventories.filter(item => item.state === 'Expired').length;
        const noStockItems = inventories.filter(item => item.state === 'No Stock').length;

        // Calculate total value
        const totalValue = inventories.reduce((sum, item) => {
            const price = typeof item.totalPrice === 'number' ? item.totalPrice :
                parseFloat(item.totalPrice.toString().replace(/[^\d.-]/g, '')) || 0;
            return sum + price;
        }, 0);

        // Get top drugs (group by drug name and sum quantities)
        const drugGroups = inventories.reduce((groups, item) => {
            const drugName = item.drugName;
            if (!groups[drugName]) {
                groups[drugName] = { quantity: 0, value: 0 };
            }
            groups[drugName].quantity += item.stockQuantity;
            const price = typeof item.totalPrice === 'number' ? item.totalPrice :
                parseFloat(item.totalPrice.toString().replace(/[^\d.-]/g, '')) || 0;
            groups[drugName].value += price;
            return groups;
        }, {} as Record<string, { quantity: number; value: number }>);

        const topDrugs = Object.entries(drugGroups)
            .map(([drugName, data]) => ({ drugName, ...data }))
            .sort((a, b) => b.value - a.value)
            .slice(0, 10);

        // Get top suppliers (group by supplier and count items)
        const supplierGroups = inventories.reduce((groups, item) => {
            const supplierName = item.supplier;
            if (!groups[supplierName]) {
                groups[supplierName] = { itemCount: 0, totalValue: 0 };
            }
            groups[supplierName].itemCount += 1;
            const price = typeof item.totalPrice === 'number' ? item.totalPrice :
                parseFloat(item.totalPrice.toString().replace(/[^\d.-]/g, '')) || 0;
            groups[supplierName].totalValue += price;
            return groups;
        }, {} as Record<string, { itemCount: number; totalValue: number }>);

        const topSuppliers = Object.entries(supplierGroups)
            .map(([supplierName, data]) => ({ supplierName, ...data }))
            .sort((a, b) => b.totalValue - a.totalValue)
            .slice(0, 10);

        return {
            message: "",
            success: true,
            data: {
                totalItems,
                activeItems,
                expiredItems,
                noStockItems,
                totalValue,
                lowStockItems: noStockItems, // Using no stock as low stock proxy
                expiringItems: 0, // Would need expiration date logic
                topDrugs,
                topSuppliers
            }
        };
    } catch (error: any) {
        console.error('Error calculating inventory stats:', error);
        return {
            message: "",
            success: false,
            data: {
                totalItems: 0,
                activeItems: 0,
                expiredItems: 0,
                noStockItems: 0,
                totalValue: 0,
                lowStockItems: 0,
                expiringItems: 0,
                topDrugs: [],
                topSuppliers: []
            }
        };
    }
};

// ✅ Update stock quantity only (quick stock adjustment)
export const updateStockQuantity = async (inventoryId: string, stockQuantity: number): Promise<InventoryResponse> => {
    const response: AxiosResponse<InventoryResponse> = await api.put(`${baseUrl}inventories/${inventoryId}`, {
        stockQuantity
    });
    return response.data;
};

// ✅ Update unit price only (quick price adjustment)
export const updateUnitPrice = async (inventoryId: string, unitPrice: number): Promise<InventoryResponse> => {
    const response: AxiosResponse<InventoryResponse> = await api.put(`${baseUrl}inventories/${inventoryId}`, {
        unitPrice
    });
    return response.data;
};

// ✅ Bulk update inventory records
export const bulkUpdateInventories = async (updates: { inventoryId: string; data: UpdateInventoryRequest }[]): Promise<BulkDeleteInventoryResponse> => {
    const response: AxiosResponse<BulkDeleteInventoryResponse> = await api.post(`${baseUrl}inventories/bulk-update`, {
        updates
    });
    return response.data;
};

// ============= UTILITY FUNCTIONS =============

// ✅ Get inventory state based on stock and expiration
export const getInventoryState = (stockQuantity: number, expirationDate: string): { state: string; stateColor: string } => {
    const today = new Date();
    const expDate = new Date(expirationDate);

    if (stockQuantity <= 0) {
        return { state: 'No Stock', stateColor: 'bg-yellow-200 text-yellow-800' };
    }
    if (expDate <= today) {
        return { state: 'Expired', stateColor: 'bg-red-200 text-red-800' };
    }
    return { state: 'Active', stateColor: 'bg-green-200 text-green-800' };
};

// ✅ Check if inventory is expiring soon (within 30 days)
export const isExpiringSoon = (expirationDate: string): boolean => {
    const today = new Date();
    const expDate = new Date(expirationDate);
    const thirtyDaysFromNow = new Date(today.getTime() + (30 * 24 * 60 * 60 * 1000));

    return expDate > today && expDate <= thirtyDaysFromNow;
};

// ✅ Format currency for display
export const formatCurrency = (amount: number, currency: string = 'LKR'): string => {
    return `${currency} ${amount.toFixed(2)}`;
};

// ✅ Calculate total inventory value
export const calculateTotalValue = (inventories: FormattedInventoryData[]): number => {
    return inventories.reduce((total, item) => {
        let price: number; // declare first

        if (typeof item.totalPrice !== "number") {
            price = parseFloat(item.totalPrice.replace(/[^\d.-]/g, "")) || 0;
        } else {
            price = item.totalPrice;
        }

        return total + price;
    }, 0);
};
