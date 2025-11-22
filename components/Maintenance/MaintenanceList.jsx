'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { PlusIcon, Trash2, PencilLine } from "lucide-react";
import ModalMaintenance from '../ModalMaintenance';
import Swal from 'sweetalert2';

export default function MaintenanceList({ applyFilters, searchQuery = '', setSearchQuery = () => {} }) {
    const [maintenance, setMaintenance] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedMaintenance, setSelectedMaintenance] = useState(null);

    const defaultApplyFilters = (data) => data;
    const filterFunc = applyFilters || defaultApplyFilters;

    // Fetch Maintenance from backend API
    const getAllMaintenance = async () => {
        try {
            setLoading(true);
            const res = await fetch('http://localhost:3000/api/maintenances');
            if (!res.ok) throw new Error('Failed to fetch maintenance logs');
            const data = await res.json();
            console.log('Maintenance API response:', data);
            console.log('Maintenance data keys:', Object.keys(data));
            
            // Handle different response formats
            const maintenanceData = data.maintenances || data.data || (Array.isArray(data) ? data : []);
            console.log('Extracted maintenance data:', maintenanceData);
            
            setMaintenance(maintenanceData);
            setError(null);
        } catch (err) {
            console.error('Error fetching maintenance:', err);
            setError(err.message);
            setMaintenance([]);
        } finally {
            setLoading(false);
        }
    };

    // Fetch on component mount
    useEffect(() => {
        getAllMaintenance();
    }, []);

    // Search Filter
    const filtered = filterFunc(
        maintenance.filter(item =>
            item.DroneID?.toString().includes(searchQuery) ||
            item.MaintenanceID?.toString().includes(searchQuery) ||
            item.Detail?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.Technician?.toLowerCase().includes(searchQuery.toLowerCase())
        )
    );

    const handleDeleteMaintenance = async (maintenanceID) => {
        const result = await Swal.fire({
            title: 'Delete Maintenance?',
            text: 'Are you sure you want to delete this maintenance record? This action cannot be undone.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#DC2626',
            cancelButtonColor: '#6B7280',
            confirmButtonText: 'Delete',
            cancelButtonText: 'Cancel'
        });

        if (result.isConfirmed) {
            try {
                const response = await fetch(`http://localhost:3000/api/maintenances/${maintenanceID}`, {
                    method: 'DELETE'
                });

                if (!response.ok) {
                    throw new Error('Failed to delete maintenance');
                }

                Swal.fire('Deleted!', 'Maintenance record has been deleted successfully.', 'success');
                getAllMaintenance();
            } catch (err) {
                Swal.fire('Error', 'Failed to delete maintenance: ' + err.message, 'error');
            }
        }
    };

    return (
        <div>
            <div className="w-full">
                {/* Top Bar */}
                <div className="flex justify-between items-center mb-4 gap-5">
                    <input
                        type="text"
                        placeholder="Search maintenance..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg flex-1 max-w-xs focus:outline-none focus:border-[#2763DA]"
                    />

                    <div className="flex items-center gap-5">
                        <span className="text-gray-700">
                            {loading ? 'Loading...' : error ? 'Error loading data' : `${filtered.length} records found`}
                        </span>
                        <div 
                            onClick={() => {
                                setSelectedMaintenance(null);
                                setIsModalOpen(true);
                            }}
                            className="flex items-center gap-2 bg-[#A27100] rounded-[10px] px-4 py-2 cursor-pointer hover:bg-yellow-700 transition-colors"
                        >
                            <PlusIcon color='white' size={20} />
                            <p className="text-white font-medium">Add Maintenance</p>
                        </div>
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                        Error: {error}
                    </div>
                )}

                {/* Loading State */}
                {loading && (
                    <div className="text-center py-8 text-gray-500">Loading maintenance data...</div>
                )}

                {/* Maintenance List */}
                {!loading && filtered.length > 0 && filtered.map((item, index) => (
                    <div key={item.MaintenanceID || index} className="flex gap-4">
                        <div className="bg-white flex-1 flex justify-between min-h-[121px] rounded-[15px] mt-4 py-4 shadow-[0px_4px_15px_0px_rgba(144,144,144,0.25)]">
                            
                            {/* Left Area */}
                            <div className="flex flex-1 items-center px-6">
                                <div className="flex-1 ml-3">
                                    {/* Header */}
                                    <div className="flex gap-3 items-center">
                                        <div className="bg-[#D2D9E8] px-3 h-[23px] rounded-[5px] flex items-center">
                                            <p className="text-[#2F2F2F] text-base">
                                                {item.DroneName ? item.DroneName : (item.DroneID ? `Drone #${item.DroneID}` : 'Unknown Drone')}
                                            </p>
                                        </div>

                                        <p className="font-bold text-lg text-[#2F2F2F]">
                                            Maintenance #{item.MaintenanceID}
                                        </p>
                                    </div>

                                    {/* Details */}
                                    <div className="mt-2 text-sm text-gray-700">
                                        <p>🛠 Technician: {item.Technician || 'N/A'}</p>
                                        <p className="mt-1">
                                            📅 Date: {item.MaintenanceDate ? new Date(item.MaintenanceDate).toLocaleString() : 'N/A'}
                                        </p>
                                        <p className="mt-1">
                                            📝 Detail: {item.Detail || 'No description'}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Right Area */}
                            <div className="mr-5 flex flex-col justify-between items-end">
                                <div className="text-sm text-gray-600">
                                    ID: {item.MaintenanceID}
                                </div>

                                <Link href={`/detail/${item.MaintenanceID}?type=maintenance`}>
                                    <button className="bg-[#2763DA] text-white rounded-[10px] w-[103px] h-[39px] text-lg font-normal flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors">
                                        <span>detail</span> 📋
                                    </button>
                                </Link>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col gap-2 justify-center">
                            <button
                                className="bg-[#DC2626] rounded-[10px] p-2 hover:bg-red-700 transition-colors"
                                onClick={() => handleDeleteMaintenance(item.MaintenanceID)}
                                title="Delete Maintenance"
                            >
                                <Trash2 color="white" size={20} />
                            </button>
                            <button
                                className="bg-[#A27100] rounded-[10px] p-2 hover:bg-yellow-700 transition-colors"
                                onClick={() => {
                                    setSelectedMaintenance(item);
                                    setIsModalOpen(true);
                                }}
                                title="Edit Maintenance"
                            >
                                <PencilLine color="white" size={20} />
                            </button>
                        </div>
                    </div>
                ))}

                {/* Empty State */}
                {!loading && filtered.length === 0 && !error && (
                    <div className="text-center py-8 text-gray-500">No maintenance records found</div>
                )}
            </div>

            {/* Modal Maintenance */}
            <ModalMaintenance 
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    getAllMaintenance();
                }}
                maintenanceData={selectedMaintenance}
                onSave={() => getAllMaintenance()}
            />
        </div>
    );
}
