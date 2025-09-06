import { useState, useEffect } from "react";
import { createDrug, getDrugTypes } from "../../service/drug/DrugService.ts";
import { getAllSuppliers } from "../../service/supplier/SupplierService.ts";
import { getAllDrugBrands } from "../../service/brand/DrugBrandService.ts";
import type { CreateDrugRequest } from "../../service/drug/DrugService.ts";
import type { SupplierData } from "../../service/supplier/SupplierService.ts";
import type { DrugBrandData } from "../../service/brand/DrugBrandService.ts";

interface Props {
    onClose: () => void;
    onCreate: (data: CreateDrugRequest) => void; // Changed from any to CreateDrugRequest
}

interface FormState {
    drugName: string;
    type: string;
    strength: string;
    buyingPrice: string;
    salePrice: string;
    supplierId: string;
    brandId: string;
    supplierSearch: string;
    brandSearch: string;
    isActive: boolean;
}

function useDebounce(value: string, delay: number) {
    const [debouncedValue, setDebouncedValue] = useState(value);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(handler);
        };
    }, [value, delay]);

    return debouncedValue;
}

const STATIC_DRUG_TYPES: string[] = [
    "Tablet",
    "Capsule",
    "Cream",
    "Syrup",
    "Others"
]; // Fallback types matching your controller

