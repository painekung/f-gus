'use client'
import React, { useState } from 'react'
import DroneFilter from '@/components/drones/DroneFilter';
import DroneHeader from '@/components/drones/DroneHeader';

const DroneContainer = () => {
  const [selectedSection, setSelectedSection] = useState('Drones');
  const [filterEnergy, setFilterEnergy] = useState(null);
  const [filterCycles, setFilterCycles] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Reset filters when section changes
  const handleSectionChange = (section) => {
    setSelectedSection(section);
    // Reset all filters
    setFilterEnergy(null);
    setFilterCycles(null);
    setSearchQuery('');
  };

  // Filter function to apply filters based on selected section
  const applyFilters = (items) => {
    let filtered = items;

    // Drone-specific filters
    if (selectedSection === 'Drones') {
      // Filter by energy level
      if (filterEnergy) {
        filtered = filtered.filter(drone => {
          const energy = drone.EnergyLevel;
          switch (filterEnergy) {
            case '80-100%':
              return energy >= 80;
            case '60-79%':
              return energy >= 60 && energy < 80;
            case '40-59%':
              return energy >= 40 && energy < 60;
            case 'Less than 40%':
              return energy < 40;
            default:
              return true;
          }
        });
      }

      // Filter by battery cycles
      if (filterCycles) {
        filtered = filtered.filter(drone => {
          const cycles = drone.BatteryCycles;
          switch (filterCycles) {
            case 'Under 100 cycles':
              return cycles < 100;
            case '100-300 cycles':
              return cycles >= 100 && cycles < 300;
            case '300-500 cycles':
              return cycles >= 300 && cycles < 500;
            case '500-700 cycles':
              return cycles >= 500 && cycles < 700;
            case 'Over 700 cycles':
              return cycles >= 700;
            default:
              return true;
          }
        });
      }

      // Search by drone properties
      if (searchQuery.trim()) {
        filtered = filtered.filter(drone =>
          drone.ModelName?.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
          drone.DroneID?.toString().includes(searchQuery.trim()) ||
          drone.Status?.toLowerCase().includes(searchQuery.trim().toLowerCase())
        );
      }
    } 
    // Pilot-specific filters
    else if (selectedSection === 'Pilots') {
      if (searchQuery.trim()) {
        filtered = filtered.filter(pilot =>
          pilot.PilotName?.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
          pilot.PilotID?.toString().includes(searchQuery.trim()) ||
          pilot.LicenseNo?.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
          pilot.Department?.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
          pilot.Email?.toLowerCase().includes(searchQuery.trim().toLowerCase())
        );
      }
    }
    // Mission-specific filters
    else if (selectedSection === 'Missions') {
      if (searchQuery.trim()) {
        filtered = filtered.filter(mission =>
          mission.MissionName?.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
          mission.MissionID?.toString().includes(searchQuery.trim()) ||
          mission.Area?.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
          mission.Result?.toLowerCase().includes(searchQuery.trim().toLowerCase())
        );
      }
    }
    // Maintenance-specific filters
    else if (selectedSection === 'Maintenance') {
      if (searchQuery.trim()) {
        filtered = filtered.filter(item =>
          item.MaintenanceID?.toString().includes(searchQuery.trim()) ||
          item.DroneName?.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
          item.Technician?.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
          item.Detail?.toLowerCase().includes(searchQuery.trim().toLowerCase())
        );
      }
    }

    return filtered;
  };

  return (
    <div className={`${selectedSection === 'Drones' ? 'grid grid-cols-[320px_1fr]' : 'grid grid-cols-1'} flex-1 gap-7 mt-10 bg-[#F8F3EB] p-10`}>
      {selectedSection === 'Drones' && (
        <DroneFilter 
          selectedEnergy={filterEnergy}
          selectedCycles={filterCycles}
          onEnergyChange={setFilterEnergy}
          onCyclesChange={setFilterCycles}
        />
      )}
      <DroneHeader 
        selectedSection={selectedSection} 
        setSelectedSection={handleSectionChange}
        applyFilters={applyFilters}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />
    </div>
  )
}

export default DroneContainer