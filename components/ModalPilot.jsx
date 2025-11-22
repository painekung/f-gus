'use client'
import React, { useState, useEffect, useRef } from "react";

const ModalPilot = ({ isOpen, onClose, pilotData }) => {
  const [pilotID, setPilotID] = useState("");
  const [pilotName, setPilotName] = useState("");
  const [licenseNo, setLicenseNo] = useState("");
  const [department, setDepartment] = useState("");
  const [email, setEmail] = useState("");
  const [imgUrl, setImgUrl] = useState("");
  const [newImage, setNewImage] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef(null);

  // อัปเดต state เมื่อ pilotData เปลี่ยน
  useEffect(() => {
    if (pilotData && pilotData.PilotID) {
      // Edit mode
      setPilotID(pilotData.PilotID || "");
      setPilotName(pilotData.PilotName || "");
      setLicenseNo(pilotData.LicenseNo || "");
      setDepartment(pilotData.Department || "");
      setEmail(pilotData.Email || "");
      setImgUrl(pilotData.ImgUrl || "");
    } else {
      // Create mode - reset form
      setPilotID("");
      setPilotName("");
      setLicenseNo("");
      setDepartment("");
      setEmail("");
      setImgUrl("");
      setNewImage(null);
    }
    document.body.style.overflow = isOpen ? 'hidden':'auto'
  }, [pilotData, isOpen]);

  const handleSaveChanges = async () => {
    try {
      setIsLoading(true);
      
      // Validate required fields
      if (!pilotName.trim()) {
        alert('Please enter Pilot Name');
        setIsLoading(false);
        return;
      }

      if (!licenseNo.trim()) {
        alert('Please enter License No');
        setIsLoading(false);
        return;
      }
      
      const formData = new FormData();
      formData.append('PilotName', pilotName);
      formData.append('LicenseNo', licenseNo);
      formData.append('Department', department || "");
      formData.append('Email', email || "");
      
      if (newImage) {
        formData.append('image', newImage);
      }

      // Create mode: generate new ID if no pilotID
      let endpoint = `http://localhost:3000/api/pilots/${pilotID}`;
      let method = 'PATCH';
      
      if (!pilotID) {
        // Create new pilot (backend will auto-generate ID)
        endpoint = 'http://localhost:3000/api/pilots';
        method = 'POST';
      }

      const response = await fetch(endpoint, {
        method: method,
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Response error:', errorData);
        throw new Error(errorData.message || `Failed to ${pilotID ? 'update' : 'create'} pilot`);
      }
      
      const data = await response.json();
      console.log("Pilot saved successfully:", data);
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

  const handleChangePilotPic = () => {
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
        <h1 className="text-white text-2xl font-bold mb-6 drop-shadow-lg">
          {pilotID ? 'Edit Pilot info' : 'Create New Pilot'}
        </h1>

        {/* Main Card */}
        <div className="bg-white rounded-[15px] shadow-xl p-6">
          <div className="flex gap-6">
            {/* Left Section - Pilot Image */}
            <div className="flex flex-col items-center gap-3">
              <div className="w-[164px] h-[164px] bg-linear-to-br from-gray-50 to-gray-100 rounded-xl overflow-hidden border-2 border-gray-200 shadow-md flex items-center justify-center">
                {imgUrl ? (
                  typeof imgUrl === 'string' && imgUrl.startsWith('data:') ? (
                    <img
                      src={imgUrl}
                      alt="Pilot preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={`http://localhost:3000${imgUrl}`}
                      alt="Pilot pic"
                      className="w-full h-full object-cover"
                      onError={() => <span className="text-gray-400">No Image</span>}
                    />
                  )
                ) : (
                  <span className="text-gray-400">No Image</span>
                )}
              </div>
              <button
                className="w-[164px] h-[42px] bg-linear-to-r from-[#b8860b] to-[#8b6914] hover:from-[#c79100] hover:to-[#9d7615] rounded-[10px] cursor-pointer shadow-md hover:shadow-lg transition-all duration-200 active:scale-95 text-white font-medium text-base"
                onClick={handleChangePilotPic}
                type="button"
              >
                Change pilot pic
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
            <div className="w-px bg-linear-to-b from-gray-200 via-gray-300 to-gray-200" />

            {/* Right Section - Form Fields */}
            <div className="flex-1 space-y-6">
              {/* Row 1: PilotID and PilotName */}
              <div className="grid grid-cols-2 gap-6">
                {pilotID && (
                  <div className="space-y-2">
                    <label
                      htmlFor="pilotID"
                      className="text-[#2e2e2e] text-base font-semibold"
                    >
                      Pilot ID
                    </label>
                    <div className="flex h-[42px] items-center px-4 py-2 rounded-[10px] border-2 border-[#e5e7eb] bg-gray-50 shadow-sm">
                      <input
                        id="pilotID"
                        type="text"
                        value={pilotID}
                        disabled
                        className="w-full bg-transparent text-[#2e2e2e] text-base outline-none"
                      />
                    </div>
                  </div>
                )}

                <div className={pilotID ? "" : "col-span-2"}>
                  <div className="space-y-2">
                    <label
                      htmlFor="pilotName"
                      className="text-[#2e2e2e] text-base font-semibold"
                    >
                      Pilot Name
                    </label>
                    <div className="flex h-[42px] items-center px-4 py-2 rounded-[10px] border-2 border-[#e5e7eb] bg-white shadow-sm hover:border-[#ffcc00] focus-within:border-[#ffcc00] transition-colors">
                      <input
                        id="pilotName"
                        type="text"
                        value={pilotName}
                        onChange={(e) => setPilotName(e.target.value)}
                        className="w-full bg-transparent text-[#2e2e2e] text-base outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 2: License No and Department */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label
                    htmlFor="licenseNo"
                    className="text-[#2e2e2e] text-base font-semibold"
                  >
                    License No
                  </label>
                  <div className="flex h-[42px] items-center px-4 py-2 rounded-[10px] border-2 border-[#e5e7eb] bg-white shadow-sm hover:border-[#ffcc00] focus-within:border-[#ffcc00] transition-colors">
                    <input
                      id="licenseNo"
                      type="text"
                      value={licenseNo}
                      onChange={(e) => setLicenseNo(e.target.value)}
                      className="w-full bg-transparent text-[#2e2e2e] text-base outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="department"
                    className="text-[#2e2e2e] text-base font-semibold"
                  >
                    Department
                  </label>
                  <div className="flex h-[42px] items-center px-4 py-2 rounded-[10px] border-2 border-[#e5e7eb] bg-white shadow-sm hover:border-[#ffcc00] focus-within:border-[#ffcc00] transition-colors">
                    <input
                      id="department"
                      type="text"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full bg-transparent text-[#2e2e2e] text-base outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Row 3: Email */}
              <div className="space-y-2">
                <label
                  htmlFor="email"
                  className="text-[#2e2e2e] text-base font-semibold"
                >
                  Email
                </label>
                <div className="flex h-[42px] items-center px-4 py-2 rounded-[10px] border-2 border-[#e5e7eb] bg-white shadow-sm hover:border-[#ffcc00] focus-within:border-[#ffcc00] transition-colors">
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-transparent text-[#2e2e2e] text-base outline-none"
                  />
                </div>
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
            {isLoading ? "Saving..." : pilotID ? "Save Changes" : "Create Pilot"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModalPilot;