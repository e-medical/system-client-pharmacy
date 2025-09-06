import { useState, useEffect } from "react";
import DashboardHeader from "../components/DashboardHeader";
import StateCard from "../components/StateCard";
import DrugBrandOverview from "../components/brand/DrugBrandOverview";
import { getDrugBrandStats } from "../service/brand/DrugBrandService";

interface DrugBrandStats {
    total: number;
    active: number;
    inactive: number;
    prescriptionRequired: number;
    overTheCounter: number;
    recentlyCreated: number;
}

const ManageDrugBrands = () => {
    const [stats, setStats] = useState<DrugBrandStats>({
        total: 0,
        active: 0,
        inactive: 0,
        prescriptionRequired: 0,
        overTheCounter: 0,
        recentlyCreated: 0,
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchStats = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await getDrugBrandStats();

            if (response.success) {
                setStats({
                    total: response.data.total || 0,
                    active: response.data.active || 0,
                    inactive: response.data.inactive || 0,
                    prescriptionRequired: response.data.prescriptionRequired || 0,
                    overTheCounter: response.data.overTheCounter || 0,
                    recentlyCreated: response.data.recentlyCreated || 0,
                });
            } else {
                setError("Failed to fetch drug brand statistics");
            }
        } catch (err: any) {
            console.error("Error fetching drug brand stats:", err);
            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to fetch drug brand statistics"
            );
        } finally {
            setIsLoading(false);
        }
    };

    const clearError = () => {
        setError(null);
    };

    // Calculate percentage changes (you can customize this logic based on your needs)
    const calculatePercentage = (current: number, total: number): string => {
        if (total === 0) return "0%";
        const percentage = ((current / total) * 100).toFixed(1);
        return `${percentage}%`;
    };

    // Calculate growth percentages (mock data - replace with actual historical data if available)
    const getGrowthPercentage = (type: 'total' | 'active' | 'prescription' | 'inactive'): string => {
        switch (type) {
            case 'total':
                return "+12%"; // Mock positive growth
            case 'active':
                return "+8%"; // Mock positive growth
            case 'prescription':
                return "+15%"; // Mock positive growth
            case 'inactive':
                return "-5%"; // Mock negative growth (good for inactive)
            default:
                return "0%";
        }
    };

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
                        Loading drug brand statistics...
                    </div>
                </div>
            )}

            <DashboardHeader
                title="Manage Drug Brands"
                description="Here's what's happening with your drug brands today."
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-1">
                <StateCard
                    icon="outpatient_med"
                    label="Total Brands"
                    value={stats.total}
                    percentage={getGrowthPercentage('total')}
                />
                <StateCard
                    icon="local_hospital"
                    label="Active Brands"
                    value={stats.active}
                    percentage={getGrowthPercentage('active')}
                />
                <StateCard
                    icon="add_alert"
                    label="Prescription Required"
                    value={stats.prescriptionRequired}
                    percentage={getGrowthPercentage('prescription')}
                />
                <StateCard
                    icon="hourglass_pause"
                    label="Inactive Brands"
                    value={stats.inactive}
                    percentage={getGrowthPercentage('inactive')}
                />
            </div>

            {/* Additional stats cards if you want to show more data */}
            {(stats.overTheCounter > 0 || stats.recentlyCreated > 0) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-1 mt-4">
                    {stats.overTheCounter > 0 && (
                        <StateCard
                            icon="medication"
                            label="Over The Counter"
                            value={stats.overTheCounter}
                            percentage={calculatePercentage(stats.overTheCounter, stats.total)}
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
                </div>
            )}

            <div className="p-1 mt-[-20px]">
                <DrugBrandOverview refreshStats={fetchStats} />
            </div>
        </div>
    );
};

export default ManageDrugBrands;