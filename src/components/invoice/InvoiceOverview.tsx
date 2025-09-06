import { useState } from "react";
import FilterDropdown from "../FilterDropdown.tsx";
import DeleteConfirmationModal from "../DeleteConfirmationModal.tsx";
import InvoicePrintModalProps from "./InvoicePrintModalProps.tsx";

const initialInvoices = [
    {
        invoiceId: "INV-001",
        patient: "Alice Johnson",
        doctor: "Dr. Smith",
        drugs: ["Panadol", "Metformin", "Aspirin"],
        quantity: 3,
        duration: "7 Days",
        totalCost: "LKR 4,500",
        date: "2024-06-10",
        state: "Printed",
    },
    {
        invoiceId: "INV-002",
        patient: "Bob Lee",
        doctor: "Dr. Wilson",
        drugs: ["Salbutamol"],
        quantity: 1,
        duration: "14 Days",
        totalCost: "LKR 2,200",
        date: "2024-06-15",
        state: "New",
    },
    {
        invoiceId: "INV-003",
        patient: "Charlie Stone",
        doctor: "Dr. Cooper",
        drugs: ["Aspirin", "Ibuprofen", "Ciprofloxacin", "Paracetamol"],
        quantity: 2,
        duration: "5 Days",
        totalCost: "LKR 3,000",
        date: "2024-06-18",
        state: "Waring",
    },
    {
        invoiceId: "INV-004",
        patient: "Emma Davis",
        doctor: "Dr. Taylor",
        drugs: ["Cetrizine"],
        quantity: 1,
        duration: "10 Days",
        totalCost: "LKR 1,800",
        date: "2024-06-20",
        state: "New",
    },
    {
        invoiceId: "INV-005",
        patient: "John Cena",
        doctor: "Dr. Hudson",
        drugs: ["Panadol", "Aspirin"],
        quantity: 2,
        duration: "3 Days",
        totalCost: "LKR 2,700",
        date: "2024-06-22",
        state: "Printed",
    },
];

