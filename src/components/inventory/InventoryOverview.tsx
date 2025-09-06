import { useEffect, useState } from "react";
import FilterDropdown from "../FilterDropdown.tsx";
import AddInventoryModal from "../inventory/AddInventoryModal.tsx";
import UpdateInventoryModal from "../inventory/UpdateInventoryModal.tsx";
import DeleteConfirmationModal from "../DeleteConfirmationModal.tsx";
import ViewInventoryModal from "../inventory/ViewInventoryModal.tsx";
import {
    getAllInventories,
    createInventory,
    getInventoryById,
    updateInventory,
    deleteInventory,
    getInventoryState,
    toggleInventoryActiveStatus // ✅ Import the new toggle function
} from "../../service/inventory/InventoryService.ts";
import type {
    FormattedInventoryData,
    InventoryQueryParams,
    CreateInventoryRequest,
    UpdateInventoryRequest
} from "../../service/inventory/InventoryService.ts";

interface FilterState {
    state?: 'Active' | 'Expired' | 'No Stock';
    drugId?: string;
    supplierId?: string;
}

interface InventoryOverviewProps {
    refreshStats?: () => void;
}

export default function InventoryOverview({ refreshStats }: InventoryOverviewProps) {
    const [inventoryData, setInventoryData] = useState<FormattedInventoryData[]>([]);
    const [selectedItem, setSelectedItem] = useState<FormattedInventoryData | null>(null);
    const [viewItem, setViewItem] = useState<FormattedInventoryData | null>(null);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [filters] = useState<FilterState>({});
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [toggleLoading, setToggleLoading] = useState<Record<string, boolean>>({}); // ✅ Track toggle loading state
    const itemsPerPage = 5;

    // Format inventory data from API response
    const formatInventoryData = (inventories: any[]): FormattedInventoryData[] => {
        return inventories.map((inventory) => {
            // ✅ Determine if item is active (default to false if not specified)
            const isActive = inventory.active !== undefined ? inventory.active : false;

            return {
                id: inventory.id || inventory._id,
                drugName: inventory.drugName || inventory.drugId?.drugName || "-",
                supplier: inventory.supplier || inventory.supplierId?.companyName || "-",
                brand: inventory.brand || "-",
                stockQuantity: inventory.stockQuantity || 0,
                expirationDate: inventory.expirationDate || "",
                unitPrice: inventory.unitPrice || "0.00",
                totalPrice: inventory.totalPrice || "0.00",
                orderDate: inventory.orderDate || "",
                state: inventory.state || getInventoryState(inventory.stockQuantity || 0, inventory.expirationDate || "").state,
                stateColor: inventory.stateColor || getInventoryState(inventory.stockQuantity || 0, inventory.expirationDate || "").stateColor,
                isActive: isActive, // ✅ Set isActive property
            };
        });
    };

    const fetchInventories = async () => {
        try {
            setLoading(true);
            setError(null);

            const params: InventoryQueryParams = {
                page: currentPage,
                limit: itemsPerPage,
                search: searchTerm || undefined,
                sortBy: 'orderDate',
                sortOrder: 'desc',
                ...filters,
            };

            const response = await getAllInventories(params);

            if (response.success) {
                const formattedData = formatInventoryData(response.data || []);
                setInventoryData(formattedData);
                setTotalPages(response.pagination?.pages || 1);
                setTotalItems(response.pagination?.total || 0);
            } else {
                setError("Failed to fetch inventory data");
                setInventoryData([]);
                setTotalPages(1);
                setTotalItems(0);
            }
        } catch (err: any) {
            console.error("Error fetching inventories:", err);
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to fetch inventory data"
            );
            setInventoryData([]);
            setTotalPages(1);
            setTotalItems(0);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInventories();
    }, [currentPage, searchTerm, filters]);

    // ✅ New function to handle toggle active status
    const handleToggleActiveStatus = async (item: FormattedInventoryData) => {
        try {
            // Set loading state for this specific item
            setToggleLoading(prev => ({ ...prev, [item.id]: true }));
            setError(null);

            const response = await toggleInventoryActiveStatus(item.id);

            if (response.success) {
                // Update the item in the current list
                const updatedInventories = inventoryData.map((inventory) =>
                    inventory.id === item.id
                        ? {
                            ...inventory,
                            isActive: response.data.active,
                            state: response.data.active ? 'Active' : 'Inactive',
                            stateColor: response.data.active ? 'bg-green-200 text-green-800' : 'bg-gray-200 text-gray-800'
                        }
                        : inventory
                );
                setInventoryData(updatedInventories);

                if (refreshStats) refreshStats(); // Refresh statistics
            } else {
                setError(response.message || "Failed to toggle inventory status");
            }
        } catch (err: any) {
            console.error("Error toggling inventory status:", err);
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to toggle inventory status"
            );
        } finally {
            // Remove loading state for this specific item
            setToggleLoading(prev => {
                const newState = { ...prev };
                delete newState[item.id];
                return newState;
            });
        }
    };

    const handleAddNewInventory = async (newItem: CreateInventoryRequest) => {
        try {
            const response = await createInventory(newItem);

            if (response.success) {
                // Refresh the list to get updated data
                const params: InventoryQueryParams = {
                    page: currentPage,
                    limit: itemsPerPage,
                    search: searchTerm || undefined,
                    sortBy: 'orderDate',
                    sortOrder: 'desc',
                    ...filters,
                };

                const updatedResponse = await getAllInventories(params);
                if (updatedResponse.success) {
                    const formattedData = formatInventoryData(updatedResponse.data || []);
                    setInventoryData(formattedData);
                    setTotalPages(updatedResponse.pagination?.pages || 1);
                    setTotalItems(updatedResponse.pagination?.total || 0);
                }

                setIsAddModalOpen(false);
                if (refreshStats) refreshStats(); // Refresh statistics
                setError(null);
            } else {
                setError(response.message || "Failed to create inventory record");
            }
        } catch (err: any) {
            console.error("Error creating inventory:", err);
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to create inventory record"
            );
        }
    };

    const handleUpdateInventory = async (updatedItem: UpdateInventoryRequest) => {
        if (!selectedItem) return;

        try {
            const response = await updateInventory(selectedItem.id, updatedItem);

            if (response.success) {
                // Update the item in the current list
                const updatedInventories = inventoryData.map((inventory) =>
                    inventory.id === selectedItem.id
                        ? { ...formatInventoryData([response.data])[0] }
                        : inventory
                );
                setInventoryData(updatedInventories);

                setSelectedItem(null);
                setIsUpdateModalOpen(false);
                if (refreshStats) refreshStats(); // Refresh statistics
                setError(null);
            } else {
                setError(response.message || "Failed to update inventory record");
            }
        } catch (err: any) {
            console.error("Error updating inventory:", err);
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to update inventory record"
            );
        }
    };

    // ✅ New function to handle edit button click
    const handleEditClick = (item: FormattedInventoryData) => {
        setSelectedItem(item);
        setIsUpdateModalOpen(true);
    };

    const handleDeleteClick = (item: FormattedInventoryData) => {
        setSelectedItem(item);
        setDeleteModalVisible(true);
    };

    const handleDeleteConfirm = async () => {
        if (!selectedItem) return;

        try {
            const response = await deleteInventory(selectedItem.id);

            if (response.success) {
                setInventoryData(inventoryData.filter((item) => item.id !== selectedItem.id));
                setSelectedItem(null);
                setDeleteModalVisible(false);
                if (refreshStats) refreshStats(); // Refresh statistics
                setError(null);

                // Update pagination if needed
                setTotalItems(prev => prev - 1);
                const newTotalPages = Math.ceil((totalItems - 1) / itemsPerPage);
                if (currentPage > newTotalPages && newTotalPages > 0) {
                    setCurrentPage(newTotalPages);
                }
            } else {
                setError(response.message || "Failed to delete inventory record");
            }
        } catch (err: any) {
            console.error("Error deleting inventory:", err);
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to delete inventory record"
            );
        }
    };

    const handleViewClick = async (item: FormattedInventoryData) => {
        try {
            const response = await getInventoryById(item.id);

            if (response.success) {
                setViewItem({
                    ...item,
                    // Add any additional details from the detailed response
                    ...response.data
                });
                setError(null);
            } else {
                setError(response.message || "Failed to fetch inventory details");
            }
        } catch (err: any) {
            console.error("Error fetching inventory details:", err);
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to fetch inventory details"
            );
        }
    };

    const clearError = () => {
        setError(null);
    };

    // Format price for display
    const formatPrice = (price: string | number): string => {
        const numPrice = typeof price === 'string' ? parseFloat(price) : price;
        return isNaN(numPrice) ? "0.00" : numPrice.toFixed(2);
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
                        Loading inventory...
                    </div>
                </div>
            )}

            {!loading && inventoryData.length === 0 && !error && (
                <div className="mb-4 p-3 bg-gray-100 text-gray-800 rounded border border-gray-200">
                    {searchTerm ?
                        `No inventory items found matching "${searchTerm}".` :
                        "No inventory items found."
                    }
                </div>
            )}

            <div className="flex flex-col md:flex-row justify-between items-center gap-2 mb-4">
                <h2 className="text-[20px] font-semibold w-full md:w-auto text-center md:text-left">
                    Inventory Overview {totalItems > 0 && `(${totalItems})`}
                </h2>

                <div className="flex justify-center w-full md:w-auto">
                    <input
                        type="text"
                        placeholder="Search Drug / Brand / Supplier"
                        className="border text-[12px] border-gray-300 rounded-3xl px-3 py-2 w-80 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1);
                            if (error) clearError();
                        }}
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
                        {[
                            "Brand Name",
                            "Supplier",
                            "Drug Name",
                            "Expire Date",
                            "Stock Qty",
                            "Unit Price",
                            "Total Price",
                            "Order Date",
                            "State",
                            "Status", // ✅ Added Status column for toggle
                            "Actions",
                        ].map((heading, index) => (
                            <th key={index} className="px-2 py-2 whitespace-nowrap font-medium text-[14px] border-b">
                                {heading}
                            </th>
                        ))}
                    </tr>
                    </thead>
                    <tbody>
                    {inventoryData.map((item) => (
                        <tr
                            key={item.id}
                            className={`border-t transition-colors ${
                                item.isActive
                                    ? 'hover:bg-gray-50'
                                    : 'bg-gray-100 text-gray-500 hover:bg-gray-150'
                            }`}
                        >
                            <td className="px-2 py-2 whitespace-nowrap font-medium">{item.brand}</td>
                            <td className="px-2 py-2 whitespace-nowrap">{item.supplier}</td>
                            <td className="px-2 py-2 whitespace-nowrap">{item.drugName}</td>
                            <td className="px-2 py-2 whitespace-nowrap">
                                {item.expirationDate ? new Date(item.expirationDate).toLocaleDateString() : "-"}
                            </td>
                            <td className="px-2 py-2 whitespace-nowrap">{item.stockQuantity}</td>
                            <td className="px-2 py-2 whitespace-nowrap">LKR {formatPrice(item.unitPrice)}</td>
                            <td className="px-2 py-2 whitespace-nowrap">LKR {formatPrice(item.totalPrice)}</td>
                            <td className="px-2 py-2 whitespace-nowrap">
                                {item.orderDate ? new Date(item.orderDate).toLocaleDateString() : "-"}
                            </td>
                            <td className="px-2 py-2 whitespace-nowrap">
                                <span className={`text-[12px] px-2 py-1 rounded-full ${
                                    item.isActive
                                        ? (item.stateColor || 'bg-gray-200 text-gray-800')
                                        : 'bg-gray-300 text-gray-600'
                                }`}>
                                    {item.isActive ? item.state : 'Inactive'}
                                </span>
                            </td>
                            {/* ✅ Added Status column with toggle button */}
                            <td className="px-2 py-2 whitespace-nowrap">
                                <button
                                    onClick={() => !loading && !toggleLoading[item.id] && handleToggleActiveStatus(item)}
                                    disabled={loading || toggleLoading[item.id]}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                                        item.isActive ? 'bg-green-600' : 'bg-gray-300'
                                    }`}
                                    title={`Click to ${item.isActive ? 'deactivate' : 'activate'} inventory`}
                                >
                                    {toggleLoading[item.id] ? (
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin"></div>
                                        </div>
                                    ) : (
                                        <span
                                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                                item.isActive ? 'translate-x-6' : 'translate-x-1'
                                            }`}
                                        />
                                    )}
                                </button>
                            </td>
                            <td className="px-2 py-2 whitespace-nowrap flex items-center gap-2">
                                <span
                                    className={`material-symbols-outlined text-[16px] cursor-pointer transition-colors ${
                                        item.isActive
                                            ? 'hover:text-blue-600'
                                            : 'text-gray-400 hover:text-gray-600'
                                    }`}
                                    onClick={() => !loading && handleViewClick(item)}
                                    title="View details"
                                >
                                    visibility
                                </span>
                                {/* ✅ Fixed edit button with proper onClick handler */}
                                <span
                                    className={`material-symbols-outlined text-[16px] cursor-pointer transition-colors ${
                                        item.isActive
                                            ? 'hover:text-green-600'
                                            : 'text-gray-400 hover:text-gray-600'
                                    }`}
                                    onClick={() => !loading && handleEditClick(item)}
                                    title="Edit"
                                >
                                    edit
                                </span>
                                <span
                                    className={`material-symbols-outlined text-red-500 text-[16px] cursor-pointer transition-colors ${
                                        item.isActive
                                            ? 'hover:text-red-700'
                                            : 'text-gray-400 hover:text-red-500'
                                    }`}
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
                <AddInventoryModal
                    onClose={() => setIsAddModalOpen(false)}
                    onCreate={handleAddNewInventory}
                />
            )}

            {/* ✅ Fixed: Update modal now properly handles selectedItem */}
            {isUpdateModalOpen && selectedItem && (
                <UpdateInventoryModal
                    onClose={() => {
                        setIsUpdateModalOpen(false);
                        setSelectedItem(null);
                    }}
                    onUpdate={handleUpdateInventory}
                    initialData={selectedItem}
                />
            )}

            {deleteModalVisible && selectedItem && (
                <DeleteConfirmationModal
                    isOpen={deleteModalVisible}
                    onClose={() => setDeleteModalVisible(false)}
                    onConfirm={handleDeleteConfirm}
                    title="Delete Inventory"
                    message={`Are you sure you want to delete "${selectedItem.drugName}" from inventory? This action cannot be undone.`}
                />
            )}

            {viewItem && (
                <ViewInventoryModal
                    data={viewItem}
                    onClose={() => setViewItem(null)}
                />
            )}
        </div>
    );
}