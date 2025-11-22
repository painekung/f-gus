'use client'
import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";

const Modal = ({ isOpen, onClose, droneData }) => {
  const [droneID, setDroneID] = useState("");
  const [modelName, setModelName] = useState("");
  const [energyLevel, setEnergyLevel] = useState("");
  const [status, setStatus] = useState("Idle");
  const [batteryCycles, setBatteryCycles] = useState("");
  const [lastServiceDate, setLastServiceDate] = useState("");
  const [createdAt, setCreatedAt] = useState("");
  const [imgUrl, setImgUrl] = useState("");
  const [newImage, setNewImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef(null);

  // อัปเดต state เมื่อ droneData เปลี่ยน
  useEffect(() => {
    if (droneData && droneData.droneID) {
      // Edit mode
      setDroneID(droneData.droneID || "");
      setModelName(droneData.modelName || "");
      setEnergyLevel(droneData.energyLevel || "");
      setStatus(droneData.status || "Idle");
      setBatteryCycles(droneData.batteryCycles || "");
      setLastServiceDate(droneData.lastServiceDate || "");
      setCreatedAt(droneData.createdAt || "");
      setImgUrl(droneData.imgUrl || "");
    } else {
      // Create mode - reset form
      setDroneID("");
      setModelName("");
      setEnergyLevel("");
      setStatus("Idle");
      setBatteryCycles("");
      setLastServiceDate("");
      setCreatedAt("");
      setImgUrl("");
      setNewImage(null);
    }
    document.body.style.overflow = isOpen ? 'hidden':'auto'
  }, [droneData, isOpen]);

  const handleSaveChanges = async () => {
    try {
      setIsLoading(true);
      
      // Validate required fields
      if (!modelName.trim()) {
        alert('Please enter Model Name');
        setIsLoading(false);
        return;
      }
      
      const formData = new FormData();
      formData.append('ModelName', modelName);
      formData.append('EnergyLevel', energyLevel || 0);
      formData.append('Status', status);
      formData.append('BatteryCycles', batteryCycles || 0);
      formData.append('LastServiceDate', lastServiceDate ? new Date(lastServiceDate).toISOString().split('T')[0] : null);
      
      if (newImage) {
        formData.append('image', newImage);
      }

      // Create mode: generate new ID if no droneID
      let endpoint = `http://localhost:3000/api/drones/${droneID}`;
      let method = 'PATCH';
      
      if (!droneID) {
        // Create new drone
        endpoint = 'http://localhost:3000/api/drones';
        method = 'POST';
      }

      const response = await fetch(endpoint, {
        method: method,
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Response error:', errorData);
        throw new Error(errorData.message || `Failed to ${droneID ? 'update' : 'create'} drone`);
      }
      
      const data = await response.json();
      console.log("Drone saved successfully:", data);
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
    setNewImage(null);
    onClose();
  };

  const handleChangeCarPic = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewImage(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result;
        if (typeof result === 'string') {
          setImgUrl(result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex justify-center items-center bg-black/60 p-8 z-50">
      <div className="max-w-[1000px] w-full backdrop-blur-[45px] border border-white/10 bg-white/5 rounded-2xl py-7 px-10">
        {/* Header */}
        <h1 className="text-white text-2xl font-bold mb-6 drop-shadow-lg [font-family:'Outfit-Bold',Helvetica]">
          {droneID ? 'Edit Drone info' : 'Create New Drone'}
        </h1>

        {/* Main Card */}
        <div className="bg-white rounded-[15px] shadow-xl p-6">
          <div className="flex gap-6">
            {/* Left Section - Car Image */}
            <div className="flex flex-col items-center gap-3">
              <div className="w-[164px] h-[164px] bg-gradient-to-br from-gray-50 to-gray-100 rounded-[12px] overflow-hidden border-2 border-gray-200 shadow-md flex items-center justify-center">
                {imgUrl ? (
                  typeof imgUrl === 'string' && imgUrl.startsWith('data:') ? (
                    <img
                      src={imgUrl}
                      alt="Drone preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={`http://localhost:3000${imgUrl}`}
                      alt="Drone pic"
                      className="w-full h-full object-cover"
                      onError={() => <span className="text-gray-400">No Image</span>}
                    />
                  )
                ) : (
                  <span className="text-gray-400">No Image</span>
                )}
              </div>
              <button
                className="w-[164px] h-[42px] bg-gradient-to-r from-[#b8860b] to-[#8b6914] hover:from-[#c79100] hover:to-[#9d7615] rounded-[10px] cursor-pointer shadow-md hover:shadow-lg transition-all duration-200 active:scale-95 text-white font-medium text-base [font-family:'Outfit-Medium',Helvetica]"
                onClick={handleChangeCarPic}
                type="button"
              >
                Change drone pic
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </div>

            {/* Divider */}
            <div className="w-[1px] bg-gradient-to-b from-gray-200 via-gray-300 to-gray-200" />

            {/* Right Section - Form Fields */}
            <div className="flex-1 space-y-6">
              {/* Row 1: DroneID and ModelName */}
              <div className="grid grid-cols-2 gap-6">
                {droneID && (
                  <div className="space-y-2">
                    <label
                      htmlFor="droneID"
                      className="text-[#2e2e2e] text-base font-semibold [font-family:'Outfit-SemiBold',Helvetica]"
                    >
                      Drone ID
                    </label>
                    <div className="flex h-[42px] items-center px-4 py-2 rounded-[10px] border-2 border-[#e5e7eb] bg-gray-50 shadow-sm">
                      <input
                        id="droneID"
                        type="text"
                        value={droneID}
                        disabled
                        className="w-full bg-transparent text-[#2e2e2e] text-base outline-none [font-family:'Outfit-Regular',Helvetica]"
                      />
                    </div>
                  </div>
                )}

                <div className={droneID ? "" : "col-span-2"}>
                  <div className="space-y-2">
                    <label
                      htmlFor="modelName"
                      className="text-[#2e2e2e] text-base font-semibold [font-family:'Outfit-SemiBold',Helvetica]"
                    >
                      Model Name
                    </label>
                    <div className="flex h-[42px] items-center px-4 py-2 rounded-[10px] border-2 border-[#e5e7eb] bg-white shadow-sm hover:border-[#ffcc00] focus-within:border-[#ffcc00] transition-colors">
                      <input
                        id="modelName"
                        type="text"
                        value={modelName}
                        onChange={(e) => setModelName(e.target.value)}
                        className="w-full bg-transparent text-[#2e2e2e] text-base outline-none [font-family:'Outfit-Regular',Helvetica]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 2: Energy Level and Status */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label
                    htmlFor="energyLevel"
                    className="text-[#2e2e2e] text-base font-semibold [font-family:'Outfit-SemiBold',Helvetica]"
                  >
                    Energy Level
                  </label>
                  <div className="flex h-[42px] items-center gap-2 px-4 py-2 rounded-[10px] border-2 border-[#e5e7eb] bg-white shadow-sm hover:border-[#ffcc00] focus-within:border-[#ffcc00] transition-colors">
                    <span className="text-gray-500 font-semibold text-base">%</span>
                    <input
                      id="energyLevel"
                      type="number"
                      value={energyLevel}
                      onChange={(e) => setEnergyLevel(e.target.value)}
                      className="flex-1 bg-transparent text-[#2e2e2e] text-base outline-none [font-family:'Outfit-Regular',Helvetica]"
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
                      onChange={(e) => setStatus(e.target.value)}
                      className="flex-1 bg-transparent text-[#2e2e2e] text-base cursor-pointer outline-none appearance-none [font-family:'Outfit-Regular',Helvetica]"
                    >
                      <option value="Idle">Idle</option>
                      <option value="In Mission">In Mission</option>
                      <option value="Maintenance">Maintenance</option>
                    </select>
                    <svg className="w-4 h-4 text-gray-400 pointer-events-none flex-shrink-0 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Row 3: Battery Cycles, Last Service Date, and Created At */}
              <div className="grid gap-6" style={{ gridTemplateColumns: droneID ? '1fr 1fr 1fr' : '1fr 1fr' }}>
                <div className="space-y-2">
                  <label
                    htmlFor="batteryCycles"
                    className="text-[#2e2e2e] text-base font-semibold [font-family:'Outfit-SemiBold',Helvetica]"
                  >
                    Battery Cycles
                  </label>
                  <div className="flex h-[42px] items-center px-4 py-2 rounded-[10px] border-2 border-[#e5e7eb] bg-white shadow-sm hover:border-[#ffcc00] focus-within:border-[#ffcc00] transition-colors">
                    <input
                      id="batteryCycles"
                      type="number"
                      value={batteryCycles}
                      onChange={(e) => setBatteryCycles(e.target.value)}
                      className="w-full bg-transparent text-[#2e2e2e] text-base outline-none [font-family:'Outfit-Regular',Helvetica]"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="lastServiceDate"
                    className="text-[#2e2e2e] text-base font-semibold [font-family:'Outfit-SemiBold',Helvetica]"
                  >
                    Last Service Date
                  </label>
                  <div className="flex h-[42px] items-center px-4 py-2 rounded-[10px] border-2 border-[#e5e7eb] bg-white shadow-sm hover:border-[#ffcc00] focus-within:border-[#ffcc00] transition-colors">
                    <input
                      id="lastServiceDate"
                      type="date"
                      value={lastServiceDate}
                      onChange={(e) => setLastServiceDate(e.target.value)}
                      className="w-full bg-transparent text-[#2e2e2e] text-base outline-none [font-family:'Outfit-Regular',Helvetica]"
                    />
                  </div>
                </div>

                {droneID && (
                  <div className="space-y-2">
                    <label
                      htmlFor="createdAt"
                      className="text-[#2e2e2e] text-base font-semibold [font-family:'Outfit-SemiBold',Helvetica]"
                    >
                      Created At
                    </label>
                    <div className="flex h-[42px] items-center px-4 py-2 rounded-[10px] border-2 border-[#e5e7eb] bg-gray-50 shadow-sm">
                      <input
                        id="createdAt"
                        type="datetime-local"
                        value={createdAt}
                        disabled
                        className="w-full bg-transparent text-[#2e2e2e] text-base outline-none [font-family:'Outfit-Regular',Helvetica]"
                      />
                    </div>
                  </div>
                )}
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
            {isLoading ? "Saving..." : droneID ? "Save Changes" : "Create Drone"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Modal;