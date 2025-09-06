import { useState, useEffect } from 'react';
import {
    LineChart, Line, XAxis, YAxis, Tooltip as RechartsTooltip, Legend, CartesianGrid, ResponsiveContainer,
} from 'recharts';
import {
    Paper, Typography, Button, Menu, MenuItem, Box, CircularProgress
} from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { getAllDrugIssues } from '../service/drugissue/DrugIssueService.ts';
import { getAllInventories } from '../service/inventory/InventoryService.ts';
import type { DrugIssueData } from '../service/drugissue/DrugIssueService.ts';
import type { FormattedInventoryData } from '../service/inventory/InventoryService.ts';

interface ChartData {
    month: string;
    currentYear: number;
    previousYear: number;
    yearBefore: number;
}

interface WeekData {
    label: string;
    start: Date;
    end: Date;
}

interface DayData {
    label: string;
    date: Date;
}

type TimePeriod = 'daily' | 'weekly' | 'monthly';

const ExpireMedicineChart = () => {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [timePeriod, setTimePeriod] = useState<TimePeriod>('monthly');
    const [chartData, setChartData] = useState<ChartData[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const open = Boolean(anchorEl);
    const currentYear = new Date().getFullYear();

    useEffect(() => {
        fetchExpiringMedicineData();
    }, [timePeriod]);

    const fetchExpiringMedicineData = async () => {
        try {
            setLoading(true);
            setError(null);

            const [drugIssuesResponse, inventoriesResponse] = await Promise.all([
                getAllDrugIssues({ limit: 1000 }),
                getAllInventories({ limit: 1000 })
            ]);

            console.log('Drug Issues Response:', JSON.stringify(drugIssuesResponse.data, null, 2));

            let expiringDrugs: Array<{ date: Date; quantity: number }> = [];

            if (drugIssuesResponse.success && drugIssuesResponse.data) {
                const drugIssueExpirations = await processDrugIssueExpirations(drugIssuesResponse.data);
                expiringDrugs = [...expiringDrugs, ...drugIssueExpirations];
            }

            if (inventoriesResponse.success && inventoriesResponse.data) {
                const inventoryExpirations = processInventoryExpirations(inventoriesResponse.data);
                expiringDrugs = [...expiringDrugs, ...inventoryExpirations];
            }

            if (expiringDrugs.length > 0) {
                const processedData = processExpirationData(expiringDrugs);
                setChartData(processedData);
            } else {
                setError('No expiration data found');
                setChartData(getEmptyChartData());
            }
        } catch (err: any) {
            console.error('Error fetching expiring medicine data:', err);
            setError('Failed to load expiring medicine data');
            setChartData(getEmptyChartData());
        } finally {
            setLoading(false);
        }
    };

    const processDrugIssueExpirations = async (drugIssues: DrugIssueData[]): Promise<Array<{ date: Date; quantity: number }>> => {
        const expirations: Array<{ date: Date; quantity: number }> = [];

        drugIssues.forEach(issue => {
            const issuedDate = new Date(issue.issuedDate || issue.createdAt);

            issue.drugs.forEach(drug => {
                let expirationMonths = 12; // Default 1 year

                if (drug.drugId && drug.drugId.type) {
                    switch (drug.drugId.type.toLowerCase()) {
                        case 'tablet':
                        case 'capsule':
                            expirationMonths = 24; // 2 years for tablets/capsules
                            break;
                        case 'syrup':
                        case 'cream':
                            expirationMonths = 12; // 1 year for liquids/creams
                            break;
                        case 'injection':
                            expirationMonths = 18; // 1.5 years for injections
                            break;
                        default:
                            expirationMonths = 12;
                    }
                }

                const expirationDate = new Date(issuedDate);
                expirationDate.setMonth(expirationDate.getMonth() + expirationMonths);

                const now = new Date();
                const twoYearsAgo = new Date();
                twoYearsAgo.setFullYear(now.getFullYear() - 2);

                if (expirationDate >= twoYearsAgo) {
                    expirations.push({
                        date: expirationDate,
                        quantity: drug.quantityIssued
                    });
                }
            });
        });

        return expirations;
    };

    const processInventoryExpirations = (inventories: FormattedInventoryData[]): Array<{ date: Date; quantity: number }> => {
        const expirations: Array<{ date: Date; quantity: number }> = [];

        inventories.forEach(item => {
            if (item.expirationDate) {
                const expDate = new Date(item.expirationDate);
                const now = new Date();
                const twoYearsAgo = new Date();
                twoYearsAgo.setFullYear(now.getFullYear() - 2);

                if (expDate >= twoYearsAgo) {
                    expirations.push({
                        date: expDate,
                        quantity: item.stockQuantity
                    });
                }
            }
        });

        return expirations;
    };

    const processExpirationData = (expiringDrugs: Array<{ date: Date; quantity: number }>): ChartData[] => {
        if (timePeriod === 'monthly') {
            return processMonthlyExpirations(expiringDrugs);
        } else if (timePeriod === 'weekly') {
            return processWeeklyExpirations(expiringDrugs);
        } else {
            return processDailyExpirations(expiringDrugs);
        }
    };

    const processMonthlyExpirations = (expiringDrugs: Array<{ date: Date; quantity: number }>): ChartData[] => {
        const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
            'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

        const yearData: Record<number, Record<string, number>> = {};

        for (let year = currentYear - 2; year <= currentYear; year++) {
            yearData[year] = {};
            monthNames.forEach(month => {
                yearData[year][month] = 0;
            });
        }

        expiringDrugs.forEach(item => {
            const year = item.date.getFullYear();
            const month = monthNames[item.date.getMonth()];

            if (year >= currentYear - 2 && year <= currentYear && yearData[year]) {
                yearData[year][month] += item.quantity;
            }
        });

        return monthNames.map(month => ({
            month,
            currentYear: yearData[currentYear]?.[month] || 0,
            previousYear: yearData[currentYear - 1]?.[month] || 0,
            yearBefore: yearData[currentYear - 2]?.[month] || 0,
        }));
    };

    const processWeeklyExpirations = (expiringDrugs: Array<{ date: Date; quantity: number }>): ChartData[] => {
        const weeks: WeekData[] = [];
        const now = new Date();

        for (let i = 11; i >= 0; i--) {
            const weekStart = new Date(now);
            weekStart.setDate(now.getDate() - (i * 7));
            const weekEnd = new Date(weekStart);
            weekEnd.setDate(weekStart.getDate() + 6);

            weeks.push({
                label: `Week ${12 - i}`,
                start: weekStart,
                end: weekEnd
            });
        }

        return weeks.map((week: WeekData) => {
            const currentYearQty = expiringDrugs
                .filter(item => {
                    return item.date >= week.start && item.date <= week.end &&
                        item.date.getFullYear() === currentYear;
                })
                .reduce((sum, item) => sum + item.quantity, 0);

            const previousYearQty = expiringDrugs
                .filter(item => {
                    const adjustedStart = new Date(week.start);
                    const adjustedEnd = new Date(week.end);
                    adjustedStart.setFullYear(currentYear - 1);
                    adjustedEnd.setFullYear(currentYear - 1);
                    return item.date >= adjustedStart && item.date <= adjustedEnd;
                })
                .reduce((sum, item) => sum + item.quantity, 0);

            return {
                month: week.label,
                currentYear: currentYearQty,
                previousYear: previousYearQty,
                yearBefore: 0,
            };
        });
    };

    const processDailyExpirations = (expiringDrugs: Array<{ date: Date; quantity: number }>): ChartData[] => {
        const days: DayData[] = [];
        const now = new Date();

        for (let i = 29; i >= 0; i--) {
            const day = new Date(now);
            day.setDate(now.getDate() - i);
            days.push({
                label: day.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                date: new Date(day)
            });
        }

        return days.map((day: DayData) => {
            const dayQty = expiringDrugs
                .filter(item => {
                    return item.date.toDateString() === day.date.toDateString();
                })
                .reduce((sum, item) => sum + item.quantity, 0);

            return {
                month: day.label,
                currentYear: dayQty,
                previousYear: 0,
                yearBefore: 0,
            };
        });
    };

    const getEmptyChartData = (): ChartData[] => {
        if (timePeriod === 'monthly') {
            const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            return monthNames.map(month => ({
                month,
                currentYear: 0,
                previousYear: 0,
                yearBefore: 0,
            }));
        } else if (timePeriod === 'weekly') {
            return Array.from({ length: 12 }, (_, i) => ({
                month: `Week ${i + 1}`,
                currentYear: 0,
                previousYear: 0,
                yearBefore: 0,
            }));
        } else {
            return Array.from({ length: 30 }, (_, i) => ({
                month: `Day ${i + 1}`,
                currentYear: 0,
                previousYear: 0,
                yearBefore: 0,
            }));
        }
    };

    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleTimePeriodChange = (period: TimePeriod) => {
        setTimePeriod(period);
        handleClose();
    };

    const getYAxisLabel = () => {
        return 'Expiring Quantity (units)';
    };

    const getChartTitle = () => {
        return `Expiring Medicine - ${timePeriod.charAt(0).toUpperCase() + timePeriod.slice(1)} View`;
    };

    const getLineDataKeys = () => {
        if (timePeriod === 'monthly') {
            return [
                { key: 'currentYear', label: currentYear.toString(), color: '#1976d2' },
                { key: 'previousYear', label: (currentYear - 1).toString(), color: '#d32f2f' },
                { key: 'yearBefore', label: (currentYear - 2).toString(), color: '#2e7d32' },
            ];
        } else if (timePeriod === 'weekly') {
            return [
                { key: 'currentYear', label: `${currentYear} (Current)`, color: '#1976d2' },
                { key: 'previousYear', label: `${currentYear - 1} (Previous)`, color: '#d32f2f' },
            ];
        } else {
            return [
                { key: 'currentYear', label: 'Daily Expiries', color: '#1976d2' },
            ];
        }
    };

    return (
        <Paper elevation={3} sx={{ p: 3, borderRadius: 2 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="h6" fontWeight="bold">
                    {getChartTitle()}
                </Typography>

                <Box>
                    <Button
                        variant="outlined"
                        size="small"
                        onClick={handleClick}
                        endIcon={<KeyboardArrowDownIcon />}
                        startIcon={<CalendarMonthIcon />}
                        sx={{ textTransform: 'none', color: 'gray', borderColor: 'lightgray' }}
                        disabled={loading}
                    >
                        {timePeriod.charAt(0).toUpperCase() + timePeriod.slice(1)}
                    </Button>
                    <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
                        <MenuItem onClick={() => handleTimePeriodChange('daily')}>Daily</MenuItem>
                        <MenuItem onClick={() => handleTimePeriodChange('weekly')}>Weekly</MenuItem>
                        <MenuItem onClick={() => handleTimePeriodChange('monthly')}>Monthly</MenuItem>
                    </Menu>
                </Box>
            </Box>

            {error && (
                <Box mb={2} p={2} bgcolor="error.light" color="error.contrastText" borderRadius={1}>
                    <Typography variant="body2">{error}</Typography>
                    <Button
                        variant="outlined"
                        size="small"
                        onClick={fetchExpiringMedicineData}
                        sx={{ mt: 1, color: 'inherit', borderColor: 'inherit' }}
                    >
                        Retry
                    </Button>
                </Box>
            )}

            {loading ? (
                <Box display="flex" justifyContent="center" alignItems="center" height={430}>
                    <CircularProgress size={40} />
                    <Typography variant="body2" sx={{ ml: 2 }}>Loading expiring medicine data...</Typography>
                </Box>
            ) : (
                <ResponsiveContainer width="100%" height={430}>
                    <LineChart data={chartData}>
                        <CartesianGrid stroke="#ccc" strokeDasharray="3 3" />
                        <XAxis
                            dataKey="month"
                            tick={{ fontSize: 12 }}
                            interval={timePeriod === 'daily' ? 4 : 0}
                        />
                        <YAxis
                            label={{ value: getYAxisLabel(), angle: -90, position: 'insideLeft' }}
                            tick={{ fontSize: 12 }}
                        />
                        <RechartsTooltip
                            formatter={(value: number, name: string) => [
                                `${value} units`,
                                name
                            ]}
                            labelFormatter={(label: string) => `Period: ${label}`}
                        />
                        <Legend />
                        {getLineDataKeys().map(line => (
                            <Line
                                key={line.key}
                                type="monotone"
                                dataKey={line.key}
                                stroke={line.color}
                                name={line.label}
                                strokeWidth={2}
                                dot={{ fill: line.color, strokeWidth: 2, r: 4 }}
                                activeDot={{ r: 6, stroke: line.color, strokeWidth: 2 }}
                            />
                        ))}
                    </LineChart>
                </ResponsiveContainer>
            )}

            {!loading && !error && (
                <Box mt={2} p={2} bgcolor="grey.50" borderRadius={1}>
                    <Typography variant="body2" color="text.secondary">
                        <strong>Summary:</strong> {' '}
                        Total expiring items: {chartData.reduce((sum, item) => sum + item.currentYear, 0)} units {' '}
                        ({timePeriod} view)
                    </Typography>
                </Box>
            )}
        </Paper>
    );
};

export default ExpireMedicineChart;