import api from "../../intetceptor/axios.ts";

const baseUrl = import.meta.env.VITE_API_BASE_URL;

export interface PrescriptionResponse {
    _id: string;
    propertyId: string;
    id?: string;
    patientId: string | PatientInfo;
    appointmentId?: string;
    doctorId: string | UserInfo;
    medications: Medication[];
    prescriptionImageUrl?: string;
    photo?: string;
    prescription?: string;
    issuedDate: string;
    expiryDate: string;
    prescriptionStatus: string;
    activeStatus: boolean;
    createdBy: UserInfo;
    updatedBy?: UserInfo;
    patientInfo?: {
        dateOfVisit: string;
    };
    clinicalInfo?: {
        pastMedicalHistory: {
            diabetes: boolean;
            hypertension: boolean;
            asthma: boolean;
            heartDisease: boolean;
        };
    };
    examinationFindings?: {
        investigationsOrdered: {
            cbc: boolean;
            xray: boolean;
            ecg: boolean;
            bloodSugar: boolean;
            mri: boolean;
        };
    };
    doctorSignature?: {
        signatureDate: string;
    };
    createdAt: string;
    updatedAt: string;
    [key: string]: any;
}

export interface PatientInfo {
    _id: string;
    patientName: string;
    patientNIC: string;
    patientPhone?: string;
    patientEmail?: string;
    patientAddress?: string;
    patientAge?: number;
    patientGender?: string;
}

export interface Medication {
    _id?: string;
    medicationName: string;
    dosage: string;
    frequency: string;
    duration: string;
    instructions?: string;
    quantity?: number;
}

export interface UserInfo {
    _id: string;
    firstName: string;
    lastName: string;
    userEmail: string;
    roles: string[];
}

export interface PrescriptionQueryParams {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
    patientId?: string;
    doctorId?: string;
    startDate?: string;
    endDate?: string;
}

export interface PrescriptionsResponse {
    prescriptions: PrescriptionResponse[];
    pagination: {
        currentPage: number;
        totalPages: number;
        totalItems: number;
        itemsPerPage: number;
        pages?: number;
        total?: number;
    };
    success?: boolean;
}

export interface ApiResponse<T = any> {
    success?: boolean;
    status?: boolean;
    data?: T;
    prescription?: T;
    prescriptions?: T[];
    message?: string;
    pagination?: any;
    currentPage?: number;
    totalPages?: number;
    pages?: number;
    total?: number;
    totalItems?: number;
    itemsPerPage?: number;
}

export type PrescriptionData = PrescriptionResponse;

class PrescriptionService {

    async getPrescriptions(params?: PrescriptionQueryParams): Promise<PrescriptionsResponse> {
        try {
            const response = await api.get<ApiResponse>(`${baseUrl}patients-prescriptions-management/prescriptions`, {
                params: params
            });

            if (response.data.prescriptions && response.data.pagination) {
                return {
                    prescriptions: response.data.prescriptions,
                    pagination: {
                        currentPage: response.data.pagination.currentPage || params?.page || 1,
                        totalPages: response.data.pagination.totalPages || response.data.pagination.pages || 1,
                        totalItems: response.data.pagination.totalItems || response.data.pagination.total || 0,
                        itemsPerPage: response.data.pagination.itemsPerPage || params?.limit || 10,
                        pages: response.data.pagination.pages,
                        total: response.data.pagination.total
                    },
                    success: true
                };
            } else if (response.data.data && Array.isArray(response.data.data)) {
                return {
                    prescriptions: response.data.data,
                    pagination: {
                        currentPage: response.data.currentPage || params?.page || 1,
                        totalPages: response.data.totalPages || response.data.pages || 1,
                        totalItems: response.data.totalItems || response.data.total || response.data.data.length,
                        itemsPerPage: params?.limit || 10,
                        pages: response.data.pages,
                        total: response.data.total
                    },
                    success: response.data.success !== false
                };
            } else if (Array.isArray(response.data)) {
                return {
                    prescriptions: response.data,
                    pagination: {
                        currentPage: 1,
                        totalPages: 1,
                        totalItems: response.data.length,
                        itemsPerPage: response.data.length,
                    },
                    success: true
                };
            } else {
                throw new Error('Unexpected response format');
            }
        } catch (error: any) {
            throw new Error(error.response?.data?.message || 'Failed to fetch prescriptions');
        }
    }

