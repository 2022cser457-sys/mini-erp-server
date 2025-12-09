import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const Dashboard = () => {
    const [accounts, setAccounts] = useState([]);
    const [cashflow, setCashflow] = useState(null);
    const [risk, setRisk] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch Accounts for summary
                const accRes = await api.get('/accounts');
                setAccounts(accRes.data);

                // Fetch Cashflow Forecast (Mock)
                const cashRes = await api.get('/insights/cashflow');
                setCashflow(cashRes.data);

                // Fetch Project Risk (Mock Project ID 1)
                const riskRes = await api.get('/insights/risk/1'); // Assuming Project ID 1 exists
                setRisk(riskRes.data);
            } catch (error) {
                console.error("Error fetching dashboard data", error);
            }
        };

        fetchData();
    }, []);

    // Prepare Chart Data
    const cashflowData = {
        labels: ['Current Month', 'Next Month'],
        datasets: [
            {
                label: 'Cash Flow Forecast',
                data: cashflow ? [cashflow.currentMonth, cashflow.nextMonth] : [0, 0],
                backgroundColor: ['#3b82f6', '#10b981'],
                borderRadius: 4,
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        plugins: {
            legend: { position: 'top' },
            title: { display: false },
        },
        scales: {
            y: { beginAtZero: true, grid: { color: '#f3f4f6' } },
            x: { grid: { display: false } }
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Executive Dashboard</h2>
                <div className="text-sm text-gray-500">Last updated: Just now</div>
            </div>

            <div className="grid grid-cols-3 gap-6 mb-8">
                {/* Risk Card */}
                <div className="card hover:shadow-lg transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                        <h3 className="font-semibold text-gray-700">Project Beta Risk</h3>
                        <span className="text-xl">⚠️</span>
                    </div>
                    {risk ? (
                        <div className="flex flex-col items-center py-2">
                            <span
                                className={`text-3xl font-bold px-4 py-1 rounded-full ${risk.riskLevel === 'High' ? 'bg-red-100 text-red-600' :
                                    risk.riskLevel === 'Medium' ? 'bg-yellow-100 text-yellow-600' :
                                        'bg-green-100 text-green-600'
                                    }`}
                            >
                                {risk.riskLevel}
                            </span>
                            <p className="mt-2 text-gray-500">Risk Score: {risk.riskScore}/100</p>
                        </div>
                    ) : (
                        <div className="animate-pulse h-20 bg-gray-100 rounded"></div>
                    )}
                </div>

                {/* Cash Flow Card */}
                <div className="card hover:shadow-lg transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                        <h3 className="font-semibold text-gray-700">Cash Flow</h3>
                        <span className="text-xl">💰</span>
                    </div>
                    {cashflow ? (
                        <div>
                            <div className="flex items-baseline gap-2">
                                <span className="text-3xl font-bold text-gray-800">
                                    ₹{cashflow.currentMonth.toLocaleString('en-IN')}
                                </span>
                                <span className="text-sm text-gray-400">Current</span>
                            </div>
                            <div className="mt-4 p-3 bg-blue-50 border border-blue-100 rounded-lg text-sm text-blue-700">
                                {cashflow.insight}
                            </div>
                        </div>
                    ) : (
                        <div className="animate-pulse h-20 bg-gray-100 rounded"></div>
                    )}
                </div>

                {/* Accounts Card */}
                <div className="card hover:shadow-lg transition-shadow">
                    <div className="flex justify-between items-start mb-4">
                        <h3 className="font-semibold text-gray-700">Active Accounts</h3>
                        <span className="text-xl">📊</span>
                    </div>
                    <div className="flex items-center justify-center h-24">
                        <span className="text-4xl font-bold text-indigo-600">{accounts.length}</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
                <div className="card">
                    <h3 className="font-semibold text-gray-700 mb-4">Cash Flow Projection</h3>
                    <div className="h-64">
                        <Bar data={cashflowData} options={chartOptions} />
                    </div>
                </div>

                <div className="card">
                    <h3 className="font-semibold text-gray-700 mb-4">Budget vs Actual (Project Beta)</h3>
                    {risk ? (
                        <div className="mt-8 space-y-6">
                            <div>
                                <div className="flex justify-between mb-1">
                                    <span className="text-sm font-medium text-gray-700">Budget Spent</span>
                                    <span className="text-sm font-medium text-gray-700">{risk.budgetUsedPercent.toFixed(1)}%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2.5">
                                    <div
                                        className="bg-blue-600 h-2.5 rounded-full transition-all duration-1000"
                                        style={{ width: `${risk.budgetUsedPercent}%` }}
                                    ></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between mb-1">
                                    <span className="text-sm font-medium text-gray-700">Time Progress</span>
                                    <span className="text-sm font-medium text-gray-700">{risk.progressTime.toFixed(1)}%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2.5">
                                    <div
                                        className="bg-green-500 h-2.5 rounded-full transition-all duration-1000"
                                        style={{ width: `${risk.progressTime}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="animate-pulse h-32 bg-gray-100 rounded"></div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
