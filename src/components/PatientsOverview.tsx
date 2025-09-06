import { useState, useEffect } from "react";
import DeleteConfirmationModal from "../components/DeleteConfirmationModal";
import PrescriptionDetailsModal from "../components/PrescriptionDetailsModal";
import FilterDropdown from "./FilterDropdown.tsx";
import {
    getAllPatients,
    type Patient as APIPatient
} from "../service/paitent/PaitentService.ts";

interface DrugDetail {
    brandName: string;
    drugName: string;
    frequency: string;
    strength: string;
    dosage: string;
    duration: string;
    issueQty: number;
}

// Extended interface to match your table structure and modal requirements
interface PatientDisplay extends APIPatient {
    // Original modal interface requirements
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

    // Additional fields
    status?: string;
}

export default function PatientsOverview() {
    const [search, setSearch] = useState("");
    const [data, setData] = useState<PatientDisplay[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [, setTotalCount] = useState(0);
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [prescriptionModalVisible, setPrescriptionModalVisible] = useState(false);
    const [selectedPatient, setSelectedPatient] = useState<PatientDisplay | null>(null);
    const [patientToDelete, setPatientToDelete] = useState<PatientDisplay | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const itemsPerPage = 5;

    useEffect(() => {
        fetchPatients();
    }, [currentPage, search]);

    const fetchPatients = async () => {
        try {
            setLoading(true);
            setError(null);

            const params = {
                page: currentPage,
                limit: itemsPerPage,
                isActive: true,
                sortField: 'createdAt',
                sortOrder: 'desc' as const,
                ...(search.trim() && { nic: search.trim() })
            };

            const response = await getAllPatients(params);

            if (response?.patients) {
                // Transform API data to match display interface
                const transformedPatients: PatientDisplay[] = response.patients.map((patient: APIPatient) => {
                    // Safely generate prescription ID
                    const patientId = patient._id || patient._id || Math.random().toString(36).substr(2, 9);
                    const prescriptionId = `RX${patientId.toString().slice(-8)}`;

                    return {
                        ...patient,
                        // Map API fields to modal interface requirements
                        name: patient.patientName || 'Unknown',
                        nic: patient.patientNIC || 'N/A',
                        email: patient.patientEmail || '',
                        contact: patient.patientPhone || 'N/A',
                        address: patient.patientAddress || '',
                        age: patient.patientAge?.toString() || '',

                        // Add default values for fields not in API
                        doctor: "Dr. TBD", // You may want to add this to your API
                        prescriptionId, // Generate from patient ID
                        status: patient.activeStatus ? "Active" : "Inactive",
                        date: patient.createdAt ? new Date(patient.createdAt).toLocaleDateString('en-CA') : new Date().toLocaleDateString('en-CA'),
                        time: patient.createdAt ? new Date(patient.createdAt).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: true
                        }) : new Date().toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: true
                        }),
                        issuedBy: "System", // You may want to add this to your API
                        drugs: [], // You may want to fetch this from prescriptions API
                        channelNumber: `CH${Math.floor(Math.random() * 1000)}`, // Generate or fetch from API
                        channelFee: "1500", // You may want to add this to your API
                        issueTime: patient.createdAt ? new Date(patient.createdAt).toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: true
                        }) : new Date().toLocaleTimeString('en-US', {
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: true
                        })
                    };
                });

                setData(transformedPatients);

                if (response.pagination) {
                    setTotalPages(response.pagination.totalPages);
                    setTotalCount(response.pagination.totalCount);
                }
            } else {
                setData([]);
                setTotalPages(1);
                setTotalCount(0);
            }
        } catch (err: any) {
            console.error("Error fetching patients:", err);
            setError("Failed to load patients");
            setData([]);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!patientToDelete) return;

        try {
            setIsDeleting(true);
            // You would implement deletePatient API call here
            // const response = await deletePatient(patientToDelete._id);

            // For now, just remove from local data
            setData(prev => prev.filter(item => item._id !== patientToDelete._id));
            setDeleteModalVisible(false);
            setPatientToDelete(null);

            // Refresh data if current page becomes empty
            if (data.length === 1 && currentPage > 1) {
                setCurrentPage(prev => prev - 1);
            } else {
                fetchPatients();
            }
        } catch (err: any) {
            console.error("Error deleting patient:", err);
            setError("Failed to delete patient");
        } finally {
            setIsDeleting(false);
        }
    };

    const handleView = async (patient: PatientDisplay) => {
        try {
            setSelectedPatient(patient);
            setPrescriptionModalVisible(true);
        } catch (err: any) {
            console.error("Error viewing patient details:", err);
            setError("Failed to load patient details");
        }
    };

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
                fetchPatients();
            }
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [search]);

    return (
        <div className="p-2 bg-white rounded-sm">
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">Patients Overview</h2>
                <div className="flex items-center gap-3">
                    <div className="relative w-64">
                        <span className="material-symbols-outlined absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                            search
                        </span>
                        <input
                            type="text"
                            placeholder="Search patients..."
                            value={search}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            className="border border-secondary/20 rounded-2xl pl-10 pr-4 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-200"
                            disabled={loading}
                        />
                    </div>
                    <FilterDropdown />
                </div>
            </div>

            {/* Error Display */}
            {error && (
                <div className="mb-4 p-3 bg-red-100 text-red-800 rounded border border-red-200 flex justify-between items-center">
                    <span className="text-sm">{error}</span>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={fetchPatients}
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
                        <span className="text-sm">Loading patients...</span>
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
                            "Patient Email",
                            "Patient Address",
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
                                {search ? "No patients found matching your search" : "No patients available"}
                            </td>
                        </tr>
                    ) : (
                        data.map((item) => (
                            <tr
                                key={item._id}
                                className="border-b hover:bg-gray-50 transition-colors"
                            >
                                <td className="px-4 py-2">{item.name || 'N/A'}</td>
                                <td className="px-4 py-2">{item.nic || 'N/A'}</td>
                                <td className="px-4 py-2">{item.contact || 'N/A'}</td>
                                <td className="px-4 py-2">{item.email || 'N/A'}</td>
                                <td className="px-4 py-2 max-w-xs truncate" title={item.address}>
                                    {item.address || 'N/A'}
                                </td>
                                <td className="px-4 py-2">{item.date}</td>

                                {/* Actions */}
                                <td className="px-4 py-2 flex gap-3 items-center">
                                    {/* View */}
                                    <span
                                        className="material-symbols-outlined text-[15px] text-gray-600 cursor-pointer hover:text-black"
                                        onClick={() => handleView(item)}
                                        title="View patient details"
                                    >
                                            visibility
                                        </span>

                                    {/* Edit */}
                                    <span
                                        className="material-symbols-outlined text-[15px] text-gray-600 cursor-pointer hover:text-blue-700"
                                        title="Edit patient"
                                    >
                                            edit
                                        </span>

                                    {/* Delete */}
                                    <span
                                        className="material-symbols-outlined text-[15px] text-red-500 cursor-pointer hover:text-red-700"
                                        onClick={() => {
                                            setPatientToDelete(item);
                                            setDeleteModalVisible(true);
                                        }}
                                        title="Delete patient"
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
            {prescriptionModalVisible && selectedPatient && (
                <PrescriptionDetailsModal
                    open={prescriptionModalVisible}
                    onClose={() => setPrescriptionModalVisible(false)}
                    data={selectedPatient}
                />
            )}

            <DeleteConfirmationModal
                isOpen={deleteModalVisible}
                onClose={() => {
                    setDeleteModalVisible(false);
                    setPatientToDelete(null);
                }}
                onConfirm={handleDelete}
                title="Delete Patient"
                message={`Are you sure you want to delete patient ${patientToDelete?.name}?`}
                isLoading={isDeleting}
            />
        </div>
    );
}