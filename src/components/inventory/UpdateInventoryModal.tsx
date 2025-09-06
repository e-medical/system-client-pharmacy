import { useState, useEffect } from "react";
import { updateInventory, getInventoryState } from "../../service/inventory/InventoryService.ts";
import { getAllDrugs } from "../../service/drug/DrugService.ts";
import { getAllSuppliers } from "../../service/supplier/SupplierService.ts";
import type { FormattedInventoryData, UpdateInventoryRequest } from "../../service/inventory/InventoryService.ts";
import type { DrugData } from "../../service/drug/DrugService.ts";
import type { SupplierData } from "../../service/supplier/SupplierService.ts";

interface Props {
    onClose: () => void;
    onUpdate: (data: UpdateInventoryRequest) => void;
    initialData: FormattedInventoryData;
}

interface FormState {
    drugId: string;
    supplierId: string;
    stockQuantity: string;
    expirationDate: string;
    unitPrice: string;
}

export default function UpdateInventoryModal({
                                                 onClose,
                                                 onUpdate,
                                                 initialData,
                                             }: Props) {
    const [form, setForm] = useState<FormState>({
        drugId: "",
        supplierId: "",
        stockQuantity: "",
        expirationDate: "",
        unitPrice: "",
    });

    const [drugs, setDrugs] = useState<DrugData[]>([]);
    const [suppliers, setSuppliers] = useState<SupplierData[]>([]);
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Get selected drug and supplier details
    const selectedDrug = drugs.find(drug => drug._id === form.drugId);
    const selectedSupplier = suppliers.find(supplier => supplier._id === form.supplierId);

    // Initialize form with existing inventory data
    useEffect(() => {
        const initializeForm = async () => {
            try {
                setInitialLoading(true);
                setError(null);

                // Fetch drugs and suppliers
                const [drugsResponse, suppliersResponse] = await Promise.all([
                    getAllDrugs({ isActive: true, limit: 100 }),
                    getAllSuppliers({ isActive: true, limit: 100 })
                ]);

                if (drugsResponse.success) {
                    setDrugs(drugsResponse.data || []);
                }
                if (suppliersResponse.success) {
                    setSuppliers(suppliersResponse.data || []);
                }

                // Populate form with existing data
                if (initialData) {
                    // Find the drug and supplier IDs based on names (if needed)
                    const drugId = initialData.drugName ?
                        (drugsResponse.data || []).find(d => d.drugName === initialData.drugName)?._id || ""
                        : "";
                    const supplierId = initialData.supplier ?
                        (suppliersResponse.data || []).find(s => s.companyName === initialData.supplier)?._id || ""
                        : "";

                    // Convert unitPrice to string properly
                    let unitPriceString = "";
                    if (typeof initialData.unitPrice === 'string') {
                        unitPriceString = initialData.unitPrice.replace(/[^\d.-]/g, '');
                    } else if (typeof initialData.unitPrice === 'number') {
                        unitPriceString = initialData.unitPrice.toString();
                    }

                    setForm({
                        drugId: drugId,
                        supplierId: supplierId,
                        stockQuantity: initialData.stockQuantity?.toString() || "",
                        expirationDate: initialData.expirationDate || "",
                        unitPrice: unitPriceString,
                    });
                }

                if (!drugsResponse.success || !suppliersResponse.success) {
                    setError("Failed to fetch required data");
                }
            } catch (err: any) {
                console.error("Error initializing form:", err);
                setError(err.response?.data?.message || err.message || "Failed to initialize form");
            } finally {
                setInitialLoading(false);
            }
        };

        initializeForm();
    }, [initialData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setForm({ ...form, [name]: value });

        // Clear error when user makes changes
        if (error) setError(null);
    };

    const calculateTotalPrice = (): number => {
        const qty = parseFloat(form.stockQuantity);
        const price = parseFloat(form.unitPrice);
        if (isNaN(qty) || isNaN(price)) return 0;
        return qty * price;
    };

    const validateForm = (): boolean => {
        if (!form.drugId) {
            setError("Please select a drug");
            return false;
        }
        if (!form.supplierId) {
            setError("Please select a supplier");
            return false;
        }
        if (!form.stockQuantity || parseFloat(form.stockQuantity) < 0) {
            setError("Please enter a valid stock quantity");
            return false;
        }
        if (!form.unitPrice || parseFloat(form.unitPrice) < 0) {
            setError("Please enter a valid unit price");
            return false;
        }
        if (!form.expirationDate) {
            setError("Please select an expiration date");
            return false;
        }

        return true;
    };

    const hasChanges = (): boolean => {
        const originalDrug = drugs.find(d => d.drugName === initialData.drugName);
        const originalSupplier = suppliers.find(s => s.companyName === initialData.supplier);

        // Handle unitPrice comparison properly
        let originalUnitPrice = 0;
        if (typeof initialData.unitPrice === 'string') {
            originalUnitPrice = parseFloat(initialData.unitPrice.replace(/[^\d.-]/g, '') || '0');
        } else if (typeof initialData.unitPrice === 'number') {
            originalUnitPrice = initialData.unitPrice;
        }

        return (
            form.drugId !== (originalDrug?._id || "") ||
            form.supplierId !== (originalSupplier?._id || "") ||
            parseInt(form.stockQuantity || '0') !== (initialData.stockQuantity || 0) ||
            form.expirationDate !== (initialData.expirationDate || "") ||
            parseFloat(form.unitPrice || '0') !== originalUnitPrice
        );
    };

    const handleUpdate = async () => {
        if (!validateForm()) return;

        try {
            setLoading(true);
            setError(null);

            const updateData: UpdateInventoryRequest = {
                stockQuantity: parseInt(form.stockQuantity),
                expirationDate: form.expirationDate,
                unitPrice: parseFloat(form.unitPrice),
            };

            const response = await updateInventory(initialData.id, updateData);

            if (response.success) {
                onUpdate(updateData);
                onClose();
            } else {
                setError(response.message || "Failed to update inventory");
            }
        } catch (err: any) {
            console.error("Error updating inventory:", err);
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to update inventory"
            );
        } finally {
            setLoading(false);
        }
    };

    // Get minimum date (today) for expiration date
    const getMinDate = () => {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return tomorrow.toISOString().split('T')[0];
    };

    // Helper function to get original unit price as number
    const getOriginalUnitPrice = (): number => {
        if (typeof initialData.unitPrice === 'string') {
            return parseFloat(initialData.unitPrice.replace(/[^\d.-]/g, '') || '0');
        } else if (typeof initialData.unitPrice === 'number') {
            return initialData.unitPrice;
        }
        return 0;
    };

    // Helper function to get original total price as number
    const getOriginalTotalPrice = (): number => {
        if (typeof initialData.totalPrice === 'string') {
            return parseFloat(initialData.totalPrice.replace(/[^\d.-]/g, '') || '0');
        } else if (typeof initialData.totalPrice === 'number') {
            return initialData.totalPrice;
        }
        return 0;
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
            <div className="bg-white w-[850px] max-h-[90vh] overflow-y-auto p-6 rounded shadow-lg relative">
                <h3 className="text-xl font-semibold mb-4">Update Inventory</h3>

                {error && (
                    <div className="mb-4 p-3 bg-red-100 text-red-800 rounded border border-red-200 flex justify-between items-center">
                        <span>{error}</span>
                        <button
                            onClick={() => setError(null)}
                            className="text-red-600 hover:text-red-800 ml-2"
                        >
                            ×
                        </button>
                    </div>
                )}

                {initialLoading ? (
                    <div className="flex justify-center items-center py-8">
                        <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        <span className="ml-2 text-gray-600">Loading...</span>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-3 gap-4 text-sm">
                            {/* Drug Selection */}
                            <div>
                                <label className="block font-medium text-sm mb-1">
                                    Drug Name <span className="text-red-500">*</span>
                                </label>
                                <select
                                    name="drugId"
                                    value={form.drugId}
                                    onChange={handleChange}
                                    className="border px-2 py-2 font-medium rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    disabled={loading}
                                >
                                    <option value="">Select Drug</option>
                                    {drugs.map((drug) => (
                                        <option key={drug._id} value={drug._id}>
                                            {drug.drugName} ({drug.strength})
                                        </option>
                                    ))}
                                </select>
                                {selectedDrug && (
                                    <div className="text-xs text-gray-500 mt-1">
                                        Type: {selectedDrug.type} | Brand: {(selectedDrug.brandId as any)?.brandName || 'N/A'}
                                    </div>
                                )}
                            </div>

                            {/* Supplier Selection */}
                            <div>
                                <label className="block font-medium text-sm mb-1">
                                    Supplier <span className="text-red-500">*</span>
                                </label>
                                <select
                                    name="supplierId"
                                    value={form.supplierId}
                                    onChange={handleChange}
                                    className="border px-2 py-2 font-medium rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    disabled={loading}
                                >
                                    <option value="">Select Supplier</option>
                                    {suppliers.map((supplier) => (
                                        <option key={supplier._id} value={supplier._id}>
                                            {supplier.companyName}
                                        </option>
                                    ))}
                                </select>
                                {selectedSupplier && (
                                    <div className="text-xs text-gray-500 mt-1">
                                        Contact: {selectedSupplier.name || 'N/A'} | Email: {selectedSupplier.email || 'N/A'}
                                    </div>
                                )}
                            </div>

                            {/* Stock Quantity */}
                            <div>
                                <label className="block font-medium text-sm mb-1">
                                    Stock Quantity <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="number"
                                    name="stockQuantity"
                                    value={form.stockQuantity}
                                    onChange={handleChange}
                                    className="border px-2 py-2 font-medium rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Enter quantity"
                                    min="0"
                                    disabled={loading}
                                />
                            </div>

                            {/* Unit Price */}
                            <div>
                                <label className="block font-medium text-sm mb-1">
                                    Unit Price (LKR) <span className="text-red-500">*</span>
                                </label>
                                <div className="flex items-center border rounded px-2 py-2 bg-white focus-within:ring-2 focus-within:ring-blue-500">
                                    <span className="text-gray-500 text-sm mr-1">LKR</span>
                                    <input
                                        type="number"
                                        name="unitPrice"
                                        value={form.unitPrice}
                                        onChange={handleChange}
                                        className="w-full outline-none text-sm font-medium"
                                        placeholder="0.00"
                                        min="0"
                                        step="0.01"
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            {/* Total Price (Calculated) */}
                            <div>
                                <label className="block font-medium text-sm mb-1">Total Price (LKR)</label>
                                <div className="flex items-center border rounded px-2 py-2 bg-gray-100">
                                    <span className="text-gray-500 text-sm mr-1">LKR</span>
                                    <input
                                        type="text"
                                        value={calculateTotalPrice().toFixed(2)}
                                        disabled
                                        className="w-full outline-none text-sm font-medium bg-transparent"
                                    />
                                </div>
                            </div>

                            {/* Expiration Date */}
                            <div>
                                <label className="block font-medium text-sm mb-1">
                                    Expiration Date <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="date"
                                    name="expirationDate"
                                    value={form.expirationDate}
                                    onChange={handleChange}
                                    className="border px-2 py-2 font-medium rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    min={getMinDate()}
                                    disabled={loading}
                                />
                            </div>

                            {/* Current Values Display */}
                            <div className="col-span-3">
                                <div className="border rounded p-3 bg-gray-50">
                                    <h4 className="font-semibold text-gray-800 mb-2">Current Values</h4>
                                    <div className="grid grid-cols-3 gap-4 text-sm">
                                        <div>
                                            <span className="text-gray-600">Original Drug:</span>
                                            <span className="ml-2 font-medium">{initialData.drugName}</span>
                                        </div>
                                        <div>
                                            <span className="text-gray-600">Original Supplier:</span>
                                            <span className="ml-2 font-medium">{initialData.supplier}</span>
                                        </div>
                                        <div>
                                            <span className="text-gray-600">Original Status:</span>
                                            <span className={`ml-2 px-2 py-1 rounded text-xs ${
                                                (initialData.isActive !== undefined ? initialData.isActive : true)
                                                    ? 'bg-green-100 text-green-800'
                                                    : 'bg-red-100 text-red-800'
                                            }`}>
                                                {(initialData.isActive !== undefined ? initialData.isActive : true) ? 'Active' : 'Inactive'}
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-gray-600">Original Quantity:</span>
                                            <span className="ml-2 font-medium">{initialData.stockQuantity}</span>
                                        </div>
                                        <div>
                                            <span className="text-gray-600">Original Price:</span>
                                            <span className="ml-2 font-medium">LKR {getOriginalUnitPrice().toFixed(2)}</span>
                                        </div>
                                        <div>
                                            <span className="text-gray-600">Original Total:</span>
                                            <span className="ml-2 font-medium">LKR {getOriginalTotalPrice().toFixed(2)}</span>
                                        </div>
                                        <div>
                                            <span className="text-gray-600">Current State:</span>
                                            <span className={`ml-2 px-2 py-1 rounded text-xs ${initialData.stateColor || 'bg-gray-200 text-gray-800'}`}>
                                                {initialData.state}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Updated Summary */}
                            {form.stockQuantity && form.unitPrice && (
                                <div className="col-span-3">
                                    <div className="border rounded p-3 bg-blue-50 border-blue-200">
                                        <h4 className="font-semibold text-blue-800 mb-2">Updated Values</h4>
                                        <div className="grid grid-cols-3 gap-4 text-sm">
                                            <div>
                                                <span className="text-gray-600">New Quantity:</span>
                                                <span className="ml-2 font-medium text-blue-600">{form.stockQuantity} units</span>
                                            </div>
                                            <div>
                                                <span className="text-gray-600">New Unit Price:</span>
                                                <span className="ml-2 font-medium text-blue-600">LKR {parseFloat(form.unitPrice || '0').toFixed(2)}</span>
                                            </div>
                                            <div>
                                                <span className="text-gray-600">New Total:</span>
                                                <span className="ml-2 font-medium text-blue-600">LKR {calculateTotalPrice().toFixed(2)}</span>
                                            </div>
                                            {form.expirationDate && (
                                                <div>
                                                    <span className="text-gray-600">New Expiry:</span>
                                                    <span className="ml-2 font-medium text-blue-600">{new Date(form.expirationDate).toLocaleDateString()}</span>
                                                </div>
                                            )}
                                            <div>
                                                <span className="text-gray-600">New State:</span>
                                                <span className={`ml-2 px-2 py-1 rounded text-xs ${getInventoryState(parseInt(form.stockQuantity) || 0, form.expirationDate).stateColor}`}>
                                                    {getInventoryState(parseInt(form.stockQuantity) || 0, form.expirationDate).state}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </>
                )}

                <div className="mt-6 flex justify-end gap-2">
                    <button
                        onClick={onClose}
                        className="border border-gray-300 px-4 py-2 rounded hover:bg-gray-100 disabled:opacity-50"
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleUpdate}
                        className="bg-secondary px-4 py-2 rounded hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-white"
                        disabled={loading || initialLoading || !hasChanges()}
                        title={!hasChanges() ? "No changes to save" : ""}
                    >
                        {loading && (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        )}
                        {loading ? 'Updating...' : 'Update'}
                    </button>
                </div>

                <button
                    className="absolute top-4 right-4 text-gray-500 hover:text-black disabled:opacity-50"
                    onClick={onClose}
                    disabled={loading}
                >
                    ✕
                </button>
            </div>
        </div>
    );
}