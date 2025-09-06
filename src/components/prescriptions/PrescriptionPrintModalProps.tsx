interface PrescriptionPrintModalProps {
    open: boolean,
    onClose: () => void,
    onPrint: () => void,
    prescriptionId?: string
}

export default function PrescriptionPrintModal({
                                                   open,
                                                   onClose,
                                                   onPrint
                                               }: PrescriptionPrintModalProps) {

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-60 flex items-center justify-center px-4">
            <div className="bg-white rounded-lg shadow-lg w-full max-w-3xl p-6 relative">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-gray-800">Prescription Overview</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-md">
                        ✕
                    </button>
                </div>

                {/* Invoice Toggle Section */}
                <div className="mb-6">

                    <div className="mt-4 p-4 bg-gray-50 rounded-md">
                        <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                            <p className="text-gray-500">Prescription PDF/Image will be displayed here</p>
                            <p className="text-sm text-gray-400 mt-2">Click to view full Prescription document</p>
                        </div>
                    </div>
                </div>

                {/* Footer Buttons */}
                <div className="flex justify-end gap-4">

                    <button
                        onClick={onClose}
                        className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded-lg"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onPrint}
                        className="bg-secondary  text-white px-4 py-2 rounded-lg"
                    >
                        Print Pdf
                    </button>
                </div>
            </div>
        </div>
    );
}
