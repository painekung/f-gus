'use client'
import React, { useState, useEffect } from "react";

const ModalMission = ({ isOpen, onClose, missionData, onSave }) => {
  const [missionID, setMissionID] = useState("");
  const [droneID, setDroneID] = useState("");
  const [droneName, setDroneName] = useState("");
  const [pilotID, setPilotID] = useState("");
  const [pilotName, setPilotName] = useState("");
  const [missionType, setMissionType] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [status, setStatus] = useState("Ongoing");
  const [drones, setDrones] = useState([]);
  const [pilots, setPilots] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch drones and pilots on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dronesRes, pilotsRes] = await Promise.all([
          fetch('http://localhost:3000/api/drones'),
          fetch('http://localhost:3000/api/pilots')
        ]);
        
        if (!dronesRes.ok) throw new Error('Failed to fetch drones');
        if (!pilotsRes.ok) throw new Error('Failed to fetch pilots');
        
        const dronesData = await dronesRes.json();
        const pilotsData = await pilotsRes.json();
        
        const dronesList = dronesData.data || dronesData;
        const pilotsList = pilotsData.data || pilotsData;
        
        setDrones(Array.isArray(dronesList) ? dronesList : []);
        setPilots(Array.isArray(pilotsList) ? pilotsList : []);
      } catch (err) {
        console.error('Error fetching data:', err);
        alert('Error fetching drones/pilots: ' + err.message);
      }
    };

    if (isOpen) {
      fetchData();
    }
  }, [isOpen]);

  // Update state when missionData changes
  useEffect(() => {
    if (missionData) {
      console.log('Mission data received:', missionData);
      
      setMissionID(missionData.MissionID || missionData.missionID || "");
      setDroneID(missionData.DroneID || missionData.droneID || "");
      setDroneName(missionData.DroneName || missionData.droneName || "");
      setPilotID(missionData.PilotID || missionData.pilotID || "");
      setPilotName(missionData.PilotName || missionData.pilotName || "");
      setMissionType(missionData.MissionName || missionData.missionType || "");
      
      const startDate = missionData.StartDate || missionData.startTime || "";
      const endDate = missionData.EndDate || missionData.endTime || "";
      
      if (startDate) {
        const start = new Date(startDate);
        const startFormatted = start.toISOString().slice(0, 16);
        setStartTime(startFormatted);
      }
      
      if (endDate) {
        const end = new Date(endDate);
        const endFormatted = end.toISOString().slice(0, 16);
        setEndTime(endFormatted);
      } else {
        setEndTime("");
      }
      
      // *** FIX: Set status based on whether EndDate exists ***
      setStatus(endDate ? "Completed" : "Ongoing");
    } else {
      // Reset form if no missionData
      setMissionID("");
      setDroneID("");
      setDroneName("");
      setPilotID("");
      setPilotName("");
      setMissionType("");
      setStartTime("");
      setEndTime("");
      setStatus("Ongoing");
    }
    document.body.style.overflow = isOpen ? 'hidden' : 'auto'
  }, [missionData, isOpen]);

  // *** FIX: Clear endTime when status changes to Ongoing ***
  const handleStatusChange = (e) => {
    const newStatus = e.target.value;
    setStatus(newStatus);
    
    // Clear end time if status is changed to Ongoing
    if (newStatus === "Ongoing") {
      setEndTime("");
    }
  };

  const handleDroneSelect = (e) => {
    const selectedId = e.target.value;
    setDroneID(selectedId);
    
    const selectedDrone = drones.find(d => d.DroneID.toString() === selectedId);
    setDroneName(selectedDrone?.ModelName || "");
  };

  const handlePilotSelect = (e) => {
    const selectedId = e.target.value;
    setPilotID(selectedId);
    
    const selectedPilot = pilots.find(p => p.PilotID.toString() === selectedId);
    setPilotName(selectedPilot?.PilotName || "");
  };

  const handleSaveChanges = async () => {
    try {
      setIsLoading(true);
      
      // Validate required fields
      if (!missionType.trim()) {
        alert('Please enter Mission Type');
        setIsLoading(false);
        return;
      }
      
      if (!droneID) {
        alert('Please select a Drone');
        setIsLoading(false);
        return;
      }
      
      if (!pilotID) {
        alert('Please select a Pilot');
        setIsLoading(false);
        return;
      }
      
      if (!startTime) {
        alert('Please enter Start Time');
        setIsLoading(false);
        return;
      }

      // *** FIX: Validate end time for Completed status ***
      if (status === "Completed" && !endTime) {
        alert('Please enter End Time for completed mission');
        setIsLoading(false);
        return;
      }
      
      const missionPayload = {
        MissionName: missionType || "Mission",
        StartDate: startTime,
        // *** FIX: Set EndDate to null if status is Ongoing ***
        EndDate: status === "Ongoing" ? null : (endTime || null),
        Result: status,
        DroneID: parseInt(droneID),
        PilotID: parseInt(pilotID),
        Area: ""
      };

      console.log('Saving mission payload:', missionPayload);

      const endpoint = missionID 
        ? `http://localhost:3000/api/missions/${missionID}`
        : 'http://localhost:3000/api/missions';

      const method = missionID ? 'PATCH' : 'POST';

      const response = await fetch(endpoint, {
        method: method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(missionPayload)
      });

      const responseData = await response.json();
      console.log('Response:', responseData);

      if (!response.ok) {
        throw new Error(responseData.message || 'Failed to save mission');
      }
      
      console.log("Mission saved successfully");
      if (onSave) onSave();
      onClose();
    } catch (err) {
      console.error('Error saving mission:', err);
      alert('Error saving mission: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    console.log("Cancelling changes");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex justify-center items-center bg-black/60 p-8 z-50">
      <div className="max-w-[900px] w-full backdrop-blur-[45px] border border-white/10 bg-white/5 rounded-2xl py-7 px-10">
        {/* Header */}
        <h1 className="text-white text-2xl font-bold mb-6 drop-shadow-lg [font-family:'Outfit-Bold',Helvetica]">
          {missionID ? 'Edit Mission' : 'Create Mission'}
        </h1>

        {/* Main Card */}
        <div className="bg-white rounded-[15px] shadow-xl p-6">
          <div className="space-y-6">
            {/* Row 1: Drone and Pilot Selection */}
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label
                  htmlFor="drone"
                  className="text-[#2e2e2e] text-base font-semibold [font-family:'Outfit-SemiBold',Helvetica]"
                >
                  Select Drone
                </label>
                <div className="flex h-[42px] items-center justify-between px-4 py-2 rounded-[10px] border-2 border-[#e5e7eb] bg-white shadow-sm hover:border-[#ffcc00] focus-within:border-[#ffcc00] transition-colors">
                  <select
                    id="drone"
                    value={droneID}
                    onChange={handleDroneSelect}
                    className="flex-1 bg-transparent text-[#2e2e2e] text-base cursor-pointer outline-none appearance-none [font-family:'Outfit-Regular',Helvetica]"
                  >
                    <option value="">Choose a drone...</option>
                    {drones.map((drone) => (
                      <option key={drone.DroneID} value={drone.DroneID}>
                        {drone.ModelName} (ID: {drone.DroneID})
                      </option>
                    ))}
                  </select>
                  <svg className="w-4 h-4 text-gray-400 pointer-events-none flex-shrink-0 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="pilot"
                  className="text-[#2e2e2e] text-base font-semibold [font-family:'Outfit-SemiBold',Helvetica]"
                >
                  Select Pilot
                </label>
                <div className="flex h-[42px] items-center justify-between px-4 py-2 rounded-[10px] border-2 border-[#e5e7eb] bg-white shadow-sm hover:border-[#ffcc00] focus-within:border-[#ffcc00] transition-colors">
                  <select
                    id="pilot"
                    value={pilotID}
                    onChange={handlePilotSelect}
                    className="flex-1 bg-transparent text-[#2e2e2e] text-base cursor-pointer outline-none appearance-none [font-family:'Outfit-Regular',Helvetica]"
                  >
                    <option value="">Choose a pilot...</option>
                    {pilots.map((pilot) => (
                      <option key={pilot.PilotID} value={pilot.PilotID}>
                        {pilot.PilotName} (ID: {pilot.PilotID})
                      </option>
                    ))}
                  </select>
                  <svg className="w-4 h-4 text-gray-400 pointer-events-none flex-shrink-0 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Row 2: Mission Type and Status */}
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label
                  htmlFor="missionType"
                  className="text-[#2e2e2e] text-base font-semibold [font-family:'Outfit-SemiBold',Helvetica]"
                >
                  Mission Type
                </label>
                <div className="flex h-[42px] items-center px-4 py-2 rounded-[10px] border-2 border-[#e5e7eb] bg-white shadow-sm hover:border-[#ffcc00] focus-within:border-[#ffcc00] transition-colors">
                  <input
                    id="missionType"
                    type="text"
                    value={missionType}
                    onChange={(e) => setMissionType(e.target.value)}
                    placeholder="e.g., Surveillance, Delivery"
                    className="w-full bg-transparent text-[#2e2e2e] text-base outline-none [font-family:'Outfit-Regular',Helvetica]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="status"
                  className="text-[#2e2e2e] text-base font-semibold [font-family:'Outfit-SemiBold',Helvetica]"
                >
                  Status
                </label>
                <div className="flex h-[42px] items-center justify-between px-4 py-2 rounded-[10px] border-2 border-[#e5e7eb] bg-white shadow-sm hover:border-[#ffcc00] focus-within:border-[#ffcc00] transition-colors">
                  <select
                    id="status"
                    value={status}
                    onChange={handleStatusChange}
                    className="flex-1 bg-transparent text-[#2e2e2e] text-base cursor-pointer outline-none appearance-none [font-family:'Outfit-Regular',Helvetica]"
                  >
                    <option value="Ongoing">Ongoing</option>
                    <option value="Completed">Completed</option>
                  </select>
                  <svg className="w-4 h-4 text-gray-400 pointer-events-none flex-shrink-0 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Row 3: Start Time and End Time */}
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label
                  htmlFor="startTime"
                  className="text-[#2e2e2e] text-base font-semibold [font-family:'Outfit-SemiBold',Helvetica]"
                >
                  Start Time
                </label>
                <div className="flex h-[42px] items-center px-4 py-2 rounded-[10px] border-2 border-[#e5e7eb] bg-white shadow-sm hover:border-[#ffcc00] focus-within:border-[#ffcc00] transition-colors">
                  <input
                    id="startTime"
                    type="datetime-local"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full bg-transparent text-[#2e2e2e] text-base outline-none [font-family:'Outfit-Regular',Helvetica]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="endTime"
                  className="text-[#2e2e2e] text-base font-semibold [font-family:'Outfit-SemiBold',Helvetica]"
                >
                  End Time {status === 'Completed' && <span className="text-red-500">*</span>}
                </label>
                <div className="flex h-[42px] items-center px-4 py-2 rounded-[10px] border-2 border-[#e5e7eb] bg-white shadow-sm hover:border-[#ffcc00] focus-within:border-[#ffcc00] transition-colors">
                  <input
                    id="endTime"
                    type="datetime-local"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    disabled={status === 'Ongoing'}
                    className="w-full bg-transparent text-[#2e2e2e] text-base outline-none [font-family:'Outfit-Regular',Helvetica] disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
                {status === 'Ongoing' && <p className="text-sm text-gray-500">End time will be cleared when status is Ongoing</p>}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-4 mt-6">
          <button
            className="w-[153px] h-[42px] rounded-[10px] border-2 border-white hover:bg-white/10 cursor-pointer transition-all duration-200 active:scale-95 shadow-md text-white font-medium text-base [font-family:'Outfit-Medium',Helvetica] disabled:opacity-50"
            onClick={handleCancel}
            type="button"
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            className="w-[153px] h-[42px] bg-[#ffcc00] hover:bg-[#ffd633] rounded-[10px] cursor-pointer shadow-lg hover:shadow-xl transition-all duration-200 active:scale-95 text-[#2e2e2e] font-semibold text-base [font-family:'Outfit-SemiBold',Helvetica] disabled:opacity-50"
            onClick={handleSaveChanges}
            type="button"
            disabled={isLoading}
          >
            {isLoading ? "Saving..." : "Save Mission"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalMission;