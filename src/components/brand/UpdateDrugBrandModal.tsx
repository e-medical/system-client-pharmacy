import { useState, useEffect } from "react";
import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import { getDosageForms, updateDrugBrand } from "../../service/brand/DrugBrandService.ts";
import type { DrugBrandData, UpdateDrugBrandRequest } from "../../service/brand/DrugBrandService.ts";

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

interface Props {
    onClose: () => void;
    onUpdate: (data: DrugBrandData) => void;
    drugBrandData: DrugBrandData;
}

export default function UpdateDrugBrandModal({
                                                 onClose,
                                                 onUpdate,
                                                 drugBrandData,
                                             }: Props) {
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
    const [initialLoading, setInitialLoading] = useState<boolean>(true);

    useEffect(() => {
        const fetchDosageForms = async () => {
            try {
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
                setInitialLoading(false);
            }
        };

        fetchDosageForms();

        // Populate form with existing drug brand data
        if (drugBrandData) {
            setForm({
                brandName: drugBrandData.brandName || "",
                genericName: drugBrandData.genericName || "",
                manufacturer: drugBrandData.manufacturer || "",
                description: drugBrandData.description || "",
                dosageForm: drugBrandData.dosageForm || "",
                strength: drugBrandData.strength || "",
                category: drugBrandData.category || "",
                prescriptionRequired: drugBrandData.prescriptionRequired ?? true,
                isActive: drugBrandData.isActive ?? true,
            });

            // Set active ingredients, ensure at least one empty field
            const ingredients = drugBrandData.activeIngredients || [];
            setActiveIngredients(ingredients.length > 0 ? ingredients : [""]);
        }
    }, [drugBrandData]);

    const handleFormChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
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

    const deleteIngredientField = (index: number) => {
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

    const hasChanges = (): boolean => {
        const filteredIngredients = activeIngredients.filter((ing) => ing.trim() !== "");
        const originalIngredients = drugBrandData.activeIngredients || [];

        return (
            form.brandName !== (drugBrandData.brandName || "") ||
            form.genericName !== (drugBrandData.genericName || "") ||
            form.manufacturer !== (drugBrandData.manufacturer || "") ||
            form.description !== (drugBrandData.description || "") ||
            form.dosageForm !== (drugBrandData.dosageForm || "") ||
            form.strength !== (drugBrandData.strength || "") ||
            form.category !== (drugBrandData.category || "") ||
            form.prescriptionRequired !== drugBrandData.prescriptionRequired ||
            form.isActive !== drugBrandData.isActive ||
            JSON.stringify(filteredIngredients.sort()) !== JSON.stringify(originalIngredients.sort())
        );
    };

    const handleUpdate = async () => {
        if (!validateForm()) return;

        try {
            setLoading(true);
            setError(null);

            // Filter out empty ingredients
            const filteredIngredients = activeIngredients.filter((ing) => ing.trim() !== "");

            // Prepare the update data according to UpdateDrugBrandRequest interface
            const updateData: UpdateDrugBrandRequest = {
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

            // Call the service to update drug brand
            const response = await updateDrugBrand(drugBrandData._id, updateData);

            if (response.success) {
                // Call the parent's onUpdate function with the updated data
                onUpdate(response.data);
                onClose();
            } else {
                setError(response.message || "Failed to update drug brand");
            }
        } catch (err: any) {
            console.error("Error updating drug brand:", err);
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to update drug brand"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex justify-center items-center">
            <div className="bg-white w-[850px] max-h-[95vh] rounded shadow relative flex flex-col">
                <div className="sticky top-0 z-10 bg-white px-6 pt-6 pb-4 shadow-sm border-b">
                    <h2 className="text-xl font-semibold">Update Drug Brand</h2>
                    <button
                        className="absolute top-2 right-4 text-2xl text-gray-500 hover:text-gray-700 disabled:opacity-50"
                        onClick={onClose}
                        disabled={loading}
                    >
                        ×
                    </button>
                </div>

                <div className="overflow-y-auto px-6 py-4 flex-1">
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
                                {[
                                    { key: "brandName", label: "Brand Name", type: "text", required: true },
                                    { key: "genericName", label: "Generic Name", type: "text" },
                                    { key: "manufacturer", label: "Manufacturer", type: "text" },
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
                                                className="border px-2 py-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                disabled={loading}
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
                                                disabled={loading}
                                            />
                                        ) : (
                                            <input
                                                type="text"
                                                name={key}
                                                value={form[key as keyof FormState] as string}
                                                onChange={handleFormChange}
                                                className={`border px-2 py-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                                    required && !form[key as keyof FormState] ? 'border-red-300' : ''
                                                }`}
                                                required={required}
                                                disabled={loading}
                                            />
                                        )}
                                    </div>
                                ))}
                            </div>

                            <div className="mt-6 space-y-4">
                                <label className="block text-sm mb-1 font-semibold">Active Ingredients</label>
                                {activeIngredients.map((ingredient, index) => (
                                    <div key={index} className="flex items-center gap-2">
                                        <input
                                            type="text"
                                            value={ingredient}
                                            onChange={(e) => handleIngredientChange(index, e.target.value)}
                                            className="border px-2 py-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            placeholder="Enter active ingredient"
                                            disabled={loading}
                                        />
                                        <button
                                            type="button"
                                            className="text-red-500 hover:text-red-700 disabled:opacity-50"
                                            onClick={() => deleteIngredientField(index)}
                                            disabled={loading || activeIngredients.length === 1}
                                            title="Remove ingredient"
                                        >
                                            <DeleteOutlineIcon />
                                        </button>
                                    </div>
                                ))}
                                <button
                                    className="text-sm flex text-blue-600 hover:text-blue-800 items-center gap-1 disabled:opacity-50"
                                    onClick={addIngredientField}
                                    disabled={loading}
                                    type="button"
                                >
                                    <AddCircleOutlineIcon fontSize="small" className="mr-1" /> Add Ingredient
                                </button>
                            </div>

                            <div className="mt-6">
                                <label className="block text-sm mb-1 font-semibold">Description</label>
                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleFormChange}
                                    className="border px-2 py-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    rows={4}
                                    placeholder="Enter drug brand description..."
                                    disabled={loading}
                                />
                            </div>
                        </>
                    )}
                </div>

                <div className="sticky bottom-0 bg-white px-6 py-4 flex justify-end gap-4 border-t">
                    <button
                        onClick={onClose}
                        className="border border-gray-300 px-4 py-2 rounded hover:bg-gray-100 disabled:opacity-50"
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleUpdate}
                        className="bg-secondary text-white px-4 py-2 rounded hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                        disabled={loading || initialLoading || !hasChanges()}
                        title={!hasChanges() ? "No changes to save" : ""}
                    >
                        {loading && (
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        )}
                        {loading ? 'Updating...' : 'Update'}
                    </button>
                </div>
            </div>
        </div>
    );
}