    async getPrescriptionById(id: string): Promise<PrescriptionResponse> {
        try {
            const response = await api.get(`${baseUrl}patients-prescriptions-management/prescriptions/${id}`);
            console.log('🔍 Full API Response:', response.data);

            // Handle different response structures
            if (response.data.status && response.data.data && Array.isArray(response.data.data)) {
                // Response comes as: { status: true, data: [prescription] }
                const prescription = response.data.data[0];
                if (!prescription) {
                    throw new Error('Prescription not found');
                }
                return prescription;
            } else if (response.data.prescription) {
                // Response comes as: { prescription: {...} }
                return response.data.prescription;
            } else if (response.data._id) {
                // Response is direct prescription object
                return response.data;
            } else {
                console.error('❌ Unexpected response structure:', response.data);
                throw new Error('Unexpected response format');
            }
        } catch (error: any) {
            console.error('Error fetching prescription:', error);
            throw new Error(error.response?.data?.message || 'Failed to fetch prescription');
        }
    }

    async updatePrescription(id: string, data: Partial<PrescriptionResponse>): Promise<ApiResponse> {
        try {
            if (!id || id.trim() === '') {
                throw new Error('Prescription ID is required');
            }

            const response = await api.put<ApiResponse>(`${baseUrl}patients-prescriptions-management/prescriptions/${id}`, data);

            if (response.data.success !== false) {
                return {
                    success: true,
                    data: response.data.prescription || response.data.data || response.data,
                    message: response.data.message || 'Prescription updated successfully'
                };
            } else {
                throw new Error(response.data.message || 'Failed to update prescription');
            }
        } catch (error: any) {
            throw new Error(error.response?.data?.message || error.message || 'Failed to update prescription');
        }
    }

    async deletePrescription(id: string): Promise<ApiResponse> {
        try {
            if (!id || id.trim() === '') {
                throw new Error('Prescription ID is required');
            }

            const response = await api.delete<ApiResponse>(`${baseUrl}patients-prescriptions-management/prescriptions/${id}`);

            return {
                success: response.data.success !== false,
                message: response.data.message || 'Prescription deleted successfully'
            };
        } catch (error: any) {
            throw new Error(error.response?.data?.message || error.message || 'Failed to delete prescription');
        }
    }

    async createPrescription(data: Partial<PrescriptionResponse>): Promise<ApiResponse> {
        try {
            const response = await api.post<ApiResponse>(`${baseUrl}patients-prescriptions-management/prescriptions`, data);

            if (response.data.success !== false) {
                return {
                    success: true,
                    data: response.data.prescription || response.data.data || response.data,
                    message: response.data.message || 'Prescription created successfully'
                };
            } else {
                throw new Error(response.data.message || 'Failed to create prescription');
            }
        } catch (error: any) {
            throw new Error(error.response?.data?.message || error.message || 'Failed to create prescription');
        }
    }
}

export const prescriptionService = new PrescriptionService();

export const getPrescriptions = (params?: PrescriptionQueryParams) => prescriptionService.getPrescriptions(params);
export const getPrescriptionById = (id: string) => prescriptionService.getPrescriptionById(id);
export const updatePrescription = (id: string, data: Partial<PrescriptionResponse>) => prescriptionService.updatePrescription(id, data);
export const deletePrescription = (id: string) => prescriptionService.deletePrescription(id);
export const createPrescription = (data: Partial<PrescriptionResponse>) => prescriptionService.createPrescription(data);

export default PrescriptionService;

