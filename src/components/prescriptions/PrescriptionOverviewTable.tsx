import { useState, useEffect } from "react";
import PrescriptionPrintModal from "./PrescriptionPrintModalProps.tsx";
import DeleteConfirmationModal from "../DeleteConfirmationModal.tsx";
import DrugsIssueCreateModal from "../drugIssue/DrugsIssueCreateModal.tsx"; // Import the drug issue modal
import {
    getPrescriptions,
    deletePrescription,
    updatePrescription,
} from "../../service/prescription/PrescriptionService.ts";
import type { PrescriptionData, PrescriptionQueryParams } from "../../service/prescription/PrescriptionService.ts";
import type { DrugIssueData } from "../../service/drugissue/DrugIssueService.ts";

// Enhanced Type to match service data
interface EnhancedPrescription extends PrescriptionData {
    id?:string;
    name?: string;
    age?: number;
    gender?: "Male" | "Female";
    doctor?: string;
    drug?: string[];
    duration?: string;
    date?: string;
    state?: "New" | "Checked";
}

export default function PrescriptionOverviewTable() {
    const [search, setSearch] = useState("");
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    // Modal states
    const [showModal, setShowModal] = useState(false);
    const [showDrugIssueModal, setShowDrugIssueModal] = useState(false);
    const [selectedPrescription, setSelectedPrescription] = useState<any>(null);
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [prescriptionToDelete, setPrescriptionToDelete] = useState<EnhancedPrescription | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const itemsPerPage = 5;

    useEffect(() => {
        fetchPrescriptions();
    }, [currentPage, search]);

    const fetchPrescriptions = async () => {
        try {
            setLoading(true);
            setError(null);

            const params: PrescriptionQueryParams = {
                page: currentPage,
                limit: itemsPerPage,
                search: search.trim() || undefined,
                sortBy: 'createdAt',
                sortOrder: 'desc'
            };

            const response: any = await getPrescriptions(params);
            console.log(response);

            if (response.prescriptions) {
                setData(response?.prescriptions);
                setTotalPages(response.pagination?.pages || 1);
            } else {
                setData([]);
                setTotalPages(1);
            }
        } catch (err: any) {
            console.error("Error fetching prescriptions:", err);
            setError("Failed to load prescriptions");
            setData([]);
        } finally {
            setLoading(false);
        }
    };

    const handleToggle = async (prescription: any) => {
        try {
            // If prescription is already checked, do nothing
            if (prescription.state === "Checked") return;

            console.log('Opening drug issue modal for prescription:', prescription);

            // Set the selected prescription for the drug issue modal
            setSelectedPrescription(prescription);
            setShowDrugIssueModal(true);

        } catch (err: any) {
            console.error("Error opening drug issue modal:", err);
            setError("Failed to open drug issue form");
        }
    };

    const handleDrugIssueComplete = async (issuedDrugs: DrugIssueData[]) => {
        try {
            console.log('Drugs issued successfully:', issuedDrugs);

            // Update the prescription status to "Checked" after successful drug issue
            if (selectedPrescription) {
                await updatePrescription(selectedPrescription._id, {
                    // Add status field to your prescription schema if needed

                });

                // Update local state to reflect the change
                setData(prev =>
                    prev.map(item =>
                        item._id === selectedPrescription._id
                            ? { ...item, state: "Checked" }
                            : item
                    )
                );
            }

            // Close the modal
            setShowDrugIssueModal(false);
            setSelectedPrescription(null);

            // Show success message
            // You can implement a toast notification here
            console.log(`Successfully issued ${issuedDrugs.length} drug(s)`);

        } catch (err: any) {
            console.error("Error updating prescription status:", err);
            setError("Drugs issued but failed to update prescription status");
        }
    };

    const handleDelete = async () => {
        if (!prescriptionToDelete) return;

        try {
            setIsDeleting(true);
            const response = await deletePrescription(prescriptionToDelete._id);

            if (response.success) {
                // Remove from local data
                setData(prev => prev.filter(item => item._id !== prescriptionToDelete._id));
                setDeleteModalVisible(false);
                setPrescriptionToDelete(null);

                // Refresh data if current page becomes empty
                if (data.length === 1 && currentPage > 1) {
                    setCurrentPage(prev => prev - 1);
                } else {
                    fetchPrescriptions();
                }
            } else {
                setError("Failed to delete prescription");
            }
        } catch (err: any) {
            console.error("Error deleting prescription:", err);
            setError("Failed to delete prescription");
        } finally {
            setIsDeleting(false);
        }
    };

    // const handleView = async (prescription: any) => {
    //     try {
    //         // Fetch detailed prescription data if needed
    //         const response = await getPrescriptionById(prescription._id);
    //         if (response.prescription) {
    //             setSelectedPrescription(prescription);
    //             setShowModal(true);
    //         }
    //     } catch (err: any) {
    //         console.error("Error fetching prescription details:", err);
    //         setError("Failed to load prescription details");
    //     }
    // };

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
    };

    const handleSearchChange = (value: string) => {
        setSearch(value);
        setCurrentPage(1); // Reset to first page when searching
    };

    // Debounce search to avoid too many API calls
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (search !== undefined) {
                fetchPrescriptions();
            }
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [search]);

    // Helper function to get the appropriate styling for the check icon
    const getCheckIconStyle = (item: any) => {
        if (item.state === "Checked") {
            return "text-green-700 cursor-not-allowed opacity-50";
        }
        return "text-green-600 cursor-pointer hover:text-green-700";
    };

    // Helper function to get the appropriate title for the check icon
    const getCheckIconTitle = (item: any) => {
        if (item.state === "Checked") {
            return "Already processed - Drugs issued";
        }
        return "Issue drugs for this prescription";
    };

    return (
        <div className="p-2 bg-white rounded-sm">
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">Prescription Overview</h2>
                <div className="relative w-64">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                        search
                    </span>
                    <input
                        type="text"
                        placeholder="Search prescriptions..."
                        value={search}
                        onChange={(e) => handleSearchChange(e.target.value)}
                        className="border border-secondary/20 rounded-2xl pl-10 pr-4 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-200"
                        disabled={loading}
                    />
                </div>
            </div>

            {/* Error Display */}
            {error && (
                <div className="mb-4 p-3 bg-red-100 text-red-800 rounded border border-red-200 flex justify-between items-center">
                    <span className="text-sm">{error}</span>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={fetchPrescriptions}
                            className="text-red-600 hover:text-red-800 text-sm underline"
                        >
                            Retry
                        </button>
                        <button
                            onClick={() => setError(null)}
                            className="text-red-600 hover:text-red-800"
                        >
                            ×
                        </button>
                    </div>
                </div>
            )}

            {/* Loading State */}
            {loading && (
                <div className="mb-4 p-3 bg-blue-100 text-blue-800 rounded border border-blue-200">
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-sm">Loading prescriptions...</span>
                    </div>
                </div>
            )}

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="min-w-full table-auto text-sm">
                    <thead>
                    <tr className="text-left border-b">
                        {[
                            "Patient Name",
                            "Patient NIC",
                            "Patient Mobile",
                            "Doctor Name",
                            "Prescription Id",
                            "Date",
                            "Actions",
                        ].map((h, i) => (
                            <th key={i} className="px-4 py-2 whitespace-nowrap font-medium">
                                {h}
                            </th>
                        ))}
                    </tr>
                    </thead>
                    <tbody>
                    {!loading && data.length === 0 ? (
                        <tr>
                            <td colSpan={7} className="px-4 py-8 text-center text-gray-500">
                                {search ? "No prescriptions found matching your search" : "No prescriptions available"}
                            </td>
                        </tr>
                    ) : (
                        data.map((item) => (
                            <tr
                                key={item._id}
                                className="border-b hover:bg-gray-50 transition-colors"
                            >
                                <td className="px-4 py-2">{item.patientId?.patientName || 'N/A'}</td>
                                <td className="px-4 py-2">{item.patientId?.patientNIC || 'N/A'}</td>
                                <td className="px-4 py-2">{item.patientId?.patientPhone || 'N/A'}</td>
                                <td className="px-4 py-2">{item.doctorId?.firstName || 'N/A'}</td>
                                <td className="px-4 py-2">{item.id || 'N/A'}</td>
                                <td className="px-4 py-2">
                                    {item.issuedDate ? new Date(item.issuedDate).toISOString().split('T')[0] : 'N/A'}
                                </td>

                                {/* Actions */}
                                <td className="px-4 py-2 flex gap-3 items-center">
                                    {/* View */}
                                    {/*<span*/}
                                    {/*    className="material-symbols-outlined text-[15px] text-gray-600 cursor-pointer hover:text-black"*/}
                                    {/*    onClick={() => handleView(item)}*/}
                                    {/*    title="View prescription details"*/}
                                    {/*>*/}
                                    {/*        visibility*/}
                                    {/*    </span>*/}

                                    {/* Check/Issue Drugs */}
                                    <span
                                        className={`material-symbols-outlined text-[15px] transition-colors ${getCheckIconStyle(item)}`}
                                        onClick={() => {
                                            if (item.state !== "Checked") {
                                                handleToggle(item);
                                            }
                                        }}
                                        title={getCheckIconTitle(item)}
                                    >
                                            check
                                        </span>

                                    {/* Delete */}
                                    <span
                                        className="material-symbols-outlined text-[15px] text-red-500 cursor-pointer hover:text-red-700"
                                        onClick={() => {
                                            setPrescriptionToDelete(item);
                                            setDeleteModalVisible(true);
                                        }}
                                        title="Delete prescription"
                                    >
                                            delete
                                        </span>
                                </td>
                            </tr>
                        ))
                    )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex justify-end items-center gap-2 mt-4">
                    <button
                        onClick={() => handlePageChange(Math.max(currentPage - 1, 1))}
                        disabled={currentPage === 1 || loading}
                        className="px-3 py-1 border rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Prev
                    </button>
                    {[...Array(totalPages)].map((_, i) => (
                        <button
                            key={i}
                            onClick={() => handlePageChange(i + 1)}
                            disabled={loading}
                            className={`px-3 py-1 border rounded ${
                                currentPage === i + 1
                                    ? "bg-secondary text-white"
                                    : "bg-gray-100 hover:bg-gray-200"
                            } disabled:opacity-50`}
                        >
                            {i + 1}
                        </button>
                    ))}
                    <button
                        onClick={() => handlePageChange(Math.min(currentPage + 1, totalPages))}
                        disabled={currentPage === totalPages || loading}
                        className="px-3 py-1 border rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Next
                    </button>
                </div>
            )}

            {/* Summary Info */}
            {!loading && data.length > 0 && (
                <div className="mt-4 text-sm text-gray-600 text-right">
                    Showing page {currentPage} of {totalPages}
                </div>
            )}

            {/* Modals */}
            {/* Prescription Print Modal */}
            <PrescriptionPrintModal
                open={showModal}
                onClose={() => {
                    setShowModal(false);
                    setSelectedPrescription(null);
                }}
                onPrint={() => window.print()}
                prescriptionId={selectedPrescription?._id}
            />

            {/* Drug Issue Create Modal */}
            <DrugsIssueCreateModal
                open={showDrugIssueModal}
                onClose={() => {
                    setShowDrugIssueModal(false);
                    setSelectedPrescription(null);
                }}
                onIssue={handleDrugIssueComplete}
                patientId={selectedPrescription?.patientId?._id}
                prescriptionId={selectedPrescription?.id}
            />

            {/* Delete Confirmation Modal */}
            <DeleteConfirmationModal
                isOpen={deleteModalVisible}
                onClose={() => {
                    setDeleteModalVisible(false);
                    setPrescriptionToDelete(null);
                }}
                onConfirm={handleDelete}
                title="Delete Prescription"
                message={`Are you sure you want to delete this prescription?`}
                isLoading={isDeleting}
            />
        </div>
    );
}