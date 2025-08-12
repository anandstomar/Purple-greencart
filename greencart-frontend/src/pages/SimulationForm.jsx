import React, { useState } from 'react';
import API from '../api';
import Dashboard from './Dashboard'; 

export default function SimulationForm() {
    const [formData, setFormData] = useState({
        drivers: 10,
        start_time: '09:00',
        max_hours: 8,
    });
    const [simulationResult, setSimulationResult] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);
        setSimulationResult(null);

        try {
            const res = await API.post('/simulate', formData);
            setSimulationResult(res.data);
            console.log('Simulation ran successfully:', res.data);
        } catch (err) {
            console.error('Failed to run simulation:', err);
            setError(err.response?.data?.message || 'Failed to run simulation. Please check your data.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            <div className="bg-white p-6 rounded-lg shadow-lg max-w-2xl mx-auto">
                <h3 className="text-2xl font-bold mb-6 text-gray-800 text-center">Run a New Simulation</h3>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="drivers" className="block text-sm font-medium text-gray-700">Number of Drivers</label>
                        <input
                            id="drivers"
                            type="number"
                            name="drivers"
                            value={formData.drivers}
                            onChange={handleChange}
                            required
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label htmlFor="start_time" className="block text-sm font-medium text-gray-700">Start Time (HH:MM)</label>
                        <input
                            id="start_time"
                            type="text"
                            name="start_time"
                            value={formData.start_time}
                            onChange={handleChange}
                            required
                            pattern="\d{2}:\d{2}"
                            title="Format must be HH:MM"
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label htmlFor="max_hours" className="block text-sm font-medium text-gray-700">Maximum Hours</label>
                        <input
                            id="max_hours"
                            type="number"
                            name="max_hours"
                            value={formData.max_hours}
                            onChange={handleChange}
                            required
                            className="mt-1 block w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-blue-600 text-white font-semibold py-3 rounded-md hover:bg-blue-700 transition duration-300 disabled:bg-blue-400"
                    >
                        {isLoading ? 'Running Simulation...' : 'Run Simulation'}
                    </button>
                </form>

                {error && (
                    <div className="mt-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded-md" role="alert">
                        {error}
                    </div>
                )}
            </div>

            {simulationResult && (
                <div className="mt-8">
                    <h4 className="text-2xl font-bold mb-4 text-gray-800">Simulation Results</h4>
                    <Dashboard />
                </div>
            )}
        </div>
    );
}