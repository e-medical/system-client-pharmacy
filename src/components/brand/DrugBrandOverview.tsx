import { useState, useEffect } from "react";
import AddDrugBrandModal from "./AddDrugBrandModel.tsx";
import DrugBrandDetailsViewModal from "./DrugBrandDetailsViewModal";
import DeleteConfirmationModal from "../DeleteConfirmationModal";
import UpdateDrugBrandModal from "./UpdateDrugBrandModal"; // ✅ make sure this file exists
import {
    getAllDrugBrands,
    createDrugBrand,
    getDrugBrandById,
    deleteDrugBrand,
    toggleDrugBrandStatus,
    updateDrugBrand, // ✅ import your update service
} from "../../service/brand/DrugBrandService.ts";
import type {
    DrugBrandData,
    DrugBrandQueryParams,
    CreateDrugBrandRequest,
} from "../../service/brand/DrugBrandService.ts";

interface FilterState {
    category?: string;
    dosageForm?: string;
    manufacturer?: string;
    prescriptionRequired?: boolean;
    isActive?: boolean;
}

interface DrugBrandOverviewProps {
    refreshStats: () => void;
}

const DrugBrandOverview: React.FC<DrugBrandOverviewProps> = ({ refreshStats }) => {
    const [drugBrands, setDrugBrands] = useState<DrugBrandData[]>([]);
    const [selectedItem, setSelectedItem] = useState<DrugBrandData | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false); // ✅ make sure we track edit modal
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [viewItem, setViewItem] = useState<DrugBrandData | null>(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [filters] = useState<FilterState>({});
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const itemsPerPage = 6;

    // ✅ fetch list
    useEffect(() => {
        const fetchDrugBrands = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const params: DrugBrandQueryParams = {
                    page: currentPage,
                    limit: itemsPerPage,
                    search: searchTerm || undefined,
                    sortBy: "createdAt",
                    sortOrder: "desc",
                    ...filters,
                };
                const response = await getAllDrugBrands(params);
                if (response.success) {
                    setDrugBrands(response.data || []);
                    setTotalPages(response.pagination?.pages || 1);
                    setTotalItems(response.pagination?.total || 0);
                } else {
                    setError("Failed to fetch drug brands");
                    setDrugBrands([]);
                    setTotalPages(1);
                    setTotalItems(0);
                }
            } catch (err: any) {
                setError(
                    err.response?.data?.message || err.message || "Failed to fetch drug brands"
                );
                setDrugBrands([]);
                setTotalPages(1);
                setTotalItems(0);
            } finally {
                setIsLoading(false);
            }
        };
        fetchDrugBrands();
    }, [currentPage, searchTerm, filters]);

    // ✅ Add new
    const handleAddNewDrugBrand = async (newItem: CreateDrugBrandRequest) => {
        try {
            const response = await createDrugBrand(newItem);
            if (response.success) {
                await refreshList();
                setIsAddModalOpen(false);
                refreshStats();
            } else {
                setError(response.message || "Failed to create drug brand");
            }
        } catch (err: any) {
            setError(err.response?.data?.message || err.message || "Failed to create drug brand");
        }
    };

    // ✅ Helper to refresh list
    const refreshList = async () => {
        const params: DrugBrandQueryParams = {
            page: currentPage,
            limit: itemsPerPage,
            search: searchTerm || undefined,
            sortBy: "createdAt",
            sortOrder: "desc",
            ...filters,
        };
        const updatedResponse = await getAllDrugBrands(params);
        if (updatedResponse.success) {
            setDrugBrands(updatedResponse.data || []);
            setTotalPages(updatedResponse.pagination?.pages || 1);
            setTotalItems(updatedResponse.pagination?.total || 0);
        }
    };

    // ✅ Edit
    const handleEditClick = (item: DrugBrandData) => {
        setSelectedItem(item);
        setIsUpdateModalOpen(true);
    };

    const handleUpdateDrugBrand = async (updatedItem: DrugBrandData) => {
        if (!selectedItem) return;
        try {
            const response = await updateDrugBrand(selectedItem._id, updatedItem);
            if (response.success) {
                await refreshList();
                setSelectedItem(null);
                setIsUpdateModalOpen(false);
                refreshStats();
            } else {
                setError(response.message || "Failed to update drug brand");
            }
        } catch (err: any) {
            setError(
                err.response?.data?.message || err.message || "Failed to update drug brand"
            );
        }
    };

    // ✅ Delete
    const handleDeleteClick = (item: DrugBrandData) => {
        setSelectedItem(item);
        setDeleteModalVisible(true);
    };

    const handleDeleteConfirm = async () => {
        if (!selectedItem) return;
        try {
            const response = await deleteDrugBrand(selectedItem._id);
            if (response.success) {
                setDrugBrands(drugBrands.filter((item) => item._id !== selectedItem._id));
                setSelectedItem(null);
                setDeleteModalVisible(false);
                refreshStats();
                setTotalItems((prev) => prev - 1);
            } else {
                setError(response.message || "Failed to delete drug brand");
            }
        } catch (err: any) {
            setError(
                err.response?.data?.message || err.message || "Failed to delete drug brand"
            );
        }
    };

    // ✅ View
    const handleViewClick = async (item: DrugBrandData) => {
        try {
            const response = await getDrugBrandById(item._id);
            if (response.success) {
                setViewItem(response.data);
            } else {
                setError(response.message || "Failed to fetch drug brand details");
            }
        } catch (err: any) {
            setError(
                err.response?.data?.message || err.message || "Failed to fetch drug brand details"
            );
        }
    };

    // ✅ Toggle status
    const handleToggleStatus = async (item: DrugBrandData) => {
        try {
            const response = await toggleDrugBrandStatus(item._id);
            if (response.success) {
                setDrugBrands((prev) =>
                    prev.map((brand) => (brand._id === item._id ? response.data : brand))
                );
                refreshStats();
            } else {
                setError(response.message || "Failed to toggle drug brand status");
            }
        } catch (err: any) {
            setError(
                err.response?.data?.message || err.message || "Failed to toggle drug brand status"
            );
        }
    };

    const clearError = () => setError(null);

    return (
        <div className="p-2 border bg-white rounded-sm relative">
            {/* Error */}
            {error && (
                <div className="mb-4 p-3 bg-red-100 text-red-800 rounded border border-red-200 flex justify-between items-center">
                    <span>{error}</span>
                    <button onClick={clearError} className="text-red-600 hover:text-red-800 ml-2">
                        ×
                    </button>
                </div>
            )}

            {/* Loading */}
            {isLoading && (
                <div className="mb-4 p-3 bg-blue-100 text-blue-800 rounded border border-blue-200">
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        Loading drug brands...
                    </div>
                </div>
            )}

            {/* Empty */}
            {!isLoading && drugBrands.length === 0 && !error && (
                <div className="mb-4 p-3 bg-gray-100 text-gray-800 rounded border border-gray-200">
                    {searchTerm
                        ? `No drug brands found matching "${searchTerm}".`
                        : "No drug brands found."}
                </div>
            )}

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-2 mb-4">
                <h2 className="text-[20px] font-semibold">
                    Drug Brand Overview {totalItems > 0 && `(${totalItems})`}
                </h2>

                <input
                    type="text"
                    placeholder="Search Drug Brand"
                    value={searchTerm}
                    onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setCurrentPage(1);
                        if (error) clearError();
                    }}
                    className="border text-[12px] border-gray-300 rounded-3xl px-3 py-2 w-80 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />

                <button
                    className="bg-secondary text-[14px] text-white px-3.5 py-2.5 rounded-sm flex items-center gap-1 hover:bg-opacity-90"
                    onClick={() => setIsAddModalOpen(true)}
                    disabled={isLoading}
                >
                    <span className="material-symbols-outlined text-[16px]">add</span>
                    Add New
                </button>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="min-w-full text-[13px] table-auto border bg-white">
                    <thead>
                    <tr className="text-left">
                        {[
                            "Brand Name",
                            "Generic Name",
                            "Manufacturer",
                            "Dosage Form",
                            "Strength",
                            "Category",
                            "Prescription",
                            "Status",
                            "Actions",
                        ].map((h, i) => (
                            <th key={i} className="px-2 py-2 font-medium text-[14px] border-b">
                                {h}
                            </th>
                        ))}
                    </tr>
                    </thead>
                    <tbody>
                    {drugBrands.map((item) => (
                        <tr key={item._id} className="border-t hover:bg-gray-50">
                            <td className="px-2 py-2">{item.brandName || "-"}</td>
                            <td className="px-2 py-2">{item.genericName || "-"}</td>
                            <td className="px-2 py-2">{item.manufacturer || "-"}</td>
                            <td className="px-2 py-2">
                                {item.dosageForm
                                    ? item.dosageForm.charAt(0).toUpperCase() + item.dosageForm.slice(1)
                                    : "-"}
                            </td>
                            <td className="px-2 py-2">{item.strength || "-"}</td>
                            <td className="px-2 py-2">{item.category || "-"}</td>
                            <td className="px-2 py-2">
                  <span
                      className={`text-[12px] px-2 py-1 rounded-full ${
                          item.prescriptionRequired
                              ? "bg-orange-200 text-orange-800"
                              : "bg-green-200 text-green-800"
                      }`}
                  >
                    {item.prescriptionRequired ? "Required" : "OTC"}
                  </span>
                            </td>
                            <td className="px-2 py-2">
                  <span
                      onClick={() => !isLoading && handleToggleStatus(item)}
                      className={`text-[12px] px-2 py-1 rounded-full cursor-pointer ${
                          item.isActive
                              ? "bg-green-200 text-green-800"
                              : "bg-red-200 text-red-800"
                      }`}
                  >
                    {item.isActive ? "Active" : "Inactive"}
                  </span>
                            </td>
                            <td className="px-2 py-2 flex items-center gap-2">
                  <span
                      className="material-symbols-outlined text-[16px] cursor-pointer hover:text-blue-600"
                      onClick={() => handleViewClick(item)}
                  >
                    visibility
                  </span>
                                <span
                                    className="material-symbols-outlined text-[16px] cursor-pointer hover:text-green-600"
                                    onClick={() => handleEditClick(item)}
                                >
                    edit
                  </span>
                                <span
                                    className="material-symbols-outlined text-[16px] text-red-500 cursor-pointer hover:text-red-700"
                                    onClick={() => handleDeleteClick(item)}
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
                    <div className="flex gap-2">
                        <button
                            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                            disabled={currentPage === 1 || isLoading}
                            className="px-3 py-1 border rounded bg-gray-100"
                        >
                            Prev
                        </button>
                        {[...Array(Math.min(totalPages, 5))].map((_, i) => {
                            let pageNum;
                            if (totalPages <= 5) pageNum = i + 1;
                            else if (currentPage <= 3) pageNum = i + 1;
                            else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                            else pageNum = currentPage - 2 + i;

                            return (
                                <button
                                    key={pageNum}
                                    onClick={() => setCurrentPage(pageNum)}
                                    className={`px-3 py-1 border rounded ${
                                        currentPage === pageNum ? "bg-secondary text-white" : "bg-gray-100"
                                    }`}
                                    disabled={isLoading}
                                >
                                    {pageNum}
                                </button>
                            );
                        })}
                        <button
                            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                            disabled={currentPage === totalPages || isLoading}
                            className="px-3 py-1 border rounded bg-gray-100"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}

            {/* Modals */}
            {isAddModalOpen && (
                <AddDrugBrandModal
                    onClose={() => setIsAddModalOpen(false)}
                    onCreate={handleAddNewDrugBrand}
                />
            )}
            {viewItem && (
                <DrugBrandDetailsViewModal data={viewItem} onClose={() => setViewItem(null)} />
            )}
            {deleteModalVisible && selectedItem && (
                <DeleteConfirmationModal
                    isOpen={deleteModalVisible}
                    onClose={() => setDeleteModalVisible(false)}
                    onConfirm={handleDeleteConfirm}
                    title="Delete Drug Brand"
                    message={`Are you sure you want to delete "${selectedItem.brandName}"?`}
                />
            )}
            {isUpdateModalOpen && selectedItem && (
                <UpdateDrugBrandModal
                    onClose={() => setIsUpdateModalOpen(false)}
                    onUpdate={handleUpdateDrugBrand}
                    drugBrandData={selectedItem}
                />
            )}
        </div>
    );
};

export default DrugBrandOverview;