export default function AddDrugModal({ onClose, onCreate }: Props) {
    const [form, setForm] = useState<FormState>({
        drugName: "",
        type: "",
        strength: "",
        buyingPrice: "",
        salePrice: "",
        supplierId: "",
        brandId: "",
        supplierSearch: "",
        brandSearch: "",
        isActive: true,
    });

    const [suppliers, setSuppliers] = useState<SupplierData[]>([]);
    const [brands, setBrands] = useState<DrugBrandData[]>([]);
    const [allBrands, setAllBrands] = useState<DrugBrandData[]>([]);
    const [drugTypes, setDrugTypes] = useState<string[]>(STATIC_DRUG_TYPES); // Dynamic drug types
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false); // Add separate submitting state
    const [showSupplierSuggestions, setShowSupplierSuggestions] = useState(false);
    const [showBrandSuggestions, setShowBrandSuggestions] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const debouncedSupplierSearch = useDebounce(form.supplierSearch, 300);
    const debouncedBrandSearch = useDebounce(form.brandSearch, 300);

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                setInitialLoading(true);

                // Fetch both brands and drug types
                const [brandsResponse, typesResponse] = await Promise.all([
                    getAllDrugBrands({
                        page: 1,
                        limit: 100,
                        isActive: true,
                    }),
                    getDrugTypes()
                ]);

                if (brandsResponse.success) {
                    setAllBrands(brandsResponse.data || []);
                }

                if (typesResponse.success) {
                    setDrugTypes(typesResponse.data || STATIC_DRUG_TYPES);
                } else {
                    // Fallback to static types if API fails
                    setDrugTypes(STATIC_DRUG_TYPES);
                }
            } catch (err: any) {
                setError("Failed to load initial data");
                // Use fallback types on error
                setDrugTypes(STATIC_DRUG_TYPES);
            } finally {
                setInitialLoading(false);
            }
        };

        fetchInitialData();
    }, []);

    useEffect(() => {
        if (debouncedBrandSearch.trim()) {
            const filteredBrands = allBrands.filter(brand =>
                brand.brandName.toLowerCase().includes(debouncedBrandSearch.toLowerCase()) ||
                (brand.genericName && brand.genericName.toLowerCase().includes(debouncedBrandSearch.toLowerCase())) ||
                (brand.manufacturer && brand.manufacturer.toLowerCase().includes(debouncedBrandSearch.toLowerCase()))
            );

            setBrands(filteredBrands);
            setShowBrandSuggestions(true);
        } else {
            setBrands(allBrands.slice(0, 10));
            setShowBrandSuggestions(false);
        }
    }, [debouncedBrandSearch, allBrands]);

    useEffect(() => {
        if (debouncedSupplierSearch.trim()) {
            const fetchSuppliers = async () => {
                try {
                    const response = await getAllSuppliers({
                        page: 1,
                        limit: 10,
                        search: debouncedSupplierSearch,
                        isActive: true,
                    });

                    if (response.success) {
                        setSuppliers(response.data || []);
                        setShowSupplierSuggestions(true);
                    } else {
                        setSuppliers([]);
                        setShowSupplierSuggestions(false);
                    }
                } catch (err: any) {
                    setSuppliers([]);
                    setShowSupplierSuggestions(false);
                }
            };
            fetchSuppliers();
        } else {
            setSuppliers([]);
            setShowSupplierSuggestions(false);
        }
    }, [debouncedSupplierSearch]);

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const newValue = type === "checkbox" ? (e.target as HTMLInputElement).checked : value;

        setForm({
            ...form,
            [name]: newValue,
        });

        if (error) setError(null);
    };

    const handleSupplierSelect = (supplier: SupplierData) => {
        setForm({
            ...form,
            supplierId: supplier._id,
            supplierSearch: supplier.companyName || supplier.name || "",
        });
        setShowSupplierSuggestions(false);
    };

    const handleBrandSelect = (brand: DrugBrandData) => {
        console.log("Brand selected:", brand);
        setForm({
            ...form,
            brandId: brand._id,
            brandSearch: brand.brandName,
        });
        setShowBrandSuggestions(false);
        console.log("form.brandId after selection:", brand._id)
    };

    const handleBrandInputFocus = () => {
        if (allBrands.length > 0) {
            if (form.brandSearch.trim()) {
                setShowBrandSuggestions(true);
            } else {
                setBrands(allBrands.slice(0, 10));
                setShowBrandSuggestions(true);
            }
        }
    };

    const validateForm = (): boolean => {
        if (!form.drugName.trim()) {
            setError("Drug name is required");
            return false;
        }
        if (!form.type) {
            setError("Drug type is required");
            return false;
        }
        if (!form.buyingPrice || parseFloat(form.buyingPrice) <= 0) {
            setError("Valid buying price is required");
            return false;
        }
        if (!form.salePrice || parseFloat(form.salePrice) <= 0) {
            setError("Valid sale price is required");
            return false;
        }
        if (parseFloat(form.salePrice) <= parseFloat(form.buyingPrice)) {
            setError("Sale price must be greater than buying price");
            return false;
        }
        return true;
    };

    const handleCreate = async () => {
        // Prevent multiple submissions
        if (isSubmitting) return;

        if (!validateForm()) return;

        try {
            setIsSubmitting(true); // Set submitting state
            setLoading(true);
            setError(null);

            const drugData: CreateDrugRequest = {
                drugName: form.drugName.trim(),
                type: form.type,
                strength: form.strength.trim(),
                buyingPrice: parseFloat(form.buyingPrice) || 0,
                salePrice: parseFloat(form.salePrice) || 0,
                supplierId: form.supplierId,
                brandId: form.brandId,
                isActive: form.isActive
            };

            const response = await createDrug(drugData);

            if (response.success) {
                onCreate(drugData); // Pass the request data, not response data
                onClose();
            } else {
                setError(response.message || "Failed to create drug");
            }
        } catch (err: any) {
            setError("Failed to create drug");
        } finally {
            setLoading(false);
            setIsSubmitting(false); // Reset submitting state
        }
    };

    // Add form submission handler to prevent default form behavior
    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleCreate();
    };

    // Add keyboard event handler for Enter key
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !isSubmitting && !initialLoading) {
            e.preventDefault();
            handleCreate();
        }
    };

    const handleClickOutside = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.target === e.currentTarget) {
            setShowSupplierSuggestions(false);
            setShowBrandSuggestions(false);
        }
    };

    const isDisabled = loading || isSubmitting || initialLoading;

    return (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex justify-center items-center" onClick={handleClickOutside}>
            <div className="bg-white w-[850px] max-h-[95vh] overflow-y-auto p-6 rounded shadow relative">
                <h2 className="text-xl font-semibold mb-7">Add Drug</h2>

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

                <hr className="w-full border border-gray-200 mb-6" />

                {initialLoading ? (
                    <div className="flex justify-center items-center py-8">
                        <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        <span className="ml-2 text-gray-600">Loading data...</span>
                    </div>
                ) : (
                    <>
                        {/* Wrap the form content in a form element */}
                        <form onSubmit={handleFormSubmit} onKeyDown={handleKeyDown}>
                            <div className="grid grid-cols-3 gap-4 text-sm">
                                <div>
                                    <label className="block mb-1">Drug Name <span className="text-red-500">*</span></label>
                                    <input
                                        type="text"
                                        name="drugName"
                                        className="border border-gray-300 px-2 py-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        value={form.drugName}
                                        onChange={handleFormChange}
                                        disabled={isDisabled}
                                        placeholder="Enter drug name"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block mb-1">Drug Type <span className="text-red-500">*</span></label>
                                    <select
                                        name="type"
                                        value={form.type}
                                        onChange={handleFormChange}
                                        className="border border-gray-300 p-2 w-full rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        disabled={isDisabled}
                                        required
                                    >
                                        <option value="">Select a drug type</option>
                                        {drugTypes.map((type: string) => (
                                            <option key={type} value={type}>
                                                {type}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block mb-1">Strength</label>
                                    <input
                                        type="text"
                                        name="strength"
                                        className="border border-gray-300 px-2 py-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        value={form.strength}
                                        onChange={handleFormChange}
                                        disabled={isDisabled}
                                        placeholder="e.g. 500mg, 10ml, 250mcg"
                                    />
                                </div>

                                <div>
                                    <label className="block mb-1">Buying Price (LKR) <span className="text-red-500">*</span></label>
                                    <div className="flex items-center border border-gray-300 rounded px-2 py-2 bg-white focus-within:ring-2 focus-within:ring-blue-500">
                                        <span className="text-gray-500 text-sm mr-1">LKR</span>
                                        <input
                                            type="number"
                                            name="buyingPrice"
                                            value={form.buyingPrice}
                                            onChange={handleFormChange}
                                            className="w-full outline-none text-sm"
                                            placeholder="0.00"
                                            min="0"
                                            step="0.01"
                                            disabled={isDisabled}
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block mb-1">Sale Price (LKR) <span className="text-red-500">*</span></label>
                                    <div className="flex items-center border border-gray-300 rounded px-2 py-2 bg-white focus-within:ring-2 focus-within:ring-blue-500">
                                        <span className="text-gray-500 text-sm mr-1">LKR</span>
                                        <input
                                            type="number"
                                            name="salePrice"
                                            value={form.salePrice}
                                            onChange={handleFormChange}
                                            className="w-full outline-none text-sm"
                                            placeholder="0.00"
                                            min="0"
                                            step="0.01"
                                            disabled={isDisabled}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="relative">
                                    <label className="block mb-1">Supplier</label>
                                    <input
                                        type="text"
                                        name="supplierSearch"
                                        className="border border-gray-300 px-2 py-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        value={form.supplierSearch}
                                        onChange={handleFormChange}
                                        placeholder="Search and select supplier..."
                                        disabled={isDisabled}
                                        onFocus={() => form.supplierSearch && setShowSupplierSuggestions(true)}
                                    />
                                    {showSupplierSuggestions && suppliers.length > 0 && (
                                        <ul className="absolute z-20 w-full bg-white border border-gray-300 rounded mt-1 max-h-40 overflow-y-auto shadow-lg">
                                            {suppliers.map((supplier) => (
                                                <li
                                                    key={supplier._id}
                                                    className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm border-b last:border-b-0"
                                                    onClick={() => handleSupplierSelect(supplier)}
                                                >
                                                    <div className="font-medium">{supplier.companyName}</div>
                                                    {supplier.name && (
                                                        <div className="text-xs text-gray-600">{supplier.name}</div>
                                                    )}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                    {form.supplierSearch && !loading && suppliers.length === 0 && showSupplierSuggestions && (
                                        <div className="absolute z-20 w-full bg-white border border-gray-300 rounded mt-1 p-3 text-sm text-gray-500 shadow-lg">
                                            No suppliers found
                                        </div>
                                    )}
                                </div>

                                <div className="relative">
                                    <label className="block mb-1">
                                        Brand
                                        <span className="text-xs text-gray-500 ml-1">({allBrands.length} available)</span>
                                    </label>
                                    <input
                                        type="text"
                                        name="brandSearch"
                                        className="border border-gray-300 px-2 py-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        value={form.brandSearch}
                                        onChange={handleFormChange}
                                        placeholder="Search and select brand..."
                                        disabled={isDisabled}
                                        onFocus={handleBrandInputFocus}
                                    />
                                    {showBrandSuggestions && brands.length > 0 && (
                                        <ul className="absolute z-20 w-full bg-white border border-gray-300 rounded mt-1 max-h-48 overflow-y-auto shadow-lg">
                                            {brands.map((brand) => (
                                                <li
                                                    key={brand._id}
                                                    className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm border-b last:border-b-0"
                                                    onClick={() => handleBrandSelect(brand)}
                                                >
                                                    <div className="font-medium text-blue-600">{brand.brandName}</div>
                                                    {brand.genericName && (
                                                        <div className="text-xs text-gray-600">
                                                            Generic: {brand.genericName}
                                                        </div>
                                                    )}
                                                    {brand.manufacturer && (
                                                        <div className="text-xs text-gray-500">
                                                            Manufacturer: {brand.manufacturer}
                                                        </div>
                                                    )}
                                                    {brand.category && (
                                                        <div className="text-xs text-green-600">
                                                            Category: {brand.category}
                                                        </div>
                                                    )}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                    {form.brandSearch && brands.length === 0 && showBrandSuggestions && !loading && (
                                        <div className="absolute z-20 w-full bg-white border border-gray-300 rounded mt-1 p-3 text-sm text-gray-500 shadow-lg">
                                            <div>No brands found matching "{form.brandSearch}"</div>
                                            <div className="text-xs text-blue-500 mt-1">
                                                Try searching by brand name, generic name, or manufacturer
                                            </div>
                                        </div>
                                    )}
                                    {!form.brandSearch && showBrandSuggestions && brands.length > 0 && (
                                        <div className="absolute z-20 w-full bg-white border border-gray-300 rounded mt-1 p-2 text-xs text-gray-500 shadow-lg">
                                            Showing {brands.length} of {allBrands.length} available brands
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <label className="block mb-1">Status</label>
                                    <div className="flex items-center mt-2">
                                        <input
                                            type="checkbox"
                                            name="isActive"
                                            checked={form.isActive}
                                            onChange={handleFormChange}
                                            className="h-4 w-4 mr-2"
                                            disabled={isDisabled}
                                        />
                                        <span className="text-sm">Active</span>
                                    </div>
                                </div>
                            </div>
                        </form>

                        {form.brandId && (
                            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
                                <h4 className="font-semibold text-blue-800 mb-2">Selected Brand</h4>
                                {(() => {
                                    const selectedBrand = allBrands.find(b => b._id === form.brandId);
                                    return selectedBrand ? (
                                        <div className="text-sm">
                                            <div><strong>Brand:</strong> {selectedBrand.brandName}</div>
                                            {selectedBrand.genericName && <div><strong>Generic:</strong> {selectedBrand.genericName}</div>}
                                            {selectedBrand.manufacturer && <div><strong>Manufacturer:</strong> {selectedBrand.manufacturer}</div>}
                                            {selectedBrand.category && <div><strong>Category:</strong> {selectedBrand.category}</div>}
                                        </div>
                                    ) : null;
                                })()}
                            </div>
                        )}

                        {form.buyingPrice && form.salePrice && parseFloat(form.salePrice) > parseFloat(form.buyingPrice) && (
                            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
                                <h4 className="font-semibold text-green-800 mb-2">Profit Calculation</h4>
                                <div className="text-sm">
                                    <div><strong>Profit per unit:</strong> LKR {(parseFloat(form.salePrice) - parseFloat(form.buyingPrice)).toFixed(2)}</div>
                                    <div><strong>Profit margin:</strong> {(((parseFloat(form.salePrice) - parseFloat(form.buyingPrice)) / parseFloat(form.buyingPrice)) * 100).toFixed(2)}%</div>
                                </div>
                            </div>
                        )}

                        {isSubmitting && (
                            <div className="mt-4 p-3 bg-blue-100 text-blue-800 rounded border border-blue-200">
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                                    Creating drug...
                                </div>
                            </div>
                        )}
                    </>
                )}

                <div className="flex justify-end gap-4 mt-6">
                    <button
                        type="button"
                        onClick={onClose}
                        className="border border-gray-300 px-4 py-2 rounded hover:bg-gray-100 disabled:opacity-50"
                        disabled={isDisabled}
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleCreate}
                        className="bg-teal-600 text-white px-4 py-2 rounded hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        disabled={isDisabled}
                    >
                        {isSubmitting && (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        )}
                        {isSubmitting ? 'Creating...' : 'Create Drug'}
                    </button>
                </div>

                <button
                    type="button"
                    className="absolute top-2 right-4 text-2xl text-gray-500 hover:text-gray-700 disabled:opacity-50"
                    onClick={onClose}
                    disabled={isDisabled}
                >
                    ×
                </button>
            </div>
        </div>
    );
}