import { useState, useEffect } from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    Area
} from 'recharts';
import { getInventoryStats } from '../service/inventory/InventoryService.ts'; // 🔥 adjust path as needed

// Type for chart data
interface InventoryItem {
    name: string;
    quantity: number;
}

const InventoryOverviewStatistic = () => {
    const [data, setData] = useState<InventoryItem[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [selectedPeriod] = useState<string>('Monthly');
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState<string>('');

    // ✅ Fetch data from your service
    const fetchInventoryData = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const response = await getInventoryStats();
            const inventoryData: InventoryItem[] = response.data.topDrugs.map((item) => ({
                name: item.drugName,
                quantity: item.quantity,
            }));
            setData(inventoryData);
        } catch (err) {
            console.error(err);
            setError('Failed to fetch inventory data');
        } finally {
            setIsLoading(false);
        }
    };


    useEffect(() => {
        fetchInventoryData();
    }, [selectedPeriod]);

    // ✅ Filter by search
    const filteredData = data.filter((item) =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // ✅ Custom tooltip
    const CustomTooltip = ({ active, payload, label }: any) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white/95 backdrop-blur-sm p-3 border border-blue-200 rounded-lg shadow-xl">
                    <p className="font-semibold text-gray-800">{`Medicine: ${label}`}</p>
                    <p className="text-blue-600 font-medium">
                        {`Quantity: ${payload[0].value} units`}
                    </p>
                </div>
            );
        }
        return null;
    };

    // ✅ Loading state
    if (isLoading) {
        return (
            <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-lg shadow-lg">
                <h2 className="text-2xl font-bold mb-4 text-gray-800">
                    Medicine Inventory Overview
                </h2>
                <div className="flex items-center justify-center h-[500px] bg-white/60 backdrop-blur-sm rounded-lg">
                    <p className="text-gray-600 text-lg">Loading...</p>
                </div>
            </div>
        );
    }

    // ✅ Error state
    if (error) {
        return (
            <div className="p-6 bg-gradient-to-br from-red-50 to-pink-100 rounded-lg shadow-lg">
                <h2 className="text-2xl font-bold mb-4 text-gray-800">
                    Medicine Inventory Overview
                </h2>
                <div className="flex flex-col items-center justify-center h-[500px] bg-white/60 backdrop-blur-sm rounded-lg">
                    <p className="text-red-500 text-lg mb-4">{error}</p>
                    <button
                        onClick={fetchInventoryData}
                        className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-lg transition-colors duration-200 shadow-md"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    // ✅ Main component
    return (
        <div className="p-6 rounded-sm w-full">
            {/* Header */}
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-800">
                    Medicine Inventory Overview
                </h2>
                <div className="flex space-x-2 items-center">
                    <input
                        type="text"
                        placeholder="Search medicine..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="px-3 py-2 border rounded-md text-sm text-gray-700 placeholder:text-gray-400"
                    />
                    <button
                        className="flex items-center border bg-white/80 backdrop-blur-sm px-3.5 py-2.5 rounded-md text-[14px] text-gray-600 hover:bg-white transition-all duration-200 shadow-sm"
                    >
                        <span className="material-symbols-outlined text-[16px] mr-1">
                            calendar_month
                        </span>
                        {selectedPeriod}
                        <span className="material-symbols-outlined font-thin text-[16px] ml-1">
                            keyboard_arrow_down
                        </span>
                    </button>
                </div>
            </div>

            {/* Chart */}
            <div className="w-full h-[400px] bg-white/60 backdrop-blur-sm rounded-sm p-2">
                {filteredData.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-gray-500">
                        No medicines found
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                            data={filteredData}
                            margin={{ top: 20, right: 60, left: 5, bottom: 0 }}
                        >
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.6} />
                            <XAxis
                                dataKey="name"
                                angle={-45}
                                textAnchor="end"
                                height={80}
                                interval={0}
                                fontSize={12}
                                stroke="#64748b"
                            />
                            <YAxis
                                label={{
                                    value: 'Quantity (units)',
                                    angle: -90,
                                    position: 'insideLeft'
                                }}
                                stroke="#64748b"
                            />
                            <Tooltip content={<CustomTooltip />} />
                            <Area
                                type="monotone"
                                dataKey="quantity"
                                stroke="none"
                                fill="#2563eb"
                                fillOpacity={0.2}
                            />
                            <Line
                                type="monotone"
                                dataKey="quantity"
                                stroke="#2563eb"
                                strokeWidth={3}
                                dot={{ fill: '#2563eb', strokeWidth: 2, r: 5 }}
                                activeDot={{
                                    r: 8,
                                    stroke: '#2563eb',
                                    strokeWidth: 2,
                                    fill: '#3b82f6'
                                }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    );
};

export default InventoryOverviewStatistic;
