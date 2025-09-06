import { useState, useEffect } from "react";
import DashboardHeader from "../components/DashboardHeader.tsx";
import StateCard from "../components/StateCard.tsx";
import SupplierOverview from "../components/suppliers/SupplierOverview.tsx";
import { getSupplierStats } from "../service/supplier/SupplierService.ts";

interface SupplierStats {
    total: number;
    active: number;
    inactive: number;
    recentlyCreated: number;
}

const ManageSuppliers = () => {
    const [stats, setStats] = useState<SupplierStats>({
        total: 0,
        active: 0,
        inactive: 0,
        recentlyCreated: 0,
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchStats = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await getSupplierStats();

            if (response.success) {
                setStats({
                    total: response.data.total || 0,
                    active: response.data.active || 0,
                    inactive: response.data.inactive || 0,
                    recentlyCreated: response.data.recentlyCreated || 0,
                });
            } else {
                setError("Failed to fetch supplier statistics");
            }
        } catch (err: any) {
            console.error("Error fetching supplier stats:", err);
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to fetch supplier statistics"
            );
        } finally {
            setIsLoading(false);
        }
    };

    const clearError = () => {
        setError(null);
    };

    // Calculate percentage of active suppliers
    const calculateActivePercentage = (): string => {
        if (stats.total === 0) return "0%";
        const percentage = ((stats.active / stats.total) * 100).toFixed(1);
        return `${percentage}%`;
    };

    // Calculate growth percentages (mock data - replace with actual historical data if available)
    const getGrowthPercentage = (type: 'total' | 'active' | 'inactive' | 'recent'): string => {
        switch (type) {
            case 'total':
                return "+16%"; // Mock positive growth
            case 'active':
                return "+22%"; // Mock positive growth
            case 'inactive':
                return stats.inactive > 0 ? "-4%" : "0%"; // Good if negative
            case 'recent':
                return stats.recentlyCreated > 0 ? "+8%" : "0%";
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
                        Loading supplier statistics...
                    </div>
                </div>
            )}

            {/* Header */}
            <DashboardHeader
                title={"Manage Suppliers"}
                description={"Here's what's happening with your Inventory's suppliers today."}
            />

            {/* Main Statistics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4 p-1">
                <StateCard
                    icon="outpatient_med"
                    label="Total Suppliers"
                    value={stats.total}
                    percentage={getGrowthPercentage('total')}
                />
                <StateCard
                    icon="add_alert"
                    label="Active Suppliers"
                    value={stats.active}
                    percentage={getGrowthPercentage('active')}
                />
            </div>

            {/* Additional Statistics Grid - shows when there's relevant data */}
            {(stats.inactive > 0 || stats.recentlyCreated > 0) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-1 mt-4">
                    {stats.inactive > 0 && (
                        <StateCard
                            icon="hourglass_pause"
                            label="Inactive Suppliers"
                            value={stats.inactive}
                            percentage={getGrowthPercentage('inactive')}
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
                        label="Active Rate"
                        value={calculateActivePercentage()}
                        percentage="of total suppliers"
                    />
                    <StateCard
                        icon="business"
                        label="Total Companies"
                        value={stats.total}
                        percentage="registered"
                    />
                </div>
            )}

            {/* Performance Summary - shows when there are enough suppliers */}
            {stats.total > 0 && (
                <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                    <h3 className="text-lg font-semibold text-gray-800 mb-2">
                        <span className="material-symbols-outlined text-gray-600 mr-2">analytics</span>
                        Supplier Performance Summary
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div className="flex items-center justify-between p-3 bg-white rounded border">
                            <span className="text-gray-600">Active Suppliers</span>
                            <span className="font-semibold text-green-600">
                                {stats.active} ({calculateActivePercentage()})
                            </span>
                        </div>
                        {stats.inactive > 0 && (
                            <div className="flex items-center justify-between p-3 bg-white rounded border">
                                <span className="text-gray-600">Inactive Suppliers</span>
                                <span className="font-semibold text-yellow-600">
                                    {stats.inactive} ({((stats.inactive / stats.total) * 100).toFixed(1)}%)
                                </span>
                            </div>
                        )}
                        {stats.recentlyCreated > 0 && (
                            <div className="flex items-center justify-between p-3 bg-white rounded border">
                                <span className="text-gray-600">New This Month</span>
                                <span className="font-semibold text-blue-600">
                                    {stats.recentlyCreated} suppliers
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Alert for inactive suppliers */}
            {stats.inactive > 0 && (
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <h3 className="text-lg font-semibold text-yellow-800 mb-2">
                        <span className="material-symbols-outlined text-yellow-600 mr-2">warning</span>
                        Attention Required
                    </h3>
                    <div className="text-sm text-yellow-700">
                        <span className="material-symbols-outlined text-yellow-600 mr-1">business_center</span>
                        {stats.inactive} supplier{stats.inactive > 1 ? 's are' : ' is'} currently inactive.
                        Review their status to ensure optimal supply chain management.
                    </div>
                </div>
            )}

            <div className="p-1 mt-[-20px]">
                <SupplierOverview refreshStats={fetchStats} />
            </div>
        </div>
    );
};

export default ManageSuppliers;