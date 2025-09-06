import { useState, useEffect } from "react";
import DashboardHeader from "../components/DashboardHeader.tsx";
import StateCard from "../components/StateCard.tsx";
import { getDrugStats, getDrugsExpiringSoon, getLowStockDrugs } from "../service/drug/DrugService.ts";
import DrugOverview from "../components/drugs/DrugOverview.tsx";

interface DrugStats {
    total: number;
    active: number;
    inactive: number;
    recentlyCreated: number;
    lowStock: number;
    expiringSoon: number;
}

const ManageDrugs = () => {
    const [stats, setStats] = useState<DrugStats>({
        total: 0,
        active: 0,
        inactive: 0,
        recentlyCreated: 0,
        lowStock: 0,
        expiringSoon: 0,
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchStats = async () => {
        setIsLoading(true);
        setError(null);
        try {
            // Fetch main drug statistics
            const [statsResponse, lowStockResponse, expiringResponse] = await Promise.all([
                getDrugStats(),
                getLowStockDrugs({ limit: 1 }), // Just to get count
                getDrugsExpiringSoon({ limit: 1 }) // Just to get count
            ]);

            if (statsResponse.success) {
                setStats({
                    total: statsResponse.data.total || 0,
                    active: statsResponse.data.active || 0,
                    inactive: statsResponse.data.inactive || 0,
                    recentlyCreated: statsResponse.data.recentlyCreated || 0,
                    lowStock: lowStockResponse.success ? (lowStockResponse.pagination?.total || 0) : 0,
                    expiringSoon: expiringResponse.success ? (expiringResponse.pagination?.total || 0) : 0,
                });
            } else {
                setError("Failed to fetch drug statistics");
            }
        } catch (err: any) {
            console.error("Error fetching drug stats:", err);
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to fetch drug statistics"
            );
        } finally {
            setIsLoading(false);
        }
    };

    const clearError = () => {
        setError(null);
    };

    // Calculate percentage changes (you can customize this logic based on your needs)
    const calculateActivePercentage = (): string => {
        if (stats.total === 0) return "0%";
        const percentage = ((stats.active / stats.total) * 100).toFixed(1);
        return `${percentage}%`;
    };

    // Calculate growth percentages (mock data - replace with actual historical data if available)
    const getGrowthPercentage = (type: 'total' | 'active' | 'lowStock' | 'expired'): string => {
        switch (type) {
            case 'total':
                return "+10%"; // Mock positive growth
            case 'active':
                return "+5%"; // Mock positive growth
            case 'lowStock':
                return stats.lowStock > 0 ? "+15%" : "0%"; // Warning indicator
            case 'expired':
                return stats.expiringSoon > 0 ? "-2%" : "0%"; // Good if negative
            default:
                return "0%";
        }
    };

    // Get appropriate color for percentage based on context
    useEffect(() => {
        fetchStats();
    }, []);

    return (
        <div className="flex flex-col space-y-2">
            {error && (
                <div className="mb-4 p-3 bg-red-100 text-red-800 rounded border border-red-200 flex justify-between items-center">
                    <span>{error}</span>
                    <button
                        onClick={clearError}
                        className="text-red-600 hover:text-red-800 ml-2"
                    >
                        ×
                    </button>
                </div>
            )}

            {isLoading && (
                <div className="mb-4 p-3 bg-blue-100 text-blue-800 rounded border border-blue-200">
                    <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        Loading drug statistics...
                    </div>
                </div>
            )}

            {/* Header */}
            <DashboardHeader
                title={"Manage Drugs"}
                description={"Here's what's happening with your Inventory's drugs today."}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-1">
                <StateCard
                    icon="outpatient_med"
                    label="Total Drugs"
                    value={stats.total}
                    percentage={getGrowthPercentage('total')}
                />
                <StateCard
                    icon="local_hospital"
                    label="Active Drugs"
                    value={stats.active}
                    percentage={getGrowthPercentage('active')}
                />
                <StateCard
                    icon="add_alert"
                    label="Low Stock Drugs"
                    value={stats.lowStock}
                    percentage={getGrowthPercentage('lowStock')}
                />
                <StateCard
                    icon="hourglass_pause"
                    label="Expiring Soon"
                    value={stats.expiringSoon}
                    percentage={getGrowthPercentage('expired')}
                />
            </div>

            {/* Additional stats row for more detailed information */}
            {(stats.inactive > 0 || stats.recentlyCreated > 0) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-1 mt-4">
                    {stats.inactive > 0 && (
                        <StateCard
                            icon="block"
                            label="Inactive Drugs"
                            value={stats.inactive}
                            percentage={`${((stats.inactive / stats.total) * 100).toFixed(1)}%`}
                        />
                    )}
                    {stats.recentlyCreated > 0 && (
                        <StateCard
                            icon="new_releases"
                            label="Recently Added"
                            value={stats.recentlyCreated}
                            percentage="Last 30 days"
                        />
                    )}
                    <StateCard
                        icon="trending_up"
                        label="Active Percentage"
                        value={`${calculateActivePercentage()}`}
                        percentage="of total drugs"
                    />
                </div>
            )}

            {/* Alert section for critical information */}
            {(stats.lowStock > 0 || stats.expiringSoon > 0) && (
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <h3 className="text-lg font-semibold text-yellow-800 mb-2">
                        <span className="material-symbols-outlined text-yellow-600 mr-2">warning</span>
                        Attention Required
                    </h3>
                    <div className="flex flex-wrap gap-4 text-sm">
                        {stats.lowStock > 0 && (
                            <div className="flex items-center text-red-700">
                                <span className="material-symbols-outlined text-red-600 mr-1">inventory_2</span>
                                {stats.lowStock} drugs are running low on stock
                            </div>
                        )}
                        {stats.expiringSoon > 0 && (
                            <div className="flex items-center text-orange-700">
                                <span className="material-symbols-outlined text-orange-600 mr-1">schedule</span>
                                {stats.expiringSoon} drugs are expiring within 30 days
                            </div>
                        )}
                    </div>
                </div>
            )}

            <div className="p-1 mt-[-20px]">
                <DrugOverview refreshStats={fetchStats} />
            </div>
        </div>
    );
};

export default ManageDrugs;