'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Trash2, PencilLine, Mail } from "lucide-react";
import ModalPilot from '../ModalPilot';
import Swal from 'sweetalert2';

export default function PilotList({ applyFilters, searchQuery, setSearchQuery }) {
    const [pilots, setPilots] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedPilot, setSelectedPilot] = useState(null);

    // Fetch pilots from backend API
    const getAllPilots = async () => {
        try {
            setLoading(true);
            const res = await fetch('http://localhost:3000/api/pilots');
            if (!res.ok) throw new Error('Failed to fetch pilots');
            const data = await res.json();
            console.log('Pilots fetched:', data);
            setPilots(data.data || data);
            setError(null);
        } catch (err) {
            console.error('Error fetching pilots:', err);
            setError(err.message);
            setPilots([]);
        } finally {
            setLoading(false);
        }
    };

    // Fetch pilots on component mount
    useEffect(() => {
        getAllPilots();
    }, []);

    // Format date for display
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    const handleDeletePilot = async (pilotID) => {
        const result = await Swal.fire({
            title: 'Delete Pilot?',
            text: 'Are you sure you want to delete this pilot? This action cannot be undone.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#DC2626',
            cancelButtonColor: '#6B7280',
            confirmButtonText: 'Delete',
            cancelButtonText: 'Cancel'
        });

        if (result.isConfirmed) {
            try {
                const response = await fetch(`http://localhost:3000/api/pilots/${pilotID}`, {
                    method: 'DELETE'
                });

                if (!response.ok) {
                    throw new Error('Failed to delete pilot');
                }

                Swal.fire('Deleted!', 'Pilot has been deleted successfully.', 'success');
                getAllPilots();
            } catch (err) {
                Swal.fire('Error', 'Failed to delete pilot: ' + err.message, 'error');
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
                        placeholder="Search pilots..."
                        value={searchQuery}
                        onChange={(e) => {
                            console.log('Search input changed:', e.target.value);
                            setSearchQuery(e.target.value);
                        }}
                        className="px-4 py-2 border border-gray-300 rounded-lg flex-1 max-w-xs focus:outline-none focus:border-[#2763DA]"
                    />
                    <div className='flex items-center gap-5'>
                        <span className="text-gray-700">
                            {loading ? 'Loading...' : error ? 'Error loading pilots' : `${pilots.length} pilots found`}
                        </span>
                        <div 
                            onClick={() => {
                                setSelectedPilot(null);
                                setIsModalOpen(true);
                            }}
                            className='flex items-center gap-2 bg-[#A27100] rounded-[10px] px-4 py-2 cursor-pointer hover:bg-yellow-700 transition-colors'
                        >
                            <Plus color='white' size={20} />
                            <p className='text-white font-medium'>Add Pilot</p>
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
                    <div className="text-center py-8 text-gray-500">
                        Loading pilots from backend...
                    </div>
                )}

                {/* Pilots List */}
                {!loading && pilots.length > 0 && applyFilters(pilots).map((pilot, index) => (
                    <div className='flex gap-4' key={pilot.PilotID || index}>
                        <div className="bg-white flex-1 flex justify-between min-h-[121px] rounded-[15px] mt-4 py-4 shadow-[0px_4px_15px_0px_rgba(144,144,144,0.25)]">
                            {/* Left Section */}
                            <div className="flex flex-1 items-center">
                                {/* Pilot Avatar */}
                                <div className="pl-6">
                                    <div className="w-[100px] h-[100px] bg-linear-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center border-4 border-white shadow-lg overflow-hidden">
                                        {pilot.ImgUrl ? (
                                            <img
                                                src={`http://localhost:3000${pilot.ImgUrl}`}
                                                alt={pilot.PilotName}
                                                className="w-full h-full object-cover"
                                                onError={(e) => {
                                                    e.target.style.display = 'none';
                                                }}
                                            />
                                        ) : null}
                                        {!pilot.ImgUrl && (
                                            <span className="text-5xl">👨‍✈️</span>
                                        )}
                                    </div>
                                </div>

                                {/* Pilot Info */}
                                <div className=" ml-6">
                                    {/* Header */}
                                    <div className="grid-cols-2 mb-3">
                                        {/* Pilot Name */}
                                        <div className="flex items-center gap-3">
                                            <p className="font-bold text-2xl text-[#2F2F2F]">
                                                {pilot.PilotName}
                                            </p>
                                            <div className="bg-[#D2D9E8] h-[23px] px-3 rounded-[5px] flex items-center">
                                                <p className="font-normal text-sm text-[#2F2F2F]">
                                                    Active
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Pilot Details */}
                                    <div className="grid grid-cols-2 gap-x-5">
                                        {/* License Number */}
                                        <div className="flex items-center">
                                            <span className="text-gray-600">🪪</span>
                                            <p className="pl-2 text-sm text-gray-700">
                                                <span className="font-semibold">License:</span> {pilot.LicenseNo}
                                            </p>
                                        </div>

                                        {/* Department */}
                                        {pilot.Department && (
                                            <div className="flex items-center">
                                                <span className="text-gray-600">🏢</span>
                                                <p className="pl-2 text-sm text-gray-700">
                                                    <span className="font-semibold">Department:</span> {pilot.Department}
                                                </p>
                                            </div>
                                        )}

                                        {/* Email */}
                                        {pilot.Email && (
                                            <div className="flex items-center">
                                                <Mail className="text-gray-600" size={18} />
                                                <p className="pl-2 text-sm text-gray-700">
                                                    <span className="font-semibold">Email:</span> {pilot.Email}
                                                </p>
                                            </div>
                                        )}

                                        {/* Created Date */}
                                        <div className="flex items-center">
                                            <span className="text-gray-600">📅</span>
                                            <p className="pl-2 text-sm text-gray-700">
                                                <span className="font-semibold">Joined:</span> {formatDate(pilot.CreatedAt)}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right Section - Actions */}
                            <div className="mr-5 flex flex-col items-end justify-between">
                                <div className="text-sm text-gray-600 font-semibold bg-gray-100 px-3 py-1 rounded-lg">
                                    ID: {pilot.PilotID}
                                </div>

                                <Link href={`/detail/${pilot.PilotID}?type=pilot`}>
                                    <button className="bg-[#2763DA] text-white rounded-[10px] w-[103px] h-[39px] text-lg font-normal flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors">
                                        <span>View</span>
                                        <span>📋</span>
                                    </button>
                                </Link>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className='flex flex-col gap-2 justify-center'>
                            <button 
                                className='bg-[#DC2626] rounded-[10px] p-2 hover:bg-red-700 transition-colors'
                                onClick={() => handleDeletePilot(pilot.PilotID)}
                                title="Delete Pilot"
                            >
                                <Trash2 color='white' size={20} />
                            </button>
                            <button 
                                className='bg-[#A27100] rounded-[10px] p-2 hover:bg-yellow-700 transition-colors'
                                onClick={() => {
                                    setSelectedPilot(pilot);
                                    setIsModalOpen(true);
                                }}
                                title="Edit Pilot"
                            >
                                <PencilLine color='white' size={20} />
                            </button>
                        </div>
                    </div>
                ))}

                {/* Empty State */}
                {!loading && (applyFilters(pilots).length === 0) && !error && (
                    <div className="text-center py-8 text-gray-500">
                        No pilots available
                    </div>
                )}
            </div>

            {/* Modal Pilot */}
            <ModalPilot 
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    getAllPilots();
                }}
                pilotData={selectedPilot}
                onSave={() => getAllPilots()}
            />
        </div>
    );
}