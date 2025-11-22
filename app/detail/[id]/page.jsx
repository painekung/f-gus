'use client'
import React, { useState, useEffect, Suspense } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";

const DetailPage = () => {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = params.id;
  const type = searchParams?.get('type') || 'drone'; // drone, mission, pilot, maintenance
  
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  console.log('DetailPage - id:', id, 'type:', type);

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!id) {
          console.log('No ID found');
          setLoading(false);
          return;
        }

        setLoading(true);
        let endpoint = '';
        
        switch(type) {
          case 'drone':
            endpoint = `http://localhost:3000/api/drones/${id}`;
            break;
          case 'mission':
            endpoint = `http://localhost:3000/api/missions/${id}`;
            break;
          case 'pilot':
            endpoint = `http://localhost:3000/api/pilots/${id}`;
            break;
          case 'maintenance':
            endpoint = `http://localhost:3000/api/maintenances/${id}`;
            break;
          default:
            throw new Error('Invalid type');
        }
        
        console.log('Fetching from:', endpoint);
        const res = await fetch(endpoint);
        console.log('Response status:', res.status);
        
        if (!res.ok) throw new Error(`Failed to fetch ${type} details: ${res.status}`);
        
        const result = await res.json();
        console.log('API Response:', result);
        
        // Handle different response formats
        const itemData = result.data || result.drone || result.mission || result.pilot || result.maintenance || result;
        console.log('Extracted data:', itemData);
        
        setData(itemData);
        setError(null);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err.message);
        setData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, type]);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const renderDroneDetail = () => (
    <div className="space-y-6 ">
      <div className="grid grid-cols-2 gap-6 ">
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-gray-900">Device Information</h3>
          <div className="space-y-3">
            <div className="flex justify-between py-3 border-b border-gray-200">
              <span className="text-gray-600">Model Name</span>
              <span className="font-semibold text-gray-900">{data?.ModelName}</span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-200">
              <span className="text-gray-600">Status</span>
              <span className="font-semibold text-gray-900">{data?.Status}</span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-200">
              <span className="text-gray-600">Energy Level</span>
              <span className="font-semibold text-gray-900">{data?.EnergyLevel}%</span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-200">
              <span className="text-gray-600">Battery Cycles</span>
              <span className="font-semibold text-gray-900">{data?.BatteryCycles}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-gray-600">Last Service Date</span>
              <span className="font-semibold text-gray-900">{formatDate(data?.LastServiceDate)}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-gray-600">Created At</span>
              <span className="font-semibold text-gray-900">{formatDate(data?.CreatedAt)}</span>
            </div>
          </div>
        </div>
        <div className="space-y-4 ">
          {data?.ImgUrl && (
            <>
              <h3 className="text-xl font-bold text-gray-900">Image</h3>
              <img 
                src={`http://localhost:3000${data.ImgUrl}`} 
                alt={data.ModelName}
                className=" w-full h-[340px]  object-cover rounded-lg"
              />
            </>
          )}
        </div>
      </div>
    </div>
  );

  const renderMissionDetail = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-4"> 
          <h3 className="text-xl font-bold text-gray-900">Mission Information</h3>
          <div className="space-y-3">
            <div className="flex justify-between py-3 border-b border-gray-200">
              <span className="text-gray-600">Mission Name</span>
              <span className="font-semibold text-gray-900">{data?.MissionName}</span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-200">
              <span className="text-gray-600">Area</span>
              <span className="font-semibold text-gray-900">{data?.Area || 'N/A'}</span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-200">
              <span className="text-gray-600">Drone Name</span>
              <span className="font-semibold text-gray-900">{data?.Drone?.ModelName || `Drone #${data?.DroneID || 'N/A'}`}</span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-200">
              <span className="text-gray-600">Pilot Name</span>
              <span className="font-semibold text-gray-900">{data?.Pilot?.PilotName || `Pilot #${data?.PilotID || 'N/A'}`}</span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-200">
              <span className="text-gray-600">Start Date</span>
              <span className="font-semibold text-gray-900">{formatDate(data?.StartDate)}</span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-200">
              <span className="text-gray-600">End Date</span>
              <span className="font-semibold text-gray-900">{formatDate(data?.EndDate) || 'Ongoing'}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-gray-600">Result</span>
              <span className="font-semibold text-gray-900">{data?.Result || 'Pending'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPilotDetail = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-gray-900">Pilot Information</h3>
          <div className="space-y-3">
            <div className="flex justify-between py-3 border-b border-gray-200">
              <span className="text-gray-600">Pilot Name</span>
              <span className="font-semibold text-gray-900">{data?.PilotName}</span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-200">
              <span className="text-gray-600">License No</span>
              <span className="font-semibold text-gray-900">{data?.LicenseNo}</span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-200">
              <span className="text-gray-600">Department</span>
              <span className="font-semibold text-gray-900">{data?.Department || 'N/A'}</span>
            </div>
            <div className="flex justify-between py-3 border-b border-gray-200">
              <span className="text-gray-600">Email</span>
              <span className="font-semibold text-gray-900">{data?.Email || 'N/A'}</span>
            </div>
            <div className="flex justify-between py-3">
              <span className="text-gray-600">Created At</span>
              <span className="font-semibold text-gray-900">{formatDate(data?.CreatedAt)}</span>
            </div>
          </div>
        </div>
        <div className="space-y-4">
          {data?.ImgUrl && (
            <>
              <h3 className="text-xl font-bold text-gray-900">Image</h3>
              <img 
                src={`http://localhost:3000${data.ImgUrl}`} 
                alt={data.PilotName}
                className="w-full h-[340px] object-cover rounded-lg"
              />
            </>
          )}
        </div>
      </div>
    </div>
  );

  const renderMaintenanceDetail = () => (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-xl font-bold text-gray-900">Maintenance Information</h3>
        <div className="space-y-3">
          <div className="flex justify-between py-3 border-b border-gray-200">
            <span className="text-gray-600">Maintenance ID</span>
            <span className="font-semibold text-gray-900">{data?.MaintenanceID}</span>
          </div>
          <div className="flex justify-between py-3 border-b border-gray-200">
            <span className="text-gray-600">Drone Name</span>
            <span className="font-semibold text-gray-900">{data?.DroneName || `Drone #${data?.DroneID || 'N/A'}`}</span>
          </div>
          <div className="flex justify-between py-3 border-b border-gray-200">
            <span className="text-gray-600">Maintenance Date</span>
            <span className="font-semibold text-gray-900">{formatDate(data?.MaintenanceDate)}</span>
          </div>
          <div className="flex justify-between py-3 border-b border-gray-200">
            <span className="text-gray-600">Technician</span>
            <span className="font-semibold text-gray-900">{data?.Technician || 'N/A'}</span>
          </div>
          <div className="flex justify-between py-3">
            <span className="text-gray-600">Detail</span>
            <span className="font-semibold text-gray-900">{data?.Detail || 'N/A'}</span>
          </div>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch(type) {
      case 'drone':
        return renderDroneDetail();
      case 'mission':
        return renderMissionDetail();
      case 'pilot':
        return renderPilotDetail();
      case 'maintenance':
        return renderMaintenanceDetail();
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 p-6 flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 p-6 flex items-center justify-center">
        <div className="text-red-500">Error: {error}</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 p-6 flex items-center justify-center">
        <div className="text-gray-500">No data found</div>
      </div>
    );
  }

  const getTitle = () => {
    switch(type) {
      case 'drone': return data?.ModelName;
      case 'mission': return data?.MissionName;
      case 'pilot': return data?.PilotName;
      case 'maintenance': return `Maintenance #${data?.MaintenanceID}`;
      default: return 'Detail';
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <button 
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-4"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            <span className="font-medium">Back</span>
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="bg-linear-to-r from-blue-500 to-blue-600 p-8 text-white">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold">{getTitle()}</h1>
                <p className="text-blue-100 mt-2 capitalize">{type} Details</p>
              </div>
              <div className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg">
                <div className="text-xs text-blue-100">ID</div>
                <div className="text-2xl font-bold">{data?.DroneID || data?.MissionID || data?.PilotID || data?.MaintenanceID}</div>
              </div>
            </div>
          </div>

          <div className="p-8">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailPage;