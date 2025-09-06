import React from "react";

interface DrugBrandDetailsViewModalProps {
    onClose: () => void;
    data: any;
}

const DrugBrandDetailsViewModal: React.FC<DrugBrandDetailsViewModalProps> = ({
                                                                                 onClose,
                                                                                 data,
                                                                             }) => {
    return (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex justify-center items-center">
            <div className="bg-white w-[850px] max-h-[95vh] overflow-y-auto p-6 rounded shadow relative">
                <h2 className="text-xl font-semibold mb-10">Drug Brand Details</h2>

                <div className="grid grid-cols-3 gap-5 text-sm">
                    {[
                        { label: "Brand Name", value: data.brandName },
                        { label: "Generic Name", value: data.genericName || "-" },
                        { label: "Manufacturer", value: data.manufacturer || "-" },
                        { label: "Dosage Form", value: data.dosageForm || "-" },
                        { label: "Strength", value: data.strength || "-" },
                        { label: "Category", value: data.category || "-" },
                        {
                            label: "Prescription Required",
                            value: data.prescriptionRequired ? "Required" : "OTC",
                        },
                        { label: "Status", value: data.isActive ? "Active" : "Inactive" },
                    ].map(({ label, value }) => (
                        <div key={label}>
                            <label className="block mb-1">{label}</label>
                            <input
                                type="text"
                                value={value}
                                readOnly
                                className="border px-2 py-2 rounded w-full bg-gray-100"
                            />
                        </div>
                    ))}
                </div>

                <div className="mt-6">
                    <label className="block mb-1">Active Ingredients</label>
                    {data.activeIngredients?.length > 0 ? (
                        <ul className="list-disc pl-5">
                            {data.activeIngredients.map((ingredient: string, index: number) => (
                                <li key={index} className="text-sm">
                                    {ingredient}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <input
                            type="text"
                            value="-"
                            readOnly
                            className="border px-2 py-2 rounded w-full bg-gray-100"
                        />
                    )}
                </div>

                <div className="mt-6">
                    <label className="block mb-1">Description</label>
                    <textarea
                        value={data.description || "-"}
                        readOnly
                        className="border px-2 py-2 rounded w-full bg-gray-100"
                        rows={4}
                    />
                </div>

                <div className="flex justify-end gap-4 mt-6">
                    <button
                        onClick={onClose}
                        className="border px-4 py-2 rounded hover:bg-gray-100"
                    >
                        Close
                    </button>
                </div>

                <button
                    className="absolute top-2 right-4 text-2xl text-gray-500"
                    onClick={onClose}
                >
                    ×
                </button>
            </div>
        </div>
    );
};

export default DrugBrandDetailsViewModal;