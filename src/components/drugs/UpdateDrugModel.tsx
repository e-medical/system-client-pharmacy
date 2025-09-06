import { useState, useEffect } from "react";
import { getAllSuppliers } from "../../service/supplier/SupplierService.ts";
import { getAllDrugBrands } from "../../service/brand/DrugBrandService.ts";
import type { UpdateDrugRequest } from "../../service/drug/DrugService.ts";
import type { SupplierData } from "../../service/supplier/SupplierService.ts";
import type { DrugBrandData } from "../../service/brand/DrugBrandService.ts";
import type { DrugData } from "../../service/drug/DrugService.ts";

interface Props {
    onClose: () => void;
    onUpdate: (data: UpdateDrugRequest) => void; // Fixed: expects UpdateDrugRequest, not DrugData
    drugData: DrugData; // The drug to edit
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
    "Syrup",
    "Injection",
    "Cream",
    "Gel",
    "Drops",
    "Suspension",
    "Ointment",
    "Suppository",
    "Inhaler",
    "Lotion",
    "Powder",
    "Solution",
    "Vial"
];

export default function UpdateDrugModal({ onClose, onUpdate, drugData }: Props) {
    const [form, setForm] = useState<FormState>({
        drugName: drugData.drugName || "",
        type: drugData.type || "",
        strength: drugData.strength || "",
        buyingPrice: drugData.buyingPrice?.toString() || "",
        salePrice: drugData.salePrice?.toString() || "",
        supplierId: (drugData.supplierId as any)?._id || "",
        brandId: (drugData.brandId as any)?._id || "",
        supplierSearch: (drugData.supplierId as any)?.companyName || (drugData.supplierId as any)?.name || "",
        brandSearch: (drugData.brandId as any)?.brandName || "",
        isActive: drugData.isActive ?? true,
    });

    const [suppliers, setSuppliers] = useState<SupplierData[]>([]);
    const [brands, setBrands] = useState<DrugBrandData[]>([]);
    const [allBrands, setAllBrands] = useState<DrugBrandData[]>([]);
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);
    const [showSupplierSuggestions, setShowSupplierSuggestions] = useState(false);
    const [showBrandSuggestions, setShowBrandSuggestions] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const debouncedSupplierSearch = useDebounce(form.supplierSearch, 300);
    const debouncedBrandSearch = useDebounce(form.brandSearch, 300);

    useEffect(() => {
        const fetchInitialBrands = async () => {
            try {
                setInitialLoading(true);
                const brandsResponse = await getAllDrugBrands({
                    page: 1,
                    limit: 100,
                    isActive: true,
                });

                if (brandsResponse.success) {
                    setAllBrands(brandsResponse.data || []);
                }
            } catch (err: any) {
                setError("Failed to load brands");
            } finally {
                setInitialLoading(false);
            }
        };

        fetchInitialBrands();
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
        setForm({
            ...form,
            brandId: brand._id,
            brandSearch: brand.brandName,
        });
        setShowBrandSuggestions(false);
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

    const handleUpdate = async () => {
        try {
            setLoading(true);
            setError(null);

            // Create update data with only the fields that may have changed
            const updateData: UpdateDrugRequest = {};

            // Only include fields that have changed or are not empty
            if (form.drugName.trim() !== drugData.drugName) {
                updateData.drugName = form.drugName.trim();
            }
            if (form.type !== drugData.type) {
                updateData.type = form.type;
            }
            if (form.strength.trim() !== drugData.strength) {
                updateData.strength = form.strength.trim();
            }
            if (parseFloat(form.buyingPrice) !== drugData.buyingPrice) {
                updateData.buyingPrice = parseFloat(form.buyingPrice) || 0;
            }
            if (parseFloat(form.salePrice) !== drugData.salePrice) {
                updateData.salePrice = parseFloat(form.salePrice) || 0;
            }
            if (form.supplierId !== (drugData.supplierId as any)?._id) {
                updateData.supplierId = form.supplierId;
            }
            if (form.brandId !== (drugData.brandId as any)?._id) {
                updateData.brandId = form.brandId;
            }
            if (form.isActive !== drugData.isActive) {
                updateData.isActive = form.isActive;
            }

            onUpdate(updateData); // Pass UpdateDrugRequest, not the full drug data
            onClose();
        } catch (err: any) {
            setError("Failed to update drug");
        } finally {
            setLoading(false);
        }
    };

    const handleClickOutside = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.target === e.currentTarget) {
            setShowSupplierSuggestions(false);
            setShowBrandSuggestions(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex justify-center items-center" onClick={handleClickOutside}>
            <div className="bg-white w-[850px] max-h-[95vh] overflow-y-auto p-6 rounded shadow relative">
                <h2 className="text-xl font-semibold mb-7">Update Drug</h2>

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
                        <span className="ml-2 text-gray-600">Loading brands...</span>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-3 gap-4 text-sm">
                            <div>
                                <label className="block mb-1">Drug Name</label>
                                <input
                                    type="text"
                                    name="drugName"
                                    className="border border-gray-300 px-2 py-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    value={form.drugName}
                                    onChange={handleFormChange}
                                    disabled={loading}
                                    placeholder="Enter drug name"
                                />
                            </div>

                            <div>
                                <label className="block mb-1">Drug Type</label>
                                <select
                                    name="type"
                                    value={form.type}
                                    onChange={handleFormChange}
                                    className="border border-gray-300 p-2 w-full rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    disabled={loading}
                                >
                                    <option value="">Select a drug type</option>
                                    {STATIC_DRUG_TYPES.map((t: string) => (
                                        <option key={t} value={t}>
                                            {t}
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
                                    disabled={loading}
                                    placeholder="e.g. 500mg, 10ml, 250mcg"
                                />
                            </div>

                            <div>
                                <label className="block mb-1">Buying Price (LKR)</label>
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
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block mb-1">Sale Price (LKR)</label>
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
                                        disabled={loading}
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
                                    disabled={loading}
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
                                    disabled={loading}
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
                                        disabled={loading}
                                    />
                                    <span className="text-sm">Active</span>
                                </div>
                            </div>
                        </div>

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

                        {loading && (
                            <div className="mt-4 p-3 bg-blue-100 text-blue-800 rounded border border-blue-200">
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                                    Updating drug...
                                </div>
                            </div>
                        )}
                    </>
                )}

                <div className="flex justify-end gap-4 mt-6">
                    <button
                        onClick={onClose}
                        className="border border-gray-300 px-4 py-2 rounded hover:bg-gray-100 disabled:opacity-50"
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleUpdate}
                        className="bg-teal-600 text-white px-4 py-2 rounded hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        disabled={loading || initialLoading}
                    >
                        {loading && (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        )}
                        {loading ? 'Updating...' : 'Update Drug'}
                    </button>
                </div>

                <button
                    className="absolute top-2 right-4 text-2xl text-gray-500 hover:text-gray-700 disabled:opacity-50"
                    onClick={onClose}
                    disabled={loading}
                >
                    ×
                </button>
            </div>
        </div>
    );
}