export const isImageUrl = (url: string): boolean => {
    if (!url || typeof url !== 'string') return false;
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg'];
    const lowerUrl = url.toLowerCase();
    return imageExtensions.some(ext => lowerUrl.includes(ext)) ||
        lowerUrl.includes('image/') ||
        url.startsWith('data:image/');
};

export const isPdfUrl = (url: string): boolean => {
    if (!url || typeof url !== 'string') return false;
    const lowerUrl = url.toLowerCase();
    return lowerUrl.includes('.pdf') ||
        lowerUrl.includes('application/pdf') ||
        url.startsWith('data:application/pdf');
};

// Image response interface
interface ImageResponse {
    imageUrl?: string;
    photo?: string;
    url?: string;
    image?: string;
    [key: string]: any;
}

export const getPrescriptionImage = async (prescriptionId: string): Promise<string> => {
    try {
        if (!prescriptionId || prescriptionId.trim() === '') {
            throw new Error('Prescription ID is required');
        }

        try {
            const prescriptionResponse = await prescriptionService.getPrescriptionById(prescriptionId);

            const extractImageUrl = (data: any): string | null => {
                if (!data) return null;

                if (data.photo && typeof data.photo === 'string') {
                    return data.photo;
                }

                if (data.prescriptionImageUrl && typeof data.prescriptionImageUrl === 'string') {
                    return data.prescriptionImageUrl;
                }

                if (data.prescription) {
                    return extractImageUrl(data.prescription);
                }

                if (data.data) {
                    return extractImageUrl(data.data);
                }

                return null;
            };

            const imageUrl = extractImageUrl(prescriptionResponse);
            if (imageUrl) {
                return imageUrl;
            }
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
        } catch (prescriptionError) {
            // Continue to fallback
        }

        try {
            const response = await api.get<ApiResponse<ImageResponse>>(`${baseUrl}patients-prescriptions-management/prescriptions/${prescriptionId}/image`);

            const imageData = response.data.data || response.data;
            const imageUrl = (imageData as ImageResponse)?.imageUrl ||
                (imageData as ImageResponse)?.photo ||
                (imageData as ImageResponse)?.url ||
                (imageData as ImageResponse)?.image;

            if (imageUrl && typeof imageUrl === 'string') {
                return imageUrl;
            } else {
                throw new Error('No valid image URL found in response');
            }
            // eslint-disable-next-line @typescript-eslint/no-unused-vars
        } catch (imageEndpointError) {
            throw new Error('No prescription image available from any source');
        }

    } catch (error: any) {
        throw new Error(error.message || 'Failed to fetch prescription image');
    }
};

export const extractPrescriptionData = (response: ApiResponse<PrescriptionResponse>): PrescriptionResponse | null => {
    if (!response) return null;

    // Handle different response structures
    if (response.status && response.data && Array.isArray(response.data)) {
        // Response comes as: { status: true, data: [prescription] }
        return response.data[0] || null;
    } else if (response.prescription) {
        // Response comes as: { prescription: {...} }
        return response.prescription;
    } else if (response.data && !Array.isArray(response.data)) {
        // Response comes as: { data: {...} }
        return response.data;
    } else if ((response as any)._id) {
        // Response is direct prescription object (cast to any to access _id)
        return response as unknown as PrescriptionResponse;
    }

    return null;
};

export const extractImageUrl = (prescription: any): string | null => {
    if (!prescription) return null;

    if (prescription.photo && typeof prescription.photo === 'string') {
        return prescription.photo;
    }

    if (prescription.prescriptionImageUrl && typeof prescription.prescriptionImageUrl === 'string') {
        return prescription.prescriptionImageUrl;
    }

    const imageFields = ['image', 'imageUrl', 'documentUrl', 'fileUrl'];
    for (const field of imageFields) {
        if (prescription[field] && typeof prescription[field] === 'string') {
            return prescription[field];
        }
    }

    return null;
};

export interface Prescription extends PrescriptionResponse {
    photo: string;
}