export default function InvoiceOverview() {
    const [invoiceData, setInvoiceData] = useState(initialInvoices);
    const [searchTerm, setSearchTerm] = useState("");
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [selectedItem, setSelectedItem] = useState<any>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [showModal, setShowModal] = useState(false);
    const [invoiceFileUrl, setInvoiceFileUrl] = useState<string | null>(null);
    // New state to control if the modal is for direct printing
    const [isDirectPrinting, setIsDirectPrinting] = useState(false);
    const itemsPerPage = 5;

    const handleDeleteClick = (item: any) => {
        setSelectedItem(item);
        setDeleteModalVisible(true);
    };

    const handleDeleteConfirm = () => {
        if (selectedItem) {
            const filtered = invoiceData.filter(item => item !== selectedItem);
            setInvoiceData(filtered);
        }
        setSelectedItem(null);
        setDeleteModalVisible(false);
    };

    const getStateStyle = (state: string) => {
        switch (state.toLowerCase()) {
            case "new":
                return "bg-blue-100 text-blue-800";
            case "printed":
                return "bg-green-100 text-green-800";
            case "waring":
                return "bg-red-100 text-red-700";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    // --- Mock Backend Call ---
    // Replace this with your actual API call to fetch the PDF/image URL
    const getFileUrlFromBackend = async (invoiceId: string): Promise<string | null> => {
        console.log(`Fetching file for invoice ID: ${invoiceId}`);
        // Simulate an API call delay
        return new Promise((resolve) => {
            setTimeout(() => {
                if (invoiceId === "INV-001") {
                    resolve("https://via.placeholder.com/600x400.png?text=Invoice+Image");
                } else if (invoiceId === "INV-002") {
                    resolve("");
                }
                else {
                    resolve(null);
                }
            }, 500);
        });
    };

    const handleViewInvoice = async (item: any) => {
        setSelectedItem(item);
        setIsDirectPrinting(false); // Ensure it's not in direct print mode
        const url = await getFileUrlFromBackend(item.invoiceId);
        setInvoiceFileUrl(url);
        setShowModal(true);
    };

    const handleDirectPrintInvoice = async (item: any) => {
        setSelectedItem(item);
        setIsDirectPrinting(true); // Set to direct print mode
        const url = await getFileUrlFromBackend(item.invoiceId);
        setInvoiceFileUrl(url);
        setShowModal(true);
    };

    // This function will be called by the InvoicePrintModalProps when it's ready to print
    const handlePrintReady = () => {
        // The modal will handle the actual printing logic
        // This is just a callback to know when printing is complete
        console.log("Print process initiated by modal");
    };

    // This function will be called when print is completed or modal needs to close after direct print
    const handlePrintComplete = () => {
        if (isDirectPrinting) {
            // Close modal immediately after direct print
            setShowModal(false);
            setInvoiceFileUrl(null);
            setSelectedItem(null);
            setIsDirectPrinting(false);
        }
    };

    const filteredInvoices = invoiceData.filter(item =>
        item.invoiceId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.patient.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.doctor.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const totalPages = Math.ceil(filteredInvoices.length / itemsPerPage);
    const currentItems = filteredInvoices.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    return (
        <div className="p-2 border bg-white rounded-sm relative">
            <div className="flex flex-col md:flex-row justify-between items-center gap-2 mb-4">
                <h2 className="text-[20px] font-semibold w-full md:w-auto text-center md:text-left">
                    Invoice Overview
                </h2>

                <div className="flex justify-center w-full md:w-auto">
                    <input
                        type="text"
                        placeholder="Search Invoice"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="border text-[12px] border-gray-300 rounded-3xl px-3 py-2 w-80"
                    />
                </div>

                <div className="flex gap-2 w-full md:w-auto justify-center md:justify-end">
                    <FilterDropdown />
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="min-w-full text-[13px] table-auto border bg-white">
                    <thead className="bg-white">
                    <tr className="text-left">
                        {[
                            "Invoice ID", "Patient", "Doctor", "Drugs", "QTY",
                            "Duration", "Total Cost", "Date", "State", "Actions",
                        ].map((heading, index) => (
                            <th
                                key={index}
                                className="px-2 py-2 whitespace-nowrap font-medium text-[14px]"
                            >
                                {heading}
                            </th>
                        ))}
                    </tr>
                    </thead>
                    <tbody>
                    {currentItems.map((item, index) => (
                        <tr key={index} className="border-t">
                            <td className="px-2 py-2 whitespace-nowrap">{item.invoiceId}</td>
                            <td className="px-2 py-2 whitespace-nowrap">{item.patient}</td>
                            <td className="px-2 py-2 whitespace-nowrap">{item.doctor}</td>
                            <td className="px-2 py-2 whitespace-nowrap">
                                <div className="relative group cursor-pointer w-fit">
                                    {item.drugs[0]}
                                    {item.drugs.length > 1 && (
                                        <span className="text-gray-500 ml-1">+{item.drugs.length - 1}</span>
                                    )}
                                    <div className="absolute z-10 hidden group-hover:block bg-black text-white text-xs rounded px-2 py-1 mt-1 w-max max-w-xs">
                                        {item.drugs.join(", ")}
                                    </div>
                                </div>
                            </td>
                            <td className="px-2 py-2 whitespace-nowrap">{item.quantity}</td>
                            <td className="px-2 py-2 whitespace-nowrap">{item.duration}</td>
                            <td className="px-2 py-2 whitespace-nowrap">{item.totalCost}</td>
                            <td className="px-2 py-2 whitespace-nowrap">{item.date}</td>
                            <td className="px-2 py-2 whitespace-nowrap">
                                <span className={`text-[12px] px-2 py-1 rounded-full ${getStateStyle(item.state)}`}>
                                    {item.state}
                                </span>
                            </td>
                            <td className="px-2 py-2 whitespace-nowrap flex items-center gap-2">
                                <span
                                    className="material-symbols-outlined text-[16px] cursor-pointer"
                                    onClick={() => handleViewInvoice(item)}
                                >
                                    visibility
                                </span>
                                <span
                                    className="material-symbols-outlined text-[16px] cursor-pointer"
                                    onClick={() => handleDirectPrintInvoice(item)}
                                >
                                    print
                                </span>

                                <span
                                    className="material-symbols-outlined text-red-500 text-[16px] cursor-pointer"
                                    onClick={() => handleDeleteClick(item)}
                                >
                                    delete
                                </span>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination Controls */}
            <div className="flex justify-end items-center gap-2 mt-8">
                <button
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1 border rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
                >
                    Prev
                </button>
                {[...Array(totalPages)].map((_, i) => (
                    <button
                        key={i}
                        onClick={() => setCurrentPage(i + 1)}
                        className={`px-3 py-1 border rounded ${currentPage === i + 1 ? "bg-secondary text-white" : "bg-gray-100 hover:bg-gray-200"}`}
                    >
                        {i + 1}
                    </button>
                ))}
                <button
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 border rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
                >
                    Next
                </button>
            </div>

            {/* Delete Modal */}
            {deleteModalVisible && (
                <DeleteConfirmationModal
                    isOpen={deleteModalVisible}
                    onClose={() => setDeleteModalVisible(false)}
                    onConfirm={handleDeleteConfirm}
                />
            )}

            {/* Invoice Print Modal */}
            {showModal && selectedItem && (
                <InvoicePrintModalProps
                    open={showModal}
                    onClose={() => {
                        setShowModal(false);
                        setInvoiceFileUrl(null);
                        setSelectedItem(null);
                        setIsDirectPrinting(false);
                    }}
                    onPrint={handlePrintReady}
                    onPrintComplete={handlePrintComplete}
                    fileUrl={invoiceFileUrl}
                    isDirectPrinting={isDirectPrinting}
                />
            )}
        </div>
    );
}
