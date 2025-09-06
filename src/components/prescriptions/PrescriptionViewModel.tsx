import { useState, useEffect } from "react";
import {
    getPrescriptionById,
    getPrescriptionImage,
    isImageUrl,
    isPdfUrl
} from "../../service/prescription/PrescriptionService";

interface DrugDetail {
    brandName?: string;
    drugName?: string;
    frequency?: string;
    strength?: string;
    dosage?: string;
    duration?: string;
    issueQty?: number;
    instructions?: string;
}

interface PrescriptionViewModalProps {
    open: boolean;
    onClose: () => void;
    prescriptionData: {
        _id: string;
        patientId?: {
            patientName?: string;
            patientNIC?: string;
            patientPhone?: string;
            patientEmail?: string;
            patientAddress?: string;
            patientAge?: number;
            patientGender?: string;
        };
        doctorId?: {
            firstName?: string;
            lastName?: string;
            specialization?: string;
            phone?: string;
            email?: string;
        };
        id?: string;
        issuedDate?: string;
        createdAt?: string;
        updatedAt?: string;
        medications?: DrugDetail[];
        drugs?: DrugDetail[];
        drugName?: string;
        dosage?: string;
        instructions?: string;
        notes?: string;
        status?: string;
        [key: string]: any;
    };
}

