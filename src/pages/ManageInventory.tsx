import { useState, useEffect } from "react";
import DashboardHeader from "../components/DashboardHeader.tsx";
import StateCard from "../components/StateCard.tsx";
import InventoryOverview from "../components/inventory/InventoryOverview.tsx";
import { getInventoryStats } from "../service/inventory/InventoryService.ts";

interface InventoryStats {
    totalItems: number;
    totalBrands: number;
    medicineAvailable: number;
    expiredMedicine: number;
    lowStockItems?: number;
    expiringItems?: number;
    totalValue?: number;
}

const ManageInventory = () => {
    const [stats, setStats] = useState<InventoryStats>({
        totalItems: 0,
        totalBrands: 0,
        medicineAvailable: 0,
        expiredMedicine: 0,
        lowStockItems: 0,
        expiringItems: 0,
        totalValue: 0
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchInventoryStats = async () => {
        try {
            setLoading(true);
            setError(null);

            const statsResponse = await getInventoryStats();

            if (statsResponse.success && statsResponse.data) {
                const statsData = statsResponse.data;

                setStats({
                    totalItems: statsData.totalItems || 0,
                    totalBrands: statsData.topDrugs?.length || 0, // Using top drugs count as brands proxy
                    medicineAvailable: statsData.activeItems || 0,
                    expiredMedicine: statsData.expiredItems || 0,
                    lowStockItems: statsData.lowStockItems || 0,
                    expiringItems: statsData.expiringItems || 0,
                    totalValue: statsData.totalValue || 0
                });
            } else {
                setError(statsResponse.message || "Failed to fetch inventory statistics");
                console.error("Failed to fetch inventory stats:", statsResponse.message);

                // Set fallback values on API failure
                setStats({
                    totalItems: 0,
                    totalBrands: 0,
                    medicineAvailable: 0,
                    expiredMedicine: 0,
                    lowStockItems: 0,
                    expiringItems: 0,
                    totalValue: 0
                });
            }
        } catch (err: any) {
            console.error("Error fetching inventory stats:", err);
            setError("Failed to load inventory statistics");

            // Set fallback values on error
            setStats({
                totalItems: 0,
                totalBrands: 0,
                medicineAvailable: 0,
                expiredMedicine: 0,
                lowStockItems: 0,
                expiringItems: 0,
                totalValue: 0
            });
        } finally {
            setLoading(false);
        }
    };

    const refreshStats = () => {
        fetchInventoryStats();
    };

    useEffect(() => {
        fetchInventoryStats();
    }, []);

    // Calculate percentages for better insights
    const getPercentageText = (current: number, total: number): string => {
        if (total === 0) return "";
        const percentage = ((current / total) * 100).toFixed(1);
        return `${percentage}%`;
    };

    // Get trend indicators
    const getAvailabilityPercentage = () => {
        return stats.totalItems > 0 ? getPercentageText(stats.medicineAvailable, stats.totalItems) : "";
    };

    const getExpiredPercentage = () => {
        return stats.totalItems > 0 ? getPercentageText(stats.expiredMedicine, stats.totalItems) : "";
    };

    return (
        <div className="flex flex-col space-y-2">
            <DashboardHeader
                title={"Manage Inventory"}
                description={"Here's what's happening with your Inventory today."}
            />

            {/* Error Display */}
            {error && (
                <div className="mx-1 p-3 bg-red-100 text-red-800 rounded border border-red-200 flex justify-between items-center">
                    <span className="text-sm">{error}</span>
                    <button
                        onClick={() => setError(null)}
                        className="text-red-600 hover:text-red-800 ml-2"
                    >
                        ×
                    </button>
                </div>
            )}

            {/* Loading State */}
            {loading && (
                <div className="mx-1 p-3 bg-blue-100 text-blue-800 rounded border border-blue-200">
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        <span className="text-sm">Loading inventory statistics...</span>
                    </div>
                </div>
            )}

            {/* State Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-1">
                <StateCard
                    icon="inventory_2"
                    label="Total Inventory Items"
                    value={loading ? "..." : stats.totalItems.toLocaleString()}
                    percentage=""
                />

                <StateCard
                    icon="medication"
                    label="Active Brands"
                    value={loading ? "..." : stats.medicineAvailable.toLocaleString()}
                    percentage={getAvailabilityPercentage()}
                />
                <StateCard
                    icon="local_pharmacy"
                    label="Medicine Available"
                    value={loading ? "..." : stats.totalBrands.toLocaleString()}
                    percentage=""
                />

                <StateCard
                    icon="timer_off"
                    label="Expired Medicine"
                    value={loading ? "..." : stats.expiredMedicine.toLocaleString()}
                    percentage={getExpiredPercentage()}
                />
            </div>

            {/* Additional Stats Row (Optional) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-1">
                <StateCard
                    icon="warning"
                    label="Low Stock Items"
                    value={loading ? "..." : (stats.lowStockItems || 0).toLocaleString()}
                    percentage={stats.totalItems > 0 ? getPercentageText(stats.lowStockItems || 0, stats.totalItems) : ""}
                />

                <StateCard
                    icon="schedule"
                    label="Expiring Soon"
                    value={loading ? "..." : (stats.expiringItems || 0).toLocaleString()}
                    percentage={stats.totalItems > 0 ? getPercentageText(stats.expiringItems || 0, stats.totalItems) : ""}
                />

                <StateCard
                    icon="attach_money"
                    label="Total Inventory Value"
                    value={loading ? "..." : `LKR ${(stats.totalValue || 0).toLocaleString()}`}
                    percentage=""
                />
            </div>

            {/* Inventory Overview Component */}
            <div className="p-1 mt-[-20px]">
                <InventoryOverview refreshStats={refreshStats} />
            </div>

            {/* Quick Stats Summary (Optional) */}
            {!loading && stats.totalItems > 0 && (
                <div className="p-1">
                    <div className="bg-white rounded-lg shadow-sm border p-4">
                        <h3 className="text-sm font-semibold text-gray-700 mb-2">Quick Insights</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-gray-600">
                            <div>
                                <span className="font-medium">Availability Rate:</span>{" "}
                                <span className={`${stats.medicineAvailable > stats.totalItems * 0.8 ? 'text-green-600' : 'text-yellow-600'}`}>
                                    {getAvailabilityPercentage()}
                                </span>
                            </div>
                            <div>
                                <span className="font-medium">Expiry Risk:</span>{" "}
                                <span className={`${stats.expiredMedicine > stats.totalItems * 0.1 ? 'text-red-600' : 'text-green-600'}`}>
                                    {getExpiredPercentage()}
                                </span>
                            </div>
                            <div>
                                <span className="font-medium">Stock Health:</span>{" "}
                                <span className={`${(stats.lowStockItems || 0) > stats.totalItems * 0.1 ? 'text-red-600' : 'text-green-600'}`}>
                                    {stats.totalItems > 0 ? getPercentageText(stats.lowStockItems || 0, stats.totalItems) : "0%"} low stock
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageInventory;