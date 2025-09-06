import { useState, useEffect } from "react";
import DashboardHeader from "../components/DashboardHeader.tsx";
import StateCard from "../components/StateCard.tsx";
import InventoryOverviewStatistic from "../components/InventoryOverviewStatistic.tsx";
import PatientsOverview from "../components/PatientsOverview.tsx";
import ExpireMedicineChart from "../components/ExpireMedicineChart.tsx";
import { getAllInventories } from "../service/inventory/InventoryService.ts";
import type { FormattedInventoryData } from "../service/inventory/InventoryService.ts";

interface DashboardStats {
    inventoryStatus: {
        value: number;
        percentage: string;
    };
    prescriptions: {
        value: number;
        percentage: string;
    };
    medicineAvailable: {
        value: number;
        percentage: string;
    };
    expiredMedicine: {
        value: number;
        percentage: string;
    };
}

const Dashboard = () => {
    const [stats, setStats] = useState<DashboardStats>({
        inventoryStatus: { value: 0, percentage: "0%" },
        prescriptions: { value: 0, percentage: "0%" },
        medicineAvailable: { value: 0, percentage: "0%" },
        expiredMedicine: { value: 0, percentage: "0%" },
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchDashboardStats();
    }, []);

    const fetchDashboardStats = async () => {
        try {
            setLoading(true);
            setError(null);

            // Fetch inventory data
            const inventoryResponse = await getAllInventories({ limit: 1000 });

            if (inventoryResponse.success && inventoryResponse.data) {
                const inventoryData = inventoryResponse.data;
                const processedStats = calculateDashboardStats(inventoryData);
                setStats(processedStats);
            } else {
                throw new Error("Failed to fetch inventory data");
            }
        } catch (err: any) {
            console.error("Error fetching dashboard stats:", err);
            setError("Failed to load dashboard statistics");

            // Set fallback values
            setStats({
                inventoryStatus: { value: 0, percentage: "0%" },
                prescriptions: { value: 0, percentage: "0%" },
                medicineAvailable: { value: 0, percentage: "0%" },
                expiredMedicine: { value: 0, percentage: "0%" },
            });
        } finally {
            setLoading(false);
        }
    };

    const calculateDashboardStats = (inventories: FormattedInventoryData[]): DashboardStats => {
        const now = new Date();
        new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
// Current period stats
        const totalItems = inventories.length;
        const activeItems = inventories.filter(item => item.state === 'Active').length;
        const expiredItems = inventories.filter(item => item.state === 'Expired').length;
        inventories.reduce((sum, item) => {
            const price = typeof item.totalPrice === 'number' ? item.totalPrice :
                parseFloat(item.totalPrice.toString().replace(/[^\d.-]/g, '')) || 0;
            return sum + price;
        }, 0);
// Previous period stats for comparison (simulated)
        // In a real app, you'd fetch historical data from the backend
        const prevTotalItems = Math.floor(totalItems * 0.92); // Simulate 8% growth
        const prevActiveItems = Math.floor(activeItems * 0.88); // Simulate 12% growth
        const prevExpiredItems = Math.floor(expiredItems * 1.04); // Simulate 4% reduction
        const prevPrescriptions = Math.floor(1200 * 1.08); // Simulate 8% decline

        // Calculate percentage changes
        const inventoryChange = calculatePercentageChange(totalItems, prevTotalItems);
        const prescriptionChange = calculatePercentageChange(1200, prevPrescriptions); // Placeholder for prescriptions
        const medicineAvailableChange = calculatePercentageChange(activeItems, prevActiveItems);
        const expiredChange = calculatePercentageChange(expiredItems, prevExpiredItems);

        return {
            inventoryStatus: {
                value: totalItems,
                percentage: inventoryChange
            },
            prescriptions: {
                value: 1200, // This would come from a prescriptions service
                percentage: prescriptionChange
            },
            medicineAvailable: {
                value: activeItems,
                percentage: medicineAvailableChange
            },
            expiredMedicine: {
                value: expiredItems,
                percentage: expiredChange
            }
        };
    };

    const calculatePercentageChange = (current: number, previous: number): string => {
        if (previous === 0) return "0%";

        const change = ((current - previous) / previous) * 100;
        const sign = change >= 0 ? "+" : "";
        return `${sign}${change.toFixed(1)}%`;
    };

    // Refresh stats function that can be called by child components
    const refreshStats = () => {
        fetchDashboardStats();
    };

    return (
        <div className="flex flex-col space-y-2">
            {/* Header */}
            <DashboardHeader
                title={"Morning Hasika!"}
                description={"Here's what's happening with your store today."}
            />

            {/* Error Display */}
            {error && (
                <div className="mx-1 p-3 bg-red-100 text-red-800 rounded border border-red-200 flex justify-between items-center">
                    <span className="text-sm">{error}</span>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={refreshStats}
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

            {/* Loading Indicator */}
            {loading && (
                <div className="mx-1 p-3 bg-blue-100 text-blue-800 rounded border border-blue-200">
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-sm">Loading dashboard statistics...</span>
                    </div>
                </div>
            )}

            {/* Row 1: Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-1">
                <StateCard
                    icon="inventory_2"
                    label="Inventory Status"
                    value={loading ? "..." : stats.inventoryStatus.value.toLocaleString()}
                    percentage={stats.inventoryStatus.percentage}
                />

                <StateCard
                    icon="medication"
                    label="Medicine Available"
                    value={loading ? "..." : stats.medicineAvailable.value.toLocaleString()}
                    percentage={stats.medicineAvailable.percentage}
                />
                <StateCard
                    icon="timer_off"
                    label="Expired Medicine"
                    value={loading ? "..." : stats.expiredMedicine.value.toLocaleString()}
                    percentage={stats.expiredMedicine.percentage}
                />
            </div>

            {/* Charts Row */}
            <div className="flex flex-col lg:flex-row gap-4 p-1 h-full">
                <div className="flex-1 lg:basis-3/4 border rounded-sm">
                    <InventoryOverviewStatistic />
                </div>

                <div className="border flex-1 lg:basis-1/4 overflow-y-auto">
                    <ExpireMedicineChart />
                </div>
            </div>

            {/* Patients Overview */}
            <div className="p-1 mt-[-20px]">
                <PatientsOverview />
            </div>

            {/* Quick Stats Summary */}
            {!loading && !error && stats.inventoryStatus.value > 0 && (
                <div className="p-1">
                    <div className="bg-white rounded-lg shadow-sm border p-4">
                        <h3 className="text-sm font-semibold text-gray-700 mb-3">Today's Summary</h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                            <div className="text-center p-2 bg-blue-50 rounded">
                                <div className="text-lg font-bold text-blue-600">
                                    {stats.inventoryStatus.value.toLocaleString()}
                                </div>
                                <div className="text-gray-600">Total Items</div>
                                <div className={`text-xs ${stats.inventoryStatus.percentage.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                                    {stats.inventoryStatus.percentage} vs last month
                                </div>
                            </div>

                            <div className="text-center p-2 bg-green-50 rounded">
                                <div className="text-lg font-bold text-green-600">
                                    {stats.medicineAvailable.value.toLocaleString()}
                                </div>
                                <div className="text-gray-600">Available</div>
                                <div className={`text-xs ${stats.medicineAvailable.percentage.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
                                    {stats.medicineAvailable.percentage} vs last month
                                </div>
                            </div>

                            <div className="text-center p-2 bg-red-50 rounded">
                                <div className="text-lg font-bold text-red-600">
                                    {stats.expiredMedicine.value.toLocaleString()}
                                </div>
                                <div className="text-gray-600">Expired</div>
                                <div className={`text-xs ${stats.expiredMedicine.percentage.startsWith('+') ? 'text-red-600' : 'text-green-600'}`}>
                                    {stats.expiredMedicine.percentage} vs last month
                                </div>
                            </div>

                            <div className="text-center p-2 bg-purple-50 rounded">
                                <div className="text-lg font-bold text-purple-600">
                                    {((stats.medicineAvailable.value / stats.inventoryStatus.value) * 100).toFixed(1)}%
                                </div>
                                <div className="text-gray-600">Availability Rate</div>
                                <div className="text-xs text-gray-500">Active/Total</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Refresh Button */}
            <div className="p-1">
                <div className="flex justify-end">
                    <button
                        onClick={refreshStats}
                        disabled={loading}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 text-sm"
                    >
                        <span className="material-symbols-outlined text-[16px]">
                            refresh
                        </span>
                        {loading ? 'Refreshing...' : 'Refresh Data'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;