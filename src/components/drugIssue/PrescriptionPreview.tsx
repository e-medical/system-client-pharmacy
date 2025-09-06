import {useState, useEffect} from "react";
import {
    prescriptionService,
    extractImageUrl,
    isImageUrl,
    isPdfUrl,
    type PrescriptionResponse,
} from "../../service/prescription/PrescriptionService";

interface PrescriptionPreviewProps {
    // prescriptionId?: string,
    prescriptionData?: PrescriptionResponse,
    onError?: (error: string) => void,
    patientId?: string,
}

export default function PrescriptionPreview({

                                                prescriptionData: providedPrescriptionData,
                                                onError,
                                                patientId,
                                            }: PrescriptionPreviewProps) {
    const [prescription, setPrescription] = useState<PrescriptionResponse | null>(null);
    const [prescriptionMedia, setPrescriptionMedia] = useState<string>("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        // Reset state
        setPrescription(null);
        setPrescriptionMedia("");
        setError(null);

        // If prescription data is provided directly, use it
        if (providedPrescriptionData) {
            setPrescription(providedPrescriptionData);
            extractAndSetMedia(providedPrescriptionData);
        }
        // Otherwise fetch from API using prescriptionId
        else if (patientId) {
            fetchPrescriptionData();
        }
    }, [patientId, providedPrescriptionData]);

    // Helper function to extract and set prescription media
    const extractAndSetMedia = (prescriptionData: PrescriptionResponse) => {
        if (prescriptionData.prescriptionImageUrl) {
            setPrescriptionMedia(prescriptionData.prescriptionImageUrl);
        } else {
            // Try to extract using the extractImageUrl utility
            const imageUrl = extractImageUrl(prescriptionData);
            if (imageUrl) {
                setPrescriptionMedia(imageUrl);
            }
        }
    };

    const fetchPrescriptionData = async () => {
        if (!patientId) return;

        try {
            setLoading(true);
            setError(null);

            const prescriptionData = await prescriptionService.getPrescriptionById(patientId);

            if (!prescriptionData) {
                throw new Error(`Prescription with ID ${patientId} not found.`);
            }

            setPrescription(prescriptionData);
            extractAndSetMedia(prescriptionData);

        } catch (err: any) {
            const errorMessage = err.message || "Failed to load prescription";
            setError(errorMessage);
            if (onError) {
                onError(errorMessage);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleMediaClick = () => {
        if (prescriptionMedia) {
            window.open(prescriptionMedia, "_blank", "noopener,noreferrer");
        }
    };

    const handleImageError = () => {
        setError("Failed to load prescription image");
    };

    const renderPrescriptionContent = () => {
        if (loading) {
            return (
                <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                    <div className="flex items-center justify-center gap-2">
                        <div
                            className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-gray-500">Loading prescription...</p>
                    </div>
                </div>
            );
        }

        if (error) {
            return (
                <div className="bg-white border-2 border-dashed border-red-300 rounded-lg p-8 text-center">
                    <div className="text-red-500 mb-4">
                        <svg className="w-12 h-12 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"/>
                        </svg>
                    </div>
                    <p className="text-red-600 font-medium mb-2">Failed to Load Prescription</p>
                    <p className="text-red-500 text-sm mb-4">{error}</p>
                    <button
                        onClick={fetchPrescriptionData}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                    >
                        Retry Loading
                    </button>
                </div>
            );
        }

        if (!prescription && !prescriptionMedia) {
            return (
                <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                    <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor"
                         viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                    </svg>
                    <p className="text-gray-500 text-lg font-medium">No prescription document available</p>
                    <p className="text-gray-400 text-sm mt-1">The prescription document will appear here when
                        available</p>
                </div>
            );
        }

        // Render prescription image/document
        if (prescriptionMedia) {
            if (isPdfUrl(prescriptionMedia)) {
                return (
                    <div className="bg-white border rounded-lg overflow-hidden">
                        <div className="p-3 bg-gray-50 border-b flex justify-between items-center">
                            <h4 className="font-medium text-gray-700 text-sm">Prescription PDF</h4>
                            <button
                                onClick={handleMediaClick}
                                className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
                            >
                                Open in New Tab
                            </button>
                        </div>
                        <div className="relative" style={{height: '300px'}}>
                            <iframe
                                src={prescriptionMedia}
                                className="w-full h-full"
                                title="Prescription PDF"
                                onError={handleImageError}
                            />
                        </div>
                    </div>
                );
            } else if (isImageUrl(prescriptionMedia)) {
                return (
                    <div className="bg-white border rounded-lg overflow-hidden">
                        <div className="p-3 bg-gray-50 border-b flex justify-between items-center">
                            <h4 className="font-medium text-gray-700 text-sm">Prescription Image</h4>
                            <button
                                onClick={handleMediaClick}
                                className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 transition-colors"
                            >
                                View Full Size
                            </button>
                        </div>
                        <div className="p-4">
                            <div className="relative">
                                <img
                                    src={prescriptionMedia}
                                    alt="Prescription"
                                    className="w-full h-auto max-h-64 object-contain rounded cursor-pointer hover:opacity-95 transition-opacity"
                                    onClick={handleMediaClick}
                                    onError={handleImageError}
                                />
                                {/* Expand button overlay */}
                                <div className="absolute top-2 right-2">
                                    <button
                                        onClick={handleMediaClick}
                                        className="bg-black bg-opacity-50 text-white p-1.5 rounded-full hover:bg-opacity-70 transition-all"
                                        title="Click to view full size"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                  d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
                                        </svg>
                                    </button>
                                </div>
                            </div>
                            <p className="text-sm text-blue-600 mt-2 text-center cursor-pointer hover:text-blue-800 underline"
                               onClick={handleMediaClick}>
                                🔍 Click to view full size
                            </p>
                        </div>
                    </div>
                );
            } else {
                // Generic file or unknown type
                return (
                    <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                        <svg className="w-12 h-12 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor"
                             viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                        </svg>
                        <p className="text-gray-500 mb-3">Prescription document available</p>
                        <button
                            onClick={handleMediaClick}
                            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                        >
                            Download/View Document
                        </button>
                    </div>
                );
            }
        }

        // Fallback
        return (
            <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <p className="text-gray-500">Prescription data loaded but no document available</p>
            </div>
        );
    };

    // Don't render if no prescription source is provided
    if (!patientId && !providedPrescriptionData) {
        return (
            <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <p className="text-gray-500">No prescription selected</p>
                <p className="text-sm text-gray-400 mt-1">Select a prescription to view its document</p>
            </div>
        );
    }

    return (
        <div className="w-full">
            {renderPrescriptionContent()}
        </div>
    );
}