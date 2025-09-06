import { useEffect, useState, useRef } from "react";

interface PrescriptionPrintModalProps {
    open: boolean;
    onClose: () => void;
    onPrint: () => void; // Called when manual print button is clicked
    onPrintComplete?: () => void; // Called when direct printing is complete
    fileUrl: string | null;
    isDirectPrinting: boolean; // New prop to indicate direct printing
}

export default function InvoicePrintModalProps({
                                                   open,
                                                   onClose,
                                                   onPrint,
                                                   onPrintComplete,
                                                   fileUrl,
                                                   isDirectPrinting,
                                               }: PrescriptionPrintModalProps) {
    const [fileType, setFileType] = useState<"pdf" | "image" | null>(null);
    const [isContentLoaded, setIsContentLoaded] = useState(false);
    const iframeRef = useRef<HTMLIFrameElement>(null);
    const imgRef = useRef<HTMLImageElement>(null);

    useEffect(() => {
        if (fileUrl) {
            if (fileUrl.toLowerCase().endsWith(".pdf")) {
                setFileType("pdf");
            } else if (fileUrl.toLowerCase().match(/\.(jpeg|jpg|gif|png|webp)$/)) {
                setFileType("image");
            } else {
                setFileType(null);
            }
        } else {
            setFileType(null);
        }
        setIsContentLoaded(false);
    }, [fileUrl]);

    // Handle the actual printing logic
    const handlePrint = () => {
        if (fileType === "pdf" && iframeRef.current) {
            try {
                const iframe = iframeRef.current;
                if (iframe.contentWindow) {
                    iframe.contentWindow.focus();
                    iframe.contentWindow.print();
                } else {
                    console.error("Cannot access iframe content window");
                    window.print();
                }
            } catch (error) {
                console.error("Error printing PDF:", error);
                window.print();
            }
        } else if (fileType === "image" || !fileType) {
            // For images or unsupported types, print the whole window
            window.print();
        }
    };

    // Effect to handle direct printing when content is loaded
    useEffect(() => {
        if (open && fileUrl && isDirectPrinting && isContentLoaded) {
            // Small delay to ensure content is fully rendered
            const printTimeout = setTimeout(() => {
                handlePrint();
                // Notify parent that direct printing is complete
                if (onPrintComplete) {
                    onPrintComplete();
                }
            }, 500);

            return () => clearTimeout(printTimeout);
        }
    }, [open, fileUrl, isDirectPrinting, isContentLoaded, onPrintComplete]);

    // Handle content loading
    const handleContentLoad = () => {
        setIsContentLoaded(true);
    };

    // Handle manual print button click
    const handleManualPrint = () => {
        handlePrint();
        onPrint(); // Notify parent about manual print action
    };

    if (!open) return null;

    // Apply classes to hide or position off-screen if direct printing
    const modalClasses = `fixed inset-0 z-50 bg-black bg-opacity-60 flex items-center justify-center px-4 ${
        isDirectPrinting ? 'opacity-0 pointer-events-none' : ''
    }`;

    // For direct printing, we can place it off-screen to avoid visual flicker
    const contentClasses = `bg-white rounded-lg shadow-lg w-full max-w-3xl p-6 relative ${
        isDirectPrinting ? 'absolute top-[-9999px] left-[-9999px]' : ''
    }`;

    return (
        <div className={modalClasses}>
            <div className={contentClasses}>
                {/* Only show header and buttons if not direct printing */}
                {!isDirectPrinting && (
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold text-gray-800">Invoice Overview</h2>
                        <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-md">
                            ✕
                        </button>
                    </div>
                )}

                {/* Invoice Display Section */}
                <div className="mb-6">
                    <div className="mt-4 p-4 bg-gray-50 rounded-md">
                        <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-8 text-center flex justify-center items-center h-[500px]">
                            {fileUrl ? (
                                fileType === "pdf" ? (
                                    <iframe
                                        ref={iframeRef}
                                        src={fileUrl}
                                        className="w-full h-full border-none"
                                        title="Invoice PDF"
                                        onLoad={handleContentLoad}
                                    />
                                ) : fileType === "image" ? (
                                    <img
                                        ref={imgRef}
                                        src={fileUrl}
                                        alt="Invoice"
                                        className="max-w-full max-h-full object-contain"
                                        onLoad={handleContentLoad}
                                    />
                                ) : (
                                    <div>
                                        <p className="text-gray-500">Unsupported file type or no file available.</p>
                                        {/* Mark as loaded even for unsupported types */}
                                        {setTimeout(() => setIsContentLoaded(true), 100)}
                                    </div>
                                )
                            ) : (
                                <p className="text-gray-500">Loading invoice...</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Only show footer buttons if not direct printing */}
                {!isDirectPrinting && (
                    <div className="flex justify-end gap-4">
                        <button
                            onClick={onClose}
                            className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleManualPrint}
                            className="bg-secondary text-white px-4 py-2 rounded-lg"
                            disabled={!isContentLoaded}
                        >
                            Print Pdf
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}