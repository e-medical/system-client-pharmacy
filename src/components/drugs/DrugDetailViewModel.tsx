import React from "react";
import type { DrugData } from "../../service/drug/DrugService.ts";

interface DrugDetailsViewModalProps {
    onClose: () => void;
    data: DrugData;
}

const DrugDetailsViewModal: React.FC<DrugDetailsViewModalProps> = ({ onClose, data }) => {
    // Format date for display
    const formatDate = (dateString: string) => {
        if (!dateString) return "-";
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Get supplier info (first supplier if multiple)
    const getSupplierInfo = () => {
        if (data.suppliers && data.suppliers.length > 0) {
            const supplier = data.suppliers[0];
            return {
                name: supplier.supplierId?.name || "-",
                companyName: supplier.supplierId?.companyName || "-",
                email: supplier.supplierId?.email || "-",
                buyingPrice: supplier.buyingPrice || 0,
                salePrice: supplier.salePrice || 0
            };
        }
        return {
            name: "-",
            companyName: "-",
            email: "-",
            buyingPrice: 0,
            salePrice: 0
        };
    };

    const supplierInfo = getSupplierInfo();

    return (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex justify-center items-center">
            <div className="bg-white w-[850px] max-h-[95vh] overflow-y-auto p-6 rounded shadow relative">
                <h2 className="text-xl font-semibold mb-10">Drug Details</h2>

                {/* Basic Drug Information */}
                <div className="mb-6">
                    <h3 className="text-lg font-medium mb-4 text-gray-700 border-b pb-2">Basic Information</h3>
                    <div className="grid grid-cols-3 gap-5 text-sm">
                        <div>
                            <label className="block mb-1 font-medium">Drug Name</label>
                            <input
                                type="text"
                                value={data.drugName || "-"}
                                readOnly
                                className="border px-2 py-2 rounded w-full bg-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block mb-1 font-medium">Property ID</label>
                            <input
                                type="text"
                                value={data.propertyId || "-"}
                                readOnly
                                className="border px-2 py-2 rounded w-full bg-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block mb-1 font-medium">Drug Type</label>
                            <input
                                type="text"
                                value={data.type || "-"}
                                readOnly
                                className="border px-2 py-2 rounded w-full bg-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block mb-1 font-medium">Strength</label>
                            <input
                                type="text"
                                value={data.strength || "-"}
                                readOnly
                                className="border px-2 py-2 rounded w-full bg-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block mb-1 font-medium">Stock Quantity</label>
                            <input
                                type="text"
                                value={data.stockQuantity?.toString() || "0"}
                                readOnly
                                className="border px-2 py-2 rounded w-full bg-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block mb-1 font-medium">Status</label>
                            <input
                                type="text"
                                value={data.isActive ? "Active" : "Inactive"}
                                readOnly
                                className={`border px-2 py-2 rounded w-full ${
                                    data.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                                }`}
                            />
                        </div>
                    </div>
                </div>

                {/* Brand Information */}
                <div className="mb-6">
                    <h3 className="text-lg font-medium mb-4 text-gray-700 border-b pb-2">Brand Information</h3>
                    <div className="grid grid-cols-3 gap-5 text-sm">
                        <div>
                            <label className="block mb-1 font-medium">Brand Name</label>
                            <input
                                type="text"
                                value={data.brandId?.brandName || "-"}
                                readOnly
                                className="border px-2 py-2 rounded w-full bg-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block mb-1 font-medium">Generic Name</label>
                            <input
                                type="text"
                                value={data.brandId?.genericName || "-"}
                                readOnly
                                className="border px-2 py-2 rounded w-full bg-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block mb-1 font-medium">Manufacturer</label>
                            <input
                                type="text"
                                value={data.brandId?.manufacturer || "-"}
                                readOnly
                                className="border px-2 py-2 rounded w-full bg-gray-100"
                            />
                        </div>
                    </div>
                </div>

                {/* Supplier & Pricing Information */}
                <div className="mb-6">
                    <h3 className="text-lg font-medium mb-4 text-gray-700 border-b pb-2">Supplier & Pricing</h3>
                    <div className="grid grid-cols-3 gap-5 text-sm">
                        <div>
                            <label className="block mb-1 font-medium">Supplier Name</label>
                            <input
                                type="text"
                                value={supplierInfo.name}
                                readOnly
                                className="border px-2 py-2 rounded w-full bg-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block mb-1 font-medium">Company Name</label>
                            <input
                                type="text"
                                value={supplierInfo.companyName}
                                readOnly
                                className="border px-2 py-2 rounded w-full bg-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block mb-1 font-medium">Supplier Email</label>
                            <input
                                type="text"
                                value={supplierInfo.email}
                                readOnly
                                className="border px-2 py-2 rounded w-full bg-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block mb-1 font-medium">Buying Price (LKR)</label>
                            <input
                                type="text"
                                value={`LKR ${supplierInfo.buyingPrice.toFixed(2)}`}
                                readOnly
                                className="border px-2 py-2 rounded w-full bg-blue-50"
                            />
                        </div>
                        <div>
                            <label className="block mb-1 font-medium">Sale Price (LKR)</label>
                            <input
                                type="text"
                                value={`LKR ${supplierInfo.salePrice.toFixed(2)}`}
                                readOnly
                                className="border px-2 py-2 rounded w-full bg-green-50"
                            />
                        </div>
                        <div>
                            <label className="block mb-1 font-medium">Profit Margin</label>
                            <input
                                type="text"
                                value={supplierInfo.buyingPrice > 0
                                    ? `${(((supplierInfo.salePrice - supplierInfo.buyingPrice) / supplierInfo.buyingPrice) * 100).toFixed(2)}%`
                                    : "0%"
                                }
                                readOnly
                                className="border px-2 py-2 rounded w-full bg-yellow-50"
                            />
                        </div>
                    </div>
                </div>

                {/* Additional Information */}
                <div className="mb-6">
                    <h3 className="text-lg font-medium mb-4 text-gray-700 border-b pb-2">Additional Information</h3>
                    <div className="grid grid-cols-3 gap-5 text-sm">
                        <div>
                            <label className="block mb-1 font-medium">Created By</label>
                            <input
                                type="text"
                                value={data.applicationUserId ?
                                    `${data.applicationUserId.firstName} ${data.applicationUserId.lastName}` : "-"}
                                readOnly
                                className="border px-2 py-2 rounded w-full bg-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block mb-1 font-medium">User Email</label>
                            <input
                                type="text"
                                value={data.applicationUserId?.userEmail || "-"}
                                readOnly
                                className="border px-2 py-2 rounded w-full bg-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block mb-1 font-medium">Expiration Date</label>
                            <input
                                type="text"
                                value={data.expirationDate ? formatDate(data.expirationDate) : "Not set"}
                                readOnly
                                className="border px-2 py-2 rounded w-full bg-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block mb-1 font-medium">Created Date</label>
                            <input
                                type="text"
                                value={formatDate(data.createdAt)}
                                readOnly
                                className="border px-2 py-2 rounded w-full bg-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block mb-1 font-medium">Last Updated</label>
                            <input
                                type="text"
                                value={formatDate(data.updatedAt)}
                                readOnly
                                className="border px-2 py-2 rounded w-full bg-gray-100"
                            />
                        </div>
                    </div>
                </div>

                {/* Multiple Suppliers (if any) */}
                {data.suppliers && data.suppliers.length > 1 && (
                    <div className="mb-6">
                        <h3 className="text-lg font-medium mb-4 text-gray-700 border-b pb-2">
                            All Suppliers ({data.suppliers.length})
                        </h3>
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-sm border border-gray-300">
                                <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-3 py-2 border-b text-left">Supplier Name</th>
                                    <th className="px-3 py-2 border-b text-left">Company</th>
                                    <th className="px-3 py-2 border-b text-left">Email</th>
                                    <th className="px-3 py-2 border-b text-left">Buying Price</th>
                                    <th className="px-3 py-2 border-b text-left">Sale Price</th>
                                    <th className="px-3 py-2 border-b text-left">Profit</th>
                                </tr>
                                </thead>
                                <tbody>
                                {data.suppliers.map((supplier, index) => (
                                    <tr key={index} className="hover:bg-gray-50">
                                        <td className="px-3 py-2 border-b">{supplier.supplierId?.name || "-"}</td>
                                        <td className="px-3 py-2 border-b">{supplier.supplierId?.companyName || "-"}</td>
                                        <td className="px-3 py-2 border-b">{supplier.supplierId?.email || "-"}</td>
                                        <td className="px-3 py-2 border-b">LKR {supplier.buyingPrice?.toFixed(2) || "0.00"}</td>
                                        <td className="px-3 py-2 border-b">LKR {supplier.salePrice?.toFixed(2) || "0.00"}</td>
                                        <td className="px-3 py-2 border-b">
                                            LKR {((supplier.salePrice || 0) - (supplier.buyingPrice || 0)).toFixed(2)}
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                <div className="flex justify-end gap-4 mt-6">
                    <button
                        onClick={onClose}
                        className="border border-gray-300 px-6 py-2 rounded hover:bg-gray-100 transition-colors"
                    >
                        Close
                    </button>
                </div>

                <button
                    className="absolute top-2 right-4 text-2xl text-gray-500 hover:text-gray-700 transition-colors"
                    onClick={onClose}
                >
                    ×
                </button>
            </div>
        </div>
    );
};

export default DrugDetailsViewModal;