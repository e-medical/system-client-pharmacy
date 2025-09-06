import { useState, useEffect } from "react";
import { createInventory } from "../../service/inventory/InventoryService.ts";
import { getAllDrugs } from "../../service/drug/DrugService.ts";
import { getAllSuppliers } from "../../service/supplier/SupplierService.ts";
import { getAllDrugBrands } from "../../service/brand/DrugBrandService.ts";
import type { CreateInventoryRequest } from "../../service/inventory/InventoryService.ts";
import type { DrugData } from "../../service/drug/DrugService.ts";
import type { SupplierData } from "../../service/supplier/SupplierService.ts";
import type { DrugBrandData } from "../../service/brand/DrugBrandService.ts";

interface Props {
    onClose: () => void;
    onCreate: (data: any) => void;
}

interface FormState {
    drugId: string;
    supplierId: string;
    stockQuantity: string;
    expirationDate: string;
    unitPrice: string;
    orderDate: string;
}

export default function AddInventoryModal({ onClose, onCreate }: Props) {
    const [form, setForm] = useState<FormState>({
        drugId: "",
        supplierId: "",
        stockQuantity: "",
        expirationDate: "",
        unitPrice: "",
        orderDate: new Date().toISOString().split('T')[0], // Default to today
    });

    const [drugs, setDrugs] = useState<DrugData[]>([]);
    const [suppliers, setSuppliers] = useState<SupplierData[]>([]);
    const [, setBrands] = useState<DrugBrandData[]>([]);
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    // ✅ Add state for total price to trigger re-renders
    const [totalPrice, setTotalPrice] = useState<number>(0);

    // Get selected drug details
    const selectedDrug = drugs.find(drug => drug._id === form.drugId);
    const selectedSupplier = suppliers.find(supplier => supplier._id === form.supplierId);

    // ✅ Auto-calculate total price whenever quantity or unit price changes
    useEffect(() => {
        const calculateTotal = () => {
            const qty = parseFloat(form.stockQuantity) || 0;
            const price = parseFloat(form.unitPrice) || 0;
            const total = qty * price;
            setTotalPrice(total);
        };

        calculateTotal();
    }, [form.stockQuantity, form.unitPrice]); // Dependency array ensures this runs when these values change

    // Fetch initial data (drugs, suppliers, brands)
    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                setInitialLoading(true);
                setError(null);

                let hasError = false;

                // ✅ Handle drugs
                try {
                    const drugsResponse = await getAllDrugs({ isActive: true, limit: 100 });
                    if (drugsResponse && typeof drugsResponse === 'object') {
                        if ('success' in drugsResponse && (drugsResponse as any).success) {
                            setDrugs((drugsResponse as any).data || []);
                        } else if ('data' in drugsResponse) {
                            setDrugs((drugsResponse as any).data || []);
                        } else {
                            setDrugs(Array.isArray(drugsResponse) ? drugsResponse : []);
                        }
                    }
                } catch (err) {
                    console.error("Error fetching drugs:", err);
                    hasError = true;
                }

                // ✅ Handle suppliers
                try {
                    const suppliersResponse = await getAllSuppliers({ isActive: true, limit: 100 });
                    if (suppliersResponse && typeof suppliersResponse === 'object') {
                        if ('success' in suppliersResponse && (suppliersResponse as any).success) {
                            setSuppliers((suppliersResponse as any).data || []);
                        } else if ('data' in suppliersResponse) {
                            setSuppliers((suppliersResponse as any).data || []);
                        } else {
                            setSuppliers(Array.isArray(suppliersResponse) ? suppliersResponse : []);
                        }
                    }
                } catch (err) {
                    console.error("Error fetching suppliers:", err);
                    hasError = true;
                }

                // ✅ Handle brands
                try {
                    const brandsResponse = await getAllDrugBrands({ isActive: true, limit: 100 });
                    if (brandsResponse && typeof brandsResponse === 'object') {
                        if ('success' in brandsResponse && (brandsResponse as any).success) {
                            setBrands((brandsResponse as any).data || []);
                        } else if ('data' in brandsResponse) {
                            setBrands((brandsResponse as any).data || []);
                        } else {
                            setBrands(Array.isArray(brandsResponse) ? brandsResponse : []);
                        }
                    }
                } catch (err) {
                    console.error("Error fetching brands:", err);
                    hasError = true;
                }

                if (hasError) {
                    setError("Failed to fetch some required data. Please try again.");
                }
            } catch (err: any) {
                console.error("Error fetching initial data:", err);
                setError(err.response?.data?.message || err.message || "Failed to fetch initial data");
            } finally {
                setInitialLoading(false);
            }
        };

        fetchInitialData();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setForm({ ...form, [name]: value });
        // Clear error when user starts typing
        if (error) setError(null);
    };

    // ✅ Simplified function since we now use state for total price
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

        // Check if expiration date is in the future
        const expirationDate = new Date(form.expirationDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (expirationDate <= today) {
            setError("Expiration date must be in the future");
            return false;
        }

        return true;
    };

    const handleCreate = async () => {
        // Prevent multiple submissions
        if (isSubmitting) return;

        if (!validateForm()) return;

        try {
            setIsSubmitting(true);
            setLoading(true);
            setError(null);

            const inventoryData: CreateInventoryRequest = {
                drugId: form.drugId,
                supplierId: form.supplierId,
                stockQuantity: parseInt(form.stockQuantity),
                expirationDate: form.expirationDate,
                unitPrice: parseFloat(form.unitPrice),
            };

            const response = await createInventory(inventoryData);

            if (response.success) {
                onCreate(response.data);
                onClose();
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
        } finally {
            setLoading(false);
            setIsSubmitting(false);
        }
    };

    // Single form submission handler
    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleCreate();
    };

    // Get minimum date (today) for expiration date
    const getMinDate = () => {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return tomorrow.toISOString().split('T')[0];
    };

    const isDisabled = loading || isSubmitting || initialLoading;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
            <div className="bg-white w-[850px] max-h-[90vh] overflow-y-auto p-6 rounded shadow-lg relative">
                <h3 className="text-xl font-semibold mb-4">Add New Inventory</h3>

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
                        {/* Form with single submission handler */}
                        <form onSubmit={handleFormSubmit}>
                            <div className="grid grid-cols-3 gap-4 text-sm">
                                {/* Drug Selection */}
                                <div>
                                    <label className="block mb-1">
                                        Drug Name <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        name="drugId"
                                        value={form.drugId}
                                        onChange={handleChange}
                                        className="border px-2 py-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        disabled={isDisabled}
                                        required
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
                                            Type: {selectedDrug.type} | Brand: {selectedDrug.brandId?.brandName || 'N/A'}
                                        </div>
                                    )}
                                </div>

                                {/* Supplier Selection */}
                                <div>
                                    <label className="block mb-1">
                                        Supplier <span className="text-red-500">*</span>
                                    </label>
                                    <select
                                        name="supplierId"
                                        value={form.supplierId}
                                        onChange={handleChange}
                                        className="border px-2 py-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        disabled={isDisabled}
                                        required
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
                                    <label className="block mb-1">
                                        Stock Quantity <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        name="stockQuantity"
                                        value={form.stockQuantity}
                                        onChange={handleChange}
                                        className="border px-2 py-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Enter quantity"
                                        min="0"
                                        disabled={isDisabled}
                                        required
                                    />
                                </div>

                                {/* Unit Price */}
                                <div>
                                    <label className="block mb-1">
                                        Unit Price (LKR) <span className="text-red-500">*</span>
                                    </label>
                                    <div className="flex items-center border rounded px-2 py-2 bg-white focus-within:ring-2 focus-within:ring-blue-500">
                                        <span className="text-gray-500 text-sm mr-1">LKR</span>
                                        <input
                                            type="number"
                                            name="unitPrice"
                                            value={form.unitPrice}
                                            onChange={handleChange}
                                            className="w-full outline-none text-sm"
                                            placeholder="0.00"
                                            min="0"
                                            step="0.01"
                                            disabled={isDisabled}
                                            required
                                        />
                                    </div>
                                </div>

                                {/* ✅ Total Price (Auto-calculated with visual feedback) */}
                                <div>
                                    <label className="block mb-1">
                                        Total Price (LKR)
                                        {totalPrice > 0 && (
                                            <span className="ml-2 text-xs text-green-600">✓ Auto-calculated</span>
                                        )}
                                    </label>
                                    <div className={`flex items-center border rounded px-2 py-2 transition-colors ${
                                        totalPrice > 0 ? 'bg-green-50 border-green-200' : 'bg-gray-100'
                                    }`}>
                                        <span className="text-gray-500 text-sm mr-1">LKR</span>
                                        <input
                                            type="text"
                                            value={totalPrice.toFixed(2)}
                                            disabled
                                            className={`w-full outline-none text-sm bg-transparent font-medium ${
                                                totalPrice > 0 ? 'text-green-700' : 'text-gray-500'
                                            }`}
                                        />
                                    </div>
                                    {/* ✅ Show calculation breakdown */}
                                    {form.stockQuantity && form.unitPrice && (
                                        <div className="text-xs text-gray-500 mt-1">
                                            {form.stockQuantity} × LKR {parseFloat(form.unitPrice).toFixed(2)} = LKR {totalPrice.toFixed(2)}
                                        </div>
                                    )}
                                </div>

                                {/* Expiration Date */}
                                <div>
                                    <label className="block mb-1">
                                        Expiration Date <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="date"
                                        name="expirationDate"
                                        value={form.expirationDate}
                                        onChange={handleChange}
                                        className="border px-2 py-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        min={getMinDate()}
                                        disabled={isDisabled}
                                        required
                                    />
                                </div>

                                {/* Order Date */}
                                <div>
                                    <label className="block mb-1">Order Date</label>
                                    <input
                                        type="date"
                                        name="orderDate"
                                        value={form.orderDate}
                                        onChange={handleChange}
                                        className="border px-2 py-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        disabled={isDisabled}
                                    />
                                </div>

                                {/* Current Drug Details (if selected) */}
                                {selectedDrug && (
                                    <div className="col-span-2">
                                        <label className="block mb-1">Selected Drug Details</label>
                                        <div className="border rounded p-3 bg-gray-50 text-sm">
                                            <div className="grid grid-cols-2 gap-2">
                                                <div><strong>Drug:</strong> {selectedDrug.drugName}</div>
                                                <div><strong>Type:</strong> {selectedDrug.type}</div>
                                                <div><strong>Strength:</strong> {selectedDrug.strength}</div>
                                                <div><strong>Brand:</strong> {selectedDrug.brandId?.brandName || 'N/A'}</div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Hidden submit button for form submission */}
                            <button type="submit" style={{ display: 'none' }} />
                        </form>

                        {/* ✅ Enhanced Summary Section with real-time updates */}
                        {form.stockQuantity && form.unitPrice && (
                            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded">
                                <h4 className="font-semibold text-blue-800 mb-2 flex items-center">
                                    Order Summary
                                    <span className="ml-2 text-xs bg-blue-200 text-blue-800 px-2 py-1 rounded">
                                        Live Preview
                                    </span>
                                </h4>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="text-gray-600">Quantity:</span>
                                        <span className="ml-2 font-medium">{form.stockQuantity} units</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">Unit Price:</span>
                                        <span className="ml-2 font-medium">LKR {parseFloat(form.unitPrice || '0').toFixed(2)}</span>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">Total Value:</span>
                                        <span className="ml-2 font-medium text-blue-600 text-lg">LKR {totalPrice.toFixed(2)}</span>
                                    </div>
                                    {form.expirationDate && (
                                        <div>
                                            <span className="text-gray-600">Expires:</span>
                                            <span className="ml-2 font-medium">{new Date(form.expirationDate).toLocaleDateString()}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Loading indicator during submission */}
                        {isSubmitting && (
                            <div className="mt-4 p-3 bg-blue-100 text-blue-800 rounded border border-blue-200">
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                                    Creating inventory record...
                                </div>
                            </div>
                        )}
                    </>
                )}

                <div className="mt-6 flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="border border-gray-300 px-4 py-2 rounded hover:bg-gray-100 disabled:opacity-50"
                        disabled={isDisabled}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        form="inventory-form"
                        className="bg-teal-500 text-white px-4 py-2 rounded hover:bg-teal-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        disabled={isDisabled}
                        onClick={handleFormSubmit}
                    >
                        {isSubmitting && (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        )}
                        {isSubmitting ? 'Creating...' : 'Create'}
                    </button>
                </div>

                <button
                    type="button"
                    className="absolute top-2 right-2 text-gray-500 hover:text-black disabled:opacity-50"
                    onClick={onClose}
                    disabled={isDisabled}
                >
                    ✕
                </button>
            </div>
        </div>
    );
}