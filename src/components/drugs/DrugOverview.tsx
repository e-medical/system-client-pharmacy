import React, { useState, useEffect } from "react";
import FilterDropdown from "../FilterDropdown.tsx";
import AddDrugModal from "./AddDrugModel.tsx";
import UpdateDrugModal from "./UpdateDrugModel.tsx";
import DeleteConfirmationModal from "../DeleteConfirmationModal.tsx";
import DrugDetailsViewModal from "../drugs/DrugDetailViewModel.tsx";
import {
    getAllDrugs,
    createDrug,
    updateDrug,
    deleteDrug,
    toggleDrugStatus
} from "../../service/drug/DrugService.ts";
import type {
    DrugData,
    DrugQueryParams,
    CreateDrugRequest,
    UpdateDrugRequest
} from "../../service/drug/DrugService.ts";

// Interface for formatted drug data used in the UI
interface FormattedDrugData extends DrugData {
    drugName: string;
    supplierName: string;
    brandName: string;
    buyingPriceFormatted: string;
    salePriceFormatted: string;
}

interface FilterState {
    type?: string;
    supplierId?: string;
    brandId?: string;
    isActive?: boolean;
}

interface DrugOverviewProps {
    refreshStats: () => void;
}

const DrugOverview: React.FC<DrugOverviewProps> = ({ refreshStats }: DrugOverviewProps) => {
    const [drugData, setDrugData] = useState<FormattedDrugData[]>([]);
    const [selectedItem, setSelectedItem] = useState<FormattedDrugData | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [filters] = useState<FilterState>({});
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const itemsPerPage = 5;

    // Format drug data for UI display
    const formatDrugData = (drugs: DrugData[]): FormattedDrugData[] => {
        return drugs.map((drug) => {
            // Extract supplier info from suppliers array (use first supplier)
            let supplierName = "-";
            let buyingPrice = 0;
            let salePrice = 0;

            if (drug.suppliers && drug.suppliers.length > 0) {
                const firstSupplier = drug.suppliers[0];

                // Get supplier name from the populated supplierId
                if (firstSupplier.supplierId) {
                    supplierName = firstSupplier.supplierId.companyName ||
                        firstSupplier.supplierId.name ||
                        "-";
                }

                // Get prices from supplier
                buyingPrice = firstSupplier.buyingPrice || 0;
                salePrice = firstSupplier.salePrice || 0;
            }

            // Extract brand name from populated brandId
            let brandName = "-";
            if (drug.brandId && typeof drug.brandId === 'object') {
                brandName = drug.brandId.brandName || "-";
            }

            // Format prices
            const buyingPriceFormatted = `LKR ${Number(buyingPrice).toFixed(2)}`;
            const salePriceFormatted = `LKR ${Number(salePrice).toFixed(2)}`;

            return {
                ...drug,
                drugName: drug.drugName || "-",
                supplierName,
                brandName,
                buyingPriceFormatted,
                salePriceFormatted,
                // Override the drug-level prices with supplier prices for compatibility
                buyingPrice,
                salePrice
            };
        });
    };

    const fetchDrugs = async () => {
        try {
            setLoading(true);
            setError(null);

            const params: DrugQueryParams = {
                page: currentPage,
                limit: itemsPerPage,
                search: searchTerm || undefined,
                sortBy: 'createdAt',
                sortOrder: 'desc',
                ...filters,
            };

            const response = await getAllDrugs(params);

            if (response.success) {
                const formattedDrugs = formatDrugData(response.data || []);
                setDrugData(formattedDrugs);
                setTotalPages(response.pagination?.pages || 1);
                setTotalItems(response.pagination?.total || 0);
            } else {
                setError("Failed to fetch drugs");
                setDrugData([]);
                setTotalPages(1);
                setTotalItems(0);
            }
        } catch (err: any) {
            console.error("Error fetching drugs:", err);

            let errorMessage = "Failed to fetch drugs";
            if (err.response?.status === 403) {
                errorMessage = "Access denied. Admin privileges required.";
            } else if (err.response?.data?.message) {
                errorMessage = err.response.data.message;
            } else if (err.message) {
                errorMessage = err.message;
            }

            setError(errorMessage);
            setDrugData([]);
            setTotalPages(1);
            setTotalItems(0);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDrugs();
    }, [currentPage, searchTerm, filters]);

    const handleAddNewDrug = async (newDrugData: CreateDrugRequest) => {
        try {
            // Create the drug via API
            const response = await createDrug(newDrugData);

            if (response.success) {
                // Refresh the drug list to show the new drug
                await fetchDrugs();

                setIsAddModalOpen(false);
                refreshStats(); // Refresh statistics
                setError(null);
            } else {
                setError(response.message || "Failed to create drug");
            }
        } catch (err: any) {
            let errorMessage = "Failed to create drug";
            if (err.response?.status === 403) {
                errorMessage = "Access denied. Admin privileges required.";
            } else if (err.response?.status === 409) {
                errorMessage = "Drug with this name, supplier, and brand already exists";
            } else if (err.response?.data?.message) {
                errorMessage = err.response.data.message;
            } else if (err.response?.data?.errors) {
                errorMessage = `Validation errors: ${err.response.data.errors.join(', ')}`;
            } else if (err.message) {
                errorMessage = err.message;
            }

            setError(errorMessage);
        }
    };

    const handleEditClick = (item: FormattedDrugData) => {
        setSelectedItem(item);
        setIsUpdateModalOpen(true);
    };

    const handleViewClick = (item: FormattedDrugData) => {
        setSelectedItem(item);
        setIsViewModalOpen(true);
    };

    const handleUpdateDrug = async (updatedItem: UpdateDrugRequest) => {
        if (!selectedItem) return;

        try {
            const response = await updateDrug(selectedItem._id, updatedItem);

            if (response.success) {
                // Update the item in the current list
                const updatedDrugs = drugData.map((drug) =>
                    drug._id === selectedItem._id
                        ? { ...formatDrugData([response.data])[0] }
                        : drug
                );
                setDrugData(updatedDrugs);

                setSelectedItem(null);
                setIsUpdateModalOpen(false);
                refreshStats(); // Refresh statistics
                setError(null);
            } else {
                setError(response.message || "Failed to update drug");
            }
        } catch (err: any) {
            let errorMessage = "Failed to update drug";
            if (err.response?.status === 403) {
                errorMessage = "Access denied. Admin privileges required.";
            } else if (err.response?.data?.message) {
                errorMessage = err.response.data.message;
            } else if (err.message) {
                errorMessage = err.message;
            }

            setError(errorMessage);
        }
    };

    const handleDeleteClick = (item: FormattedDrugData) => {
        setSelectedItem(item);
        setDeleteModalVisible(true);
    };

    const handleDeleteConfirm = async () => {
        if (!selectedItem) return;

        try {
            const response = await deleteDrug(selectedItem._id);

            if (response.success) {
                setDrugData(drugData.filter((item) => item._id !== selectedItem._id));
                setSelectedItem(null);
                setDeleteModalVisible(false);
                refreshStats(); // Refresh statistics
                setError(null);

                // Update pagination if needed
                setTotalItems(prev => prev - 1);
                const newTotalPages = Math.ceil((totalItems - 1) / itemsPerPage);
                if (currentPage > newTotalPages && newTotalPages > 0) {
                    setCurrentPage(newTotalPages);
                }
            } else {
                setError(response.message || "Failed to delete drug");
            }
        } catch (err: any) {
            let errorMessage = "Failed to delete drug";
            if (err.response?.status === 403) {
                errorMessage = "Access denied. Admin privileges required.";
            } else if (err.response?.data?.message) {
                errorMessage = err.response.data.message;
            } else if (err.message) {
                errorMessage = err.message;
            }

            setError(errorMessage);
        }
    };

    const handleToggleStatus = async (item: FormattedDrugData) => {
        try {
            const response = await toggleDrugStatus(item._id);

            if (response.success) {
                const updatedDrugs = drugData.map((drug) =>
                    drug._id === item._id
                        ? { ...formatDrugData([response.data])[0] }
                        : drug
                );
                setDrugData(updatedDrugs);
                refreshStats(); // Refresh statistics
                setError(null);
            } else {
                setError(response.message || "Failed to toggle drug status");
            }
        } catch (err: any) {
            let errorMessage = "Failed to toggle drug status";
            if (err.response?.status === 403) {
                errorMessage = "Access denied. Admin privileges required.";
            } else if (err.response?.data?.message) {
                errorMessage = err.response.data.message;
            } else if (err.message) {
                errorMessage = err.message;
            }

            setError(errorMessage);
        }
    };

    const clearError = () => {
        setError(null);
    };

    return (
        <div className="p-2 border bg-white rounded-sm relative mt-4">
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
                        Loading drugs...
                    </div>
                </div>
            )}

            {!loading && drugData.length === 0 && !error && (
                <div className="mb-4 p-3 bg-gray-100 text-gray-800 rounded border border-gray-200">
                    {searchTerm ?
                        `No drugs found matching "${searchTerm}".` :
                        "No drugs found. Click 'Add New' to create your first drug."
                    }
                </div>
            )}

            <div className="flex flex-col md:flex-row justify-between items-center gap-2 mb-4">
                <h2 className="text-[20px] font-semibold w-full md:w-auto text-center md:text-left">
                    Drug Overview {totalItems > 0 && `(${totalItems})`}
                </h2>

                <div className="flex justify-center w-full md:w-auto">
                    <input
                        type="text"
                        placeholder="Search Drug"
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
                        {["Drug Name", "Supplier", "Brand", "Type", "Strength", "Buying Price", "Sale Price", "Status", "Actions"].map(
                            (heading, index) => (
                                <th key={index} className="px-2 py-2 whitespace-nowrap font-medium text-[14px] border-b">
                                    {heading}
                                </th>
                            )
                        )}
                    </tr>
                    </thead>
                    <tbody>
                    {drugData.map((item) => (
                        <tr key={item._id} className="border-t hover:bg-gray-50">
                            <td className="px-2 py-2 whitespace-nowrap font-medium">{item.drugName}</td>
                            <td className="px-2 py-2 whitespace-nowrap">{item.supplierName}</td>
                            <td className="px-2 py-2 whitespace-nowrap">{item.brandName}</td>
                            <td className="px-2 py-2 whitespace-nowrap">{item.type || "-"}</td>
                            <td className="px-2 py-2 whitespace-nowrap">{item.strength || "-"}</td>
                            <td className="px-2 py-2 whitespace-nowrap">{item.buyingPriceFormatted}</td>
                            <td className="px-2 py-2 whitespace-nowrap">{item.salePriceFormatted}</td>
                            <td className="px-2 py-2 whitespace-nowrap">
                                    <span
                                        className={`text-[12px] px-2 py-1 rounded-full cursor-pointer hover:opacity-80 transition-opacity ${
                                            item.isActive
                                                ? "bg-green-200 text-green-800"
                                                : "bg-red-200 text-red-800"
                                        }`}
                                        onClick={() => !loading && handleToggleStatus(item)}
                                        title={`Click to ${item.isActive ? 'deactivate' : 'activate'}`}
                                    >
                                        {item.isActive ? "Active" : "Inactive"}
                                    </span>
                            </td>
                            <td className="px-2 py-2 whitespace-nowrap flex items-center gap-2">
                                    <span
                                        className="material-symbols-outlined text-[16px] cursor-pointer hover:text-blue-600 transition-colors"
                                        onClick={() => !loading && handleViewClick(item)}
                                        title="View Details"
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
                <AddDrugModal
                    onClose={() => setIsAddModalOpen(false)}
                    onCreate={handleAddNewDrug}
                />
            )}
            {isViewModalOpen && selectedItem && (
                <DrugDetailsViewModal
                    onClose={() => {
                        setIsViewModalOpen(false);
                        setSelectedItem(null);
                    }}
                    data={selectedItem}
                />
            )}
            {isUpdateModalOpen && selectedItem && (
                <UpdateDrugModal
                    onClose={() => setIsUpdateModalOpen(false)}
                    onUpdate={handleUpdateDrug}
                    drugData={selectedItem}
                />
            )}
            {deleteModalVisible && selectedItem && (
                <DeleteConfirmationModal
                    isOpen={deleteModalVisible}
                    onClose={() => setDeleteModalVisible(false)}
                    onConfirm={handleDeleteConfirm}
                    title="Delete Drug"
                    message={`Are you sure you want to delete "${selectedItem.drugName}"? This action cannot be undone.`}
                />
            )}
        </div>
    );
};

export default DrugOverview;