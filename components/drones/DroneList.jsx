'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { PlusIcon,Delete, Trash2, PencilLine } from "lucide-react"
import Swal from 'sweetalert2';
import Modal from '../Modal';

// Fixed data แทน API
const FIXED_CARS_DATA = [
    {
        id: 1,
        car_segment: 'SUV',
        car_brand: 'Toyota',
        name_model: 'Fortuner',
        seats: 7,
        baggage: 3,
        door: 4,
        gear: 'Automatic',
        energy: 'Diesel',
        price_per_day: 2500
    },
    {
        id: 2,
        car_segment: 'Sedan',
        car_brand: 'Honda',
        name_model: 'Accord',
        seats: 5,
        baggage: 2,
        door: 4,
        gear: 'Automatic',
        energy: 'Hybrid',
        price_per_day: 1800
    },
    {
        id: 3,
        car_segment: 'Compact',
        car_brand: 'Mazda',
        name_model: '2',
        seats: 5,
        baggage: 2,
        door: 4,
        gear: 'Automatic',
        energy: 'Petrol',
        price_per_day: 1200
    }
];

export default function DroneList({ applyFilters, searchQuery = '', setSearchQuery = () => {} }) {
    const [drones, setDrones] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [sort, setSort] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDrone, setSelectedDrone] = useState(null);

    // Default filter function if not provided
    const defaultApplyFilters = (data) => data;
    const filterFunc = applyFilters || defaultApplyFilters;

    const handleEditDrone = (drone) => {
        setSelectedDrone(drone);
        setIsModalOpen(true);
    };

    // Fetch drones from backend API
    const getAllDrones = async () => {
        try {
            setLoading(true);
            const res = await fetch('http://localhost:3000/api/drones');
            if (!res.ok) throw new Error('Failed to fetch drones');
            const data = await res.json();
            console.log('Drones fetched:', data);
            setDrones(data.data || data);
            setError(null);
        } catch (err) {
            console.error('Error fetching drones:', err);
            setError(err.message);
            setDrones([]);
        } finally {
            setLoading(false);
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedDrone(null);
        // Refetch drones after modal closes
        getAllDrones();
    };

    const handleDeleteDrone = async (droneID) => {
        Swal.fire({
            title: 'Are you sure?',
            text: "You won't be able to revert this!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!'
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    const response = await fetch(`http://localhost:3000/api/drones/${droneID}`, {
                        method: 'DELETE'
                    });

                    if (response.status === 400) {
                        const errorData = await response.json();
                        Swal.fire({
                            title: 'Cannot Delete',
                            text: errorData.message || 'This drone has related data and cannot be deleted.',
                            icon: 'error'
                        });
                        return;
                    }

                    if (!response.ok) throw new Error('Failed to delete drone');

                    Swal.fire(
                        'Deleted!',
                        'Drone has been deleted successfully.',
                        'success'
                    );
                    
                    getAllDrones();
                } catch (err) {
                    console.error('Error deleting drone:', err);
                    Swal.fire(
                        'Error!',
                        'An error occurred while deleting the drone.',
                        'error'
                    );
                }
            }
        });
    };

    // Fetch drones from backend API
    useEffect(() => {
        getAllDrones();
    }, []);

    return (
        <div>
            <div className="w-full">
                {/* Modal */}
                <Modal 
                    isOpen={isModalOpen} 
                    onClose={handleCloseModal} 
                    droneData={{
                        droneID: selectedDrone?.DroneID,
                        modelName: selectedDrone?.ModelName,
                        energyLevel: selectedDrone?.EnergyLevel,
                        status: selectedDrone?.Status,
                        batteryCycles: selectedDrone?.BatteryCycles,
                        lastServiceDate: selectedDrone?.LastServiceDate,
                        createdAt: selectedDrone?.CreatedAt,
                        imgUrl: selectedDrone?.ImgUrl
                    }}
                />

                {/* Top Bar */}
                <div className="flex justify-between items-center mb-4 gap-5">
                    <input
                        type="text"
                        placeholder="Search drones..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg flex-1 max-w-xs focus:outline-none focus:border-[#2763DA]"
                    />
                    <div className='flex items-center gap-5'>
                        <span className="text-gray-700">
                        {loading ? 'Loading...' : error ? 'Error loading drones' : `${drones.length} drones found`}
                    </span>
                    <div 
                        onClick={() => {
                            setSelectedDrone(null);
                            setIsModalOpen(true);
                        }}
                        className='flex justify-center bg-[#A27100] rounded-[10px] p-2 cursor-pointer hover:bg-yellow-700 transition-colors'
                    >
                        <PlusIcon color='white' />
                        <p className='text-white '>Add</p>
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
                        Loading drones from backend...
                    </div>
                )}

                {/* Drones List */}
                {!loading && drones.length > 0 && filterFunc(drones).map((drone, index) => (
                    <div key={drone.DroneID || index} className='flex gap-4'>
                        <div
                            className="bg-white flex-1 flex justify-between min-h-[121px] rounded-[15px] mt-4 py-4 shadow-[0px_4px_15px_0px_rgba(144,144,144,0.25)]"
                        >
                            {/* Left Section */}
                            <div className="flex flex-1 items-center">
                                {/* Drone Image */}
                                <div className="pl-6">
                                    <div className="w-[120px] h-20 bg-gray-200 rounded-lg flex items-center justify-center">
                                        {drone.ImgUrl && drone.ImgUrl.trim() ? (
                                            <img
                                                src={`http://localhost:3000${drone.ImgUrl}`}
                                                alt={drone.ModelName}
                                                className="rounded-lg w-full h-full object-cover"
                                            />
                                        ) : (
                                            <span className="text-gray-400">No Image</span>
                                        )}
                                    </div>
                                </div>

                                {/* Drone Info */}
                                <div className="flex-1 ml-5">
                                    {/* Header */}
                                    <div className="flex flex-1 gap-3">
                                        {/* Status Badge */}
                                        <div className="bg-[#D2D9E8] h-[23px] px-3 rounded-[5px] flex items-center">
                                            <p className="font-normal text-base text-[#2F2F2F]">
                                                {drone.Status}
                                            </p>
                                        </div>

                                        {/* Drone Name */}
                                        <div className="flex items-center">
                                            <p className="font-bold text-lg text-[#2F2F2F]">
                                                {drone.ModelName}
                                            </p>
                                            <span className="ml-2 text-green-500">✓</span>
                                        </div>
                                    </div>

                                    {/* Drone Details */}
                                    <div className="flex mt-2">
                                        <div className="flex items-center px-2 py-1">
                                            <span className="text-gray-600">🔋</span>
                                            <p className="pl-2 text-sm text-gray-700">Energy: {drone.EnergyLevel}%</p>
                                        </div>
                                        <div className="flex items-center px-3 py-1">
                                            <span className="text-gray-600">🔄</span>
                                            <p className="pl-2 text-sm text-gray-700">Cycles: {drone.BatteryCycles}</p>
                                        </div>
                                        <div className="flex items-center px-3 py-1">
                                            <span className="text-gray-600">📅</span>
                                            <p className="pl-2 text-sm text-gray-700">
                                                Service: {drone.LastServiceDate ? new Date(drone.LastServiceDate).toLocaleDateString() : 'N/A'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right Section - Actions */}
                            <div className="mr-5 flex flex-col items-end justify-between">
                                <div className="text-sm text-gray-600">
                                    ID: {drone.DroneID}
                                </div>

                                <Link href={`/detail/${drone.DroneID}?type=drone`}>
                                    <button className="bg-[#2763DA] text-white rounded-[10px] w-[103px] h-[39px] text-lg font-normal flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors">
                                        <span>detail</span>
                                        <span>📋</span>
                                    </button>
                                </Link>
                            </div>
                        </div>
                        <div className='flex flex-col gap-2 justify-center'>
                            <div 
                                onClick={() => handleDeleteDrone(drone.DroneID)}
                                className='bg-[#A27100] rounded-[10px] p-2 cursor-pointer hover:bg-yellow-700 transition-colors'
                            >
                                <Trash2 color='white'  />
                            </div>
                            <div 
                                onClick={() => handleEditDrone(drone)}
                                className='bg-[#A27100] rounded-[10px] p-2 cursor-pointer hover:bg-yellow-700 transition-colors'
                            >
                                <PencilLine color='white' />
                            </div>
                        </div>
                    </div>
                ))}

                {/* Empty State */}
                {!loading && (filterFunc(drones).length === 0) && !error && (
                    <div className="text-center py-8 text-gray-500">
                        No drones available
                    </div>
                )}
            </div>
        </div>
    );
}