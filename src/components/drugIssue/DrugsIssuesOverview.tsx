import { useState, useEffect } from "react";
import DeleteConfirmationModal from "../DeleteConfirmationModal.tsx";
import DrugsIssueOverviewModal from "./DrugsIssueOverviewModal.tsx";
// import DrugsIssueOverviewEditModal from "./DrugsIssueOverviewEditModal.tsx";
// import DrugsIssueCreateModal from "./DrugsIssueCreateModal.tsx";
import {
    getAllDrugIssues,
    deleteDrugIssue,
    type DrugIssueData,
    type DrugIssueQueryParams
} from "../../service/drugissue/DrugIssueService.ts";


export default function DrugsIssuesOverview() {
    const [data, setData] = useState<DrugIssueData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [search, setSearch] = useState({
        drugId: '',
        patientId: '',
        prescriptionId: ''
    });
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [selectedItem, setSelectedItem] = useState<DrugIssueData | null>(null);
    const [deleteModalVisible, setDeleteModalVisible] = useState(false);
    const [showModal, setShowModal] = useState(false);
    // const [editModalOpen, setEditModalOpen] = useState(false);
    // const [editDrugIssue, setEditDrugIssue] = useState<DrugIssueData | null>(null);
    // const [issueModalOpen, setIssueModalOpen] = useState(false);
    // const [issueTarget, setIssueTarget] = useState<DrugIssueData | null>(null);


    const itemsPerPage = 5;


    // Fetch drug issues from API
    const fetchDrugIssues = async (params?: DrugIssueQueryParams) => {
        try {
            setLoading(true);
            setError(null);


            const queryParams: DrugIssueQueryParams = {
                page: currentPage,
                limit: itemsPerPage,
                sortBy: 'issuedDate',
                sortOrder: 'desc',
                ...params
            };


            const response = await getAllDrugIssues(queryParams);


            if (response.success) {
                setData(response.data);
                if (response.pagination) {
                    setTotalPages(response.pagination.pages);
                }
            } else {
                setError("Failed to fetch drug issues");
            }
        } catch (err) {
            console.error("Error fetching drug issues:", err);
            setError("Error loading drug issues. Please try again.");
        } finally {
            setLoading(false);
        }
    };


    // Initial data fetch
    useEffect(() => {
        fetchDrugIssues();
    }, [currentPage]);


    // Search functionality
    useEffect(() => {
        const searchTimeout = setTimeout(() => {
            if (search.patientId || search.drugId || search.prescriptionId) {
                setCurrentPage(1);
                fetchDrugIssues({
                    patientId: search.patientId,
                    drugId: search.drugId,
                    prescriptionId: search.prescriptionId
                });
            } else {
                fetchDrugIssues();
            }
        }, 500);


        return () => clearTimeout(searchTimeout);
    }, [search]);


    // Filter data based on search (client-side filtering for patient name)
    const filteredData = data.filter((item) => {
        const patientName = typeof item.patientId === 'object'
            ? item.patientId.patientName
            : '';
        return patientName.toLowerCase().includes(search.patientId.toLowerCase());
    });


    // const handleDeleteClick = (item: DrugIssueData) => {
    //     setSelectedItem(item);
    //     setDeleteModalVisible(true);
    // };


    const handleDeleteConfirm = async () => {
        if (!selectedItem) return;


        try {
            const response = await deleteDrugIssue(selectedItem._id);
            if (response.success) {
                await fetchDrugIssues();
                setDeleteModalVisible(false);
                setSelectedItem(null);
            }
        } catch (err) {
            console.error("Error deleting drug issue:", err);
            setError("Failed to delete drug issue");
        }
    };


    // const handleEditClick = (item: DrugIssueData) => {
    //     setEditDrugIssue(item);
    //     setEditModalOpen(true);
    // };


    // const handleEditSave = async () => {
    //     await fetchDrugIssues();
    // };


    // const handleIssueDrugs = async (details: { drugId: string; issuedQty: string }[]) => {
    //     if (!issueTarget) return;
    //
    //
    //     try {
    //         const updateData = {
    //             drugs: issueTarget.drugs.map(drug => ({
    //                 drugId: drug.drugId._id,
    //                 quantityIssued: parseInt(
    //                     details.find(d => d.drugId === drug.drugId._id)?.issuedQty ||
    //                     drug.quantityIssued.toString()
    //                 )
    //             }))
    //         };
    //
    //
    //         // const response = await updateDrugIssue(issueTarget._id, updateData);
    //
    //
    //         // if (response.success) {
    //         //     await fetchDrugIssues();
    //         //     setIssueModalOpen(false);
    //         //     setIssueTarget(null);
    //         // }
    //     } catch (err) {
    //         console.error("Error issuing drugs:", err);
    //         setError("Failed to issue drugs");
    //     }
    // };


    const handleViewClick = (item: DrugIssueData) => {
        setSelectedItem(item);
        setShowModal(true);
    };


    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-CA');
    };


    const getPatientName = (patientId: DrugIssueData['patientId']) => {
        return typeof patientId === 'object' ? patientId.patientName : 'Unknown Patient';
    };


    const getDrugsSummary = (drugs: DrugIssueData['drugs']) => {
        return drugs?.map(drug => drug.drugId?.drugName).join(', ') || 'N/A';
    };


    if (loading && data.length === 0) {
        return (
            <div className="p-2 border bg-white rounded-sm">
                <div className="flex justify-center items-center h-64">
                    <div className="text-center">
                        <span className="material-symbols-outlined animate-spin text-4xl text-gray-400 mb-2">refresh</span>
                        <p className="text-gray-500">Loading drug issues...</p>
                    </div>
                </div>
            </div>
        );
    }


    if (error) {
        return (
            <div className="p-2 border bg-white rounded-sm">
                <div className="flex justify-center items-center h-64">
                    <div className="text-center">
                        <span className="material-symbols-outlined text-4xl text-red-400 mb-2">error</span>
                        <p className="text-red-500">{error}</p>
                        <button
                            onClick={() => fetchDrugIssues()}
                            className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                        >
                            Retry
                        </button>
                    </div>
                </div>
            </div>
        );
    }


    return (
        <div className="p-2 border bg-white rounded-sm">
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold">Drugs Issues Overview</h2>
                <div className="relative w-64">
                    <span className="material-symbols-outlined absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                        search
                    </span>
                    <input
                        type="text"
                        placeholder="Search by Patient Name..."
                        value={search.patientId}
                        onChange={(e) => {
                            setSearch(prev => ({ ...prev, patientId: e.target.value }));
                            setCurrentPage(1);
                        }}
                        className="border border-secondary/20 rounded-2xl pl-10 pr-4 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-blue-200"
                    />
                </div>
            </div>


            {/* Table */}
            <div className="overflow-x-auto">
                <table className="min-w-full border-collapse border border-gray-300">
                    <thead>
                    <tr>
                        <th className="px-4 py-2 border font-medium text-[14px] border-gray-300">Issue ID</th>
                        <th className="px-4 py-2 border font-medium text-[14px] border-gray-300">Patient Name</th>
                        <th className="px-4 py-2 border font-medium text-[14px] border-gray-300">Drugs</th>
                        <th className="px-4 py-2 border font-medium text-[14px] border-gray-300">Issued Date</th>
                        <th className="px-4 py-2 border font-medium text-[14px] border-gray-300">Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {filteredData.map((item, index) => (
                        <tr key={index} className="border-t">
                            <td className="px-4 py-2 border font-medium text-[13px] border-gray-300">{item.propertyId}</td>
                            <td className="px-4 py-2 border font-medium text-[13px] border-gray-300">{getPatientName(item.patientId)}</td>
                            <td className="px-4 py-2 border font-medium text-[13px] border-gray-300">{getDrugsSummary(item.drugs)}</td>
                            <td className="px-4 py-2 border font-medium text-[13px] border-gray-300">{formatDate(item.issuedDate)}</td>
                            <td className="px-4 py-2 border font-medium text-[13px] border-gray-300">
                                <button
                                    onClick={() => handleViewClick(item)}
                                    className="w-full h-full flex items-center justify-center  text-green-800"
                                    title="View Details"
                                >
                                    <span className="material-symbols-outlined">visibility</span>
                                </button>

                                {/*<button*/}
                                {/*    onClick={() => handleEditClick(item)}*/}
                                {/*    className="text-green-500 hover:text-green-700 mr-2"*/}
                                {/*    title="Edit"*/}
                                {/*>*/}
                                {/*    <span className="material-symbols-outlined">edit</span>*/}
                                {/*</button>*/}
                                {/*<button*/}
                                {/*    onClick={() => handleDeleteClick(item)}*/}
                                {/*    className="text-red-500 hover:text-red-700"*/}
                                {/*    title="Delete"*/}
                                {/*>*/}
                                {/*    <span className="material-symbols-outlined">delete</span>*/}
                                {/*</button>*/}
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </table>
            </div>


            {/* Loading overlay for table updates */}
            {loading && data.length > 0 && (
                <div className="absolute inset-0 bg-white bg-opacity-70 flex justify-center items-center">
                    <span className="material-symbols-outlined animate-spin text-2xl text-gray-400">refresh</span>
                </div>
            )}


            {/* Pagination */}
            <div className="flex justify-end items-center gap-2 mt-6">
                <button
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1 || loading}
                    className="px-3 py-1 border rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Prev
                </button>
                {[...Array(totalPages)].map((_, i) => (
                    <button
                        key={i}
                        onClick={() => setCurrentPage(i + 1)}
                        disabled={loading}
                        className={`px-3 py-1 border rounded ${
                            currentPage === i + 1
                                ? "bg-secondary text-white"
                                : "bg-gray-100 hover:bg-gray-200"
                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                        {i + 1}
                    </button>
                ))}
                <button
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages || loading}
                    className="px-3 py-1 border rounded bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Next
                </button>
            </div>


            {/* Modals */}
            {deleteModalVisible && (
                <DeleteConfirmationModal
                    isOpen={deleteModalVisible}
                    onClose={() => setDeleteModalVisible(false)}
                    onConfirm={handleDeleteConfirm}
                />
            )}


            <DrugsIssueOverviewModal
                open={showModal}
                onClose={() => setShowModal(false)}
                drugIssueId={selectedItem?._id}
            />


            {/*<DrugsIssueOverviewEditModal*/}
            {/*    open={editModalOpen}*/}
            {/*    onClose={() => setEditModalOpen(false)}*/}
            {/*    drugIssueData={editDrugIssue}*/}
            {/*    onUpdate={handleEditSave}*/}
            {/*/>*/}


            {/*<DrugsIssueCreateModal*/}
            {/*    open={issueModalOpen}*/}
            {/*    onClose={() => setIssueModalOpen(false)}*/}
            {/*    prescriptionId={""}*/}
            {/*    patientId={""}*/}
            {/*/>*/}
        </div>
    );
}



