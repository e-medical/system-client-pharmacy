import { useState, } from "react";


interface DrugDetail {
    brandName: string;
    drugName: string;
    frequency: string;
    strength: string;
    dosage: string;
    duration: string;
    issueQty: number;
}


interface PrescriptionDetailsModalProps {
    open: boolean;
    onClose: () => void;
    data: {
        _id?: string;
        name: string;
        doctor: string;
        date: string;
        time: string;
        nic: string;
        age: string;
        email: string;
        contact: string;
        address: string;
        issuedBy: string;
        prescriptionId: string;
        channelNumber: string;
        channelFee: string;
        issueTime: string;
        drugs: DrugDetail[];
    };
}

export default function PrescriptionDetailsModal({
                                                     open,
                                                     onClose,
                                                     data,
                                                 }: PrescriptionDetailsModalProps ) {
    const [showPrescriptionOverview, setShowPrescriptionOverview] = useState(false);
    // const [showInvoiceOverview, setShowInvoiceOverview] = useState(false);
    const [prescriptionError, setPrescriptionError] = useState<string | null>(null);

    if (!open || !data) return null;

    // // eslint-disable-next-line react-hooks/rules-of-hooks
    // const handlePrescriptionError = useCallback((error: string) => {
    //     setPrescriptionError(error);
    //     console.error("Prescription preview error:", error);
    // }, []);

    const handlePrescriptionOverviewToggle = () => {
        setShowPrescriptionOverview(!showPrescriptionOverview);
        // Reset error state when closing
        if (showPrescriptionOverview) {
            setPrescriptionError(null);
        }
    };

    const renderPrescriptionContent = () => {
        if (!data._id) {
            return (
                <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                    <p className="text-gray-500">No prescription ID available</p>
                    <p className="text-sm text-gray-400 mt-2">Cannot load prescription image without ID</p>
                </div>
            );
        }

        if (prescriptionError) {
            return (
                <div className="bg-white border-2 border-dashed border-red-300 rounded-lg p-8 text-center">
                    <p className="text-red-500">{prescriptionError}</p>
                    <button
                        onClick={() => setPrescriptionError(null)}
                        className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
                    >
                        Retry
                    </button>
                </div>
            );
        }

        // Create prescription data object for PrescriptionPreview
        // const prescriptionData = {
        //     _id: data._id,
        //     prescriptionId: data.prescriptionId,
        //     patientName: data.name,
        //     doctorName: data.doctor,
        //     date: data.date,
        //     time: data.time,
        //     // Add any other fields that PrescriptionPreview might need
        // };


        return (
            <div className="bg-white border rounded-lg overflow-hidden">
                <div className="p-4 bg-gray-50 border-b">
                    <h4 className="font-medium text-gray-700">Prescription Document</h4>
                </div>
                {/*<div className="p-4">*/}
                {/*    <PrescriptionPreview*/}
                {/*        patientId={data._id}*/}
                {/*        prescriptionData={prescriptionData}*/}
                {/*        onError={handlePrescriptionError}*/}
                {/*    />*/}
                {/*</div>*/}
            </div>
        );
    };

    const inputClass =
        "bg-secondary/40 border rounded-md px-3 py-1.5 text-sm font-medium w-full focus:outline-none";
    const inputClass2 =
        "border rounded-md px-3 py-1.5 text-sm w-full font-medium focus:outline-none";

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 px-4">
            <div className="bg-white rounded-2xl p-6 w-full max-w-5xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-6 border-b pb-4">
                    <h2 className="text-xl font-semibold text-gray-900">Prescription Details</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-black">
                        <span className="material-symbols-outlined text-2xl">close</span>
                    </button>
                </div>

                {/* Patient Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                    <div>
                        <label className="block text-sm font-medium mb-1">Patient Name</label>
                        <input className={inputClass} value={data.name} readOnly />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Doctor Name</label>
                        <input className={inputClass} value={data.doctor} readOnly />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">NIC</label>
                        <input className={inputClass} value={data.nic} readOnly />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Date</label>
                        <input className={inputClass} value={data.date} readOnly />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Time</label>
                        <input className={inputClass} value={data.time} readOnly />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Age</label>
                        <input className={inputClass} value={data.age} readOnly />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Prescription ID</label>
                        <input className={inputClass} value={data.prescriptionId} readOnly />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Channel Number</label>
                        <input className={inputClass} value={data.channelNumber} readOnly />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Channel Fee</label>
                        <input className={inputClass} value={`LKR ${data.channelFee}`} readOnly />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Issued By</label>
                        <input className={inputClass} value={data.issuedBy} readOnly />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Issue Time</label>
                        <input className={inputClass} value={data.issueTime} readOnly />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Email</label>
                        <input className={inputClass} value={data.email} readOnly />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Contact</label>
                        <input className={inputClass} value={data.contact} readOnly />
                    </div>
                    <div className="sm:col-span-1">
                        <label className="block text-sm font-medium mb-1">Address</label>
                        <input className={inputClass} value={data.address} readOnly />
                    </div>
                </div>

                {/* Prescription Overview Section */}
                <div className="mb-6">
                    <button
                        onClick={handlePrescriptionOverviewToggle}
                        className="flex items-center justify-between w-full text-left p-2 hover:bg-gray-50 rounded"
                    >
                        <h3 className="text-lg font-medium text-gray-900">Prescription Overview</h3>
                        <span
                            className="material-symbols-outlined text-gray-400 transition-transform"
                            style={{ transform: showPrescriptionOverview ? "rotate(180deg)" : "rotate(0deg)" }}
                        >
                            keyboard_arrow_down
                        </span>
                    </button>

                    {showPrescriptionOverview && (
                        <div className="mt-4 p-4 bg-gray-50 rounded-md">
                            {renderPrescriptionContent()}
                        </div>
                    )}
                </div>

                {/* Drugs Section */}
                {data.drugs && data.drugs.length > 0 && (
                    <div className="grid grid-cols-1 gap-6 mb-6">
                        <h3 className="text-lg font-medium text-gray-900">Prescribed Medications</h3>
                        {data.drugs.map((drug, index) => (
                            <div key={index} className="border rounded-lg p-4">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-1">Brand Name</label>
                                        <input className={inputClass2} value={drug.brandName} readOnly />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">Drug Name</label>
                                        <input className={inputClass2} value={drug.drugName} readOnly />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">Frequency</label>
                                        <input className={inputClass2} value={drug.frequency} readOnly />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">Strength (Ml/Mg)</label>
                                        <input className={inputClass2} value={drug.strength} readOnly />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">Dosage (T/C/S)</label>
                                        <input className={inputClass2} value={drug.dosage} readOnly />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">Duration (D/W/M)</label>
                                        <input className={inputClass2} value={drug.duration} readOnly />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">Issued Qty</label>
                                        <input className={inputClass2} value={drug.issueQty.toString()} readOnly />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Invoice Overview Section */}
                {/*<div className="mb-6">*/}
                {/*    <button*/}
                {/*        onClick={() => setShowInvoiceOverview(!showInvoiceOverview)}*/}
                {/*        className="flex items-center justify-between w-full text-left p-2 hover:bg-gray-50 rounded"*/}
                {/*    >*/}
                {/*        <h3 className="text-lg font-medium text-gray-900">Invoice Overview</h3>*/}
                {/*        <span*/}
                {/*            className="material-symbols-outlined text-gray-400 transition-transform"*/}
                {/*            style={{ transform: showInvoiceOverview ? "rotate(180deg)" : "rotate(0deg)" }}*/}
                {/*        >*/}
                {/*            keyboard_arrow_down*/}
                {/*        </span>*/}
                {/*    </button>*/}

                {/*    {showInvoiceOverview && (*/}
                {/*        <div className="mt-4 p-4 bg-gray-50 rounded-md">*/}
                {/*            <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">*/}
                {/*                <p className="text-gray-500">Invoice PDF/Image will be displayed here</p>*/}
                {/*                <p className="text-sm text-gray-400 mt-2">Click to view full invoice document</p>*/}
                {/*            </div>*/}
                {/*        </div>*/}
                {/*    )}*/}
                {/*</div>*/}
            </div>
        </div>
    );
}