'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, Trash2, PencilLine } from "lucide-react";
import ModalMission from '../ModalMission';
import Swal from 'sweetalert2';

export default function MissionList({ applyFilters, searchQuery, setSearchQuery }) {
    const [missions, setMissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedMission, setSelectedMission] = useState(null);

    // Fetch missions from backend API
    const getAllMissions = async () => {
        try {
            setLoading(true);
            console.log('Fetching missions...');
            const res = await fetch('http://localhost:3000/api/missions');
            console.log('Response status:', res.status);
            
            if (!res.ok) throw new Error(`Failed to fetch missions: ${res.status}`);
            
            const data = await res.json();
            console.log('Missions fetched:', data);
            
            // Handle different response formats
            const missionsData = data.missions || data.data || data;
            console.log('Missions data extracted:', missionsData);
            
            setMissions(Array.isArray(missionsData) ? missionsData : []);
            setError(null);
        } catch (err) {
            console.error('Error fetching missions:', err);
            setError(err.message);
            setMissions([]);
        } finally {
            setLoading(false);
        }
    };

    // Fetch missions on component mount
    useEffect(() => {
        getAllMissions();
    }, []);

    const handleCompleteMission = async (missionID, isCompleted) => {
        try {
            const payload = {
                Result: isCompleted ? "Pending" : "Completed",
                EndDate: isCompleted ? null : new Date().toISOString()
            };

            const response = await fetch(`http://localhost:3000/api/missions/${missionID}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error('Failed to update mission');
            }

            console.log("Mission updated successfully");
            getAllMissions();
        } catch (err) {
            console.error('Error updating mission:', err);
            alert('Error updating mission: ' + err.message);
        }
    };

    const handleDeleteMission = async (missionID) => {
        const result = await Swal.fire({
            title: 'Delete Mission?',
            text: 'Are you sure you want to delete this mission? This action cannot be undone.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#DC2626',
            cancelButtonColor: '#6B7280',
            confirmButtonText: 'Delete',
            cancelButtonText: 'Cancel'
        });

        if (result.isConfirmed) {
            try {
                const response = await fetch(`http://localhost:3000/api/missions/${missionID}`, {
                    method: 'DELETE'
                });

                if (!response.ok) {
                    throw new Error('Failed to delete mission');
                }

                Swal.fire('Deleted!', 'Mission has been deleted successfully.', 'success');
                getAllMissions();
            } catch (err) {
                Swal.fire('Error', 'Failed to delete mission: ' + err.message, 'error');
            }
        }
    };

    // Format date for display
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    // Calculate mission duration
    const calculateDuration = (startDate, endDate) => {
        if (!startDate || !endDate) return 'Ongoing';
        const start = new Date(startDate);
        const end = new Date(endDate);
        const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
        return `${days} day${days !== 1 ? 's' : ''}`;
    };

    return (
        <div>
            <div className="w-full">
                {/* Top Bar */}
                <div className="flex justify-between items-center mb-4 gap-5">
                    <input
                        type="text"
                        placeholder="Search missions..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg flex-1 max-w-xs focus:outline-none focus:border-[#2763DA]"
                    />
                    <div className='flex items-center gap-5'>
                        <span className="text-gray-700">
                            {loading ? 'Loading...' : error ? 'Error loading missions' : `${missions.length} missions found`}
                        </span>
                        <div 
                            onClick={() => {
                                setSelectedMission(null);
                                setIsModalOpen(true);
                            }}
                            className='flex items-center gap-2 bg-[#A27100] rounded-[10px] px-4 py-2 cursor-pointer hover:bg-yellow-700 transition-colors'
                        >
                            <Plus color='white' size={20} />
                            <p className='text-white font-medium'>Add Mission</p>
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
                        Loading missions from backend...
                    </div>
                )}

                {/* Missions List */}
                {!loading && missions.length > 0 && applyFilters(missions).map((mission, index) => (
                    <div className='flex gap-4' key={mission.MissionID || index}>
                        <div className="bg-white flex-1 flex justify-between min-h-[121px] rounded-[15px] mt-4 py-4 shadow-[0px_4px_15px_0px_rgba(144,144,144,0.25)]">
                            {/* Left Section */}
                            <div className="flex flex-1 items-center">
                                {/* Mission Icon */}
                                

                                {/* Mission Info */}
                                <div className="flex-1 ml-5">
                                    {/* Header */}
                                    <div className="flex flex-1 gap-3 items-center mb-2">
                                        {/* Status Badge */}
                                        <div className={`h-[23px] px-3 rounded-[5px] flex items-center ${
                                            mission.EndDate ? 'bg-green-100' : 'bg-yellow-100'
                                        }`}>
                                            <p className="font-normal text-sm text-[#2F2F2F]">
                                                {mission.EndDate ? 'Completed' : 'Ongoing'}
                                            </p>
                                        </div>

                                        {/* Mission Name */}
                                        <div className="flex items-center">
                                            <p className="font-bold text-lg text-[#2F2F2F]">
                                                {mission.MissionName}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Mission Details */}
                                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                                        <div className="flex items-center">
                                            <span className="text-gray-600">📍</span>
                                            <p className="pl-2 text-sm text-gray-700">
                                                Area: {mission.Area || 'N/A'}
                                            </p>
                                        </div>
                                        <div className="flex items-center">
                                            <span className="text-gray-600">🚁</span>
                                            <p className="pl-2 text-sm text-gray-700">
                                                Drone Name: {mission.DroneName}
                                            </p>
                                        </div>
                                        <div className="flex items-center">
                                            <span className="text-gray-600">👨‍✈️</span>
                                            <p className="pl-2 text-sm text-gray-700">
                                                Pilot Name: {mission.PilotName}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Date Info */}
                                    <div className="flex gap-4 mt-1">
                                        <div className="flex items-center">
                                            <span className="text-gray-600">📅</span>
                                            <p className="pl-2 text-sm text-gray-700">
                                                Start: {formatDate(mission.StartDate)}
                                            </p>
                                        </div>
                                        <div className="flex items-center">
                                            <span className="text-gray-600">⏱️</span>
                                            <p className="pl-2 text-sm text-gray-700">
                                                Duration: {calculateDuration(mission.StartDate, mission.EndDate)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Result if available */}
                                    {mission.Result && (
                                        <div className="flex items-start mt-1">
                                            <span className="text-gray-600 mt-0.5">📝</span>
                                            <p className="pl-2 text-sm text-gray-700 line-clamp-2">
                                                {mission.Result}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Right Section - Actions */}
                            <div className="mr-5 flex flex-col items-end justify-between">
                                <div className="text-sm text-gray-600 font-semibold">
                                    ID: {mission.MissionID}
                                </div>

                                <div className="flex flex-col gap-2">
                                    <Link href={`/detail/${mission.MissionID}?type=mission`}>
                                        <button className="bg-[#2763DA] text-white rounded-[10px] w-[103px] h-[39px] text-lg font-normal flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors">
                                            <span>View</span>
                                            <span>📋</span>
                                        </button>
                                    </Link>
                                    <button 
                                        onClick={() => handleCompleteMission(mission.MissionID, mission.EndDate)}
                                        className={`text-white rounded-[10px] w-[103px] h-[39px] text-sm font-normal flex items-center justify-center gap-2 transition-colors ${
                                            mission.EndDate 
                                                ? 'bg-green-600 hover:bg-green-700' 
                                                : 'bg-blue-600 hover:bg-blue-700'
                                        }`}
                                    >
                                        {mission.EndDate ? '✓' : '◯'}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className='flex flex-col gap-2 justify-center'>
                            <button 
                                className='bg-[#DC2626] rounded-[10px] p-2 hover:bg-red-700 transition-colors'
                                onClick={() => handleDeleteMission(mission.MissionID)}
                                title="Delete Mission"
                            >
                                <Trash2 color='white' size={20} />
                            </button>
                            <button 
                                className='bg-[#A27100] rounded-[10px] p-2 hover:bg-yellow-700 transition-colors'
                                onClick={() => {
                                    setSelectedMission(mission);
                                    setIsModalOpen(true);
                                }}
                                title="Edit Mission"
                            >
                                <PencilLine color='white' size={20} />
                            </button>
                        </div>
                    </div>
                ))}

                {/* Empty State */}
                {!loading && (applyFilters(missions).length === 0) && !error && (
                    <div className="text-center py-8 text-gray-500">
                        No missions available
                    </div>
                )}
            </div>

            {/* Modal Mission */}
            <ModalMission 
                isOpen={isModalOpen}
                onClose={() => {
                    setIsModalOpen(false);
                    getAllMissions();
                }}
                missionData={selectedMission}
                onSave={() => getAllMissions()}
            />
        </div>
    );
}