import { useState, useEffect } from "react";
import FilterDropdown from "../FilterDropdown.tsx";
import AddSupplierModal from "./AddSupplierModal.tsx";
import SupplierDetailsViewModal from "./SupplierDetailsViewModal.tsx";
import DeleteConfirmationModal from "../DeleteConfirmationModal.tsx";
import UpdateSupplierModal from "./UpdateSupplierModal.tsx";
import {
    getAllSuppliers,
    createSupplier,
    getSupplierById,
    updateSupplier,
    deleteSupplier,
    toggleSupplierStatus,
    getSupplierStats
} from "../../service/supplier/SupplierService.ts"; // ✅ Fixed import path
import type {
    SupplierData,
    SupplierQueryParams,
    CreateSupplierRequest,
    UpdateSupplierRequest
} from "../../service/supplier/SupplierService.ts"; // ✅ Fixed import path

// ✅ Simplified and fixed interface
interface FormattedSupplierData extends SupplierData {
    state: string;
    stateColor: string;
    date: string;
}

interface FilterState {
    isActive?: boolean;
}

interface SupplierOverviewProps {
    refreshStats: () => void; // ✅ Made optional
}

export default function SupplierOverview({ refreshStats }: SupplierOverviewProps) {
    const [supplierData, setSupplierData] = useState<FormattedSupplierData[]>([]);
    const [, setStats] = useState({
        total: 0,
        active: 0,
        inactive: 0,
        recentlyCreated: 0,
    });
    const [selectedItem, setSelectedItem] = useState<FormattedSupplierData | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [viewItem, setViewItem] = useState<FormattedSupplierData | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [filters] = useState<FilterState>({});
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const itemsPerPage = 5;

    // ✅ Fixed and simplified format function
    const formatSupplierData = (suppliers: any[]): FormattedSupplierData[] => {
        return suppliers.map((s) => {
            const id = s._id || s.id; // ensure you have an id
            return {
                ...s,
                _id: id,
                state: s.isActive ? "Active" : "Inactive",
                stateColor: s.isActive ? "bg-green-200 text-green-800" : "bg-red-200 text-red-800",
                date: s.createdAt ? new Date(s.createdAt).toLocaleDateString() : "",
            };
        });
    };


    const fetchStats = async () => {
        try {
            const response = await getSupplierStats();
            if (response.success) {
                setStats(response.data);
            } else {
                console.warn("Failed to fetch supplier statistics:");
            }
        } catch (err: any) {
            console.error("Error fetching supplier stats:", err);
            // Don't set error for stats failure, it's not critical
        }
    };

    const fetchSuppliers = async () => {
        try {
            setLoading(true);
            setError(null);

            console.log('🔍 Fetching suppliers with params:', {
                page: currentPage,
                limit: itemsPerPage,
                search: searchTerm || undefined,
                ...filters,
            }); // Debug log

            const params: SupplierQueryParams = {
                page: currentPage,
                limit: itemsPerPage,
                search: searchTerm || undefined,
                sortBy: 'createdAt',
                sortOrder: 'desc',
                ...filters,
            };

            const response = await getAllSuppliers(params);

            if (response.success) {

                const formattedSuppliers = formatSupplierData(response.data || []);


                setSupplierData(formattedSuppliers);
                setTotalPages(response.pagination?.pages || 1);
                setTotalItems(response.pagination?.total || 0);
            } else {
                setError(response.message || "Failed to fetch suppliers");
                setSupplierData([]);
                setTotalPages(1);
                setTotalItems(0);
            }
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to fetch suppliers"
            );
            setSupplierData([]);
            setTotalPages(1);
            setTotalItems(0);
        } finally {
            setLoading(false);
        }
    };

    // ✅ Added dependency array logging
    useEffect(() => {
        fetchSuppliers();
        if (currentPage === 1 && !searchTerm) {
            fetchStats();
        }
    }, [currentPage, searchTerm, filters]);

    const handleAddNewSupplier = async (newItem: CreateSupplierRequest) => {
        try {

            const response = await createSupplier(newItem);

            if (response.success) {


                // Refresh the list
                await fetchSuppliers();

                setIsAddModalOpen(false);
                if (refreshStats) refreshStats();
                setError(null);
            } else {

                setError(response.message || "Failed to create supplier");
            }
        } catch (err: any) {

            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to create supplier"
            );
        }
    };

    const handleEditClick = (item: FormattedSupplierData) => {
        setSelectedItem(item);
        setIsUpdateModalOpen(true);
    };

    const handleUpdateSupplier = async (updatedItem: UpdateSupplierRequest) => {
        if (!selectedItem) return;

        try {

            const response = await updateSupplier(selectedItem._id, updatedItem);

            if (response.success) {


                // Refresh the list
                await fetchSuppliers();

                setSelectedItem(null);
                setIsUpdateModalOpen(false);
                if (refreshStats) refreshStats();
                setError(null);
            } else {

                setError(response.message || "Failed to update supplier");
            }
        } catch (err: any) {

            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to update supplier"
            );
        }
    };

    const handleDeleteClick = (item: FormattedSupplierData) => {
        setSelectedItem(item);
        setDeleteModalVisible(true);
    };

    const handleDeleteConfirm = async () => {
        if (!selectedItem) return;

        try {

            const response = await deleteSupplier(selectedItem._id);

            if (response.success) {


                // Refresh the list
                await fetchSuppliers();

                setSelectedItem(null);
                setDeleteModalVisible(false);
                if (refreshStats) refreshStats();
                setError(null);
            } else {

                setError(response.message || "Failed to delete supplier");
            }
        } catch (err: any) {

            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to delete supplier"
            );
        }
    };

    const handleViewClick = async (item: FormattedSupplierData) => {
        try {
            console.log('🔍 Fetching supplier details:', item._id);
            const response = await getSupplierById(item._id);

            if (response.success) {

                const formattedData = formatSupplierData([response.data])[0];
                setViewItem(formattedData);
                setError(null);
            } else {

                setError(response.message || "Failed to fetch supplier details");
            }
        } catch (err: any) {

            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to fetch supplier details"
            );
        }
    };

    const handleToggleStatus = async (item: FormattedSupplierData) => {
        try {
            console.log('🔍 Toggling supplier status:', item._id, 'current:', item.isActive);
            const response = await toggleSupplierStatus(item._id);

            if (response.success) {


                // Refresh the list
                await fetchSuppliers();

                if (refreshStats) refreshStats();
                setError(null);
            } else {

                setError(response.message || "Failed to toggle supplier status");
            }
        } catch (err: any) {

            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to toggle supplier status"
            );
        }
    };

    const clearError = () => {
        setError(null);
    };


    return (
        <div className="p-2 border bg-white rounded-sm relative">
            {error && (
                <div className="mb-4 p-3 bg-red-100 text-red-800 rounded border border-red-200 flex justify-between items-center">
                    <span>{error}</span>
                    <button
                        onClick={clearError}
                        className="text-red-600 hover:text-red-800 ml-2"
                    >
                        ×
                    </button>
                </div>
            )}

            {loading && (
                <div className="mb-4 p-3 bg-blue-100 text-blue-800 rounded border border-blue-200">
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        Loading suppliers...
                    </div>
                </div>
            )}

            {!loading && supplierData.length === 0 && !error && (
                <div className="mb-4 p-3 bg-gray-100 text-gray-800 rounded border border-gray-200">
                    {searchTerm ?
                        `No suppliers found matching "${searchTerm}".` :
                        "No suppliers found."
                    }
                </div>
            )}

            <div className="flex flex-col md:flex-row justify-between items-center gap-2 mb-4">
                <h2 className="text-[20px] font-semibold w-full md:w-auto text-center md:text-left">
                    Supplier Overview {totalItems > 0 && `(${totalItems})`}
                </h2>

                <div className="flex justify-center w-full md:w-auto">
                    <input
                        type="text"
                        placeholder="Search Supplier"
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1);
                            if (error) clearError();
                        }}
                        className="border text-[12px] border-gray-300 rounded-3xl px-3 py-2 w-80 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        disabled={loading}
                    />
                </div>

                <div className="flex gap-2 w-full md:w-auto justify-center md:justify-end">
                    <button
                        className="bg-secondary text-[14px] text-white px-3.5 py-2.5 rounded-sm flex items-center gap-1 hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                        onClick={() => setIsAddModalOpen(true)}
                        disabled={loading}
                    >
                        <span className="material-symbols-outlined text-[16px]">add</span>
                        Add New
                    </button>
                    <FilterDropdown />
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="min-w-full text-[13px] table-auto border bg-white">
                    <thead className="bg-white">
                    <tr className="text-left">
                        {["Supplier Name", "Company Name", "Email", "Contact","Address", "Date", "Status", "Actions"].map(
                            (heading, index) => (
                                <th key={index} className="px-2 py-2 whitespace-nowrap font-medium text-[14px] border-b">
                                    {heading}
                                </th>
                            )
                        )}
                    </tr>
                    </thead>
                    <tbody>
                    {supplierData.map((item) => (
                        <tr key={item._id} className="border-t hover:bg-gray-50">
                            <td className="px-2 py-2 whitespace-nowrap font-medium">{item.name || "-"}</td>
                            <td className="px-2 py-2 whitespace-nowrap">{item.companyName || "-"}</td>
                            <td className="px-2 py-2 whitespace-nowrap">{item.email || "-"}</td>
                            <td className="px-2 py-2 whitespace-nowrap">{item.phone || "-"}</td>
                            <td className="px-2 py-2 whitespace-nowrap">{item.address || "-"}</td>
                            <td className="px-2 py-2 whitespace-nowrap">{item.date}</td>
                            <td className="px-2 py-2 whitespace-nowrap">
                                    <span
                                        className={`text-[12px] px-2 py-1 rounded-full cursor-pointer hover:opacity-80 transition-opacity ${item.stateColor}`}
                                        onClick={() => !loading && handleToggleStatus(item)}
                                        title={`Click to ${item.isActive ? 'deactivate' : 'activate'}`}
                                    >
                                        {item.state}
                                    </span>
                            </td>
                            <td className="px-2 py-2 whitespace-nowrap flex items-center gap-2">
                                    <span
                                        className="material-symbols-outlined text-[16px] cursor-pointer hover:text-blue-600 transition-colors"
                                        onClick={() => !loading && handleViewClick(item)}
                                        title="View details"
                                    >
                                        visibility
                                    </span>
                                <span
                                    className="material-symbols-outlined text-[16px] cursor-pointer hover:text-green-600 transition-colors"
                                    onClick={() => !loading && handleEditClick(item)}
                                    title="Edit"
                                >
                                        edit
                                    </span>
                                <span
                                    className="material-symbols-outlined text-red-500 text-[16px] cursor-pointer hover:text-red-700 transition-colors"
                                    onClick={() => !loading && handleDeleteClick(item)}
                                    title="Delete"
                                >
                                        delete
                                    </span>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex justify-between items-center mt-6">
                    <div className="text-sm text-gray-600">
                        Page {currentPage} of {totalPages} ({totalItems} total items)
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1 || loading}
                            className="px-3 py-1 border rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Prev
                        </button>
                        {[...Array(Math.min(totalPages, 5))].map((_, i) => {
                            let pageNum;
                            if (totalPages <= 5) {
                                pageNum = i + 1;
                            } else if (currentPage <= 3) {
                                pageNum = i + 1;
                            } else if (currentPage >= totalPages - 2) {
                                pageNum = totalPages - 4 + i;
                            } else {
                                pageNum = currentPage - 2 + i;
                            }

                            return (
                                <button
                                    key={pageNum}
                                    onClick={() => setCurrentPage(pageNum)}
                                    className={`px-3 py-1 border rounded ${
                                        currentPage === pageNum
                                            ? "bg-secondary text-white"
                                            : "bg-gray-100 hover:bg-gray-200"
                                    } disabled:opacity-50`}
                                    disabled={loading}
                                >
                                    {pageNum}
                                </button>
                            );
                        })}
                        <button
                            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages || loading}
                            className="px-3 py-1 border rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}

            {/* Modals */}
            {isAddModalOpen && (
                <AddSupplierModal
                    onClose={() => setIsAddModalOpen(false)}
                    onCreate={handleAddNewSupplier}
                />
            )}
            {viewItem && (
                <SupplierDetailsViewModal
                    data={viewItem}
                    onClose={() => setViewItem(null)}
                />
            )}
            {deleteModalVisible && selectedItem && (
                <DeleteConfirmationModal
                    isOpen={deleteModalVisible}
                    onClose={() => setDeleteModalVisible(false)}
                    onConfirm={handleDeleteConfirm}
                    title="Delete Supplier"
                    message={`Are you sure you want to delete "${selectedItem.name || selectedItem.companyName}"? This action cannot be undone.`}
                />
            )}
            {isUpdateModalOpen && selectedItem && (
                <UpdateSupplierModal
                    onClose={() => setIsUpdateModalOpen(false)}
                    onUpdate={handleUpdateSupplier}
                    supplierData={selectedItem}
                />
            )}
        </div>
    );
}