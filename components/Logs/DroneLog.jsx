'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Trash2, PencilLine, PlusIcon } from "lucide-react";
import Modal from '../Modal';

export default function DroneLogList() {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedLog, setSelectedLog] = useState(null);

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                setLoading(true);
                const res = await fetch('http://localhost:3000/api/dronelog');
                if (!res.ok) throw new Error("Failed to fetch drone logs");
                const data = await res.json();
                setLogs(data.logs || data);
            } catch (err) {
                setError(err.message);
                setLogs([]);
            } finally {
                setLoading(false);
            }
        };

        fetchLogs();
    }, []);

    // Filter search
    const filtered = logs.filter((log) =>
        log.DroneID?.toString().includes(searchQuery) ||
        log.Action?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.ChangedBy?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleEditLog = (log) => {
        setSelectedLog(log);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedLog(null);
    };

    return (
        <div className="w-full">

            {/* Modal */}
            <Modal 
                isOpen={isModalOpen} 
                onClose={handleCloseModal} 
                droneData={selectedLog}
            />

            {/* Search + Add */}
            <div className="flex justify-between items-center mb-4">
                <input
                    type="text"
                    placeholder="Search logs..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg max-w-xs"
                />

                <div className="bg-[#A27100] flex items-center gap-2 rounded-[10px] p-2 cursor-pointer text-white">
                    <PlusIcon /> <span>Add</span>
                </div>
            </div>

            {/* Loading */}
            {loading && <div className="text-gray-500">Loading...</div>}

            {/* Error */}
            {error && (
                <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                    Error: {error}
                </div>
            )}

            {/* Log List */}
            {!loading && filtered.length > 0 && filtered.map((log) => (
                <div key={log.LogID} className="flex gap-3">
                    
                    <div className="bg-white flex-1 rounded-[15px] mt-4 p-4 shadow">
                        
                        {/* Top Row */}
                        <div className="flex justify-between items-center">
                            <p className="font-bold text-lg">Log #{log.LogID}</p>
                            <p className="text-gray-600">
                                Drone ID: <b>{log.DroneID}</b>
                            </p>
                        </div>

                        {/* Content */}
                        <div className="mt-2">
                            <p className="text-gray-700">
                                <b>Action:</b> {log.Action}
                            </p>

                            <p className="text-gray-700">
                                <b>Status:</b> {log.OldStatus} → {log.NewStatus}
                            </p>

                            <p className="text-gray-700">
                                <b>Changed By:</b> {log.ChangedBy}
                            </p>

                            <p className="text-gray-700">
                                <b>Notes:</b> {log.Notes || '—'}
                            </p>

                            <p className="text-gray-700">
                                <b>Changed At:</b>{' '}
                                {log.ChangedAt
                                    ? new Date(log.ChangedAt).toLocaleString()
                                    : 'N/A'}
                            </p>
                        </div>

                        {/* Detail Button */}
                        <div className="flex gap-2 mt-3">
                            <Link href={`/dronelog/${log.LogID}`}>
                                <button className="bg-[#2763DA] text-white rounded-[10px] w-[103px] h-[39px] flex items-center justify-center gap-2">
                                    <span>Detail</span>
                                    <span>📋</span>
                                </button>
                            </Link>
                            <button 
                                onClick={() => handleEditLog(log)}
                                className="bg-[#A27100] text-white rounded-[10px] px-4 h-[39px] flex items-center justify-center gap-2 hover:bg-[#8b5f00] transition-colors"
                            >
                                <PencilLine size={18} />
                                <span>Edit</span>
                            </button>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    
                </div>
            ))}

            {/* Empty State */}
            {!loading && filtered.length === 0 && !error && (
                <div className="text-center text-gray-500 py-8">
                    No drone logs found
                </div>
            )}
        </div>
    );
}
