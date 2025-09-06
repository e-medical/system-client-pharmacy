import React, { useState, useEffect, useCallback } from "react";
import {
    prescriptionService,
    getPrescriptionImage,
    extractPrescriptionData,
    extractImageUrl,
    isImageUrl,
    isPdfUrl,
    type PrescriptionResponse,
    type ApiResponse
} from "../../service/prescription/PrescriptionService";

interface PrescriptionPreviewProps {
    open: boolean;
    onClose: () => void;
    prescriptionId: string | null;
    showDetails?: boolean;
    allowFullscreen?: boolean;
}

interface LoadingState {
    prescription: boolean;
    media: boolean;
}

interface ErrorState {
    prescription: string | null;
    media: string | null;
}

export const PrescriptionPreview: React.FC<PrescriptionPreviewProps> = ({
                                                                            open,
                                                                            onClose,
                                                                            prescriptionId,
                                                                            showDetails = true,
                                                                            allowFullscreen = true,
                                                                        }) => {
    // State management
    const [prescription, setPrescription] = useState<PrescriptionResponse | null>(null);
    const [mediaUrl, setMediaUrl] = useState<string>("");
    const [loading, setLoading] = useState<LoadingState>({ prescription: false, media: false });
    const [errors, setErrors] = useState<ErrorState>({ prescription: null, media: null });
    const [retryCount, setRetryCount] = useState(0);
    const [isFullscreen, setIsFullscreen] = useState(false);

    // Reset state when modal opens/closes or prescriptionId changes
    const resetState = useCallback(() => {
        setPrescription(null);
        setMediaUrl("");
        setLoading({ prescription: false, media: false });
        setErrors({ prescription: null, media: null });
        setRetryCount(0);
        setIsFullscreen(false);
    }, []);

    // Fetch prescription data
    const fetchPrescriptionData = useCallback(async () => {
        if (!prescriptionId?.trim()) {
            setErrors(prev => ({ ...prev, prescription: "Invalid prescription ID" }));
            return;
        }

        try {
            setLoading(prev => ({ ...prev, prescription: true }));
            setErrors(prev => ({ ...prev, prescription: null }));

            console.log('Fetching prescription:', prescriptionId);

            const response: ApiResponse<any> = await prescriptionService.getPrescriptionById(prescriptionId);
            const prescriptionData = extractPrescriptionData(response);

            if (!prescriptionData) {
                throw new Error("Invalid prescription data received");
            }

            setPrescription(prescriptionData);
            console.log('Prescription loaded successfully:', prescriptionData);

            // Try to load media
            await loadPrescriptionMedia(prescriptionData);

        } catch (error: any) {
            console.error("Error fetching prescription:", error);

            const errorMessage = getErrorMessage(error);
            setErrors(prev => ({ ...prev, prescription: errorMessage }));
        } finally {
            setLoading(prev => ({ ...prev, prescription: false }));
        }
    }, [prescriptionId]);

    // Load prescription media
    const loadPrescriptionMedia = useCallback(async (prescriptionData: PrescriptionResponse) => {
        try {
            setLoading(prev => ({ ...prev, media: true }));
            setErrors(prev => ({ ...prev, media: null }));

            // First, try to extract image URL from prescription data
            let imageUrl = extractImageUrl(prescriptionData);

            if (imageUrl) {
                console.log('Using image URL from prescription data:', imageUrl);
                await validateMediaUrl(imageUrl);
                setMediaUrl(imageUrl);
                return;
            }

            // If no image URL in prescription data, try the dedicated image endpoint
            if (prescriptionData._id) {
                console.log('Fetching image from dedicated endpoint');
                imageUrl = await getPrescriptionImage(prescriptionData._id);

                if (imageUrl) {
                    await validateMediaUrl(imageUrl);
                    setMediaUrl(imageUrl);
                    return;
                }
            }

            throw new Error("No prescription media available");

        } catch (error: any) {
            console.error("Error loading prescription media:", error);
            setErrors(prev => ({ ...prev, media: error.message || "Failed to load prescription media" }));
        } finally {
            setLoading(prev => ({ ...prev, media: false }));
        }
    }, []);

    // Validate media URL
    const validateMediaUrl = useCallback((url: string): Promise<void> => {
        return new Promise((resolve, reject) => {
            if (!isValidUrl(url)) {
                reject(new Error("Invalid URL format"));
                return;
            }

            if (isImageUrl(url)) {
                const img = new Image();
                img.onload = () => resolve();
                img.onerror = () => reject(new Error("Image failed to load"));
                img.src = url;
            } else if (isPdfUrl(url)) {
                // For PDFs, just resolve as iframe will handle loading
                resolve();
            } else {
                // For other formats, assume valid
                resolve();
            }
        });
    }, []);

    // Utility functions
    const isValidUrl = (url: string): boolean => {
        try {
            new URL(url);
            return true;
        } catch {
            return false;
        }
    };

    const getErrorMessage = (error: any): string => {
        if (error.message?.includes('404')) {
            return "Prescription not found. It may have been deleted or moved.";
        }
        if (error.message?.includes('403')) {
            return "Access denied. You don't have permission to view this prescription.";
        }
        if (error.message?.includes('401')) {
            return "Authentication required. Please log in again.";
        }
        if (error.message?.includes('Network')) {
            return "Network error. Please check your connection and try again.";
        }
        return error.message || "An unexpected error occurred";
    };

    const formatDate = (dateString: string): string => {
        try {
            return new Date(dateString).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch {
            return dateString;
        }
    };

    // Event handlers
    const handleRetry = useCallback(() => {
        if (retryCount < 3) {
            setRetryCount(prev => prev + 1);
            fetchPrescriptionData();
        }
    }, [retryCount, fetchPrescriptionData]);

    const handleMediaClick = useCallback(() => {
        if (mediaUrl) {
            window.open(mediaUrl, "_blank", "noopener,noreferrer");
        }
    }, [mediaUrl]);

    const toggleFullscreen = useCallback(() => {
        setIsFullscreen(prev => !prev);
    }, []);

    const handleClose = useCallback(() => {
        setIsFullscreen(false);
        onClose();
    }, [onClose]);

    // Effects
    useEffect(() => {
        if (open && prescriptionId) {
            resetState();
            fetchPrescriptionData();
        } else if (!open) {
            resetState();
        }
    }, [open, prescriptionId, resetState, fetchPrescriptionData]);

    // Render functions
    const renderLoadingState = () => (
        <div className="flex items-center justify-center p-12">
            <div className="text-center">
                <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                <span className="text-gray-600 font-medium">
          {loading.prescription ? 'Loading prescription...' : 'Loading media...'}
        </span>
                {retryCount > 0 && (
                    <p className="text-sm text-gray-500 mt-2">Attempt {retryCount + 1}</p>
                )}
            </div>
        </div>
    );

    const renderErrorState = () => (
        <div className="text-center p-8">
            <div className="text-red-500 mb-4">
                <svg className="w-16 h-16 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
            </div>
            <p className="text-red-600 font-medium mb-2">Failed to Load Prescription</p>
            <p className="text-red-500 text-sm mb-6">{errors.prescription}</p>

            <div className="flex justify-center gap-3">
                {retryCount < 3 && (
                    <button
                        onClick={handleRetry}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        Retry ({3 - retryCount} attempts left)
                    </button>
                )}
                <button
                    onClick={handleClose}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                >
                    Close
                </button>
            </div>
        </div>
    );

    const renderPrescriptionDetails = () => {
        if (!showDetails || !prescription) return null;

        return (
            <div className="p-6 border-b border-gray-200 bg-gray-50">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Prescription Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                    {prescription.issuedDate && (
                        <div>
                            <span className="font-medium text-gray-700">Issued Date:</span>
                            <div className="text-gray-600">{formatDate(prescription.issuedDate)}</div>
                        </div>
                    )}
                    {prescription.expiryDate && (
                        <div>
                            <span className="font-medium text-gray-700">Expiry Date:</span>
                            <div className="text-gray-600">{formatDate(prescription.expiryDate)}</div>
                        </div>
                    )}
                    {prescription.status && (
                        <div>
                            <span className="font-medium text-gray-700">Status:</span>
                            <div>
                <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                    prescription.status === 'active'
                        ? 'bg-green-100 text-green-800'
                        : prescription.status === 'expired'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-gray-100 text-gray-800'
                }`}>
                  {prescription.status.charAt(0).toUpperCase() + prescription.status.slice(1)}
                </span>
                            </div>
                        </div>
                    )}
                    {prescription.doctorId && typeof prescription.doctorId === 'object' && (
                        <div className="md:col-span-2">
                            <span className="font-medium text-gray-700">Doctor:</span>
                            <div className="text-gray-600">
                                Dr. {prescription.doctorId.firstName} {prescription.doctorId.lastName}
                            </div>
                        </div>
                    )}
                    {prescription.patientId && typeof prescription.patientId === 'object' && (
                        <div className="md:col-span-2">
                            <span className="font-medium text-gray-700">Patient:</span>
                            <div className="text-gray-600">
                                {prescription.patientId.patientName}
                            </div>
                        </div>
                    )}
                </div>

                {prescription.medications && prescription.medications.length > 0 && (
                    <div className="mt-4">
                        <span className="font-medium text-gray-700">Medications:</span>
                        <div className="mt-2 space-y-2">
                            {prescription.medications.map((med, index) => (
                                <div key={med._id || index} className="bg-white p-3 rounded border">
                                    <div className="font-medium text-gray-800">{med.medicationName}</div>
                                    <div className="text-sm text-gray-600">
                                        {med.dosage} • {med.frequency} • {med.duration}
                                        {med.instructions && <div className="italic">Instructions: {med.instructions}</div>}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        );
    };

    const renderMediaContent = () => {
        if (loading.media || loading.prescription) {
            return renderLoadingState();
        }

        if (errors.media || !mediaUrl) {
            return (
                <div className="text-center p-8">
                    <svg className="w-16 h-16 text-gray-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <p className="text-gray-600 font-medium mb-1">No Prescription Media Available</p>
                    <p className="text-gray-500 text-sm">
                        {errors.media || "This prescription doesn't have an associated image or document"}
                    </p>
                </div>
            );
        }

        const isImage = isImageUrl(mediaUrl);
        const isPdf = isPdfUrl(mediaUrl);

        if (isImage) {
            return (
                <div className="text-center">
                    <div className="relative">
                        <img
                            src={mediaUrl}
                            alt="Prescription"
                            className="max-w-full max-h-[70vh] mx-auto rounded-lg shadow-lg cursor-pointer hover:opacity-95 transition-opacity"
                            onClick={handleMediaClick}
                            onError={() => setErrors(prev => ({ ...prev, media: "Failed to load image" }))}
                            style={{ objectFit: 'contain' }}
                        />
                        <div className="absolute top-2 right-2 flex gap-2">
                            {allowFullscreen && (
                                <button
                                    onClick={toggleFullscreen}
                                    className="bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-all"
                                    title="Toggle fullscreen"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                                    </svg>
                                </button>
                            )}
                            <button
                                onClick={handleMediaClick}
                                className="bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-all"
                                title="Open in new tab"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                            </button>
                        </div>
                    </div>
                    <p className="text-sm text-blue-600 mt-3 cursor-pointer hover:text-blue-800 underline" onClick={handleMediaClick}>
                        Click to view in full size
                    </p>
                </div>
            );
        }

        if (isPdf) {
            return (
                <div className="text-center">
                    <div className="relative">
                        <iframe
                            src={`${mediaUrl}#toolbar=1&navpanes=1&scrollbar=1&view=FitH`}
                            title="Prescription PDF"
                            className="w-full h-[70vh] rounded-lg border-2 border-gray-200"
                            onError={() => setErrors(prev => ({ ...prev, media: "Failed to load PDF" }))}
                        />
                        <div className="absolute top-2 right-2">
                            <button
                                onClick={handleMediaClick}
                                className="bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-all"
                                title="Open in new tab"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                            </button>
                        </div>
                    </div>
                    <div className="flex justify-center gap-4 mt-3 text-sm">
                        <button
                            onClick={handleMediaClick}
                            className="text-blue-600 hover:text-blue-800 underline"
                        >
                            Open in new tab
                        </button>
                        <a
                            href={mediaUrl}
                            download
                            className="text-green-600 hover:text-green-800 underline"
                        >
                            Download PDF
                        </a>
                    </div>
                </div>
            );
        }

        // Unsupported format
        return (
            <div className="text-center p-8">
                <svg className="w-16 h-16 text-orange-400 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-gray-600 font-medium mb-3">Unsupported File Format</p>
                <p className="text-gray-500 text-sm mb-4">Unable to preview this prescription format in the browser</p>
                <div className="flex justify-center gap-3">
                    <button
                        onClick={handleMediaClick}
                        className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                        Open File
                    </button>
                    <a
                        href={mediaUrl}
                        download
                        className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        Download
                    </a>
                </div>
            </div>
        );
    };

    if (!open) return null;

    const modalClasses = isFullscreen
        ? "fixed inset-0 z-50 bg-black bg-opacity-95 flex items-center justify-center p-4"
        : "fixed inset-0 z-50 bg-black bg-opacity-60 flex items-center justify-center p-4";

    const containerClasses = isFullscreen
        ? "bg-white rounded-xl shadow-2xl w-full h-full overflow-hidden"
        : "bg-white rounded-xl shadow-2xl w-full max-w-5xl max-h-[95vh] overflow-hidden";

    return (
        <div className={modalClasses}>
            <div className={containerClasses}>
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-gray-50">
                    <div className="flex items-center">
                        <h2 className="text-xl font-bold text-gray-800 mr-3">Prescription Preview</h2>
                        {prescriptionId && (
                            <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                ID: {prescriptionId}
              </span>
                        )}
                        {retryCount > 0 && (
                            <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs font-medium ml-2">
                Retry {retryCount}
              </span>
                        )}
                    </div>
                    <div className="flex items-center gap-2">
                        {allowFullscreen && !errors.prescription && (
                            <button
                                onClick={toggleFullscreen}
                                className="text-gray-500 hover:text-gray-700 p-2 rounded-full hover:bg-gray-200 transition-colors"
                                title={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                                </svg>
                            </button>
                        )}
                        <button
                            onClick={handleClose}
                            className="text-gray-500 hover:text-gray-700 p-2 rounded-full hover:bg-gray-200 transition-colors"
                            disabled={loading.prescription}
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className={`overflow-y-auto ${isFullscreen ? 'h-[calc(100%-140px)]' : 'max-h-[calc(95vh-140px)]'}`}>
                    {errors.prescription ? (
                        renderErrorState()
                    ) : (
                        <>
                            {renderPrescriptionDetails()}
                            <div className="p-6">
                                <div className="bg-gray-50 rounded-lg p-4 min-h-[400px]">
                                    {renderMediaContent()}
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Footer */}
                {!isFullscreen && (
                    <div className="flex justify-end p-6 border-t border-gray-200 bg-gray-50">
                        <button
                            onClick={handleClose}
                            className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                            disabled={loading.prescription}
                        >
                            Close
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PrescriptionPreview;