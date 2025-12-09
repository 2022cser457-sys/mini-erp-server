import React, { useEffect, useState } from 'react';
import api from '../services/api';

const Projects = () => {
    const [projects, setProjects] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [newProject, setNewProject] = useState({
        name: '',
        budget: '',
        status: 'Active',
        start_date: '',
        end_date: ''
    });

    useEffect(() => {
        fetchProjects();
    }, []);

    const fetchProjects = async () => {
        try {
            const res = await api.get('/projects');
            setProjects(res.data);
        } catch (error) {
            console.error('Failed to fetch projects', error);
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await api.post('/projects', newProject);
            setShowModal(false);
            setNewProject({ name: '', budget: '', status: 'Active', start_date: '', end_date: '' });
            fetchProjects();
            alert('Project created successfully!');
        } catch (error) {
            const msg = error.response?.data?.error || "Failed to create project";
            alert(`Error: ${msg}`);
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Project Management</h2>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>New Project</button>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                    <div className="card w-96 bg-white p-6 rounded shadow-lg">
                        <h3 className="text-lg font-bold mb-4">Create New Project</h3>
                        <form onSubmit={handleCreate}>
                            <div className="mb-4">
                                <label>Project Name</label>
                                <input
                                    type="text"
                                    value={newProject.name}
                                    onChange={e => setNewProject({ ...newProject, name: e.target.value })}
                                    required
                                    className="w-full border p-2 rounded"
                                />
                            </div>
                            <div className="mb-4">
                                <label>Budget (₹)</label>
                                <input
                                    type="number"
                                    value={newProject.budget}
                                    onChange={e => setNewProject({ ...newProject, budget: e.target.value })}
                                    required
                                    className="w-full border p-2 rounded"
                                />
                            </div>
                            <div className="mb-4">
                                <label>Status</label>
                                <select
                                    value={newProject.status}
                                    onChange={e => setNewProject({ ...newProject, status: e.target.value })}
                                    className="w-full border p-2 rounded"
                                >
                                    <option value="Active">Active</option>
                                    <option value="Planning">Planning</option>
                                    <option value="Completed">Completed</option>
                                    <option value="On Hold">On Hold</option>
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-2 mb-4">
                                <div>
                                    <label>Start Date</label>
                                    <input type="date" value={newProject.start_date} onChange={e => setNewProject({ ...newProject, start_date: e.target.value })} className="w-full border p-2 rounded" />
                                </div>
                                <div>
                                    <label>End Date</label>
                                    <input type="date" value={newProject.end_date} onChange={e => setNewProject({ ...newProject, end_date: e.target.value })} className="w-full border p-2 rounded" />
                                </div>
                            </div>
                            <div className="flex justify-end gap-2">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">Create</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="card">
                <div className="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Project Name</th>
                                <th>Status</th>
                                <th>Budget</th>
                                <th>Spent</th>
                                <th>Progress</th>
                            </tr>
                        </thead>
                        <tbody>
                            {projects.length > 0 ? projects.map(proj => (
                                <tr key={proj.id}>
                                    <td className="font-medium">{proj.name}</td>
                                    <td>
                                        <span className={`badge ${proj.status === 'Active' ? 'badge-success' : proj.status === 'Planning' ? 'badge-info' : 'badge-warning'}`}>
                                            {proj.status}
                                        </span>
                                    </td>
                                    <td>₹{proj.budget?.toLocaleString('en-IN')}</td>
                                    <td>₹{proj.spent?.toLocaleString('en-IN') || 0}</td>
                                    <td>
                                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                                            <div
                                                className="bg-blue-600 h-2.5 rounded-full"
                                                style={{ width: `${Math.min(((proj.spent || 0) / (proj.budget || 1)) * 100, 100)}%` }}
                                            ></div>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="5" className="text-center text-gray-500 py-8">
                                        No projects found. Create one to get started.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Projects;
