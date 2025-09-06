import { useState, useEffect } from "react";
import PrescriptionPreview from "./PrescriptionPreview";
import { getAllDrugBrands, type DrugBrandData } from "../../service/brand/DrugBrandService";
import type { PrescriptionResponse } from "../../service/prescription/PrescriptionService";
import {
    createDrugIssue,
    type CreateDrugIssueRequest,
    type DrugIssueData,
} from '../../service/drugissue/DrugIssueService.ts';
import {type DrugData, getAllDrugs} from "../../service/drug/DrugService.ts";
import ToastService from "../../service/toast/ToastService.ts";
// Assume new service for fetching drugs by brand

interface DrugEntry {
    drugBrandId: string;
    drugId: string;
    brandName: string;
    drugName: string;
    strength: string;
    dosage: string;
    duration: string;
    issuedQty: string;
    frequency: string;
    stockQuantity?: number;
}

interface Props {
    open: boolean;
    onClose: () => void;
    onIssue: (details: DrugIssueData[]) => void;
    prescriptionId?: string;
    patientId: string;
    prescriptionData?: PrescriptionResponse;
    showPrescriptionPreview?: boolean;
}

export default function DrugsIssueCreateModal({
                                                  open,
                                                  onClose,
                                                  prescriptionId,
                                                  prescriptionData,
                                                  patientId,
                                                  showPrescriptionPreview = true
                                              }: Props) {
    const defaultEntry: DrugEntry = {
        drugBrandId: '',
        drugId: '',
        brandName: '',
        drugName: '',
        strength: '',
        dosage: '',
        duration: '',
        issuedQty: '',
        frequency: '',
    };

    const [entries, setEntries] = useState<DrugEntry[]>([defaultEntry]);
    const [prescriptionError, setPrescriptionError] = useState<string | null>(null);
    const [drugBrands, setDrugBrands] = useState<DrugBrandData[]>([]);
    const [brandToDrugs, setBrandToDrugs] = useState<Record<string, DrugData[]>>({});
    const [loadingDrugBrands, setLoadingDrugBrands] = useState(false);
    const [drugBrandsError, setDrugBrandsError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (open) {
            setEntries([defaultEntry]);
            setPrescriptionError(null);
            setDrugBrandsError(null);
            setBrandToDrugs({});
            fetchDrugBrands();
        }
    }, [open]);

    const fetchDrugBrands = async () => {
        try {
            setLoadingDrugBrands(true);
            setDrugBrandsError(null);

            const response = await getAllDrugBrands({
                isActive: true,
                limit: 100,
                sortBy: 'brandName',
                sortOrder: 'asc'
            });

            if (response.success && response.data) {
                setDrugBrands(response.data);
            } else {
                setDrugBrandsError("Failed to load drug brands");
            }
        } catch (error: any) {
            ToastService.error("Error fetching drug brands:", error);
            console.error("Error fetching drug brands:", error);
            setDrugBrandsError("Failed to load drug brands");
        } finally {
            setLoadingDrugBrands(false);
        }
    };

    const fetchDrugsForBrand = async (brandId: string) => {
        if (brandToDrugs[brandId]) return;

        try {
            const response = await getAllDrugs({brandId}); // Assume this fetches drugs with stockQuantity included
            if (response.success && response.data) {
                setBrandToDrugs(prev => ({ ...prev, [brandId]: response.data }));
            }
        } catch (error) {
            ToastService.error(`Error fetching drugs for brand ${brandId}`)
            console.error(`Error fetching drugs for brand ${brandId}:`, error);
        }
    };

    const handleChange = async (index: number, field: keyof DrugEntry, value: string) => {
        const updated = [...entries];
        updated[index] = { ...updated[index], [field]: value };

        if (field === 'drugBrandId') {
            const selectedBrand = drugBrands.find(brand => brand._id === value);
            if (selectedBrand) {
                updated[index].brandName = selectedBrand.brandName;
                updated[index].drugId = '';
                updated[index].drugName = '';
                updated[index].strength = '';
                updated[index].stockQuantity = undefined;
            }
            await fetchDrugsForBrand(value);
        } else if (field === 'drugId') {
            const drugs = brandToDrugs[updated[index].drugBrandId] || [];
            const selectedDrug = drugs.find(drug => drug._id === value);
            if (selectedDrug) {
                updated[index].drugName = selectedDrug.drugName;
                updated[index].strength = selectedDrug.strength;
                updated[index].stockQuantity = selectedDrug.stockQuantity; // Assume stockQuantity is in DrugData
            }
        }

        setEntries(updated);
    };

    const addRow = () => {
        setEntries([...entries, defaultEntry]);
    };

    const handleDeleteRow = (index: number) => {
        if (entries.length === 1) return;
        setEntries(entries.filter((_, i) => i !== index));
    };

    const handleSubmit = async () => {
        try {
            setIsSubmitting(true);

            const drugs = entries
                .filter(entry => entry.drugId && parseInt(entry.issuedQty) > 0)
                .map(entry => ({
                    drugId: entry.drugId,
                    quantityIssued: parseInt(entry.issuedQty || "0", 10)
                }));

            if (drugs.length === 0) {
                ToastService.warning('Please add at least one valid drug with quantity');
                return;
            }

            const payload: CreateDrugIssueRequest = {
                drugs,
                patientId,
                prescriptionId
            };

            const response = await createDrugIssue(payload);

            if (response.success) {
                // Assuming onIssue expects the issued data
                ToastService.success("Drugs issued successfully");
                setEntries([defaultEntry]);
                setTimeout(()=>{
                    onClose();
                },3000)


            } else {
                ToastService.error(response.message || "Failed to issue drugs");
            }

        } catch (error: any) {
            console.error("Error issuing drugs:", error);
            ToastService.error(error.message || "Failed to issue drugs");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handlePrescriptionError = (error: string) => {
        setPrescriptionError(error);
    };

    if (!open) return null;

    const hasAnyContent = prescriptionId || prescriptionData;

    return (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-60 flex items-center justify-center px-4">
            <div className="bg-white rounded-lg shadow-lg w-full max-w-7xl h-[95vh] flex flex-col">
                {/* Header - Fixed */}
                <div className="flex justify-between items-center p-6 border-b border-gray-200 flex-shrink-0">
                    <div className="flex items-center gap-4">
                        <h2 className="text-xl font-bold text-gray-800">Issue Drugs</h2>
                        {prescriptionId && (
                            <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                                Prescription: {prescriptionId}
                            </span>
                        )}
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700 p-1 transition-colors"
                        disabled={isSubmitting}
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                    </button>
                </div>

                {/* Main Content - Scrollable */}
                <div className="flex-1 overflow-hidden p-6">
                    <div
                        className={`grid gap-6 h-full ${hasAnyContent && showPrescriptionPreview ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'}`}>
                        {/* Prescription Preview Section */}
                        {hasAnyContent && showPrescriptionPreview && (
                            <div className="bg-gray-50 rounded-lg p-4 overflow-y-auto">
                                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2 sticky top-0 bg-gray-50 pb-2">
                                    <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor"
                                         viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                                    </svg>
                                    Prescription Preview
                                </h3>

                                {prescriptionError && (
                                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                        <p className="text-red-800 text-sm">
                                            Prescription Error: {prescriptionError}
                                        </p>
                                    </div>
                                )}

                                <PrescriptionPreview
                                    patientId={patientId}
                                    prescriptionData={prescriptionData}
                                    onError={handlePrescriptionError}
                                />
                            </div>
                        )}

                        {/* Drug Entry Form Section - Scrollable */}
                        <div className="flex flex-col min-h-0">
                            {/* Header - Sticky */}
                            <div className="flex items-center justify-between mb-4 sticky top-0 bg-white z-10 pb-2">
                                <div className="flex items-center gap-2">
                                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor"
                                         viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"/>
                                    </svg>
                                    <h3 className="text-lg font-semibold text-gray-800">Drug Details</h3>
                                    {entries.length > 1 && (
                                        <span
                                            className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                                            {entries.length} entries
                                        </span>
                                    )}
                                </div>

                                {/* Add Drug Button - Always visible at top */}
                                <button
                                    onClick={addRow}
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                    disabled={loadingDrugBrands || isSubmitting}
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                                    </svg>
                                    Add Drug
                                </button>
                            </div>

                            {/* Scrollable Content Area */}
                            <div className="flex-1 overflow-y-auto pr-2">
                                {/* Drug Brands Loading/Error States */}
                                {loadingDrugBrands && (
                                    <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                        <div className="flex items-center gap-2">
                                            <div
                                                className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                                            <span className="text-blue-800 text-sm">Loading drug brands...</span>
                                        </div>
                                    </div>
                                )}

                                {drugBrandsError && (
                                    <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                                        <div className="flex items-center justify-between">
                                            <span className="text-red-800 text-sm">{drugBrandsError}</span>
                                            <button
                                                onClick={fetchDrugBrands}
                                                className="text-red-600 hover:text-red-800 text-sm underline"
                                                disabled={isSubmitting}
                                            >
                                                Retry
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {prescriptionId && (
                                    <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                        <div className="flex items-start">
                                            <svg className="w-5 h-5 text-blue-500 mr-2 mt-0.5" fill="none"
                                                 stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                                            </svg>
                                            <div>
                                                <p className="text-blue-800 font-medium text-sm">Prescription Linked</p>
                                                <p className="text-blue-700 text-sm mt-1">
                                                    These drugs will be linked to
                                                    prescription <strong>{prescriptionId}</strong>
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Drug Fields - Scrollable */}
                                <div className="space-y-4 pb-4">
                                    {entries.map((entry, index) => (
                                        <div key={index}
                                             className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm relative">
                                            <div className="flex justify-between items-center mb-4">
                                                <h4 className="font-medium text-gray-800">Drug Entry {index + 1}</h4>
                                                {entries.length > 1 && (
                                                    <button
                                                        onClick={() => handleDeleteRow(index)}
                                                        className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                        title="Remove drug entry"
                                                        disabled={isSubmitting}
                                                    >
                                                        <svg className="w-5 h-5" fill="none" stroke="currentColor"
                                                             viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round"
                                                                  strokeWidth={2}
                                                                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                                                        </svg>
                                                    </button>
                                                )}
                                            </div>

                                            {/* Drug Brand Selection */}
                                            <div className="mb-4">
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Select Drug Brand <span className="text-red-500">*</span>
                                                </label>
                                                <select
                                                    value={entry.drugBrandId}
                                                    onChange={(e) => handleChange(index, "drugBrandId", e.target.value)}
                                                    className="border border-gray-300 rounded-lg px-3 py-2 w-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                                                    disabled={loadingDrugBrands || isSubmitting}
                                                >
                                                    <option value="">Select a drug brand...</option>
                                                    {drugBrands.map((brand) => (
                                                        <option key={brand._id} value={brand._id}>
                                                            {brand.brandName} {brand.genericName && `(${brand.genericName})`}
                                                            {brand.strength && ` - ${brand.strength}`}
                                                            {brand.dosageForm && ` - ${brand.dosageForm}`}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            {/* Drug Selection (after brand) */}
                                            {entry.drugBrandId && (
                                                <div className="mb-4">
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        Select Drug <span className="text-red-500">*</span>
                                                    </label>
                                                    <select
                                                        value={entry.drugId}
                                                        onChange={(e) => handleChange(index, "drugId", e.target.value)}
                                                        className="border border-gray-300 rounded-lg px-3 py-2 w-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                                                        disabled={isSubmitting || !(brandToDrugs[entry.drugBrandId]?.length > 0)}
                                                    >
                                                        <option value="">Select a drug...</option>
                                                        {(brandToDrugs[entry.drugBrandId] || []).map((drug) => (
                                                            <option key={drug._id} value={drug._id}>
                                                                {drug.drugName} - {drug.strength} - {drug.type}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    {entry.drugBrandId && !(brandToDrugs[entry.drugBrandId]?.length > 0) && (
                                                        <p className="text-yellow-600 text-xs mt-1">No drugs found for this brand or loading...</p>
                                                    )}
                                                </div>
                                            )}

                                            {/* Simplified Inventory Status */}
                                            {entry.drugId && entry.stockQuantity !== undefined && (
                                                <div className={`mb-4 p-3 rounded-lg border ${
                                                    entry.stockQuantity > 0
                                                        ? 'bg-green-50 border-green-200'
                                                        : 'bg-red-50 border-red-200'
                                                }`}>
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <svg className={`w-4 h-4 ${
                                                                entry.stockQuantity > 0 ? 'text-green-600' : 'text-red-600'
                                                            }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                <path strokeLinecap="round" strokeLinejoin="round"
                                                                      strokeWidth={2}
                                                                      d={entry.stockQuantity > 0
                                                                          ? "M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                                                                          : "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                                                                      }
                                                                />
                                                            </svg>
                                                            <span className={`text-sm font-medium ${
                                                                entry.stockQuantity > 0 ? 'text-green-800' : 'text-red-800'
                                                            }`}>
                                                                Available Stock: {entry.stockQuantity} units
                                                            </span>
                                                        </div>
                                                        {entry.stockQuantity <= 10 && entry.stockQuantity > 0 && (
                                                            <span
                                                                className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                                                                Low Stock
                                                            </span>
                                                        )}
                                                    </div>

                                                    {entry.stockQuantity === 0 && (
                                                        <div className="mt-2 text-xs text-red-600">
                                                            ⚠️ No stock available. Please add stock before issuing.
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {/* Auto-filled Drug Information */}
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Brand
                                                        Name</label>
                                                    <input
                                                        type="text"
                                                        placeholder="Auto-filled from selection"
                                                        value={entry.brandName}
                                                        className="border border-gray-300 rounded-lg px-3 py-2 w-full text-sm bg-gray-50 cursor-not-allowed"
                                                        disabled
                                                        readOnly
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Drug
                                                        Name</label>
                                                    <input
                                                        type="text"
                                                        placeholder="Auto-filled from selection"
                                                        value={entry.drugName}
                                                        className="border border-gray-300 rounded-lg px-3 py-2 w-full text-sm bg-gray-50 cursor-not-allowed"
                                                        disabled
                                                        readOnly
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">Strength
                                                        (Ml/Mg)</label>
                                                    <input
                                                        type="text"
                                                        placeholder="Auto-filled from selection"
                                                        value={entry.strength}
                                                        className="border border-gray-300 rounded-lg px-3 py-2 w-full text-sm bg-gray-50 cursor-not-allowed"
                                                        disabled
                                                        readOnly
                                                    />
                                                </div>
                                            </div>

                                            {/* Manual Entry Fields */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                                        Issued QTY <span className="text-red-500">*</span>
                                                    </label>
                                                    <input
                                                        type="number"
                                                        placeholder="Enter quantity"
                                                        value={entry.issuedQty}
                                                        onChange={(e) => handleChange(index, "issuedQty", e.target.value)}
                                                        className={`border rounded-lg px-3 py-2 w-full text-sm focus:outline-none focus:ring-2 focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed ${
                                                            parseInt(entry.issuedQty) > (entry.stockQuantity || 0) && entry.issuedQty
                                                                ? 'border-red-300 focus:ring-red-500 bg-red-50'
                                                                : 'border-gray-300 focus:ring-blue-500'
                                                        }`}
                                                        min="0"
                                                        max={entry.stockQuantity || undefined}
                                                        disabled={isSubmitting}
                                                    />
                                                    {parseInt(entry.issuedQty) > (entry.stockQuantity || 0) && entry.issuedQty && (
                                                        <p className="text-red-600 text-xs mt-1">
                                                            Exceeds available stock ({entry.stockQuantity})
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Selected Drug Brand Info */}
                                            {entry.drugBrandId && (
                                                <div
                                                    className="mt-3 p-2 bg-green-50 border border-green-200 rounded text-sm">
                                                    {(() => {
                                                        const selectedBrand = drugBrands.find(brand => brand._id === entry.drugBrandId);
                                                        if (selectedBrand) {
                                                            return (
                                                                <div className="flex items-center gap-2 text-green-800">
                                                                    <svg className="w-4 h-4" fill="none"
                                                                         stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round"
                                                                              strokeLinejoin="round" strokeWidth={2}
                                                                              d="M5 13l4 4L19 7"/>
                                                                    </svg>
                                                                    <span>
                                                                        <strong>{selectedBrand.brandName}</strong>
                                                                        {selectedBrand.manufacturer && ` by ${selectedBrand.manufacturer}`}
                                                                        {selectedBrand.dosageForm && ` • ${selectedBrand.dosageForm}`}
                                                                        {selectedBrand.category && ` • ${selectedBrand.category}`}
                                                                    </span>
                                                                </div>
                                                            );
                                                        }
                                                        return null;
                                                    })()}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                {/* Floating Add Drug Button at bottom of scroll area */}
                                <div className="sticky bottom-0 bg-white pt-4 border-t border-gray-100">
                                    <button
                                        onClick={addRow}
                                        className="w-full text-blue-600 hover:text-blue-800 hover:bg-blue-50 justify-center text-sm py-3 border-2 border-dashed border-blue-300 rounded-lg transition-colors flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
                                        disabled={loadingDrugBrands || isSubmitting}
                                    >
                                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor"
                                             viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                  d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                                        </svg>
                                        Add another drug
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer - Fixed */}
                <div
                    className="flex justify-between items-center p-6 pt-4 border-t border-gray-200 flex-shrink-0 bg-white">
                    <div className="text-sm text-gray-600">
                        {prescriptionId && (
                            <span className="flex items-center gap-2">
                                <svg className="w-4 h-4 text-green-500" fill="none" stroke="currentColor"
                                     viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                                </svg>
                                Linked to prescription {prescriptionId}
                            </span>
                        )}
                        {entries.length > 1 && (
                            <span className="ml-4">
                                {entries.length} drug entr{entries.length > 1 ? 'ies' : 'y'}
                            </span>
                        )}
                        {drugBrands.length > 0 && (
                            <span className="ml-4 text-gray-500">
                                {drugBrands.length} drug brands available
                            </span>
                        )}
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={onClose}
                            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={isSubmitting}
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSubmit}
                            className="px-6 py-2 bg-teal-500 hover:bg-teal-600 text-white rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={loadingDrugBrands || isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <div
                                        className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    Processing...
                                </>
                            ) : (
                                <>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M5 13l4 4L19 7"/>
                                    </svg>
                                    Issue Drugs
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}