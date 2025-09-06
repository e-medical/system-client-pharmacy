import { useState, useEffect } from "react";
import ToastService from "../../service/toast/ToastService";
import { getDrugIssueById, type DrugIssueData } from "../../service/drugissue/DrugIssueService.ts";
import { getPrescriptionById } from "../../service/prescription/PrescriptionService.ts";


interface DrugsIssueOverviewModalProps {
    open: boolean;
    onClose: () => void;
    drugIssueId?: string;
}


export default function DrugsIssueOverviewModal({
                                                    open,
                                                    onClose,
                                                    drugIssueId,
                                                }: DrugsIssueOverviewModalProps) {
    const [serviceData, setServiceData] = useState<DrugIssueData | null>(null);
    const [prescriptionImage, setPrescriptionImage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);


    useEffect(() => {
        if (open && drugIssueId) {
            fetchDrugIssueData();
        } else if (!open) {
            setServiceData(null);
            setPrescriptionImage(null);
        }
    }, [open, drugIssueId]);


    const fetchDrugIssueData = async () => {
        try {
            setLoading(true);
            setServiceData(null);
            setPrescriptionImage(null);


            if (!drugIssueId) {
                ToastService.error("No valid drug issue ID provided");
                return;
            }


            const response = await getDrugIssueById(drugIssueId);
            if (response.success && response.data) {
                setServiceData(response.data);


                if (response.data.prescriptionId) {
                    try {
                        const prescResponse = await getPrescriptionById(response.data.prescriptionId);
                        if (prescResponse.success && prescResponse.data?.prescriptionImageUrl) {
                            setPrescriptionImage(prescResponse.data.prescriptionImageUrl);
                        }
                    } catch (err) {
                        console.warn("Could not fetch prescription image:", err);
                        ToastService.warning("Could not load prescription image");
                    }
                }
            } else {
                ToastService.error("Failed to fetch drug issue details");
            }
        } catch (err) {
            console.error("Error fetching drug issue data:", err);
            ToastService.error("Error loading drug issue details");
        } finally {
            setLoading(false);
        }
    };


    const formatDate = (dateString: string | Date) => {
        return new Date(dateString).toLocaleString("en-CA", {
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
        });
    };


    if (!open) return null;


    return (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-60 flex items-center justify-center px-4">
            <div className="bg-white rounded-lg shadow-lg w-full max-w-5xl max-h-[90vh] overflow-y-auto p-6 relative">
                {/* Header */}
                <div className="flex justify-between items-center mb-6 sticky top-0 bg-white z-10 pb-2">
                    <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                        </svg>
                        Drug Issue Details
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700 p-1 rounded hover:bg-gray-50 transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                    </button>
                </div>


                {/* Loading State */}
                {loading && (
                    <div className="flex items-center justify-center py-8">
                        <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        <span className="ml-2 text-gray-600">Loading drug issue details...</span>
                    </div>
                )}


                {/* Error/No Data State */}
                {!loading && !serviceData && (
                    <div className="text-center py-8 text-gray-500">
                        <p>No drug issue details available</p>
                    </div>
                )}


                {/* Main Content */}
                {!loading && serviceData && (
                    <div className="space-y-6">
                        {/* Drug Issue Metadata */}
                        <div className="bg-gray-50 rounded-lg p-4">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Issue Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Issue ID</label>
                                    <input
                                        type="text"
                                        value={serviceData.propertyId || "N/A"}
                                        readOnly
                                        className="w-full border px-3 py-2 rounded-md text-sm bg-gray-100"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Issued Date</label>
                                    <input
                                        type="text"
                                        value={formatDate(serviceData.issuedDate)}
                                        readOnly
                                        className="w-full border px-3 py-2 rounded-md text-sm bg-gray-100"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Prescription ID</label>
                                    <input
                                        type="text"
                                        value={serviceData.prescriptionId || "N/A"}
                                        readOnly
                                        className="w-full border px-3 py-2 rounded-md text-sm bg-gray-100"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Hospital</label>
                                    <input
                                        type="text"
                                        value={typeof serviceData.hospital === "object" ? serviceData.hospital || "N/A" : serviceData.hospital || "N/A"}
                                        readOnly
                                        className="w-full border px-3 py-2 rounded-md text-sm bg-gray-100"
                                    />
                                </div>
                            </div>
                        </div>


                        {/* Patient Information */}
                        <div className="bg-gray-50 rounded-lg p-4">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Patient Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Patient Name</label>
                                    <input
                                        type="text"
                                        value={typeof serviceData.patientId === "object" ? serviceData.patientId.patientName : "N/A"}
                                        readOnly
                                        className="w-full border px-3 py-2 rounded-md text-sm bg-gray-100"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Patient NIC</label>
                                    <input
                                        type="text"
                                        value={typeof serviceData.patientId === "object" ? serviceData.patientId.patientNIC : "N/A"}
                                        readOnly
                                        className="w-full border px-3 py-2 rounded-md text-sm bg-gray-100"
                                    />
                                </div>
                            </div>
                        </div>


                        {/* Issuer Information */}
                        <div className="bg-gray-50 rounded-lg p-4">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Issuer Information</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Issuer Name</label>
                                    <input
                                        type="text"
                                        value={typeof serviceData.applicationUserId === "object" ? `${serviceData.applicationUserId.firstName} ${serviceData.applicationUserId.lastName}` : "N/A"}
                                        readOnly
                                        className="w-full border px-3 py-2 rounded-md text-sm bg-gray-100"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Issuer Email</label>
                                    <input
                                        type="text"
                                        value={typeof serviceData.applicationUserId === "object" ? serviceData.applicationUserId.userEmail : "N/A"}
                                        readOnly
                                        className="w-full border px-3 py-2 rounded-md text-sm bg-gray-100"
                                    />
                                </div>
                            </div>
                        </div>


                        {/* Drug Details */}
                        <div className="bg-gray-50 rounded-lg p-4">
                            <h3 className="text-lg font-semibold text-gray-800 mb-4">Issued Drugs</h3>
                            {serviceData.drugs && serviceData.drugs.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full table-auto text-sm">
                                        <thead>
                                        <tr className="text-left border-b bg-gray-100">
                                            <th className="px-4 py-2 font-medium">Drug Name</th>
                                            <th className="px-4 py-2 font-medium">Type</th>
                                            <th className="px-4 py-2 font-medium">Strength</th>
                                            <th className="px-4 py-2 font-medium">Quantity Issued</th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {serviceData.drugs.map((drug, index) => (
                                            <tr key={index} className="border-b hover:bg-gray-50">
                                                <td className="px-4 py-2">{drug.drugId?.drugName || "N/A"}</td>
                                                <td className="px-4 py-2">{drug.drugId?.type || "N/A"}</td>
                                                <td className="px-4 py-2">{drug.drugId?.strength || "N/A"}</td>
                                                <td className="px-4 py-2">{drug.quantityIssued || "N/A"}</td>
                                            </tr>
                                        ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="text-gray-500 text-sm">No drugs issued</p>
                            )}
                        </div>


                        {/* Prescription Image */}
                        {prescriptionImage && (
                            <div className="bg-gray-50 rounded-lg p-4">
                                <h3 className="text-lg font-semibold text-gray-800 mb-4">Prescription Image</h3>
                                <div className="bg-white border-2 border-gray-300 rounded-lg overflow-hidden">
                                    <img
                                        src={prescriptionImage}
                                        alt="Prescription Document"
                                        className="w-full h-auto cursor-pointer hover:opacity-90 transition-opacity"
                                        onClick={() => window.open(prescriptionImage, "_blank")}
                                        style={{ maxHeight: "300px", objectFit: "contain" }}
                                    />
                                    <div className="p-2 bg-gray-100 text-center">
                                        <p className="text-xs text-gray-600">Click to view full size</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                )}


                {/* Footer */}
                <div className="flex justify-end mt-6 gap-4 sticky bottom-0 bg-white pt-4 border-t border-gray-100">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-lg transition-colors"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}



