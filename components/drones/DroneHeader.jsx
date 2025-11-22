'use client';

import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import DroneList from '@/components/drones/DroneList';
import MissonList from '@/components/Mission/PilotList';
import PilotList from '@/components/Pilots/PilotList';
import MaintenanceList from "@/components/Maintenance/MaintenanceList"
import DroneLogList from '@/components/Logs/DroneLog'

export default function DroneHeader({ 
  selectedSection, 
  setSelectedSection, 
  applyFilters,
  searchQuery,
  setSearchQuery,
  children  
}) {
  const [menuList] = useState([
    { name: "Drones", icon: "🚁" },
    { name: "Mission", icon: "🎯" },
    { name: "Pilots", icon: "👨‍✈️" }, 
    { name: "Maintenance", icon: "🔧" },
 
  ]);

  const [page, setPage] = useState(0);
  
  const itemsPerPage = 5;
  const startIndex = page * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const visibleItems = menuList.slice(startIndex, endIndex);
  const hasPrev = page > 0;
  const hasNext = endIndex < menuList.length;

  const handleSelect = (item) => {
    console.log("📍 Selected:", item.name);
    setSelectedSection(item.name);
  };

  return (
    <div className="w-full">
      <div className="bg-white rounded-[15px] relative mb-6">
        {/* Left Arrow */}
        <button
          className={`absolute left-2.5 top-1/2 -translate-y-1/2 w-12 h-14 flex items-center justify-center cursor-pointer hover:text-[#2763DA] transition-colors ${
            !hasPrev ? 'opacity-30 cursor-not-allowed' : ''
          }`}
          onClick={() => hasPrev && setPage(page - 1)}
          disabled={!hasPrev}
        >
          <ChevronLeft size={32} />
        </button>

        {/* Menu List */}
        <div className="grid grid-cols-4 px-10">
          {visibleItems.map((item, index) => (
            <div
              key={index}
              className={`my-5 mx-5 text-center border-2 border-white border-r-[#F2F5FC] flex flex-col items-center justify-center p-5 cursor-pointer transition-all
                ${index === visibleItems.length - 1 ? 'border-r-white mr-5' : ''}
                ${
                  item.name === selectedSection
                    ? 'bg-[#2763DA] border-[#2763DA] rounded-[15px]'
                    : 'hover:rounded-[15px] hover:border-[#2763DA]'
                }`}
              onClick={() => handleSelect(item)}
            >
              <div className="text-4xl mb-2">{item.icon}</div>
              <p
                className={`text-[15px] font-bold ${
                  item.name === selectedSection ? 'text-white' : 'text-[#2F2F2F]'
                }`}
              >
                {item.name}
              </p>
            </div>
          ))}
        </div>

        {/* Right Arrow */}
        <button
          className={`absolute right-2.5 top-1/2 -translate-y-1/2 w-12 h-14 flex items-center justify-center cursor-pointer hover:text-[#2763DA] transition-colors ${
            !hasNext ? 'opacity-30 cursor-not-allowed' : ''
          }`}
          onClick={() => hasNext && setPage(page + 1)}
          disabled={!hasNext}
        >
          <ChevronRight size={32} />
        </button>
      </div>

      Content Area
      {selectedSection === 'Drones' && (
        <DroneList applyFilters={applyFilters} searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
      )}
      {selectedSection === 'Mission' && (
        <MissonList applyFilters={applyFilters} searchQuery={searchQuery} setSearchQuery={setSearchQuery}/>
      )}
      {selectedSection === 'Pilots' && (
        <PilotList applyFilters={applyFilters} searchQuery={searchQuery} setSearchQuery={setSearchQuery}/>
      )}

      {selectedSection === "Maintenance"&& (
        <MaintenanceList/>
      )}
      
    </div>
  );
}