import React from "react";

interface SupplierDetailsViewModalProps {
    onClose: () => void;
    data: any;
}

const SupplierDetailsViewModal: React.FC<SupplierDetailsViewModalProps> = ({ onClose, data }) => {
    return (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex justify-center items-center">
            <div className="bg-white w-[850px] max-h-[95vh] overflow-y-auto p-6 rounded shadow relative">
                <h2 className="text-xl font-semibold mb-10">Supplier Details</h2>

                <div className="grid grid-cols-3 gap-5 text-sm">
                    <div>
                        <label className="block mb-1">Supplier Name</label>
                        <input
                            type="text"
                            value={data.name}
                            readOnly
                            className="border px-2 py-2 rounded w-full bg-gray-100"
                        />
                    </div>
                    <div>
                        <label className="block mb-1">Company Name</label>
                        <input
                            type="text"
                            value={data.companyName}
                            readOnly
                            className="border px-2 py-2 rounded w-full bg-gray-100"
                        />
                    </div>
                    <div>
                        <label className="block mb-1">Email</label>
                        <input
                            type="text"
                            value={data.email}
                            readOnly
                            className="border px-2 py-2 rounded w-full bg-gray-100"
                        />
                    </div>
                    <div>
                        <label className="block mb-1">Contact</label>
                        <input
                            type="text"
                            value={data.phone}
                            readOnly
                            className="border px-2 py-2 rounded w-full bg-gray-100"
                        />
                    </div>
                    <div>
                        <label className="block mb-1">Address</label>
                        <input
                            type="text"
                            value={data.address}
                            readOnly
                            className="border px-2 py-2 rounded w-full bg-gray-100"
                        />
                    </div>
                    <div>
                        <label className="block mb-1">Register Date</label>
                        <input
                            type="text"
                            value={data.date}
                            readOnly
                            className="border px-2 py-2 rounded w-full bg-gray-100"
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-4 mt-6">
                    <button onClick={onClose} className="border px-4 py-2 rounded hover:bg-gray-100">
                        Close
                    </button>
                </div>

                <button className="absolute top-2 right-4 text-2xl text-gray-500" onClick={onClose}>
                    ×
                </button>
            </div>
        </div>
    );
};

export default SupplierDetailsViewModal;