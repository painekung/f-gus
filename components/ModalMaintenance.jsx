'use client'
import React, { useState, useEffect } from "react";

const ModalMaintenance = ({ isOpen, onClose, maintenanceData }) => {
  const [maintenanceID, setMaintenanceID] = useState("");
  const [droneID, setDroneID] = useState("");
  const [drones, setDrones] = useState([]);
  const [maintenanceDate, setMaintenanceDate] = useState("");
  const [detail, setDetail] = useState("");
  const [technician, setTechnician] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [dronesLoading, setDronesLoading] = useState(false);

  // Fetch drones on modal open
  useEffect(() => {
    if (isOpen) {
      const fetchDrones = async () => {
        try {
          setDronesLoading(true);
          const res = await fetch('http://localhost:3000/api/drones');
          if (!res.ok) throw new Error('Failed to fetch drones');
          const data = await res.json();
          setDrones(data.data || data || []);
        } catch (err) {
          console.error('Error fetching drones:', err);
          setDrones([]);
        } finally {
          setDronesLoading(false);
        }
      };
      fetchDrones();
    }
  }, [isOpen]);

  // Update state when maintenanceData changes
  useEffect(() => {
    if (maintenanceData && maintenanceData.MaintenanceID) {
      // Edit mode
      setMaintenanceID(maintenanceData.MaintenanceID || "");
      setDroneID(maintenanceData.DroneID || "");
      setMaintenanceDate(maintenanceData.MaintenanceDate ? new Date(maintenanceData.MaintenanceDate).toISOString().split('T')[0] : "");
      setDetail(maintenanceData.Detail || "");
      setTechnician(maintenanceData.Technician || "");
    } else {
      // Create mode - reset form
      setMaintenanceID("");
      setDroneID("");
      setMaintenanceDate("");
      setDetail("");
      setTechnician("");
    }
    document.body.style.overflow = isOpen ? 'hidden' : 'auto'
  }, [maintenanceData, isOpen]);

  const handleSaveChanges = async () => {
    try {
      setIsLoading(true);
      
      // Validate required fields
      if (!droneID) {
        alert('Please select a Drone');
        setIsLoading(false);
        return;
      }

      if (!maintenanceDate) {
        alert('Please enter Maintenance Date');
        setIsLoading(false);
        return;
      }
      
      const payload = {
        DroneID: parseInt(droneID),
        MaintenanceDate: maintenanceDate,
        Detail: detail || "",
        Technician: technician || ""
      };

      let endpoint = `http://localhost:3000/api/maintenances/${maintenanceID}`;
      let method = 'PATCH';
      
      if (!maintenanceID) {
        // Create new maintenance
        endpoint = 'http://localhost:3000/api/maintenances';
        method = 'POST';
      }

      const response = await fetch(endpoint, {
        method: method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Response error:', errorData);
        throw new Error(errorData.message || `Failed to ${maintenanceID ? 'update' : 'create'} maintenance`);
      }
      
      const data = await response.json();
      console.log("Maintenance saved successfully:", data);
      onClose();
    } catch (err) {
      console.error('Error saving changes:', err);
      alert('Error saving changes: ' + err.message);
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
      <div className="max-w-[700px] w-full backdrop-blur-[45px] border border-white/10 bg-white/5 rounded-2xl py-7 px-10">
        {/* Header */}
        <h1 className="text-white text-2xl font-bold mb-6 drop-shadow-lg">
          {maintenanceID ? 'Edit Maintenance' : 'Create New Maintenance'}
        </h1>

        {/* Main Card */}
        <div className="bg-white rounded-[15px] shadow-xl p-6">
          <div className="space-y-6">
            {/* Row 1: MaintenanceID */}
            {maintenanceID && (
              <div className="space-y-2">
                <label
                  htmlFor="maintenanceID"
                  className="text-[#2e2e2e] text-base font-semibold"
                >
                  Maintenance ID
                </label>
                <div className="flex h-[42px] items-center px-4 py-2 rounded-[10px] border-2 border-[#e5e7eb] bg-gray-50 shadow-sm">
                  <input
                    id="maintenanceID"
                    type="text"
                    value={maintenanceID}
                    disabled
                    className="w-full bg-transparent text-[#2e2e2e] text-base outline-none"
                  />
                </div>
              </div>
            )}

            {/* Row 2: Drone Dropdown */}
            <div className="space-y-2">
              <label
                htmlFor="droneID"
                className="text-[#2e2e2e] text-base font-semibold"
              >
                Drone
              </label>
              <div className="flex h-[42px] items-center justify-between px-4 py-2 rounded-[10px] border-2 border-[#e5e7eb] bg-white shadow-sm hover:border-[#ffcc00] focus-within:border-[#ffcc00] transition-colors">
                <select
                  id="droneID"
                  value={droneID}
                  onChange={(e) => setDroneID(e.target.value)}
                  disabled={dronesLoading}
                  className="flex-1 bg-transparent text-[#2e2e2e] text-base cursor-pointer outline-none appearance-none"
                >
                  <option value="">
                    {dronesLoading ? 'Loading drones...' : 'Select a Drone'}
                  </option>
                  {drones.map((drone) => (
                    <option key={drone.DroneID} value={drone.DroneID}>
                      {drone.ModelName} (ID: {drone.DroneID})
                    </option>
                  ))}
                </select>
                <svg className="w-4 h-4 text-gray-400 pointer-events-none shrink-0 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>

            {/* Row 3: Maintenance Date */}
            <div className="space-y-2">
              <label
                htmlFor="maintenanceDate"
                className="text-[#2e2e2e] text-base font-semibold"
              >
                Maintenance Date
              </label>
              <div className="flex h-[42px] items-center px-4 py-2 rounded-[10px] border-2 border-[#e5e7eb] bg-white shadow-sm hover:border-[#ffcc00] focus-within:border-[#ffcc00] transition-colors">
                <input
                  id="maintenanceDate"
                  type="date"
                  value={maintenanceDate}
                  onChange={(e) => setMaintenanceDate(e.target.value)}
                  className="w-full bg-transparent text-[#2e2e2e] text-base outline-none"
                />
              </div>
            </div>

            {/* Row 4: Technician */}
            <div className="space-y-2">
              <label
                htmlFor="technician"
                className="text-[#2e2e2e] text-base font-semibold"
              >
                Technician
              </label>
              <div className="flex h-[42px] items-center px-4 py-2 rounded-[10px] border-2 border-[#e5e7eb] bg-white shadow-sm hover:border-[#ffcc00] focus-within:border-[#ffcc00] transition-colors">
                <input
                  id="technician"
                  type="text"
                  value={technician}
                  onChange={(e) => setTechnician(e.target.value)}
                  className="w-full bg-transparent text-[#2e2e2e] text-base outline-none"
                />
              </div>
            </div>

            {/* Row 5: Detail (Textarea) */}
            <div className="space-y-2">
              <label
                htmlFor="detail"
                className="text-[#2e2e2e] text-base font-semibold"
              >
                Detail
              </label>
              <div className="flex px-4 py-2 rounded-[10px] border-2 border-[#e5e7eb] bg-white shadow-sm hover:border-[#ffcc00] focus-within:border-[#ffcc00] transition-colors">
                <textarea
                  id="detail"
                  value={detail}
                  onChange={(e) => setDetail(e.target.value)}
                  rows={4}
                  className="w-full bg-transparent text-[#2e2e2e] text-base outline-none resize-none"
                  placeholder="Enter maintenance details..."
                />
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-4 mt-6">
          <button
            className="w-[153px] h-[42px] rounded-[10px] border-2 border-white hover:bg-white/10 cursor-pointer transition-all duration-200 active:scale-95 shadow-md text-white font-medium text-base disabled:opacity-50"
            onClick={handleCancel}
            type="button"
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            className="w-[153px] h-[42px] bg-[#ffcc00] hover:bg-[#ffd633] rounded-[10px] cursor-pointer shadow-lg hover:shadow-xl transition-all duration-200 active:scale-95 text-[#2e2e2e] font-semibold text-base disabled:opacity-50"
            onClick={handleSaveChanges}
            type="button"
            disabled={isLoading}
          >
            {isLoading ? "Saving..." : maintenanceID ? "Save Changes" : "Create Maintenance"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalMaintenance;