export default function PrescriptionViewModal({
                                                  open,
                                                  onClose,
                                                  prescriptionData,
                                              }: PrescriptionViewModalProps) {
    const [showPrescriptionImage, setShowPrescriptionImage] = useState(false);
    const [showInvoiceSection, setShowInvoiceSection] = useState(false);
    const [prescriptionImageUrl, setPrescriptionImageUrl] = useState<string | null>(null);
    const [imageLoading, setImageLoading] = useState(false);
    const [imageError, setImageError] = useState<string | null>(null);
    const [detailedPrescription, setDetailedPrescription] = useState<any>(null);

    if (!open || !prescriptionData) return null;

    // Fetch detailed prescription data when modal opens
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useEffect(() => {
        if (open && prescriptionData._id) {
            fetchDetailedPrescription();
        }
    }, [open, prescriptionData._id]);

    // Fetch prescription image when prescription overview is expanded
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useEffect(() => {
        if (open && showPrescriptionImage && prescriptionData._id && !prescriptionImageUrl) {
            fetchPrescriptionImage();
        }
    }, [open, showPrescriptionImage, prescriptionData._id]);

    const fetchDetailedPrescription = async () => {
        try {
            const response = await getPrescriptionById(prescriptionData._id);
            if (response.prescription) {
                setDetailedPrescription(response.prescription);
            }
        } catch (error) {
            console.error("Error fetching detailed prescription:", error);
        }
    };

    const fetchPrescriptionImage = async () => {
        if (!prescriptionData._id) return;

        try {
            setImageLoading(true);
            setImageError(null);

            // First check if we have photo in detailed prescription
            if (detailedPrescription?.photo) {
                setPrescriptionImageUrl(detailedPrescription.photo);
                return;
            }

            // Try to get prescription image from the detailed response
            const prescriptionResponse = await getPrescriptionById(prescriptionData._id);

            if (prescriptionResponse.photo) {
                setPrescriptionImageUrl(prescriptionResponse.photo);
            } else {
                // Try separate image endpoint
                try {
                    const imageUrl = await getPrescriptionImage(prescriptionData._id);
                    setPrescriptionImageUrl(imageUrl);
                } catch (imageError) {
                    console.warn("No separate image endpoint available:", imageError);
                    setImageError("No prescription image found");
                }
            }
        } catch (error: any) {
            console.error("Error fetching prescription image:", error);
            setImageError("Failed to load prescription image");
        } finally {
            setImageLoading(false);
        }
    };

    const handlePrescriptionImageToggle = () => {
        setShowPrescriptionImage(!showPrescriptionImage);
        if (showPrescriptionImage) {
            setPrescriptionImageUrl(null);
            setImageError(null);
        }
    };

    const handlePrint = () => {
        if (prescriptionImageUrl) {
            const printWindow = window.open('', '_blank');
            if (printWindow) {
                printWindow.document.write(`
                    <html>
                        <head>
                            <title>Prescription - ${prescriptionData.patientId?.patientName || 'Patient'}</title>
                            <style>
                                body { margin: 0; padding: 20px; font-family: Arial, sans-serif; }
                                .header { text-align: center; margin-bottom: 20px; }
                                img { max-width: 100%; height: auto; }
                                iframe { width: 100%; height: 800px; border: none; }
                            </style>
                        </head>
                        <body>
                            <div class="header">
                                <h2>Prescription</h2>
                                <p>Patient: ${prescriptionData.patientId?.patientName || 'N/A'}</p>
                                <p>Date: ${prescriptionData.issuedDate ? new Date(prescriptionData.issuedDate).toLocaleDateString() : 'N/A'}</p>
                            </div>
                            ${isPdfUrl(prescriptionImageUrl)
                    ? `<iframe src="${prescriptionImageUrl}"></iframe>`
                    : `<img src="${prescriptionImageUrl}" alt="Prescription" />`
                }
                        </body>
                    </html>
                `);
                printWindow.document.close();
                printWindow.focus();
                printWindow.print();
            }
        } else {
            window.print();
        }
    };

    const renderPrescriptionImageContent = () => {
        if (imageLoading) {
            return (
                <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                    <div className="flex items-center justify-center gap-2">
                        <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-gray-500">Loading prescription image...</p>
                    </div>
                </div>
            );
        }

        if (imageError) {
            return (
                <div className="bg-white border-2 border-dashed border-red-300 rounded-lg p-8 text-center">
                    <p className="text-red-500">{imageError}</p>
                    <button
                        onClick={fetchPrescriptionImage}
                        className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm"
                    >
                        Retry
                    </button>
                </div>
            );
        }

        if (!prescriptionImageUrl) {
            return (
                <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                    <p className="text-gray-500">No prescription image available</p>
                    <p className="text-sm text-gray-400 mt-2">The prescription document was not found</p>
                </div>
            );
        }

        // Render based on file type
        if (isPdfUrl(prescriptionImageUrl)) {
            return (
                <div className="bg-white border rounded-lg overflow-hidden">
                    <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
                        <h4 className="font-medium text-gray-700">Prescription PDF</h4>
                        <div className="flex gap-2">
                            <a
                                href={prescriptionImageUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
                            >
                                Open Full Screen
                            </a>
                            <button
                                onClick={() => {
                                    const link = document.createElement('a');
                                    link.href = prescriptionImageUrl;
                                    link.download = `prescription-${prescriptionData._id}.pdf`;
                                    document.body.appendChild(link);
                                    link.click();
                                    document.body.removeChild(link);
                                }}
                                className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600"
                            >
                                Download
                            </button>
                        </div>
                    </div>
                    <div className="relative" style={{ height: '500px' }}>
                        <iframe
                            src={prescriptionImageUrl}
                            className="w-full h-full"
                            title="Prescription PDF"
                            onError={() => setImageError("Failed to load PDF")}
                        />
                    </div>
                </div>
            );
        } else if (isImageUrl(prescriptionImageUrl)) {
            return (
                <div className="bg-white border rounded-lg overflow-hidden">
                    <div className="p-4 bg-gray-50 border-b flex justify-between items-center">
                        <h4 className="font-medium text-gray-700">Prescription Image</h4>
                        <div className="flex gap-2">
                            <a
                                href={prescriptionImageUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600"
                            >
                                View Full Size
                            </a>
                            <button
                                onClick={() => {
                                    const link = document.createElement('a');
                                    link.href = prescriptionImageUrl;
                                    link.download = `prescription-${prescriptionData._id}.jpg`;
                                    document.body.appendChild(link);
                                    link.click();
                                    document.body.removeChild(link);
                                }}
                                className="px-3 py-1 bg-green-500 text-white rounded text-sm hover:bg-green-600"
                            >
                                Download
                            </button>
                        </div>
                    </div>
                    <div className="p-4 max-h-96 overflow-auto">
                        <img
                            src={prescriptionImageUrl}
                            alt="Prescription"
                            className="w-full h-auto object-contain rounded cursor-pointer"
                            onError={() => setImageError("Failed to load image")}
                            onLoad={() => setImageError(null)}
                            onClick={() => window.open(prescriptionImageUrl, '_blank')}
                        />
                    </div>
                </div>
            );
        } else {
            return (
                <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                    <p className="text-gray-500 mb-4">Prescription document available</p>
                    <div className="flex justify-center gap-2">
                        <a
                            href={prescriptionImageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                        >
                            View Document
                        </a>
                        <button
                            onClick={() => {
                                const link = document.createElement('a');
                                link.href = prescriptionImageUrl;
                                link.download = `prescription-${prescriptionData._id}`;
                                document.body.appendChild(link);
                                link.click();
                                document.body.removeChild(link);
                            }}
                            className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                        >
                            Download
                        </button>
                    </div>
                </div>
            );
        }
    };

    // Get medications/drugs array
    const medications = prescriptionData.medications || prescriptionData.drugs || [];

    // If no structured medications, create one from basic fields
    if (medications.length === 0 && prescriptionData.drugName) {
        medications.push({
            drugName: prescriptionData.drugName,
            dosage: prescriptionData.dosage,
            instructions: prescriptionData.instructions,
        });
    }

    const inputClass = "bg-gray-50 border border-gray-200 rounded-md px-3 py-2 text-sm font-medium w-full focus:outline-none focus:ring-2 focus:ring-blue-200";
    const labelClass = "block text-sm font-medium text-gray-700 mb-1";

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 px-4">
            <div className="bg-white rounded-2xl w-full max-w-6xl max-h-[95vh] overflow-hidden flex flex-col">
                {/* Header */}
                <div className="flex justify-between items-center p-6 border-b bg-gray-50">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900">Prescription Details</h2>
                        <p className="text-sm text-gray-600 mt-1">
                            ID: {prescriptionData.id || prescriptionData._id?.slice(-8) || 'N/A'}
                        </p>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-black">
                        <span className="material-symbols-outlined text-2xl">close</span>
                    </button>
                </div>

                {/* Content - Scrollable */}
                <div className="flex-1 overflow-y-auto p-6">
                    {/* Patient Information */}
                    <div className="mb-8">
                        <h3 className="text-lg font-medium text-gray-900 mb-4 border-b pb-2">Patient Information</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div>
                                <label className={labelClass}>Patient Name</label>
                                <input
                                    className={inputClass}
                                    value={prescriptionData.patientId?.patientName || 'N/A'}
                                    readOnly
                                />
                            </div>
                            <div>
                                <label className={labelClass}>NIC Number</label>
                                <input
                                    className={inputClass}
                                    value={prescriptionData.patientId?.patientNIC || 'N/A'}
                                    readOnly
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Phone Number</label>
                                <input
                                    className={inputClass}
                                    value={prescriptionData.patientId?.patientPhone || 'N/A'}
                                    readOnly
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Email</label>
                                <input
                                    className={inputClass}
                                    value={prescriptionData.patientId?.patientEmail || 'N/A'}
                                    readOnly
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Age</label>
                                <input
                                    className={inputClass}
                                    value={prescriptionData.patientId?.patientAge?.toString() || 'N/A'}
                                    readOnly
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Gender</label>
                                <input
                                    className={inputClass}
                                    value={prescriptionData.patientId?.patientGender || 'N/A'}
                                    readOnly
                                />
                            </div>
                            <div className="sm:col-span-2 lg:col-span-3">
                                <label className={labelClass}>Address</label>
                                <input
                                    className={inputClass}
                                    value={prescriptionData.patientId?.patientAddress || 'N/A'}
                                    readOnly
                                />
                            </div>
                        </div>
                    </div>

                    {/* Doctor Information */}
                    <div className="mb-8">
                        <h3 className="text-lg font-medium text-gray-900 mb-4 border-b pb-2">Doctor Information</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div>
                                <label className={labelClass}>Doctor Name</label>
                                <input
                                    className={inputClass}
                                    value={`${prescriptionData.doctorId?.firstName || ''} ${prescriptionData.doctorId?.lastName || ''}`.trim() || 'N/A'}
                                    readOnly
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Specialization</label>
                                <input
                                    className={inputClass}
                                    value={prescriptionData.doctorId?.specialization || 'N/A'}
                                    readOnly
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Contact</label>
                                <input
                                    className={inputClass}
                                    value={prescriptionData.doctorId?.phone || 'N/A'}
                                    readOnly
                                />
                            </div>
                        </div>
                    </div>

                    {/* Prescription Information */}
                    <div className="mb-8">
                        <h3 className="text-lg font-medium text-gray-900 mb-4 border-b pb-2">Prescription Information</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div>
                                <label className={labelClass}>Prescription ID</label>
                                <input
                                    className={inputClass}
                                    value={prescriptionData.id || `RX${prescriptionData._id?.slice(-8)}` || 'N/A'}
                                    readOnly
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Issue Date</label>
                                <input
                                    className={inputClass}
                                    value={prescriptionData.issuedDate ? new Date(prescriptionData.issuedDate).toLocaleDateString() : 'N/A'}
                                    readOnly
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Created Date</label>
                                <input
                                    className={inputClass}
                                    value={prescriptionData.createdAt ? new Date(prescriptionData.createdAt).toLocaleDateString() : 'N/A'}
                                    readOnly
                                />
                            </div>
                            <div>
                                <label className={labelClass}>Status</label>
                                <input
                                    className={inputClass}
                                    value={prescriptionData.status || 'Active'}
                                    readOnly
                                />
                            </div>
                        </div>
                    </div>

                    {/* Medications */}
                    {medications.length > 0 && (
                        <div className="mb-8">
                            <h3 className="text-lg font-medium text-gray-900 mb-4 border-b pb-2">Prescribed Medications</h3>
                            <div className="space-y-4">
                                {medications.map((medication, index) => (
                                    <div key={index} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                                            <div>
                                                <label className={labelClass}>Drug Name</label>
                                                <input
                                                    className={inputClass.replace('bg-gray-50', 'bg-white')}
                                                    value={medication.drugName || 'N/A'}
                                                    readOnly
                                                />
                                            </div>
                                            <div>
                                                <label className={labelClass}>Brand Name</label>
                                                <input
                                                    className={inputClass.replace('bg-gray-50', 'bg-white')}
                                                    value={medication.brandName || 'N/A'}
                                                    readOnly
                                                />
                                            </div>
                                            <div>
                                                <label className={labelClass}>Strength</label>
                                                <input
                                                    className={inputClass.replace('bg-gray-50', 'bg-white')}
                                                    value={medication.strength || 'N/A'}
                                                    readOnly
                                                />
                                            </div>
                                            <div>
                                                <label className={labelClass}>Dosage</label>
                                                <input
                                                    className={inputClass.replace('bg-gray-50', 'bg-white')}
                                                    value={medication.dosage || 'N/A'}
                                                    readOnly
                                                />
                                            </div>
                                            <div>
                                                <label className={labelClass}>Frequency</label>
                                                <input
                                                    className={inputClass.replace('bg-gray-50', 'bg-white')}
                                                    value={medication.frequency || 'N/A'}
                                                    readOnly
                                                />
                                            </div>
                                            <div>
                                                <label className={labelClass}>Duration</label>
                                                <input
                                                    className={inputClass.replace('bg-gray-50', 'bg-white')}
                                                    value={medication.duration || 'N/A'}
                                                    readOnly
                                                />
                                            </div>
                                            {medication.issueQty && (
                                                <div>
                                                    <label className={labelClass}>Issue Quantity</label>
                                                    <input
                                                        className={inputClass.replace('bg-gray-50', 'bg-white')}
                                                        value={medication.issueQty.toString() || 'N/A'}
                                                        readOnly
                                                    />
                                                </div>
                                            )}
                                            {medication.instructions && (
                                                <div className="sm:col-span-2 lg:col-span-3">
                                                    <label className={labelClass}>Instructions</label>
                                                    <textarea
                                                        className={inputClass.replace('bg-gray-50', 'bg-white')}
                                                        value={medication.instructions || 'N/A'}
                                                        readOnly
                                                        rows={2}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* General Instructions/Notes */}
                    {(prescriptionData.instructions || prescriptionData.notes) && (
                        <div className="mb-8">
                            <h3 className="text-lg font-medium text-gray-900 mb-4 border-b pb-2">Additional Notes</h3>
                            <div>
                                <label className={labelClass}>Instructions</label>
                                <textarea
                                    className={inputClass}
                                    value={prescriptionData.instructions || prescriptionData.notes || 'No additional notes'}
                                    readOnly
                                    rows={3}
                                />
                            </div>
                        </div>
                    )}

                    {/* Prescription Image Section */}
                    <div className="mb-6">
                        <button
                            onClick={handlePrescriptionImageToggle}
                            className="flex items-center justify-between w-full text-left p-3 hover:bg-gray-50 rounded border"
                        >
                            <h3 className="text-lg font-medium text-gray-900">Prescription Document</h3>
                            <span
                                className="material-symbols-outlined text-gray-400 transition-transform"
                                style={{ transform: showPrescriptionImage ? "rotate(180deg)" : "rotate(0deg)" }}
                            >
                                keyboard_arrow_down
                            </span>
                        </button>

                        {showPrescriptionImage && (
                            <div className="mt-4 p-4 bg-gray-50 rounded-md">
                                {renderPrescriptionImageContent()}
                            </div>
                        )}
                    </div>

                    {/* Invoice Section */}
                    <div className="mb-6">
                        <button
                            onClick={() => setShowInvoiceSection(!showInvoiceSection)}
                            className="flex items-center justify-between w-full text-left p-3 hover:bg-gray-50 rounded border"
                        >
                            <h3 className="text-lg font-medium text-gray-900">Invoice Overview</h3>
                            <span
                                className="material-symbols-outlined text-gray-400 transition-transform"
                                style={{ transform: showInvoiceSection ? "rotate(180deg)" : "rotate(0deg)" }}
                            >
                                keyboard_arrow_down
                            </span>
                        </button>

                        {showInvoiceSection && (
                            <div className="mt-4 p-4 bg-gray-50 rounded-md">
                                <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                                    <p className="text-gray-500">Invoice PDF/Image will be displayed here</p>
                                    <p className="text-sm text-gray-400 mt-2">Click to view full invoice document</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-4 p-6 border-t bg-gray-50">
                    <button
                        onClick={onClose}
                        className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-6 py-2 rounded-lg transition-colors"
                    >
                        Close
                    </button>
                    <button
                        onClick={handlePrint}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
                    >
                        Print Prescription
                    </button>
                </div>
            </div>
        </div>
    );
}