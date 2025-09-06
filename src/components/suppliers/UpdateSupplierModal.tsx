import { useState } from "react";

interface Props {
    onClose: () => void;
    onUpdate: (data: any) => void;
    supplierData: any;
}

export default function UpdateSupplierModal({ onClose, onUpdate, supplierData }: Props) {
    const [form, setForm] = useState({
        name: supplierData.name || "",
        companyName: supplierData.companyName || "",
        email: supplierData.email || "",
        phone: supplierData.phone || "",
        address: supplierData.address || "",

    });

    const handleFormChange = (e: any) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleUpdate = () => {
        onUpdate(form);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex justify-center items-center">
            <div className="bg-white w-[850px] max-h-[95vh] overflow-y-auto p-6 rounded shadow relative">
                <h2 className="text-xl font-semibold mb-7">Update Supplier</h2>
                <hr className="w-full border border-gray-200 mb-6" />

                <div className="grid grid-cols-3 gap-4 text-sm">
                    {Object.entries(form).map(([key, value]) => (
                        <div key={key}>
                            <label className="block mb-1 capitalize">{key.replace(/([A-Z])/g, " $1")}</label>
                            <input
                                type={key === "date" ? "date" : "text"}
                                name={key}
                                className="border px-2 py-2 rounded w-full"
                                value={value}
                                onChange={handleFormChange}
                            />
                        </div>
                    ))}
                </div>

                <div className="flex justify-end gap-4 mt-6">
                    <button onClick={onClose} className="border px-4 py-2 rounded hover:bg-gray-100">
                        Cancel
                    </button>
                    <button onClick={handleUpdate} className="bg-teal-600 text-white px-4 py-2 rounded">
                        Update
                    </button>
                </div>

                <button className="absolute top-2 right-4 text-2xl text-gray-500" onClick={onClose}>
                    ×
                </button>
            </div>
        </div>
    );
}