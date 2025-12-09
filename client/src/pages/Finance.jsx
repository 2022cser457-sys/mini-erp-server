import React, { useState, useEffect } from 'react';
import api from '../services/api';

const Finance = () => {
    const [invoices, setInvoices] = useState([]);

    // Initial fetch mock or setup
    useEffect(() => {
        // In a real app we'd fetch from API: api.get('/invoices')
        // For now, let's keep the mock data or fetch if endpoint exists
        setInvoices([
            { id: 1, type: 'Payable', amount: 5000, description: 'Concrete Supplies', status: 'Pending', due_date: '2025-12-15' },
            { id: 2, type: 'Receivable', amount: 12000, description: 'Project Alpha Milestone', status: 'Paid', due_date: '2025-12-01' },
        ]);
    }, []);

    const [formData, setFormData] = useState({
        amount: '',
        type: 'Payable',
        project_id: '',
        entity_id: '',
        description: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                project_id: formData.project_id || null,
                entity_id: formData.entity_id || null,
                due_date: new Date().toISOString()
            };
            await api.post('/invoices', payload);
            alert('Invoice Created!');
            // Add to local state for demo
            setInvoices([...invoices, {
                id: invoices.length + 1,
                ...formData,
                amount: parseFloat(formData.amount),
                status: 'Pending',
                due_date: new Date().toISOString().split('T')[0]
            }]);
            setFormData({ amount: '', type: 'Payable', project_id: '', entity_id: '', description: '' });
        } catch (error) {
            console.error(error);
            const msg = error.response?.data?.error || "Failed to create invoice";
            alert(`Error: ${msg}`);
        }
    };

    const handleDownload = () => {
        const headers = ["ID,Description,Type,Amount,Status,Date"];
        const rows = invoices.map(inv =>
            `${inv.id},"${inv.description}",${inv.type},${inv.amount},${inv.status},${inv.due_date}`
        );
        const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "invoices_report.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Finance Management</h2>
                <button className="btn btn-secondary" onClick={handleDownload}>Download Report</button>
            </div>

            <div className="grid grid-cols-3 gap-6 mb-8">
                <div className="card border-l-4 border-l-blue-500">
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Total Receivables</h3>
                    <p className="text-2xl font-bold text-gray-800">₹12,000.00</p>
                </div>
                <div className="card border-l-4 border-l-red-500">
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Total Payables</h3>
                    <p className="text-2xl font-bold text-gray-800">₹5,000.00</p>
                </div>
                <div className="card border-l-4 border-l-green-500">
                    <h3 className="text-sm font-medium text-gray-500 mb-1">Net Cash Flow</h3>
                    <p className="text-2xl font-bold text-green-600">+₹7,000.00</p>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-6">
                <div className="col-span-2">
                    <div className="card">
                        <h3 className="font-semibold text-gray-700 mb-4">Recent Invoices</h3>
                        <div className="table-container">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Description</th>
                                        <th>Type</th>
                                        <th>Amount</th>
                                        <th>Date</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {invoices.map((inv) => (
                                        <tr key={inv.id}>
                                            <td>{inv.description}</td>
                                            <td>
                                                <span className={`badge ${inv.type === 'Receivable' ? 'badge-info' : 'badge-warning'}`}>
                                                    {inv.type}
                                                </span>
                                            </td>
                                            <td className="font-medium">₹{inv.amount.toLocaleString('en-IN')}</td>
                                            <td>{inv.due_date}</td>
                                            <td>
                                                <span className={`badge ${inv.status === 'Paid' ? 'badge-success' : 'badge-danger'}`}>
                                                    {inv.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="card h-fit">
                    <h3 className="font-semibold text-gray-700 mb-4">Create New Invoice</h3>
                    <form onSubmit={handleSubmit}>
                        <div className="mb-4">
                            <label>Transaction Type</label>
                            <select name="type" value={formData.type} onChange={handleChange} className="w-full border p-2 rounded">
                                <option value="Payable">Bill (Payable)</option>
                                <option value="Receivable">Invoice (Receivable)</option>
                            </select>
                        </div>
                        <div className="mb-4">
                            <label>Amount (₹)</label>
                            <input type="number" name="amount" value={formData.amount} onChange={handleChange} required placeholder="0.00" className="w-full border p-2 rounded" />
                        </div>
                        <div className="mb-4">
                            <label>Description</label>
                            <input type="text" name="description" value={formData.description} onChange={handleChange} placeholder="e.g. Lumber supply" className="w-full border p-2 rounded" />
                        </div>
                        <div className="grid grid-cols-2 gap-4 mb-4">
                            <div>
                                <label>Project ID</label>
                                <input type="number" name="project_id" value={formData.project_id} onChange={handleChange} placeholder="Optional" className="w-full border p-2 rounded" />
                            </div>
                            <div>
                                <label>Entity ID</label>
                                <input type="number" name="entity_id" value={formData.entity_id} onChange={handleChange} placeholder="Optional" className="w-full border p-2 rounded" />
                            </div>
                        </div>
                        <button type="submit" className="btn btn-primary w-full">Create Invoice</button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Finance;
