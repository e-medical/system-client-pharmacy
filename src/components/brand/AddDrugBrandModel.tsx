import { useState, useEffect } from "react";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import DeleteIcon from "@mui/icons-material/Delete";
import { getDosageForms, createDrugBrand } from "../../service/brand/DrugBrandService.ts";
import type { CreateDrugBrandRequest } from "../../service/brand/DrugBrandService.ts";

interface Props {
    onClose: () => void;
    onCreate: (data: any) => void;
}

interface FormState {
    brandName: string;
    genericName: string;
    manufacturer: string;
    description: string;
    dosageForm: string;
    strength: string;
    category: string;
    prescriptionRequired: boolean;
    isActive: boolean;
}

export default function AddDrugBrandModal({ onClose, onCreate }: Props) {
    const [form, setForm] = useState<FormState>({
        brandName: "",
        genericName: "",
        manufacturer: "",
        description: "",
        dosageForm: "",
        strength: "",
        category: "",
        prescriptionRequired: true,
        isActive: true,
    });

    const [activeIngredients, setActiveIngredients] = useState<string[]>([""]);
    const [dosageForms, setDosageForms] = useState<string[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

    useEffect(() => {
        const fetchDosageForms = async () => {
            try {
                setLoading(true);
                const response = await getDosageForms();
                if (response.success) {
                    setDosageForms(response.data);
                } else {
                    setError("Failed to fetch dosage forms");
                }
            } catch (err: any) {
                console.error("Error fetching dosage forms:", err);
                setError(err.response?.data?.message || err.message || "Failed to fetch dosage forms");
            } finally {
                setLoading(false);
            }
        };
        fetchDosageForms();
    }, []);

    const handleFormChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value, type } = e.target;
        setForm({
            ...form,
            [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
        });
        // Clear error when user starts typing
        if (error) setError(null);
    };

    const handleIngredientChange = (index: number, value: string) => {
        const updated = [...activeIngredients];
        updated[index] = value;
        setActiveIngredients(updated);
        // Clear error when user starts typing
        if (error) setError(null);
    };

    const addIngredientField = () => {
        setActiveIngredients([...activeIngredients, ""]);
    };

    const removeIngredientField = (index: number) => {
        if (activeIngredients.length > 1) {
            setActiveIngredients(activeIngredients.filter((_, i) => i !== index));
        }
    };

    const validateForm = (): boolean => {
        if (!form.brandName.trim()) {
            setError("Brand name is required");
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

            // Filter out empty ingredients
            const filteredIngredients = activeIngredients.filter((ing) => ing.trim() !== "");

            // Prepare the data according to CreateDrugBrandRequest interface
            const drugBrandData: CreateDrugBrandRequest = {
                brandName: form.brandName.trim(),
                genericName: form.genericName.trim() || undefined,
                manufacturer: form.manufacturer.trim() || undefined,
                description: form.description.trim() || undefined,
                dosageForm: form.dosageForm || undefined,
                strength: form.strength.trim() || undefined,
                activeIngredients: filteredIngredients.length > 0 ? filteredIngredients : undefined,
                category: form.category.trim() || undefined,
                prescriptionRequired: form.prescriptionRequired,
                isActive: form.isActive,
            };

            // Call the service to create drug brand
            const response = await createDrugBrand(drugBrandData);

            if (response.success) {
                // Call the parent's onCreate function with the created data
                onCreate(response.data);
                onClose();
            } else {
                setError(response.message || "Failed to create drug brand");
            }
        } catch (err: any) {
            console.error("Error creating drug brand:", err);
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to create drug brand"
            );
        } finally {
            setLoading(false);
            setIsSubmitting(false);
        }
    };

    // Form submission handler - this is the ONLY place handleCreate should be called
    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleCreate();
    };

    const isDisabled = loading || isSubmitting;

    return (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex justify-center items-center">
            <div className="bg-white w-[850px] max-h-[95vh] overflow-y-auto p-6 rounded shadow relative">
                <h2 className="text-xl font-semibold mb-7">Add Drug Brand</h2>

                {error && (
                    <div className="mb-4 p-3 bg-red-100 text-red-800 rounded border border-red-200">
                        {error}
                    </div>
                )}

                <hr className="w-full border border-gray-200 mb-6" />

                {/* Form with single submission handler */}
                <form onSubmit={handleFormSubmit}>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                        {[
                            { key: "brandName", label: "Brand Name", type: "text", required: true },
                            { key: "genericName", label: "Generic Name", type: "text" },
                            { key: "manufacturer", label: "Manufacturer", type: "text" },
                            { key: "description", label: "Description", type: "text" },
                            { key: "dosageForm", label: "Dosage Form", type: "select" },
                            { key: "strength", label: "Strength", type: "text" },
                            { key: "category", label: "Category", type: "text" },
                            {
                                key: "prescriptionRequired",
                                label: "Prescription Required",
                                type: "checkbox",
                            },
                            { key: "isActive", label: "Active", type: "checkbox" },
                        ].map(({ key, label, type, required }) => (
                            <div key={key}>
                                <label className="block mb-1 capitalize">
                                    {label} {required && <span className="text-red-500">*</span>}
                                </label>
                                {type === "select" ? (
                                    <select
                                        name={key}
                                        value={form[key as keyof FormState] as string}
                                        onChange={handleFormChange}
                                        className="border px-2 py-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-teal-500"
                                        disabled={isDisabled}
                                    >
                                        <option value="">Select Dosage Form</option>
                                        {dosageForms.map((formItem) => (
                                            <option key={formItem} value={formItem}>
                                                {formItem.charAt(0).toUpperCase() + formItem.slice(1)}
                                            </option>
                                        ))}
                                    </select>
                                ) : type === "checkbox" ? (
                                    <input
                                        type="checkbox"
                                        name={key}
                                        checked={form[key as keyof FormState] as boolean}
                                        onChange={handleFormChange}
                                        className="h-5 w-5"
                                        disabled={isDisabled}
                                    />
                                ) : (
                                    <input
                                        type="text"
                                        name={key}
                                        value={form[key as keyof FormState] as string}
                                        onChange={handleFormChange}
                                        className={`border px-2 py-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                                            required && !form[key as keyof FormState] ? 'border-red-300' : ''
                                        }`}
                                        required={required}
                                        disabled={isDisabled}
                                    />
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 space-y-4">
                        <h3 className="text-sm font-semibold">Active Ingredients</h3>
                        {activeIngredients.map((ingredient, index) => (
                            <div key={index} className="flex items-center gap-2">
                                <input
                                    type="text"
                                    value={ingredient}
                                    onChange={(e) => handleIngredientChange(index, e.target.value)}
                                    className="border px-2 py-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-teal-500"
                                    placeholder="Enter active ingredient"
                                    disabled={isDisabled}
                                />
                                <button
                                    type="button"
                                    onClick={() => removeIngredientField(index)}
                                    className="text-red-500 hover:text-red-700 disabled:opacity-50"
                                    disabled={isDisabled || activeIngredients.length === 1}
                                >
                                    <DeleteIcon fontSize="small" />
                                </button>
                            </div>
                        ))}
                        <button
                            type="button"
                            className="flex items-center text-sm text-teal-600 hover:text-teal-800 disabled:opacity-50"
                            onClick={addIngredientField}
                            disabled={isDisabled}
                        >
                            <AddCircleOutlineIcon fontSize="small" className="mr-1" /> Add Ingredient
                        </button>
                    </div>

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
                            type="submit"
                            className="bg-teal-600 text-white px-4 py-2 rounded hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                            disabled={isDisabled}
                        >
                            {isSubmitting && (
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            )}
                            {isSubmitting ? 'Creating...' : 'Create'}
                        </button>
                    </div>
                </form>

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